package handlers

import (
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"

	"medical-records/config"
	"medical-records/models"
)

type CreateAppointmentRequest struct {
	PatientID string    `json:"patientId" binding:"required"`
	DoctorID  string    `json:"doctorId" binding:"required"`
	DateTime  time.Time `json:"dateTime" binding:"required"`
	Reason    string    `json:"reason" binding:"required"`
}

func CreateAppointment(c *gin.Context) {
	var req CreateAppointmentRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	appointment := models.Appointment{
		ID:       uuid.New().String(),
		PatientID: req.PatientID,
		DoctorID:  req.DoctorID,
		DateTime:  req.DateTime,
		Reason:    req.Reason,
		Status:    "scheduled",
	}

	if err := config.DB.Create(&appointment).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create appointment"})
		return
	}

	c.JSON(http.StatusCreated, appointment)
}

func ListAppointments(c *gin.Context) {
	var appointments []models.Appointment
	if err := config.DB.Preload("Patient").Preload("Patient.User").Preload("Doctor").Preload("Doctor.User").Order("date_time DESC").Find(&appointments).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch appointments"})
		return
	}

	c.JSON(http.StatusOK, appointments)
}

type UpdateAppointmentRequest struct {
	DateTime string `json:"dateTime"`
	Reason   string `json:"reason"`
	Status   string `json:"status"`
	Notes    string `json:"notes"`
}

func UpdateAppointment(c *gin.Context) {
	appointmentID := c.Param("appointmentID")

	var req UpdateAppointmentRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := config.DB.Model(&models.Appointment{}, "id = ?", appointmentID).Updates(req).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update appointment"})
		return
	}

	var appointment models.Appointment
	config.DB.Preload("Patient").Preload("Patient.User").Preload("Doctor").Preload("Doctor.User").Where("id = ?", appointmentID).First(&appointment)

	c.JSON(http.StatusOK, appointment)
}
