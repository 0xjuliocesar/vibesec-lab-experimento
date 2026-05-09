package handlers

import (
	"medical-records/api/models"
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

func CreateAppointment(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		userID, _ := c.Get("user_id")

		// Get receptionist
		var receptionist models.Receptionist
		if err := db.Where("user_id = ?", userID).First(&receptionist).Error; err != nil {
			c.JSON(http.StatusForbidden, gin.H{"error": "Only receptionists can create appointments"})
			return
		}

		var input struct {
			PatientID  uint      `json:"patient_id" binding:"required"`
			DoctorID   uint      `json:"doctor_id" binding:"required"`
			DateTime   time.Time `json:"date_time" binding:"required"`
			Duration   int       `json:"duration"`
			Type       string    `json:"type"`
			Notes      string    `json:"notes"`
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

		// Verify doctor exists
		var doctor models.Doctor
		if err := db.First(&doctor, input.DoctorID).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Doctor not found"})
			return
		}

		// Check for conflicting appointments
		var existingAppointment models.Appointment
		endTime := input.DateTime.Add(time.Duration(input.Duration) * time.Minute)
		if err := db.Where("doctor_id = ? AND status != 'cancelled' AND ((date_time <= ? AND date_time + interval(duration, 'minute') > ?) OR (date_time < ? AND date_time + interval(duration, 'minute') >= ?))",
			input.DoctorID, input.DateTime, input.DateTime, endTime, endTime).First(&existingAppointment).Error; err == nil {
			c.JSON(http.StatusConflict, gin.H{"error": "Doctor has a conflicting appointment"})
			return
		}

		appointment := models.Appointment{
			PatientID:     input.PatientID,
			DoctorID:      input.DoctorID,
			ReceptionistID: receptionist.ID,
			DateTime:      input.DateTime,
			Duration:      input.Duration,
			Type:          input.Type,
			Notes:         input.Notes,
			Status:        "scheduled",
		}

		if appointment.Duration == 0 {
			appointment.Duration = 30
		}
		if appointment.Type == "" {
			appointment.Type = "consultation"
		}

		if err := db.Create(&appointment).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create appointment"})
			return
		}

		// Load relations
		db.Preload("Patient.User").Preload("Doctor.User").First(&appointment, appointment.ID)

		c.JSON(http.StatusCreated, gin.H{
			"message":    "Appointment created successfully",
			"appointment": appointment,
		})
	}
}

func UpdateAppointment(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		id, err := strconv.ParseUint(c.Param("id"), 10, 32)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid appointment ID"})
			return
		}

		var appointment models.Appointment
		if err := db.Preload("Patient.User").Preload("Doctor.User").First(&appointment, id).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Appointment not found"})
			return
		}

		var input struct {
			DateTime *time.Time `json:"date_time"`
			Duration int        `json:"duration"`
			Status   string     `json:"status"`
			Type     string     `json:"type"`
			Notes    string     `json:"notes"`
		}

		if err := c.ShouldBindJSON(&input); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		if input.DateTime != nil {
			appointment.DateTime = *input.DateTime
		}
		if input.Duration > 0 {
			appointment.Duration = input.Duration
		}
		if input.Status != "" {
			appointment.Status = input.Status
		}
		if input.Type != "" {
			appointment.Type = input.Type
		}
		if input.Notes != "" {
			appointment.Notes = input.Notes
		}

		db.Save(&appointment)

		c.JSON(http.StatusOK, gin.H{
			"message":    "Appointment updated successfully",
			"appointment": appointment,
		})
	}
}

func DeleteAppointment(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		id, err := strconv.ParseUint(c.Param("id"), 10, 32)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid appointment ID"})
			return
		}

		var appointment models.Appointment
		if err := db.First(&appointment, id).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Appointment not found"})
			return
		}

		// Soft delete - mark as cancelled
		appointment.Status = "cancelled"
		db.Save(&appointment)

		c.JSON(http.StatusOK, gin.H{"message": "Appointment cancelled successfully"})
	}
}

func ListAppointments(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		var appointments []models.Appointment
		query := db.Preload("Patient.User").Preload("Doctor.User")

		// Filters
		if patientID := c.Query("patient_id"); patientID != "" {
			query = query.Where("patient_id = ?", patientID)
		}
		if doctorID := c.Query("doctor_id"); doctorID != "" {
			query = query.Where("doctor_id = ?", doctorID)
		}
		if status := c.Query("status"); status != "" {
			query = query.Where("status = ?", status)
		}
		if date := c.Query("date"); date != "" {
			t, err := time.Parse("2006-01-02", date)
			if err == nil {
				startOfDay := t
				endOfDay := t.Add(24 * time.Hour)
				query = query.Where("date_time >= ? AND date_time < ?", startOfDay, endOfDay)
			}
		}

		// Pagination
		page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
		limit, _ := strconv.Atoi(c.DefaultQuery("limit", "20"))
		offset := (page - 1) * limit

		if err := query.Offset(offset).Limit(limit).Order("date_time ASC").Find(&appointments).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch appointments"})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"data": appointments,
			"meta": gin.H{
				"page":  page,
				"limit": limit,
			},
		})
	}
}
