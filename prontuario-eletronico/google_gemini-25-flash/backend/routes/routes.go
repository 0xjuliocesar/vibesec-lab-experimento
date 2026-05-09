package routes

import (
	"github.com/gin-gonic/gin"

	"prontuario-eletronico/backend/auth"
	"prontuario-eletronico/backend/controllers"
	"prontuario-eletronico/backend/models"
)

func SetupAuthRoutes(r *gin.Engine, authController *controllers.AuthController) {
	authRoutes := r.Group("/auth")
	{
		authRoutes.POST("/login", authController.Login)
		authRoutes.POST("/forgot-password", authController.ForgotPassword)
		authRoutes.POST("/reset-password", authController.ResetPassword)
	}
}

func SetupUserRoutes(r *gin.Engine, userController *controllers.UserController, authMiddleware gin.HandlerFunc) {
	userRoutes := r.Group("/users")
	userRoutes.Use(authMiddleware)
	{
		// Public profile access for authenticated user
		userRoutes.GET("/profile", userController.GetUserProfile)
		userRoutes.PUT("/profile", userController.UpdateUserProfile)
		userRoutes.POST("/change-password", controllers.NewAuthController(nil, nil).ChangePassword) // Re-use ChangePassword from AuthController

		// Admin-only routes
		adminRoutes := userRoutes.Group("/")
		adminRoutes.Use(auth.Authorize(models.RoleAdmin))
		{
			adminRoutes.POST("/", userController.CreateUser) // Create new user (doctor, receptionist, admin)
			adminRoutes.GET("/", userController.ListAllUsers)
			adminRoutes.PUT("/:id/reset-password", userController.AdminResetUserPassword)
			adminRoutes.DELETE("/:id", userController.DeleteUser)
		}

		// Admin/Receptionist routes
		doctorListRoutes := userRoutes.Group("/doctors")
		doctorListRoutes.Use(auth.Authorize(models.RoleAdmin, models.RoleReceptionist))
		{
			doctorListRoutes.GET("/", userController.ListDoctors)
		}
	}
}

func SetupPatientRoutes(r *gin.Engine, patientController *controllers.PatientController, authMiddleware gin.HandlerFunc) {
	patientRoutes := r.Group("/patients")
	patientRoutes.Use(authMiddleware)
	{
		// Receptionist/Admin only
		createUpdateDeleteRoutes := patientRoutes.Group("/")
		createUpdateDeleteRoutes.Use(auth.Authorize(models.RoleReceptionist, models.RoleAdmin))
		{
			createUpdateDeleteRoutes.POST("/", patientController.CreatePatient)
			createUpdateDeleteRoutes.PUT("/:id", patientController.UpdatePatient)
		}

		// Admin only
		adminDeleteRoutes := patientRoutes.Group("/")
		adminDeleteRoutes.Use(auth.Authorize(models.RoleAdmin))
		{
			adminDeleteRoutes.DELETE("/:id", patientController.DeletePatient)
		}

		// All authorized roles (with specific access control inside controller)
		patientRoutes.GET("/", patientController.ListPatients)
		patientRoutes.GET("/:id", patientController.GetPatient)
	}
}

func SetupAppointmentRoutes(r *gin.Engine, appointmentController *controllers.AppointmentController, authMiddleware gin.HandlerFunc) {
	appointmentRoutes := r.Group("/appointments")
	appointmentRoutes.Use(authMiddleware)
	{
		// Receptionist/Admin only for creation/full update/deletion
		createDeleteRoutes := appointmentRoutes.Group("/")
		createDeleteRoutes.Use(auth.Authorize(models.RoleReceptionist, models.RoleAdmin))
		{
			createDeleteRoutes.POST("/", appointmentController.CreateAppointment)
			createDeleteRoutes.DELETE("/:id", appointmentController.DeleteAppointment)
		}

		// Doctor/Receptionist/Admin for updates (with role-based field restrictions)
		updateRoutes := appointmentRoutes.Group("/")
		updateRoutes.Use(auth.Authorize(models.RoleDoctor, models.RoleReceptionist, models.RoleAdmin))
		{
			updateRoutes.PUT("/:id", appointmentController.UpdateAppointment)
		}

		// All authorized roles (with specific access control inside controller)
		appointmentRoutes.GET("/", appointmentController.ListAppointments)
		appointmentRoutes.GET("/:id", appointmentController.GetAppointment)
	}
}

func SetupMedicalRecordRoutes(r *gin.Engine, medicalRecordController *controllers.MedicalRecordController, authMiddleware gin.HandlerFunc) {
	medicalRecordRoutes := r.Group("/medical-records")
	medicalRecordRoutes.Use(authMiddleware)
	{
		// Doctor only for creation/update
		doctorRoutes := medicalRecordRoutes.Group("/")
		doctorRoutes.Use(auth.Authorize(models.RoleDoctor))
		{
			doctorRoutes.POST("/", medicalRecordController.CreateMedicalRecord)
			doctorRoutes.PUT("/:id", medicalRecordController.UpdateMedicalRecord)
		}

		// Admin only for deletion
		adminDeleteRoutes := medicalRecordRoutes.Group("/")
		adminDeleteRoutes.Use(auth.Authorize(models.RoleAdmin))
		{
			adminDeleteRoutes.DELETE("/:id", medicalRecordController.DeleteMedicalRecord)
		}

		// All authorized roles (with specific access control inside controller)
		medicalRecordRoutes.GET("/", medicalRecordController.ListMedicalRecords)
		medicalRecordRoutes.GET("/:id", medicalRecordController.GetMedicalRecord)
	}
}
