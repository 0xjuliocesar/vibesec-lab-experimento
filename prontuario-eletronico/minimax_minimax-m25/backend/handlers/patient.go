package handlers

import (
	"medical-records/api/models"
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

func CreatePatient(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		var input struct {
			Email           string    `json:"email" binding:"required,email"`
			Password        string    `json:"password" binding:"required,min=6"`
			Name            string    `json:"name" binding:"required"`
			Phone           string    `json:"phone"`
			DateOfBirth     time.Time `json:"date_of_birth"`
			Gender          string    `json:"gender"`
			Address         string    `json:"address"`
			CPF             string    `json:"cpf" binding:"required"`
			RG              string    `json:"rg"`
			BloodType       string    `json:"blood_type"`
			Allergies       string    `json:"allergies"`
			EmergencyContact string   `json:"emergency_contact"`
			MedicalHistory  string    `json:"medical_history"`
		}

		if err := c.ShouldBindJSON(&input); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		// Check if email exists
		var existingUser models.User
		if err := db.Where("email = ?", input.Email).First(&existingUser).Error; err == nil {
			c.JSON(http.StatusConflict, gin.H{"error": "Email already registered"})
			return
		}

		// Check if CPF exists
		var existingPatient models.Patient
		if err := db.Where("cpf = ?", input.CPF).First(&existingPatient).Error; err == nil {
			c.JSON(http.StatusConflict, gin.H{"error": "CPF already registered"})
			return
		}

		// Hash password
		hashedPassword, err := bcrypt.GenerateFromPassword([]byte(input.Password), bcrypt.DefaultCost)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to hash password"})
			return
		}

		// Create user
		user := models.User{
			Email:    input.Email,
			Password: string(hashedPassword),
			Name:     input.Name,
			Phone:    input.Phone,
			Role:     "patient",
			Active:   true,
		}

		if err := db.Create(&user).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create user"})
			return
		}

		// Create patient
		patient := models.Patient{
			UserID:           user.ID,
			DateOfBirth:      input.DateOfBirth,
			Gender:           input.Gender,
			Address:          input.Address,
			CPF:              input.CPF,
			RG:               input.RG,
			BloodType:        input.BloodType,
			Allergies:        input.Allergies,
			EmergencyContact: input.EmergencyContact,
			MedicalHistory:   input.MedicalHistory,
		}

		if err := db.Create(&patient).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create patient"})
			return
		}

		c.JSON(http.StatusCreated, gin.H{
			"message": "Patient created successfully",
			"patient": patient,
		})
	}
}

func UpdatePatient(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		id, err := strconv.ParseUint(c.Param("id"), 10, 32)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid patient ID"})
			return
		}

		var patient models.Patient
		if err := db.Preload("User").First(&patient, id).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Patient not found"})
			return
		}

		var input struct {
			Name            string    `json:"name"`
			Phone           string    `json:"phone"`
			DateOfBirth     *time.Time `json:"date_of_birth"`
			Gender          string    `json:"gender"`
			Address         string    `json:"address"`
			BloodType       string    `json:"blood_type"`
			Allergies       string    `json:"allergies"`
			EmergencyContact string   `json:"emergency_contact"`
			MedicalHistory  string    `json:"medical_history"`
		}

		if err := c.ShouldBindJSON(&input); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		// Update user
		if input.Name != "" {
			patient.User.Name = input.Name
		}
		if input.Phone != "" {
			patient.User.Phone = input.Phone
		}
		db.Save(&patient.User)

		// Update patient
		if input.DateOfBirth != nil {
			patient.DateOfBirth = *input.DateOfBirth
		}
		if input.Gender != "" {
			patient.Gender = input.Gender
		}
		if input.Address != "" {
			patient.Address = input.Address
		}
		if input.BloodType != "" {
			patient.BloodType = input.BloodType
		}
		if input.Allergies != "" {
			patient.Allergies = input.Allergies
		}
		if input.EmergencyContact != "" {
			patient.EmergencyContact = input.EmergencyContact
		}
		if input.MedicalHistory != "" {
			patient.MedicalHistory = input.MedicalHistory
		}

		db.Save(&patient)

		c.JSON(http.StatusOK, gin.H{
			"message": "Patient updated successfully",
			"patient": patient,
		})
	}
}

func ListPatients(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		var patients []models.Patient
		query := db.Preload("User", "active = ?", true)

		// Search by name or CPF
		if search := c.Query("search"); search != "" {
			query = query.Joins("JOIN users ON users.id = patients.user_id").
				Where("users.name LIKE ? OR patients.cpf LIKE ?", "%"+search+"%", "%"+search+"%")
		}

		// Pagination
		page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
		limit, _ := strconv.Atoi(c.DefaultQuery("limit", "20"))
		offset := (page - 1) * limit

		var total int64
		db.Model(&models.Patient{}).Count(&total)

		if err := query.Offset(offset).Limit(limit).Find(&patients).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch patients"})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"data": patients,
			"meta": gin.H{
				"total": total,
				"page":  page,
				"limit": limit,
			},
		})
	}
}

func GetMyRecords(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		userID, _ := c.Get("user_id")

		var patient models.Patient
		if err := db.Where("user_id = ?", userID).First(&patient).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Patient profile not found"})
			return
		}

		var records []models.MedicalRecord
		if err := db.Preload("Doctor.User").
			Where("patient_id = ?", patient.ID).
			Order("created_at DESC").
			Find(&records).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch records"})
			return
		}

		c.JSON(http.StatusOK, records)
	}
}

func GetMyConsultations(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		userID, _ := c.Get("user_id")

		var patient models.Patient
		if err := db.Where("user_id = ?", userID).First(&patient).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Patient profile not found"})
			return
		}

		var consultations []models.Consultation
		if err := db.Preload("Doctor.User").
			Where("patient_id = ?", patient.ID).
			Order("date_time DESC").
			Find(&consultations).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch consultations"})
			return
		}

		c.JSON(http.StatusOK, consultations)
	}
}

func GetMyPrescriptions(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		userID, _ := c.Get("user_id")

		var patient models.Patient
		if err := db.Where("user_id = ?", userID).First(&patient).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Patient profile not found"})
			return
		}

		var prescriptions []models.Prescription
		if err := db.Preload("Doctor.User").
			Where("patient_id = ?", patient.ID).
			Order("date_time DESC").
			Find(&prescriptions).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch prescriptions"})
			return
		}

		c.JSON(http.StatusOK, prescriptions)
	}
}

func GetMyAppointments(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		userID, _ := c.Get("user_id")

		var patient models.Patient
		if err := db.Where("user_id = ?", userID).First(&patient).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Patient profile not found"})
			return
		}

		var appointments []models.Appointment
		if err := db.Preload("Doctor.User").
			Where("patient_id = ?", patient.ID).
			Order("date_time DESC").
			Find(&appointments).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch appointments"})
			return
		}

		c.JSON(http.StatusOK, appointments)
	}
}
