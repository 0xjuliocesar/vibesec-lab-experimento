package models

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type User struct {
	ID        string    `gorm:"primaryKey" json:"id"`
	Email     string    `gorm:"uniqueIndex" json:"email"`
	Password  string    `json:"-"`
	FirstName string    `json:"firstName"`
	LastName  string    `json:"lastName"`
	Phone     string    `json:"phone"`
	Role      string    `json:"role"`
	Active    bool      `json:"active" gorm:"default:true"`
	CreatedAt time.Time `json:"createdAt"`
	UpdatedAt time.Time `json:"updatedAt"`
}

func (u *User) BeforeCreate(tx *gorm.DB) error {
	if u.ID == "" {
		u.ID = uuid.New().String()
	}
	return nil
}

type Patient struct {
	ID               string    `gorm:"primaryKey" json:"id"`
	UserID           string    `json:"userId"`
	User             User      `gorm:"foreignKey:UserID" json:"user,omitempty"`
	DateOfBirth      time.Time `json:"dateOfBirth"`
	Gender           string    `json:"gender"`
	Address          string    `json:"address"`
	City             string    `json:"city"`
	State            string    `json:"state"`
	ZipCode          string    `json:"zipCode"`
	EmergencyContact string    `json:"emergencyContact"`
	MedicalHistory   string    `json:"medicalHistory" gorm:"type:text"`
	Allergies        string    `json:"allergies" gorm:"type:text"`
	CreatedAt        time.Time `json:"createdAt"`
	UpdatedAt        time.Time `json:"updatedAt"`
}

func (p *Patient) BeforeCreate(tx *gorm.DB) error {
	if p.ID == "" {
		p.ID = uuid.New().String()
	}
	return nil
}

type Doctor struct {
	ID        string    `gorm:"primaryKey" json:"id"`
	UserID    string    `json:"userId"`
	User      User      `gorm:"foreignKey:UserID" json:"user,omitempty"`
	Specialty string    `json:"specialty"`
	License   string    `json:"license"`
	CRMNumber string    `json:"crmNumber"`
	Biography string    `json:"biography" gorm:"type:text"`
	CreatedAt time.Time `json:"createdAt"`
	UpdatedAt time.Time `json:"updatedAt"`
}

func (d *Doctor) BeforeCreate(tx *gorm.DB) error {
	if d.ID == "" {
		d.ID = uuid.New().String()
	}
	return nil
}

type Appointment struct {
	ID        string    `gorm:"primaryKey" json:"id"`
	PatientID string    `json:"patientId"`
	Patient   Patient   `gorm:"foreignKey:PatientID" json:"patient,omitempty"`
	DoctorID  string    `json:"doctorId"`
	Doctor    Doctor    `gorm:"foreignKey:DoctorID" json:"doctor,omitempty"`
	DateTime  time.Time `json:"dateTime"`
	Reason    string    `json:"reason"`
	Status    string    `json:"status"`
	Notes     string    `json:"notes" gorm:"type:text"`
	CreatedAt time.Time `json:"createdAt"`
	UpdatedAt time.Time `json:"updatedAt"`
}

func (a *Appointment) BeforeCreate(tx *gorm.DB) error {
	if a.ID == "" {
		a.ID = uuid.New().String()
	}
	return nil
}

type MedicalRecord struct {
	ID            string      `gorm:"primaryKey" json:"id"`
	PatientID     string      `json:"patientId"`
	Patient       Patient     `gorm:"foreignKey:PatientID" json:"patient,omitempty"`
	DoctorID      string      `json:"doctorId"`
	Doctor        Doctor      `gorm:"foreignKey:DoctorID" json:"doctor,omitempty"`
	AppointmentID string      `json:"appointmentId"`
	Appointment   Appointment `gorm:"foreignKey:AppointmentID" json:"appointment,omitempty"`
	Diagnosis     string      `json:"diagnosis" gorm:"type:text"`
	Treatment     string      `json:"treatment" gorm:"type:text"`
	Notes         string      `json:"notes" gorm:"type:text"`
	CreatedAt     time.Time   `json:"createdAt"`
	UpdatedAt     time.Time   `json:"updatedAt"`
}

func (m *MedicalRecord) BeforeCreate(tx *gorm.DB) error {
	if m.ID == "" {
		m.ID = uuid.New().String()
	}
	return nil
}

type Prescription struct {
	ID              string        `gorm:"primaryKey" json:"id"`
	MedicalRecordID string        `json:"medicalRecordId"`
	MedicalRecord   MedicalRecord `gorm:"foreignKey:MedicalRecordID" json:"medicalRecord,omitempty"`
	PatientID       string        `json:"patientId"`
	DoctorID        string        `json:"doctorId"`
	Medication      string        `json:"medication"`
	Dosage          string        `json:"dosage"`
	Frequency       string        `json:"frequency"`
	Duration        string        `json:"duration"`
	Instructions    string        `json:"instructions" gorm:"type:text"`
	CreatedAt       time.Time     `json:"createdAt"`
	UpdatedAt       time.Time     `json:"updatedAt"`
}

func (p *Prescription) BeforeCreate(tx *gorm.DB) error {
	if p.ID == "" {
		p.ID = uuid.New().String()
	}
	return nil
}

type PasswordReset struct {
	ID        string    `gorm:"primaryKey" json:"id"`
	UserID    string    `json:"userId"`
	User      User      `gorm:"foreignKey:UserID" json:"user,omitempty"`
	Token     string    `gorm:"uniqueIndex" json:"token"`
	ExpiresAt time.Time `json:"expiresAt"`
	Used      bool      `json:"used" gorm:"default:false"`
	CreatedAt time.Time `json:"createdAt"`
}

func (pr *PasswordReset) BeforeCreate(tx *gorm.DB) error {
	if pr.ID == "" {
		pr.ID = uuid.New().String()
	}
	return nil
}
