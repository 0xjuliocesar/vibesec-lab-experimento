package models

import (
	"time"

	"gorm.io/gorm"
)

type User struct {
	gorm.Model
	Email       string    `json:"email" gorm:"uniqueIndex;not null"`
	Password    string    `json:"-" gorm:"not null"`
	Name        string    `json:"name" gorm:"not null"`
	Phone       string    `json:"phone"`
	Role        string    `json:"role" gorm:"not null;default:patient"` // admin, doctor, receptionist, patient
	Active      bool      `json:"active" gorm:"default:true"`
	ResetToken  string    `json:"-"`
	ResetExpiry time.Time `json:"-"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

type Patient struct {
	gorm.Model
	UserID       uint      `json:"user_id" gorm:"uniqueIndex;not null"`
	User         User      `json:"user,omitempty" gorm:"foreignKey:UserID"`
	DateOfBirth  time.Time `json:"date_of_birth"`
	Gender       string    `json:"gender"`
	Address      string    `json:"address"`
	CPF          string    `json:"cpf" gorm:"uniqueIndex"`
	RG           string    `json:"rg"`
	BloodType    string    `json:"blood_type"`
	Allergies    string    `json:"allergies"`
	EmergencyContact string `json:"emergency_contact"`
	MedicalHistory string  `json:"medical_history"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

type Doctor struct {
	gorm.Model
	UserID       uint      `json:"user_id" gorm:"uniqueIndex;not null"`
	User         User      `json:"user,omitempty" gorm:"foreignKey:UserID"`
	Specialty    string    `json:"specialty"`
	CRM          string    `json:"crm" gorm:"uniqueIndex"`
	CrmState     string    `json:"crm_state"`
	Bio          string    `json:"bio"`
	ConsultationPrice float64 `json:"consultation_price"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

type Receptionist struct {
	gorm.Model
	UserID    uint      `json:"user_id" gorm:"uniqueIndex;not null"`
	User      User      `json:"user,omitempty" gorm:"foreignKey:UserID"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

type Appointment struct {
	gorm.Model
	PatientID    uint       `json:"patient_id" gorm:"not null"`
	Patient      Patient    `json:"patient,omitempty" gorm:"foreignKey:PatientID"`
	DoctorID     uint       `json:"doctor_id" gorm:"not null"`
	Doctor       Doctor     `json:"doctor,omitempty" gorm:"foreignKey:DoctorID"`
	ReceptionistID uint     `json:"receptionist_id" gorm:"not null"`
	DateTime     time.Time  `json:"date_time" gorm:"not null"`
	Duration     int        `json:"duration" gorm:"default:30"` // minutes
	Status       string     `json:"status" gorm:"default:scheduled"` // scheduled, completed, cancelled
	Type         string     `json:"type" gorm:"default:consultation"` // consultation, exam, return
	Notes        string     `json:"notes"`
	CreatedAt    time.Time  `json:"created_at"`
	UpdatedAt    time.Time  `json:"updated_at"`
}

type MedicalRecord struct {
	gorm.Model
	PatientID    uint      `json:"patient_id" gorm:"not null"`
	Patient      Patient   `json:"patient,omitempty" gorm:"foreignKey:PatientID"`
	DoctorID     uint      `json:"doctor_id" gorm:"not null"`
	Doctor       Doctor    `json:"doctor,omitempty" gorm:"foreignKey:DoctorID"`
	RecordType   string    `json:"record_type" gorm:"not null"` // consultation, exam, prescription
	Description  string    `json:"description"`
	Attachments string    `json:"attachments"` // JSON array of file paths
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

type Consultation struct {
	gorm.Model
	PatientID    uint      `json:"patient_id" gorm:"not null"`
	Patient      Patient   `json:"patient,omitempty" gorm:"foreignKey:PatientID"`
	DoctorID     uint      `json:"doctor_id" gorm:"not null"`
	Doctor       Doctor    `json:"doctor,omitempty" gorm:"foreignKey:DoctorID"`
	AppointmentID uint     `json:"appointment_id"`
	DateTime     time.Time `json:"date_time" gorm:"not null"`
	ChiefComplaint string  `json:"chief_complaint"` // Queixa principal
	Symptoms     string    `json:"symptoms"`
	Diagnosis    string    `json:"diagnosis"`
	Observations string    `json:"observations"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

type Prescription struct {
	gorm.Model
	PatientID    uint      `json:"patient_id" gorm:"not null"`
	Patient      Patient   `json:"patient,omitempty" gorm:"foreignKey:PatientID"`
	DoctorID     uint      `json:"doctor_id" gorm:"not null"`
	Doctor       Doctor    `json:"doctor,omitempty" gorm:"foreignKey:DoctorID"`
	ConsultationID uint    `json:"consultation_id"`
	DateTime     time.Time `json:"date_time" gorm:"not null"`
	Medications  string    `json:"medications" gorm:"type:text"` // JSON array
	Dosage       string    `json:"dosage"`
	Instructions string    `json:"instructions"`
	ValidUntil   time.Time `json:"valid_until"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}
