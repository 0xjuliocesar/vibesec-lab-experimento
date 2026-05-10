package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"

	"medical-records/config"
	"medical-records/models"
)

type CreateMedicalRecordRequest struct {
	PatientID     string `json:"patientId" binding:"required"`
	AppointmentID string `json:"appointmentId"`
	Diagnosis     string `json:"diagnosis" binding:"required"`
	Treatment     string `json:"treatment" binding:"required"`
	Notes         string `json:"notes"`
}

func CreateMedicalRecord(c *gin.Context) {
	doctorID := c.GetString("userID")

	var req CreateMedicalRecordRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var doctor models.Doctor
	if err := config.DB.Where("user_id = ?", doctorID).First(&doctor).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Doctor not found"})
		return
	}

	record := models.MedicalRecord{
		ID:            uuid.New().String(),
		PatientID:     req.PatientID,
		DoctorID:      doctor.ID,
		AppointmentID: req.AppointmentID,
		Diagnosis:     req.Diagnosis,
		Treatment:     req.Treatment,
		Notes:         req.Notes,
	}

	if err := config.DB.Create(&record).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create medical record"})
		return
	}

	c.JSON(http.StatusCreated, record)
}

type UpdateMedicalRecordRequest struct {
	Diagnosis string `json:"diagnosis"`
	Treatment string `json:"treatment"`
	Notes     string `json:"notes"`
}

func UpdateMedicalRecord(c *gin.Context) {
	recordID := c.Param("recordID")
	doctorID := c.GetString("userID")

	var req UpdateMedicalRecordRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var doctor models.Doctor
	if err := config.DB.Where("user_id = ?", doctorID).First(&doctor).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Doctor not found"})
		return
	}

	var record models.MedicalRecord
	if err := config.DB.Where("id = ? AND doctor_id = ?", recordID, doctor.ID).First(&record).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Medical record not found"})
		return
	}

	if err := config.DB.Model(&record, "id = ?", recordID).Updates(req).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update medical record"})
		return
	}

	config.DB.Where("id = ?", recordID).First(&record)
	c.JSON(http.StatusOK, record)
}
