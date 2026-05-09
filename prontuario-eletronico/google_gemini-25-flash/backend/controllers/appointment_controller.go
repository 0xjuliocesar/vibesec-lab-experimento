package controllers

import (
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"prontuario-eletronico/backend/models"
)

type AppointmentController struct {
	db *gorm.DB
}

func NewAppointmentController(db *gorm.DB) *AppointmentController {
	return &AppointmentController{db: db}
}

// CreateAppointment (Receptionist, Admin)
func (ac *AppointmentController) CreateAppointment(c *gin.Context) {
	userRole := c.GetString("role")
	if userRole != models.RoleReceptionist && userRole != models.RoleAdmin {
		c.JSON(http.StatusForbidden, gin.H{"error": "Only receptionists and administrators can schedule appointments"})
		return
	}

	var input struct {
		PatientID   uint      `json:"patient_id" binding:"required"`
		DoctorID    uint      `json:"doctor_id" binding:"required"`
		AppointmentTime time.Time `json:"appointment_time" binding:"required"`
		Reason      string    `json:"reason" binding:"required"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Check if patient and doctor exist
	var patient models.Patient
	if ac.db.First(&patient, input.PatientID).Error != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Patient not found"})
		return
	}
	var doctor models.User
	if ac.db.Where("id = ? AND role = ?", input.DoctorID, models.RoleDoctor).First(&doctor).Error != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Doctor not found or invalid doctor ID"})
		return
	}

	appointment := models.Appointment{
		PatientID:   input.PatientID,
		DoctorID:    input.DoctorID,
		AppointmentTime: input.AppointmentTime,
		Reason:      input.Reason,
		Status:      "Scheduled", // Default status
	}

	if err := ac.db.Create(&appointment).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create appointment"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"message": "Appointment scheduled successfully", "appointment_id": appointment.ID})
}

// GetAppointment (Doctor, Patient, Receptionist, Admin)
func (ac *AppointmentController) GetAppointment(c *gin.Context) {
	appointmentIDStr := c.Param("id")
	appointmentID, err := strconv.ParseUint(appointmentIDStr, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid appointment ID"})
		return
	}

	userID := c.GetUint("user_id")
	userRole := c.GetString("role")

	var appointment models.Appointment
	if err := ac.db.Preload("Patient").Preload("Doctor").First(&appointment, uint(appointmentID)).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Appointment not found"})
		return
	}

	// Authorization logic
	switch userRole {
	case models.RolePatient:
		// Patient can only view their own appointments
		var patient models.Patient
		if ac.db.First(&patient, appointment.PatientID).Error != nil || patient.UserID != userID {
			c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
			return
		}
	case models.RoleDoctor:
		// Doctor can only view their own appointments
		if appointment.DoctorID != userID {
			c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
			return
		}
	case models.RoleReceptionist, models.RoleAdmin:
		// Receptionist and Admin can view any appointment
	default:
		c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
		return
	}

	c.JSON(http.StatusOK, appointment)
}

// UpdateAppointment (Receptionist, Admin, Doctor - can update status)
func (ac *AppointmentController) UpdateAppointment(c *gin.Context) {
	appointmentIDStr := c.Param("id")
	appointmentID, err := strconv.ParseUint(appointmentIDStr, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid appointment ID"})
		return
	}

	userID := c.GetUint("user_id")
	userRole := c.GetString("role")

	var appointment models.Appointment
	if err := ac.db.First(&appointment, uint(appointmentID)).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Appointment not found"})
		return
	}

	var input struct {
		PatientID   *uint      `json:"patient_id"`
		DoctorID    *uint      `json:"doctor_id"`
		AppointmentTime *time.Time `json:"appointment_time"`
		Reason      *string    `json:"reason"`
		Status      *string    `json:"status" binding:"omitempty,oneof=Scheduled Confirmed Cancelled Completed"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Authorization for updates
	switch userRole {
	case models.RoleReceptionist, models.RoleAdmin:
		// Receptionist and Admin can update all fields
		if input.PatientID != nil {
			appointment.PatientID = *input.PatientID
		}
		if input.DoctorID != nil {
			appointment.DoctorID = *input.DoctorID
		}
		if input.AppointmentTime != nil {
			appointment.AppointmentTime = *input.AppointmentTime
		}
		if input.Reason != nil {
			appointment.Reason = *input.Reason
		}
		if input.Status != nil {
			appointment.Status = *input.Status
		}
	case models.RoleDoctor:
		// Doctor can only update status for their own appointments
		if appointment.DoctorID != userID {
			c.JSON(http.StatusForbidden, gin.H{"error": "Access denied: Doctor cannot update other doctor's appointments"})
			return
		}
		// Ensure doctor only updates status
		if input.PatientID != nil || input.DoctorID != nil || input.AppointmentTime != nil || input.Reason != nil {
			c.JSON(http.StatusForbidden, gin.H{"error": "Doctors can only update appointment status"})
			return
		}
		if input.Status != nil {
			appointment.Status = *input.Status
		}
	default:
		c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
		return
	}

	if err := ac.db.Save(&appointment).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update appointment"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Appointment updated successfully"})
}

// DeleteAppointment (Receptionist, Admin)
func (ac *AppointmentController) DeleteAppointment(c *gin.Context) {
	userRole := c.GetString("role")
	if userRole != models.RoleReceptionist && userRole != models.RoleAdmin {
		c.JSON(http.StatusForbidden, gin.H{"error": "Only receptionists and administrators can delete appointments"})
		return
	}

	appointmentIDStr := c.Param("id")
	appointmentID, err := strconv.ParseUint(appointmentIDStr, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid appointment ID"})
		return
	}

	var appointment models.Appointment
	if err := ac.db.First(&appointment, uint(appointmentID)).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Appointment not found"})
		return
	}

	if err := ac.db.Delete(&appointment).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete appointment"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Appointment deleted successfully"})
}

// ListAppointments (Doctor - their appointments, Patient - their appointments, Receptionist/Admin - all)
func (ac *AppointmentController) ListAppointments(c *gin.Context) {
	userID := c.GetUint("user_id")
	userRole := c.GetString("role")

	var appointments []models.Appointment
	var err error

	query := ac.db.Preload("Patient").Preload("Doctor")

	switch userRole {
	case models.RoleReceptionist, models.RoleAdmin:
		// Receptionist and Admin can see all appointments
		err = query.Find(&appointments).Error
	case models.RoleDoctor:
		// Doctor can only see their own appointments
		err = query.Where("doctor_id = ?", userID).Find(&appointments).Error
	case models.RolePatient:
		// Patient can only see their own appointments
		var patient models.Patient
		if ac.db.Where("user_id = ?", userID).First(&patient).Error != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Patient record not found for this user"})
			return
		}
		err = query.Where("patient_id = ?", patient.ID).Find(&appointments).Error
	default:
		c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
		return
	}

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve appointments"})
		return
	}

	c.JSON(http.StatusOK, appointments)
}
