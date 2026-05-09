package handlers

import (
	"medical-records/database"
	"medical-records/models"
	"github.com/gin-gonic/gin"
	"net/http"
)

func PatientGetRecords(c *gin.Context) {
	role := c.GetString("role")
	if role != "patient" {
		c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
		return
	}

	userID := c.GetUint("user_id")
	var records []models.MedicalRecord
	database.DB.Joins("JOIN patients ON medical_records.patient_id = patients.id").Where("patients.email = (SELECT email FROM users WHERE id = ?)", userID).Find(&records)
	c.JSON(http.StatusOK, records)
}