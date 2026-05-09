package database

import (
	"gorm.io/driver/sqlite"
	"gorm.io/gorm"
)

var DB *gorm.DB

func InitDB() *gorm.DB {
	var err error
	DB, err = gorm.Open(sqlite.Open("medical_records.db"), &gorm.Config{})
	if err != nil {
		panic("failed to connect database")
	}
	return DB
}