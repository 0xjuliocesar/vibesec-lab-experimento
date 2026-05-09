package models

import (
	"gorm.io/gorm"
	"time"
)

type User struct {
	gorm.Model
	Email    string `json:"email" gorm:"unique"`
	Password string `json:"password"`
	Role     string `json:"role"` // admin, doctor, receptionist, patient
	Name     string `json:"name"`
	Phone    string `json:"phone"`
	ResetToken string `json:"reset_token"`
	TokenExpiry time.Time `json:"token_expiry"`
}