package models

import "gorm.io/gorm"

type Patient struct {
	gorm.Model
	Name     string `json:"name"`
	Email    string `json:"email"`
	Phone    string `json:"phone"`
	Address  string `json:"address"`
	DoctorID uint   `json:"doctor_id"`
	Doctor   User   `gorm:"foreignKey:DoctorID"`
}