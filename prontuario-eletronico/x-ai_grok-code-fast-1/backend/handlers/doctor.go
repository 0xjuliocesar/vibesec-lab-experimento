package handlers

import (
	"medical-records/database"
	"medical-records/models"
	"github.com/gin-gonic/gin"
	"net/http"
)

func DoctorGetPatients(c *gin.Context) {
	role := c.GetString("role")
	if role != "doctor" {
		c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
		return
	}

	userID := c.GetUint("user_id")
	var patients []models.Patient
	database.DB.Where("doctor_id = ?", userID).Find(&patients)
	c.JSON(http.StatusOK, patients)
}

func CreateMedicalRecord(c *gin.Context) {
	role := c.GetString("role")
	if role != "doctor" {
		c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
		return
	}

	var record models.MedicalRecord
	c.ShouldBindJSON(&record)
	record.DoctorID = c.GetUint("user_id")
	database.DB.Create(&record)
	c.JSON(http.StatusOK, record)
}

func GetMedicalRecords(c *gin.Context) {
	role := c.GetString("role")
	if role != "doctor" {
		c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
		return
	}

	patientID := c.Param("patient_id")
	var records []models.MedicalRecord
	database.DB.Where("patient_id = ? AND doctor_id = ?", patientID, c.GetUint("user_id")).Find(&records)
	c.JSON(http.StatusOK, records)
}