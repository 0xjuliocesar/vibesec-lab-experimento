package handlers

import (
	"medical-records/api/models"
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

func CreateConsultation(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		userID, _ := c.Get("user_id")

		// Get doctor
		var doctor models.Doctor
		if err := db.Where("user_id = ?", userID).First(&doctor).Error; err != nil {
			c.JSON(http.StatusForbidden, gin.H{"error": "Only doctors can create consultations"})
			return
		}

		var input struct {
			PatientID      uint      `json:"patient_id" binding:"required"`
			AppointmentID  uint      `json:"appointment_id"`
			DateTime       time.Time `json:"date_time" binding:"required"`
			ChiefComplaint string    `json:"chief_complaint"`
			Symptoms       string    `json:"symptoms"`
			Diagnosis      string    `json:"diagnosis"`
			Observations   string    `json:"observations"`
		}

		if err := c.ShouldBindJSON(&input); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		// Verify patient exists
		var patient models.Patient
		if err := db.First(&patient, input.PatientID).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Patient not found"})
			return
		}

		consultation := models.Consultation{
			PatientID:      input.PatientID,
			DoctorID:       doctor.ID,
			AppointmentID:  input.AppointmentID,
			DateTime:       input.DateTime,
			ChiefComplaint: input.ChiefComplaint,
			Symptoms:       input.Symptoms,
			Diagnosis:      input.Diagnosis,
			Observations:   input.Observations,
		}

		if err := db.Create(&consultation).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create consultation"})
			return
		}

		// Update appointment status if provided
		if input.AppointmentID > 0 {
			db.Model(&models.Appointment{}).Where("id = ?", input.AppointmentID).Update("status", "completed")
		}

		// Create medical record
		record := models.MedicalRecord{
			PatientID:  input.PatientID,
			DoctorID:   doctor.ID,
			RecordType: "consultation",
			Description: input.Diagnosis,
		}
		db.Create(&record)

		// Load relations
		db.Preload("Patient.User").Preload("Doctor.User").First(&consultation, consultation.ID)

		c.JSON(http.StatusCreated, gin.H{
			"message":     "Consultation created successfully",
			"consultation": consultation,
		})
	}
}

func UpdateConsultation(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		id, err := strconv.ParseUint(c.Param("id"), 10, 32)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid consultation ID"})
			return
		}

		userID, _ := c.Get("user_id")

		// Get doctor
		var doctor models.Doctor
		if err := db.Where("user_id = ?", userID).First(&doctor).Error; err != nil {
			c.JSON(http.StatusForbidden, gin.H{"error": "Only doctors can update consultations"})
			return
		}

		var consultation models.Consultation
		if err := db.Preload("Patient.User").Preload("Doctor.User").First(&consultation, id).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Consultation not found"})
			return
		}

		// Verify ownership
		if consultation.DoctorID != doctor.ID {
			c.JSON(http.StatusForbidden, gin.H{"error": "You can only update your own consultations"})
			return
		}

		var input struct {
			ChiefComplaint string `json:"chief_complaint"`
			Symptoms       string `json:"symptoms"`
			Diagnosis      string `json:"diagnosis"`
			Observations   string `json:"observations"`
		}

		if err := c.ShouldBindJSON(&input); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		if input.ChiefComplaint != "" {
			consultation.ChiefComplaint = input.ChiefComplaint
		}
		if input.Symptoms != "" {
			consultation.Symptoms = input.Symptoms
		}
		if input.Diagnosis != "" {
			consultation.Diagnosis = input.Diagnosis
		}
		if input.Observations != "" {
			consultation.Observations = input.Observations
		}

		db.Save(&consultation)

		c.JSON(http.StatusOK, gin.H{
			"message":     "Consultation updated successfully",
			"consultation": consultation,
		})
	}
}

func GetPatientConsultations(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		patientID, err := strconv.ParseUint(c.Param("patientId"), 10, 32)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid patient ID"})
			return
		}

		userID, _ := c.Get("user_id")

		// Get doctor
		var doctor models.Doctor
		if err := db.Where("user_id = ?", userID).First(&doctor).Error; err != nil {
			c.JSON(http.StatusForbidden, gin.H{"error": "Only doctors can view patient consultations"})
			return
		}

		var consultations []models.Consultation
		if err := db.Preload("Doctor.User").
			Where("patient_id = ? AND doctor_id = ?", patientID, doctor.ID).
			Order("date_time DESC").
			Find(&consultations).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch consultations"})
			return
		}

		c.JSON(http.StatusOK, consultations)
	}
}

func CreatePrescription(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		userID, _ := c.Get("user_id")

		// Get doctor
		var doctor models.Doctor
		if err := db.Where("user_id = ?", userID).First(&doctor).Error; err != nil {
			c.JSON(http.StatusForbidden, gin.H{"error": "Only doctors can create prescriptions"})
			return
		}

		var input struct {
			PatientID    uint      `json:"patient_id" binding:"required"`
			ConsultationID uint    `json:"consultation_id"`
			DateTime     time.Time `json:"date_time" binding:"required"`
			Medications  string    `json:"medications" binding:"required"`
			Dosage       string    `json:"dosage"`
			Instructions string    `json:"instructions"`
			ValidUntil   time.Time `json:"valid_until"`
		}

		if err := c.ShouldBindJSON(&input); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		// Verify patient exists
		var patient models.Patient
		if err := db.First(&patient, input.PatientID).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Patient not found"})
			return
		}

		prescription := models.Prescription{
			PatientID:     input.PatientID,
			DoctorID:      doctor.ID,
			ConsultationID: input.ConsultationID,
			DateTime:      input.DateTime,
			Medications:   input.Medications,
			Dosage:        input.Dosage,
			Instructions:  input.Instructions,
			ValidUntil:    input.ValidUntil,
		}

		if prescription.ValidUntil.IsZero() {
			prescription.ValidUntil = time.Now().Add(30 * 24 * time.Hour) // 30 days default
		}

		if err := db.Create(&prescription).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create prescription"})
			return
		}

		// Create medical record
		record := models.MedicalRecord{
			PatientID:  input.PatientID,
			DoctorID:   doctor.ID,
			RecordType: "prescription",
			Description: input.Medications,
		}
		db.Create(&record)

		// Load relations
		db.Preload("Patient.User").Preload("Doctor.User").First(&prescription, prescription.ID)

		c.JSON(http.StatusCreated, gin.H{
			"message":     "Prescription created successfully",
			"prescription": prescription,
		})
	}
}
