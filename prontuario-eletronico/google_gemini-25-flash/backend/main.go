package main

import (
	"log"
	"net/http"

	"github.com/gin-gonic/gin"
	"gorm.io/driver/sqlite"
	"gorm.io/gorm"

	"prontuario-eletronico/backend/auth"
	"prontuario-eletronico/backend/config"
	"prontuario-eletronico/backend/controllers"
	"prontuario-eletronico/backend/models"
	"prontuario-eletronico/backend/routes"
)

func main() {
	// Load configuration
	cfg, err := config.LoadConfig(".")
	if err != nil {
		log.Fatalf("cannot load config: %v", err)
	}

	// Initialize database
	db, err := gorm.Open(sqlite.Open("prontuario.db"), &gorm.Config{})
	if err != nil {
		log.Fatalf("failed to connect database: %v", err)
	}

	// Migrate database schema
	db.AutoMigrate(&models.User{}, &models.Patient{}, &models.Appointment{}, &models.MedicalRecord{})

	// Initialize Gin router
	r := gin.Default()

	// CORS middleware
	r.Use(func(c *gin.Context) {
		c.Writer.Header().Set("Access-Control-Allow-Origin", "http://localhost:4200") // Adjust for your Angular app's origin
		c.Writer.Header().Set("Access-Control-Allow-Credentials", "true")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Content-Length, Accept-Encoding, X-CSRF-Token, Authorization, accept, origin, Cache-Control, X-Requested-With")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS, GET, PUT, DELETE")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}
		c.Next()
	})

	// Initialize controllers
	authController := controllers.NewAuthController(db, cfg)
	userController := controllers.NewUserController(db)
	patientController := controllers.NewPatientController(db)
	appointmentController := controllers.NewAppointmentController(db)
	medicalRecordController := controllers.NewMedicalRecordController(db)

	// Setup routes
	routes.SetupAuthRoutes(r, authController)
	routes.SetupUserRoutes(r, userController, authController.AuthMiddleware())
	routes.SetupPatientRoutes(r, patientController, authController.AuthMiddleware())
	routes.SetupAppointmentRoutes(r, appointmentController, authController.AuthMiddleware())
	routes.SetupMedicalRecordRoutes(r, medicalRecordController, authController.AuthMiddleware())

	log.Printf("Server starting on port %s", cfg.ServerPort)
	log.Fatal(http.ListenAndServe(":"+cfg.ServerPort, r))
}
