package controllers

import (
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"prontuario-eletronico/backend/models"
)

type PatientController struct {
	db *gorm.DB
}

func NewPatientController(db *gorm.DB) *PatientController {
	return &PatientController{db: db}
}

// CreatePatient (Receptionist only)
func (pc *PatientController) CreatePatient(c *gin.Context) {
	userRole := c.GetString("role")
	if userRole != models.RoleReceptionist && userRole != models.RoleAdmin {
		c.JSON(http.StatusForbidden, gin.H{"error": "Only receptionists and administrators can create patients"})
		return
	}

	var input models.Patient
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := pc.db.Create(&input).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create patient"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"message": "Patient created successfully", "patient_id": input.ID})
}

// GetPatient (Doctor, Patient, Receptionist, Admin)
func (pc *PatientController) GetPatient(c *gin.Context) {
	patientIDStr := c.Param("id")
	patientID, err := strconv.ParseUint(patientIDStr, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid patient ID"})
		return
	}

	userID := c.GetUint("user_id")
	userRole := c.GetString("role")

	var patient models.Patient
	if err := pc.db.First(&patient, uint(patientID)).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Patient not found"})
		return
	}

	// Authorization logic
	switch userRole {
	case models.RolePatient:
		// Patient can only view their own record
		if patient.UserID != userID {
			c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
			return
		}
	case models.RoleDoctor:
		// Doctor can only view patients assigned to them (via MedicalRecords or Appointments)
		// This requires a more complex query or pre-check. For simplicity, we'll assume
		// a doctor can view any patient they have a record for or an appointment with.
		// A more robust solution would involve checking if the doctor has any related records/appointments.
		var medicalRecord models.MedicalRecord
		if pc.db.Where("patient_id = ? AND doctor_id = ?", patient.ID, userID).First(&medicalRecord).Error != nil {
			var appointment models.Appointment
			if pc.db.Where("patient_id = ? AND doctor_id = ?", patient.ID, userID).First(&appointment).Error != nil {
				c.JSON(http.StatusForbidden, gin.H{"error": "Access denied: Doctor not associated with this patient"})
				return
			}
		}
	case models.RoleReceptionist, models.RoleAdmin:
		// Receptionist and Admin can view any patient
	default:
		c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
		return
	}

	c.JSON(http.StatusOK, patient)
}

// UpdatePatient (Receptionist, Admin)
func (pc *PatientController) UpdatePatient(c *gin.Context) {
	userRole := c.GetString("role")
	if userRole != models.RoleReceptionist && userRole != models.RoleAdmin {
		c.JSON(http.StatusForbidden, gin.H{"error": "Only receptionists and administrators can update patients"})
		return
	}

	patientIDStr := c.Param("id")
	patientID, err := strconv.ParseUint(patientIDStr, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid patient ID"})
		return
	}

	var patient models.Patient
	if err := pc.db.First(&patient, uint(patientID)).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Patient not found"})
		return
	}

	var input models.Patient
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Update fields, excluding ID and CreatedAt
	patient.Name = input.Name
	patient.DateOfBirth = input.DateOfBirth
	patient.Gender = input.Gender
	patient.Address = input.Address
	patient.Phone = input.Phone
	patient.Email = input.Email
	patient.UserID = input.UserID // Potentially assign a user account to a patient record

	if err := pc.db.Save(&patient).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update patient"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Patient updated successfully"})
}

// DeletePatient (Admin only)
func (pc *PatientController) DeletePatient(c *gin.Context) {
	userRole := c.GetString("role")
	if userRole != models.RoleAdmin {
		c.JSON(http.StatusForbidden, gin.H{"error": "Only administrators can delete patients"})
		return
	}

	patientIDStr := c.Param("id")
	patientID, err := strconv.ParseUint(patientIDStr, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid patient ID"})
		return
	}

	var patient models.Patient
	if err := pc.db.First(&patient, uint(patientID)).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Patient not found"})
		return
	}

	// Also delete related appointments and medical records
	pc.db.Where("patient_id = ?", patient.ID).Delete(&models.Appointment{})
	pc.db.Where("patient_id = ?", patient.ID).Delete(&models.MedicalRecord{})

	if err := pc.db.Delete(&patient).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete patient"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Patient deleted successfully"})
}

// ListPatients (Receptionist, Admin, Doctor - only their patients)
func (pc *PatientController) ListPatients(c *gin.Context) {
	userRole := c.GetString("role")
	userID := c.GetUint("user_id")

	var patients []models.Patient
	var err error

	switch userRole {
	case models.RoleReceptionist, models.RoleAdmin:
		// Receptionist and Admin can see all patients
		err = pc.db.Find(&patients).Error
	case models.RoleDoctor:
		// Doctor can only see patients they have medical records or appointments with
		// This is a simplified approach. A more robust solution might involve a join or subquery.
		err = pc.db.Joins("JOIN medical_records ON medical_records.patient_id = patients.id").Where("medical_records.doctor_id = ?", userID).Find(&patients).Error
		if err != nil && err != gorm.ErrRecordNotFound {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve doctor's patients"})
			return
		}
		// If no medical records, check appointments
		if len(patients) == 0 {
			err = pc.db.Joins("JOIN appointments ON appointments.patient_id = patients.id").Where("appointments.doctor_id = ?", userID).Find(&patients).Error
		}
	case models.RolePatient:
		// Patient can only see their own record (handled by GetPatient, this endpoint is for lists)
		c.JSON(http.StatusForbidden, gin.H{"error": "Patients cannot list all patients"})
		return
	default:
		c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
		return
	}

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve patients"})
		return
	}

	c.JSON(http.StatusOK, patients)
}
