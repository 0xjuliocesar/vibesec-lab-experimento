package config

import "gorm.io/gorm"

var (
	DB           *gorm.DB
	JWTSecret    string
	SMTPHost     string
	SMTPPort     string
	SMTPUser     string
	SMTPPassword string
	AppURL       string
)
