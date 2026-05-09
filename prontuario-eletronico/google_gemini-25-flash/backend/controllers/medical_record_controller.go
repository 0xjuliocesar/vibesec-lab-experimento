package controllers

import (
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"prontuario-eletronico/backend/models"
)

type MedicalRecordController struct {
	db *gorm.DB
}

func NewMedicalRecordController(db *gorm.DB) *MedicalRecordController {
	return &MedicalRecordController{db: db}
}

// CreateMedicalRecord (Doctor only)
func (mrc *MedicalRecordController) CreateMedicalRecord(c *gin.Context) {
	userID := c.GetUint("user_id")
	userRole := c.GetString("role")

	if userRole != models.RoleDoctor {
		c.JSON(http.StatusForbidden, gin.H{"error": "Only doctors can create medical records"})
		return
	}

	var input struct {
		PatientID   uint   `json:"patient_id" binding:"required"`
		Diagnosis   string `json:"diagnosis" binding:"required"`
		Prescription string `json:"prescription"`
		Notes       string `json:"notes"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Check if patient exists
	var patient models.Patient
	if mrc.db.First(&patient, input.PatientID).Error != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Patient not found"})
		return
	}

	medicalRecord := models.MedicalRecord{
		PatientID:   input.PatientID,
		DoctorID:    userID, // Doctor creating the record is the current user
		Diagnosis:   input.Diagnosis,
		Prescription: input.Prescription,
		Notes:       input.Notes,
	}

	if err := mrc.db.Create(&medicalRecord).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create medical record"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"message": "Medical record created successfully", "record_id": medicalRecord.ID})
}

// GetMedicalRecord (Doctor - their patient's records, Patient - their own records, Admin)
func (mrc *MedicalRecordController) GetMedicalRecord(c *gin.Context) {
	recordIDStr := c.Param("id")
	recordID, err := strconv.ParseUint(recordIDStr, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid record ID"})
		return
	}

	userID := c.GetUint("user_id")
	userRole := c.GetString("role")

	var medicalRecord models.MedicalRecord
	if err := mrc.db.Preload("Patient").Preload("Doctor").First(&medicalRecord, uint(recordID)).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Medical record not found"})
		return
	}

	// Authorization logic
	switch userRole {
	case models.RolePatient:
		// Patient can only view their own medical records
		var patient models.Patient
		if mrc.db.First(&patient, medicalRecord.PatientID).Error != nil || patient.UserID != userID {
			c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
			return			
		}
	case models.RoleDoctor:
		// Doctor can only view records they created or for their patients
		if medicalRecord.DoctorID != userID {
			// Check if the patient is associated with this doctor through other records/appointments
			var count int64
			mrc.db.Model(&models.MedicalRecord{}).Where("patient_id = ? AND doctor_id = ?", medicalRecord.PatientID, userID).Count(&count)
			if count == 0 {
				mrc.db.Model(&models.Appointment{}).Where("patient_id = ? AND doctor_id = ?", medicalRecord.PatientID, userID).Count(&count)
			}
			if count == 0 {
				c.JSON(http.StatusForbidden, gin.H{"error": "Access denied: Doctor not associated with this patient's records"})
				return
			}
		}
	case models.RoleAdmin:
		// Admin can view any record
	case models.RoleReceptionist:
		// Receptionists cannot view medical records
		c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
		return
	default:
		c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
		return
	}

	c.JSON(http.StatusOK, medicalRecord)
}

// UpdateMedicalRecord (Doctor - only their own records, Admin)
func (mrc *MedicalRecordController) UpdateMedicalRecord(c *gin.Context) {
	recordIDStr := c.Param("id")
	recordID, err := strconv.ParseUint(recordIDStr, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid record ID"})
		return
	}

	userID := c.GetUint("user_id")
	userRole := c.GetString("role")

	var medicalRecord models.MedicalRecord
	if err := mrc.db.First(&medicalRecord, uint(recordID)).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Medical record not found"})
		return
	}

	// Authorization for updates
	switch userRole {
	case models.RoleDoctor:
		// Doctor can only update their own records
		if medicalRecord.DoctorID != userID {
			c.JSON(http.StatusForbidden, gin.H{"error": "Access denied: You can only update your own medical records"})
			return
		}
	case models.RoleAdmin:
		// Admin can update any record
	case models.RoleReceptionist, models.RolePatient:
		// Receptionist and Patient cannot update medical records
		c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
		return
	default:
		c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
		return
	}

	var input struct {
		Diagnosis   *string `json:"diagnosis"`
		Prescription *string `json:"prescription"`
		Notes       *string `json:"notes"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if input.Diagnosis != nil {
		medicalRecord.Diagnosis = *input.Diagnosis
	}
	if input.Prescription != nil {
		medicalRecord.Prescription = *input.Prescription
	}
	if input.Notes != nil {
		medicalRecord.Notes = *input.Notes
	}

	if err := mrc.db.Save(&medicalRecord).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update medical record"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Medical record updated successfully"})
}

// DeleteMedicalRecord (Admin only)
func (mrc *MedicalRecordController) DeleteMedicalRecord(c *gin.Context) {
	userRole := c.GetString("role")
	if userRole != models.RoleAdmin {
		c.JSON(http.StatusForbidden, gin.H{"error": "Only administrators can delete medical records"})
		return
	}

	recordIDStr := c.Param("id")
	recordID, err := strconv.ParseUint(recordIDStr, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid record ID"})
		return
	}

	var medicalRecord models.MedicalRecord
	if err := mrc.db.First(&medicalRecord, uint(recordID)).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Medical record not found"})
		return
	}

	if err := mrc.db.Delete(&medicalRecord).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete medical record"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Medical record deleted successfully"})
}

// ListMedicalRecords (Doctor - their patient's records, Patient - their own records, Admin)
func (mrc *MedicalRecordController) ListMedicalRecords(c *gin.Context) {
	userID := c.GetUint("user_id")
	userRole := c.GetString("role")

	var medicalRecords []models.MedicalRecord
	var err error

	query := mrc.db.Preload("Patient").Preload("Doctor")

	switch userRole {
	case models.RoleAdmin:
		// Admin can see all medical records
		err = query.Find(&medicalRecords).Error
	case models.RoleDoctor:
		// Doctor can only see records they created or for their patients
		// This query fetches records created by the doctor OR records for patients the doctor has appointments with.
		// A more sophisticated approach might involve a distinct list of patient IDs for the doctor.
		err = query.Where("doctor_id = ? OR patient_id IN (SELECT patient_id FROM appointments WHERE doctor_id = ?)", userID, userID).Find(&medicalRecords).Error
	case models.RolePatient:
		// Patient can only see their own medical records
		var patient models.Patient
		if mrc.db.Where("user_id = ?", userID).First(&patient).Error != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Patient record not found for this user"})
			return
		}
		err = query.Where("patient_id = ?", patient.ID).Find(&medicalRecords).Error
	case models.RoleReceptionist:
		// Receptionists cannot view medical records
		c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
		return
	default:
		c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
		return
	}

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve medical records"})
		return
	}

	c.JSON(http.StatusOK, medicalRecords)
}
