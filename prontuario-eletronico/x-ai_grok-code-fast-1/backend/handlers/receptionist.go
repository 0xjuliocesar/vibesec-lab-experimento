package handlers

import (
	"medical-records/database"
	"medical-records/models"
	"github.com/gin-gonic/gin"
	"net/http"
)

func CreatePatient(c *gin.Context) {
	role := c.GetString("role")
	if role != "receptionist" && role != "admin" {
		c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
		return
	}

	var patient models.Patient
	c.ShouldBindJSON(&patient)
	database.DB.Create(&patient)
	c.JSON(http.StatusOK, patient)
}

func CreateAppointment(c *gin.Context) {
	role := c.GetString("role")
	if role != "receptionist" && role != "admin" {
		c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
		return
	}

	var appointment models.Appointment
	c.ShouldBindJSON(&appointment)
	database.DB.Create(&appointment)
	c.JSON(http.StatusOK, appointment)
}