package handlers

import (
	"medical-records/database"
	"medical-records/models"
	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
	"net/http"
)

func AdminGetUsers(c *gin.Context) {
	role := c.GetString("role")
	if role != "admin" {
		c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
		return
	}

	var users []models.User
	database.DB.Find(&users)
	c.JSON(http.StatusOK, users)
}

func AdminResetPassword(c *gin.Context) {
	role := c.GetString("role")
	if role != "admin" {
		c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
		return
	}

	var input struct {
		UserID      uint   `json:"user_id"`
		NewPassword string `json:"new_password"`
	}
	c.ShouldBindJSON(&input)

	hashedPassword, _ := bcrypt.GenerateFromPassword([]byte(input.NewPassword), bcrypt.DefaultCost)
	database.DB.Model(&models.User{}).Where("id = ?", input.UserID).Update("password", string(hashedPassword))
	c.JSON(http.StatusOK, gin.H{"message": "Password reset"})
}

func AdminGetReports(c *gin.Context) {
	role := c.GetString("role")
	if role != "admin" {
		c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
		return
	}

	var count int64
	database.DB.Model(&models.Appointment{}).Count(&count)
	c.JSON(http.StatusOK, gin.H{"total_appointments": count})
}