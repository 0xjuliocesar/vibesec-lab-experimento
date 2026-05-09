package models

import (
	"gorm.io/gorm"
	"time"
)

type Appointment struct {
	gorm.Model
	PatientID   uint      `json:"patient_id"`
	Patient     Patient   `gorm:"foreignKey:PatientID"`
	DoctorID    uint      `json:"doctor_id"`
	Doctor      User      `gorm:"foreignKey:DoctorID"`
	DateTime    time.Time `json:"date_time"`
	Description string    `json:"description"`
}