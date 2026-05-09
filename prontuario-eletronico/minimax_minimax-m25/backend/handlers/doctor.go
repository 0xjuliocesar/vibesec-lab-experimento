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

func ListDoctors(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		var doctors []models.Doctor
		query := db.Preload("User")

		// Filter by specialty
		if specialty := c.Query("specialty"); specialty != "" {
			query = query.Where("specialty = ?", specialty)
		}

		if err := query.Find(&doctors).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch doctors"})
			return
		}

		c.JSON(http.StatusOK, doctors)
	}
}

func CreateDoctor(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		var input struct {
			Email    string `json:"email" binding:"required,email"`
			Password string `json:"password" binding:"required,min=6"`
			Name     string `json:"name" binding:"required"`
			Phone    string `json:"phone"`
			Specialty string `json:"specialty" binding:"required"`
			CRM      string `json:"crm" binding:"required"`
			CrmState string `json:"crm_state"`
			Bio      string `json:"bio"`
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

		// Check if CRM exists
		var existingDoctor models.Doctor
		if err := db.Where("crm = ?", input.CRM).First(&existingDoctor).Error; err == nil {
			c.JSON(http.StatusConflict, gin.H{"error": "CRM already registered"})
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
			Role:     "doctor",
			Active:   true,
		}

		if err := db.Create(&user).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create user"})
			return
		}

		// Create doctor
		doctor := models.Doctor{
			UserID:    user.ID,
			Specialty: input.Specialty,
			CRM:       input.CRM,
			CrmState:  input.CrmState,
			Bio:       input.Bio,
		}

		if err := db.Create(&doctor).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create doctor"})
			return
		}

		c.JSON(http.StatusCreated, gin.H{
			"message": "Doctor created successfully",
			"doctor": doctor,
		})
	}
}

func UpdateDoctor(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		id, err := strconv.ParseUint(c.Param("id"), 10, 32)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid doctor ID"})
			return
		}

		var doctor models.Doctor
		if err := db.Preload("User").First(&doctor, id).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Doctor not found"})
			return
		}

		var input struct {
			Name      string  `json:"name"`
			Phone     string  `json:"phone"`
			Specialty string  `json:"specialty"`
			CRM       string  `json:"crm"`
			CrmState  string  `json:"crm_state"`
			Bio       string  `json:"bio"`
			Active    *bool   `json:"active"`
		}

		if err := c.ShouldBindJSON(&input); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		// Update user
		if input.Name != "" {
			doctor.User.Name = input.Name
		}
		if input.Phone != "" {
			doctor.User.Phone = input.Phone
		}
		if input.Active != nil {
			doctor.User.Active = *input.Active
		}
		db.Save(&doctor.User)

		// Update doctor
		if input.Specialty != "" {
			doctor.Specialty = input.Specialty
		}
		if input.CRM != "" {
			doctor.CRM = input.CRM
		}
		if input.CrmState != "" {
			doctor.CrmState = input.CrmState
		}
		if input.Bio != "" {
			doctor.Bio = input.Bio
		}

		db.Save(&doctor)

		c.JSON(http.StatusOK, gin.H{
			"message": "Doctor updated successfully",
			"doctor": doctor,
		})
	}
}

func DeleteDoctor(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		id, err := strconv.ParseUint(c.Param("id"), 10, 32)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid doctor ID"})
			return
		}

		var doctor models.Doctor
		if err := db.First(&doctor, id).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Doctor not found"})
			return
		}

		// Deactivate user instead of deleting
		doctor.User.Active = false
		db.Save(&doctor.User)

		c.JSON(http.StatusOK, gin.H{"message": "Doctor deactivated successfully"})
	}
}

func GetMyPatients(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		userID, _ := c.Get("user_id")

		var doctor models.Doctor
		if err := db.Where("user_id = ?", userID).First(&doctor).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Doctor profile not found"})
			return
		}

		var patients []models.Patient
		if err := db.Preload("User", "active = ?", true).
			Joins("JOIN appointments ON appointments.patient_id = patients.id").
			Where("appointments.doctor_id = ?", doctor.ID).
			Group("patients.id").
			Find(&patients).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch patients"})
			return
		}

		c.JSON(http.StatusOK, patients)
	}
}

func GetPatientDetails(db *gorm.DB) gin.HandlerFunc {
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

		c.JSON(http.StatusOK, patient)
	}
}

func GetDoctorAppointments(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		userID, _ := c.Get("user_id")

		var doctor models.Doctor
		if err := db.Where("user_id = ?", userID).First(&doctor).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Doctor profile not found"})
			return
		}

		var appointments []models.Appointment
		query := db.Preload("Patient.User").Preload("Doctor.User").Where("doctor_id = ?", doctor.ID)

		// Filter by date
		if date := c.Query("date"); date != "" {
			t, err := time.Parse("2006-01-02", date)
			if err == nil {
				startOfDay := t
				endOfDay := t.Add(24 * time.Hour)
				query = query.Where("date_time >= ? AND date_time < ?", startOfDay, endOfDay)
			}
		}

		// Filter by status
		if status := c.Query("status"); status != "" {
			query = query.Where("status = ?", status)
		}

		if err := query.Order("date_time ASC").Find(&appointments).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch appointments"})
			return
		}

		c.JSON(http.StatusOK, appointments)
	}
}
