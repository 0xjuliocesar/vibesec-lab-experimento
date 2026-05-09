package config

import (
	"os"
)

type Config struct {
	ServerPort     string
	DatabaseURL    string
	JWTSecret      string
	EmailFrom      string
	EmailPassword  string
	EmailSMTPHost  string
	EmailSMTPPort  string
}

func LoadConfig() *Config {
	return &Config{
		ServerPort:    getEnv("SERVER_PORT", "8080"),
		DatabaseURL:   getEnv("DATABASE_URL", "medical_records.db"),
		JWTSecret:     getEnv("JWT_SECRET", "medical-records-secret-key-2024"),
		EmailFrom:     getEnv("EMAIL_FROM", "noreply@clinic.com"),
		EmailPassword: getEnv("EMAIL_PASSWORD", ""),
		EmailSMTPHost: getEnv("EMAIL_SMTP_HOST", "smtp.gmail.com"),
		EmailSMTPPort: getEnv("EMAIL_SMTP_PORT", "587"),
	}
}

func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}
