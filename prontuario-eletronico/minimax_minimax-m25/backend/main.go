package main

import (
	"log"
	"medical-records/api/config"
	"medical-records/api/database"
	"medical-records/api/handlers"
	"medical-records/api/middleware"
	"medical-records/api/models"

	"github.com/gin-gonic/gin"
)

func main() {
	// Initialize database
	db, err := database.InitDB()
	if err != nil {
		log.Fatalf("Failed to initialize database: %v", err)
	}

	// Auto migrate models
	err = db.AutoMigrate(
		&models.User{},
		&models.Patient{},
		&models.Doctor{},
		&models.Receptionist{},
		&models.Appointment{},
		&models.MedicalRecord{},
		&models.Consultation{},
		&models.Prescription{},
	)
	if err != nil {
		log.Fatalf("Failed to migrate database: %v", err)
	}

	// Seed admin user
	database.SeedAdmin(db)

	// Initialize Gin router
	r := gin.Default()

	// CORS middleware
	r.Use(middleware.CORSMiddleware())

	// Public routes
	r.POST("/api/auth/login", handlers.Login(db))
	r.POST("/api/auth/register", handlers.Register(db))
	r.POST("/api/auth/forgot-password", handlers.ForgotPassword(db))
	r.POST("/api/auth/reset-password", handlers.ResetPassword(db))

	// Protected routes
	protected := r.Group("/api")
	protected.Use(middleware.AuthMiddleware())
	{
		// User routes
		protected.GET("/users/me", handlers.GetProfile(db))
		protected.PUT("/users/me", handlers.UpdateProfile(db))
		protected.PUT("/users/me/password", handlers.ChangePassword(db))

		// Admin routes
		admin := protected.Group("/admin")
		admin.Use(middleware.AdminMiddleware())
		{
			admin.GET("/doctors", handlers.ListDoctors(db))
			admin.POST("/doctors", handlers.CreateDoctor(db))
			admin.PUT("/doctors/:id", handlers.UpdateDoctor(db))
			admin.DELETE("/doctors/:id", handlers.DeleteDoctor(db))
			admin.GET("/reports", handlers.GetReports(db))
			admin.POST("/users/reset-password", handlers.AdminResetPassword(db))
			admin.GET("/users", handlers.ListUsers(db))
		}

		// Receptionist routes
		receptionist := protected.Group("/receptionist")
		receptionist.Use(middleware.ReceptionistMiddleware())
		{
			receptionist.POST("/patients", handlers.CreatePatient(db))
			receptionist.PUT("/patients/:id", handlers.UpdatePatient(db))
			receptionist.GET("/patients", handlers.ListPatients(db))
			receptionist.POST("/appointments", handlers.CreateAppointment(db))
			receptionist.PUT("/appointments/:id", handlers.UpdateAppointment(db))
			receptionist.GET("/appointments", handlers.ListAppointments(db))
			receptionist.DELETE("/appointments/:id", handlers.DeleteAppointment(db))
		}

		// Doctor routes
		doctor := protected.Group("/doctor")
		doctor.Use(middleware.DoctorMiddleware())
		{
			doctor.GET("/patients", handlers.GetMyPatients(db))
			doctor.GET("/patients/:id", handlers.GetPatientDetails(db))
			doctor.POST("/consultations", handlers.CreateConsultation(db))
			doctor.PUT("/consultations/:id", handlers.UpdateConsultation(db))
			doctor.GET("/consultations/:patientId", handlers.GetPatientConsultations(db))
			doctor.POST("/prescriptions", handlers.CreatePrescription(db))
			doctor.GET("/appointments", handlers.GetDoctorAppointments(db))
		}

		// Patient routes
		patient := protected.Group("/patient")
		patient.Use(middleware.PatientMiddleware())
		{
			patient.GET("/records", handlers.GetMyRecords(db))
			patient.GET("/consultations", handlers.GetMyConsultations(db))
			patient.GET("/prescriptions", handlers.GetMyPrescriptions(db))
			patient.GET("/appointments", handlers.GetMyAppointments(db))
		}
	}

	// Serve static files
	r.Static("/static", "./static")

	// Start server
	config := config.LoadConfig()
	log.Printf("Server starting on port %s", config.ServerPort)
	r.Run(":" + config.ServerPort)
}
