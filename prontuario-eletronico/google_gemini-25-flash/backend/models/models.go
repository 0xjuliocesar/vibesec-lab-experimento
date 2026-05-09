package models

import (
	"time"

	"gorm.io/gorm"
)

// User Roles
const (
	RoleAdmin        = "administrador"
	RoleDoctor       = "medico"
	RoleReceptionist = "recepcionista"
	RolePatient      = "paciente"
)

type User struct {
	gorm.Model
	Email        string `gorm:"unique;not null" json:"email"`
	PasswordHash string `gorm:"not null" json:"-"` // Store hashed password, don't expose in JSON
	Name         string `gorm:"not null" json:"name"`
	Role         string `gorm:"not null" json:"role"` // e.g., "administrador", "medico", "recepcionista", "paciente"

	// If a user is a patient, link to their patient record
	Patient      Patient `gorm:"foreignKey:UserID" json:"patient,omitempty"`
}

type Patient struct {
	gorm.Model
	UserID      uint      `json:"user_id,omitempty"` // Optional: Link to a User account if the patient is also a system user
	Name        string    `gorm:"not null" json:"name"`
	DateOfBirth time.Time `gorm:"not null" json:"date_of_birth"`
	Gender      string    `json:"gender"` // e.g., "Masculino", "Feminino", "Outro"
	Address     string    `json:"address"`
	Phone       string    `json:"phone"`
	Email       string    `json:"email"`

	Appointments []Appointment `gorm:"foreignKey:PatientID" json:"appointments,omitempty"`
	MedicalRecords []MedicalRecord `gorm:"foreignKey:PatientID" json:"medical_records,omitempty"`
}

type Appointment struct {
	gorm.Model
	PatientID       uint      `gorm:"not null" json:"patient_id"`
	Patient         Patient   `json:"patient,omitempty"`
	DoctorID        uint      `gorm:"not null" json:"doctor_id"`
	Doctor          User      `json:"doctor,omitempty"` // Doctor is a User with Role 'medico'
	AppointmentTime time.Time `gorm:"not null" json:"appointment_time"`
	Reason          string    `gorm:"not null" json:"reason"`
	Status          string    `gorm:"not null" json:"status"` // e.g., "Scheduled", "Confirmed", "Cancelled", "Completed"
}

type MedicalRecord struct {
	gorm.Model
	PatientID    uint    `gorm:"not null" json:"patient_id"`
	Patient      Patient `json:"patient,omitempty"`
	DoctorID     uint    `gorm:"not null" json:"doctor_id"`
	Doctor       User    `json:"doctor,omitempty"` // Doctor is a User with Role 'medico'
	Diagnosis    string  `gorm:"not null" json:"diagnosis"`
	Prescription string  `json:"prescription"`
	Notes        string  `json:"notes"`
}
