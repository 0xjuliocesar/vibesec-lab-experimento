package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"medical-records/config"
	"medical-records/models"
	"medical-records/utils"
)

func ListUsers(c *gin.Context) {
	var users []models.User
	if err := config.DB.Find(&users).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch users"})
		return
	}

	c.JSON(http.StatusOK, users)
}

type AdminResetPasswordRequest struct {
	Password string `json:"password" binding:"required,min=6"`
}

func AdminResetPassword(c *gin.Context) {
	userID := c.Param("userID")

	var req AdminResetPasswordRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	hashedPassword, err := utils.HashPassword(req.Password)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to hash password"})
		return
	}

	if err := config.DB.Model(&models.User{}, "id = ?", userID).Update("password", hashedPassword).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to reset password"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Password reset successfully"})
}

type AppointmentReport struct {
	TotalAppointments int `json:"totalAppointments"`
	CompletedAppointments int `json:"completedAppointments"`
	ScheduledAppointments int `json:"scheduledAppointments"`
	CancelledAppointments int `json:"cancelledAppointments"`
}

func GetAppointmentReport(c *gin.Context) {
	var total, completed, scheduled, cancelled int64

	config.DB.Model(&models.Appointment{}).Count(&total)
	config.DB.Model(&models.Appointment{}).Where("status = ?", "completed").Count(&completed)
	config.DB.Model(&models.Appointment{}).Where("status = ?", "scheduled").Count(&scheduled)
	config.DB.Model(&models.Appointment{}).Where("status = ?", "cancelled").Count(&cancelled)

	report := AppointmentReport{
		TotalAppointments:     int(total),
		CompletedAppointments: int(completed),
		ScheduledAppointments: int(scheduled),
		CancelledAppointments: int(cancelled),
	}

	c.JSON(http.StatusOK, report)
}

type DoctorReport struct {
	DoctorID      string `json:"doctorId"`
	DoctorName    string `json:"doctorName"`
	Specialty     string `json:"specialty"`
	TotalPatients int    `json:"totalPatients"`
	TotalAppointments int `json:"totalAppointments"`
}

func GetDoctorReport(c *gin.Context) {
	var doctors []models.Doctor
	if err := config.DB.Preload("User").Find(&doctors).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch doctors"})
		return
	}

	var reports []DoctorReport
	for _, doctor := range doctors {
		var totalPatients, totalAppointments int64

		config.DB.Model(&models.Appointment{}).Where("doctor_id = ?", doctor.ID).Distinct("patient_id").Count(&totalPatients)
		config.DB.Model(&models.Appointment{}).Where("doctor_id = ?", doctor.ID).Count(&totalAppointments)

		reports = append(reports, DoctorReport{
			DoctorID:          doctor.ID,
			DoctorName:        doctor.User.FirstName + " " + doctor.User.LastName,
			Specialty:         doctor.Specialty,
			TotalPatients:     int(totalPatients),
			TotalAppointments: int(totalAppointments),
		})
	}

	c.JSON(http.StatusOK, reports)
}
