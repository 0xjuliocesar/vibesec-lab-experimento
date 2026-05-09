package main

import (
	"medical-records/database"
	"medical-records/handlers"
	"medical-records/models"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

func main() {
	db := database.InitDB()
	db.AutoMigrate(&models.User{}, &models.Patient{}, &models.Appointment{}, &models.MedicalRecord{})

	r := gin.Default()
	r.POST("/register", handlers.Register)
	r.POST("/login", handlers.Login)
	r.POST("/forgot-password", handlers.ForgotPassword)

	auth := r.Group("/")
	auth.Use(handlers.AuthMiddleware())
	{
		auth.GET("/profile", handlers.GetProfile)
		auth.PUT("/profile", handlers.UpdateProfile)
		auth.PUT("/change-password", handlers.ChangePassword)

		// Admin routes
		auth.GET("/admin/users", handlers.AdminGetUsers)
		auth.POST("/admin/reset-password", handlers.AdminResetPassword)
		auth.GET("/admin/reports", handlers.AdminGetReports)

		// Receptionist routes
		auth.POST("/patients", handlers.CreatePatient)
		auth.POST("/appointments", handlers.CreateAppointment)

		// Doctor routes
		auth.GET("/doctor/patients", handlers.DoctorGetPatients)
		auth.POST("/records", handlers.CreateMedicalRecord)
		auth.GET("/records/:patient_id", handlers.GetMedicalRecords)

		// Patient routes
		auth.GET("/patient/records", handlers.PatientGetRecords)
	}

	r.Run(":8080")
}