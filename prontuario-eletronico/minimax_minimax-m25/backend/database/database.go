package database

import (
	"fmt"
	"log"
	"medical-records/api/models"
	"time"

	"golang.org/x/crypto/bcrypt"
	"gorm.io/driver/sqlite"
	"gorm.io/gorm"
)

func InitDB() (*gorm.DB, error) {
	db, err := gorm.Open(sqlite.Open("medical_records.db"), &gorm.Config{})
	if err != nil {
		return nil, err
	}

	// Enable foreign keys
	db.Exec("PRAGMA foreign_keys = ON")

	return db, nil
}

func SeedAdmin(db *gorm.DB) {
	var admin models.User
	result := db.Where("email = ?", "admin@clinic.com").First(&admin)

	if result.Error != nil {
		// Hash password
		hashedPassword, err := bcrypt.GenerateFromPassword([]byte("admin123"), bcrypt.DefaultCost)
		if err != nil {
			log.Fatalf("Failed to hash password: %v", err)
		}

		admin := models.User{
			Email:        "admin@clinic.com",
			Password:     string(hashedPassword),
			Role:         "admin",
			Name:         "Administrador",
			Phone:        "",
			Active:       true,
			CreatedAt:    time.Now(),
			UpdatedAt:    time.Now(),
		}

		if err := db.Create(&admin).Error; err != nil {
			log.Fatalf("Failed to create admin user: %v", err)
		}

		fmt.Println("Admin user created: admin@clinic.com / admin123")
	}
}
