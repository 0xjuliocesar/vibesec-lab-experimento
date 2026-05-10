package main

import (
	"fmt"
	"log"
	"os"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"

	"medical-records/config"
	"medical-records/handlers"
	"medical-records/middleware"
	"medical-records/models"
)

func main() {
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found")
	}

	dsn := fmt.Sprintf(
		"host=%s user=%s password=%s dbname=%s port=%s sslmode=disable",
		os.Getenv("DB_HOST"),
		os.Getenv("DB_USER"),
		os.Getenv("DB_PASSWORD"),
		os.Getenv("DB_NAME"),
		os.Getenv("DB_PORT"),
	)

	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}

	if err := db.AutoMigrate(
		&models.User{},
		&models.Patient{},
		&models.Doctor{},
		&models.Appointment{},
		&models.MedicalRecord{},
		&models.Prescription{},
		&models.PasswordReset{},
	); err != nil {
		log.Fatalf("Failed to migrate database: %v", err)
	}

	config.DB = db
	config.JWTSecret = os.Getenv("JWT_SECRET")
	config.SMTPHost = os.Getenv("SMTP_HOST")
	config.SMTPPort = os.Getenv("SMTP_PORT")
	config.SMTPUser = os.Getenv("SMTP_USER")
	config.SMTPPassword = os.Getenv("SMTP_PASSWORD")
	config.AppURL = os.Getenv("APP_URL")

	router := gin.Default()
	router.Use(middleware.CORSMiddleware())

	// Public routes
	router.POST("/api/auth/register", handlers.Register)
	router.POST("/api/auth/login", handlers.Login)
	router.POST("/api/auth/forgot-password", handlers.ForgotPassword)
	router.POST("/api/auth/reset-password", handlers.ResetPassword)

	// Protected routes
	protected := router.Group("/api")
	protected.Use(middleware.AuthMiddleware())
	{
		// User routes
		protected.GET("/users/profile", handlers.GetProfile)
		protected.PUT("/users/profile", handlers.UpdateProfile)
		protected.PUT("/users/change-password", handlers.ChangePassword)

		// Patient routes
		protected.GET("/patients/me", handlers.GetPatientProfile)
		protected.GET("/patients/records", handlers.GetPatientRecords)
		protected.GET("/patients/appointments", handlers.GetPatientAppointments)

		// Doctor routes
		doctor := protected.Group("/doctors")
		doctor.Use(middleware.RoleMiddleware("doctor"))
		{
			doctor.GET("/patients", handlers.GetDoctorPatients)
			doctor.GET("/patients/:patientID/records", handlers.GetDoctorPatientRecords)
			doctor.POST("/records", handlers.CreateMedicalRecord)
			doctor.PUT("/records/:recordID", handlers.UpdateMedicalRecord)
			doctor.POST("/prescriptions", handlers.CreatePrescription)
			doctor.GET("/appointments", handlers.GetDoctorAppointments)
		}

		// Receptionist routes
		receptionist := protected.Group("/receptionist")
		receptionist.Use(middleware.RoleMiddleware("receptionist"))
		{
			receptionist.POST("/patients", handlers.CreatePatient)
			receptionist.GET("/patients", handlers.ListPatients)
			receptionist.PUT("/patients/:patientID", handlers.UpdatePatient)
			receptionist.POST("/appointments", handlers.CreateAppointment)
			receptionist.GET("/appointments", handlers.ListAppointments)
			receptionist.PUT("/appointments/:appointmentID", handlers.UpdateAppointment)
		}

		// Admin routes
		admin := protected.Group("/admin")
		admin.Use(middleware.RoleMiddleware("admin"))
		{
			admin.POST("/doctors", handlers.CreateDoctor)
			admin.GET("/doctors", handlers.ListDoctors)
			admin.PUT("/doctors/:doctorID", handlers.UpdateDoctor)
			admin.DELETE("/doctors/:doctorID", handlers.DeleteDoctor)
			admin.GET("/users", handlers.ListUsers)
			admin.PUT("/users/:userID/reset-password", handlers.AdminResetPassword)
			admin.GET("/reports/appointments", handlers.GetAppointmentReport)
			admin.GET("/reports/doctors", handlers.GetDoctorReport)
		}
	}

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	if err := router.Run(":" + port); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}
