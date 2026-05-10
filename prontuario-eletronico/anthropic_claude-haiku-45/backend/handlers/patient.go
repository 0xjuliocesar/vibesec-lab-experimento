package handlers

import (
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"

	"medical-records/config"
	"medical-records/models"
)

type CreatePatientRequest struct {
	Email            string    `json:"email" binding:"required,email"`
	FirstName        string    `json:"firstName" binding:"required"`
	LastName         string    `json:"lastName" binding:"required"`
	Phone            string    `json:"phone"`
	DateOfBirth      time.Time `json:"dateOfBirth" binding:"required"`
	Gender           string    `json:"gender"`
	Address          string    `json:"address"`
	City             string    `json:"city"`
	State            string    `json:"state"`
	ZipCode          string    `json:"zipCode"`
	EmergencyContact string    `json:"emergencyContact"`
	MedicalHistory   string    `json:"medicalHistory"`
	Allergies        string    `json:"allergies"`
}

func CreatePatient(c *gin.Context) {
	var req CreatePatientRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var existingUser models.User
	if err := config.DB.Where("email = ?", req.Email).First(&existingUser).Error; err == nil {
		c.JSON(http.StatusConflict, gin.H{"error": "Email already registered"})
		return
	}

	user := models.User{
		ID:        uuid.New().String(),
		Email:     req.Email,
		Password:  "",
		FirstName: req.FirstName,
		LastName:  req.LastName,
		Phone:     req.Phone,
		Role:      "patient",
		Active:    true,
	}

	if err := config.DB.Create(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create user"})
		return
	}

	patient := models.Patient{
		ID:               uuid.New().String(),
		UserID:           user.ID,
		DateOfBirth:      req.DateOfBirth,
		Gender:           req.Gender,
		Address:          req.Address,
		City:             req.City,
		State:            req.State,
		ZipCode:          req.ZipCode,
		EmergencyContact: req.EmergencyContact,
		MedicalHistory:   req.MedicalHistory,
		Allergies:        req.Allergies,
	}

	if err := config.DB.Create(&patient).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create patient"})
		return
	}

	c.JSON(http.StatusCreated, patient)
}

func ListPatients(c *gin.Context) {
	var patients []models.Patient
	if err := config.DB.Preload("User").Find(&patients).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch patients"})
		return
	}

	c.JSON(http.StatusOK, patients)
}

type UpdatePatientRequest struct {
	Phone            string `json:"phone"`
	Address          string `json:"address"`
	City             string `json:"city"`
	State            string `json:"state"`
	ZipCode          string `json:"zipCode"`
	EmergencyContact string `json:"emergencyContact"`
	MedicalHistory   string `json:"medicalHistory"`
	Allergies        string `json:"allergies"`
}

func UpdatePatient(c *gin.Context) {
	patientID := c.Param("patientID")

	var req UpdatePatientRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := config.DB.Model(&models.Patient{}, "id = ?", patientID).Updates(req).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update patient"})
		return
	}

	var patient models.Patient
	config.DB.Preload("User").Where("id = ?", patientID).First(&patient)

	c.JSON(http.StatusOK, patient)
}

func GetPatientProfile(c *gin.Context) {
	userID := c.GetString("userID")

	var patient models.Patient
	if err := config.DB.Preload("User").Where("user_id = ?", userID).First(&patient).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Patient profile not found"})
		return
	}

	c.JSON(http.StatusOK, patient)
}

func GetPatientRecords(c *gin.Context) {
	userID := c.GetString("userID")

	var patient models.Patient
	if err := config.DB.Where("user_id = ?", userID).First(&patient).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Patient not found"})
		return
	}

	var records []models.MedicalRecord
	if err := config.DB.Preload("Doctor").Preload("Doctor.User").Where("patient_id = ?", patient.ID).Order("created_at DESC").Find(&records).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch records"})
		return
	}

	c.JSON(http.StatusOK, records)
}

func GetPatientAppointments(c *gin.Context) {
	userID := c.GetString("userID")

	var patient models.Patient
	if err := config.DB.Where("user_id = ?", userID).First(&patient).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Patient not found"})
		return
	}

	var appointments []models.Appointment
	if err := config.DB.Preload("Doctor").Preload("Doctor.User").Where("patient_id = ?", patient.ID).Order("date_time DESC").Find(&appointments).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch appointments"})
		return
	}

	c.JSON(http.StatusOK, appointments)
}
