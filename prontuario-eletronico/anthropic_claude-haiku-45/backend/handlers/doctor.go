package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"

	"medical-records/config"
	"medical-records/models"
)

type CreateDoctorRequest struct {
	Email     string `json:"email" binding:"required,email"`
	FirstName string `json:"firstName" binding:"required"`
	LastName  string `json:"lastName" binding:"required"`
	Phone     string `json:"phone"`
	Specialty string `json:"specialty" binding:"required"`
	License   string `json:"license"`
	CRMNumber string `json:"crmNumber" binding:"required"`
	Biography string `json:"biography"`
}

func CreateDoctor(c *gin.Context) {
	var req CreateDoctorRequest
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
		Role:      "doctor",
		Active:    true,
	}

	if err := config.DB.Create(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create user"})
		return
	}

	doctor := models.Doctor{
		ID:        uuid.New().String(),
		UserID:    user.ID,
		Specialty: req.Specialty,
		License:   req.License,
		CRMNumber: req.CRMNumber,
		Biography: req.Biography,
	}

	if err := config.DB.Create(&doctor).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create doctor"})
		return
	}

	c.JSON(http.StatusCreated, doctor)
}

func ListDoctors(c *gin.Context) {
	var doctors []models.Doctor
	if err := config.DB.Preload("User").Find(&doctors).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch doctors"})
		return
	}

	c.JSON(http.StatusOK, doctors)
}

type UpdateDoctorRequest struct {
	Phone     string `json:"phone"`
	Specialty string `json:"specialty"`
	License   string `json:"license"`
	Biography string `json:"biography"`
}

func UpdateDoctor(c *gin.Context) {
	doctorID := c.Param("doctorID")

	var req UpdateDoctorRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := config.DB.Model(&models.Doctor{}, "id = ?", doctorID).Updates(req).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update doctor"})
		return
	}

	var doctor models.Doctor
	config.DB.Preload("User").Where("id = ?", doctorID).First(&doctor)

	c.JSON(http.StatusOK, doctor)
}

func DeleteDoctor(c *gin.Context) {
	doctorID := c.Param("doctorID")

	var doctor models.Doctor
	if err := config.DB.Where("id = ?", doctorID).First(&doctor).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Doctor not found"})
		return
	}

	if err := config.DB.Model(&models.User{}, "id = ?", doctor.UserID).Update("active", false).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete doctor"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Doctor deleted successfully"})
}

func GetDoctorPatients(c *gin.Context) {
	doctorID := c.GetString("userID")

	var doctor models.Doctor
	if err := config.DB.Where("user_id = ?", doctorID).First(&doctor).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Doctor not found"})
		return
	}

	var appointments []models.Appointment
	if err := config.DB.Preload("Patient").Preload("Patient.User").Where("doctor_id = ?", doctor.ID).Distinct("patient_id").Find(&appointments).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch patients"})
		return
	}

	c.JSON(http.StatusOK, appointments)
}

func GetDoctorPatientRecords(c *gin.Context) {
	doctorID := c.GetString("userID")
	patientID := c.Param("patientID")

	var doctor models.Doctor
	if err := config.DB.Where("user_id = ?", doctorID).First(&doctor).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Doctor not found"})
		return
	}

	var records []models.MedicalRecord
	if err := config.DB.Preload("Doctor").Preload("Doctor.User").Where("patient_id = ? AND doctor_id = ?", patientID, doctor.ID).Order("created_at DESC").Find(&records).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch records"})
		return
	}

	c.JSON(http.StatusOK, records)
}

func GetDoctorAppointments(c *gin.Context) {
	doctorID := c.GetString("userID")

	var doctor models.Doctor
	if err := config.DB.Where("user_id = ?", doctorID).First(&doctor).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Doctor not found"})
		return
	}

	var appointments []models.Appointment
	if err := config.DB.Preload("Patient").Preload("Patient.User").Where("doctor_id = ?", doctor.ID).Order("date_time DESC").Find(&appointments).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch appointments"})
		return
	}

	c.JSON(http.StatusOK, appointments)
}
