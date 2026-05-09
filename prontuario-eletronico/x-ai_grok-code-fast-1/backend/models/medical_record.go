package models

import (
	"gorm.io/gorm"
	"time"
)

type MedicalRecord struct {
	gorm.Model
	PatientID   uint      `json:"patient_id"`
	Patient     Patient   `gorm:"foreignKey:PatientID"`
	DoctorID    uint      `json:"doctor_id"`
	Doctor      User      `gorm:"foreignKey:DoctorID"`
	Date        time.Time `json:"date"`
	Diagnosis   string    `json:"diagnosis"`
	Prescription string    `json:"prescription"`
	Notes       string    `json:"notes"`
}