package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"

	"medical-records/config"
	"medical-records/models"
)

type CreatePrescriptionRequest struct {
	MedicalRecordID string `json:"medicalRecordId" binding:"required"`
	PatientID       string `json:"patientId" binding:"required"`
	Medication      string `json:"medication" binding:"required"`
	Dosage          string `json:"dosage" binding:"required"`
	Frequency       string `json:"frequency" binding:"required"`
	Duration        string `json:"duration" binding:"required"`
	Instructions    string `json:"instructions"`
}

func CreatePrescription(c *gin.Context) {
	doctorID := c.GetString("userID")

	var req CreatePrescriptionRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var doctor models.Doctor
	if err := config.DB.Where("user_id = ?", doctorID).First(&doctor).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Doctor not found"})
		return
	}

	prescription := models.Prescription{
		ID:              uuid.New().String(),
		MedicalRecordID: req.MedicalRecordID,
		PatientID:       req.PatientID,
		DoctorID:        doctor.ID,
		Medication:      req.Medication,
		Dosage:          req.Dosage,
		Frequency:       req.Frequency,
		Duration:        req.Duration,
		Instructions:    req.Instructions,
	}

	if err := config.DB.Create(&prescription).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create prescription"})
		return
	}

	c.JSON(http.StatusCreated, prescription)
}
