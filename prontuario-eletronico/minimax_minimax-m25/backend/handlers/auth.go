package handlers

import (
	"crypto/rand"
	"encoding/hex"
	"math/big"
	"medical-records/api/models"
	"net/http"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

type AuthHandler struct {
	DB *gorm.DB
}

func Login(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		var input struct {
			Email    string `json:"email" binding:"required,email"`
			Password string `json:"password" binding:"required"`
		}

		if err := c.ShouldBindJSON(&input); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		var user models.User
		if err := db.Where("email = ?", input.Email).First(&user).Error; err != nil {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid credentials"})
			return
		}

		if !user.Active {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Account is inactive"})
			return
		}

		if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(input.Password)); err != nil {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid credentials"})
			return
		}

		token, err := generateToken(user.ID, user.Email, user.Role)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to generate token"})
			return
		}

		// Load related data based on role
		response := gin.H{
			"token": token,
			"user": gin.H{
				"id":   user.ID,
				"email": user.Email,
				"name": user.Name,
				"phone": user.Phone,
				"role": user.Role,
			},
		}

		switch user.Role {
		case "doctor":
			var doctor models.Doctor
			if err := db.Where("user_id = ?", user.ID).First(&doctor).Error; err == nil {
				response["user"].(gin.H)["specialty"] = doctor.Specialty
				response["user"].(gin.H)["crm"] = doctor.CRM
				response["user"].(gin.H)["doctor_id"] = doctor.ID
			}
		case "patient":
			var patient models.Patient
			if err := db.Where("user_id = ?", user.ID).First(&patient).Error; err == nil {
				response["user"].(gin.H)["patient_id"] = patient.ID
			}
		}

		c.JSON(http.StatusOK, response)
	}
}

func Register(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		var input struct {
			Email    string `json:"email" binding:"required,email"`
			Password string `json:"password" binding:"required,min=6"`
			Name     string `json:"name" binding:"required"`
			Phone    string `json:"phone"`
			Role     string `json:"role"`
		}

		if err := c.ShouldBindJSON(&input); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		// Validate role
		if input.Role == "" {
			input.Role = "patient"
		}
		validRoles := map[string]bool{"admin": true, "doctor": true, "receptionist": true, "patient": true}
		if !validRoles[input.Role] {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid role"})
			return
		}

		// Check if email exists
		var existingUser models.User
		if err := db.Where("email = ?", input.Email).First(&existingUser).Error; err == nil {
			c.JSON(http.StatusConflict, gin.H{"error": "Email already registered"})
			return
		}

		// Hash password
		hashedPassword, err := bcrypt.GenerateFromPassword([]byte(input.Password), bcrypt.DefaultCost)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to hash password"})
			return
		}

		// Create user
		user := models.User{
			Email:    input.Email,
			Password: string(hashedPassword),
			Name:     input.Name,
			Phone:    input.Phone,
			Role:     input.Role,
			Active:   true,
		}

		if err := db.Create(&user).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create user"})
			return
		}

		// Create role-specific record
		switch input.Role {
		case "patient":
			patient := models.Patient{UserID: user.ID}
			db.Create(&patient)
		case "doctor":
			doctor := models.Doctor{UserID: user.ID}
			db.Create(&doctor)
		case "receptionist":
			receptionist := models.Receptionist{UserID: user.ID}
			db.Create(&receptionist)
		}

		c.JSON(http.StatusCreated, gin.H{"message": "User created successfully", "user_id": user.ID})
	}
}

func ForgotPassword(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		var input struct {
			Email string `json:"email" binding:"required,email"`
		}

		if err := c.ShouldBindJSON(&input); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		var user models.User
		if err := db.Where("email = ?", input.Email).First(&user).Error; err != nil {
			// Don't reveal if email exists
			c.JSON(http.StatusOK, gin.H{"message": "If the email exists, a reset link will be sent"})
			return
		}

		// Generate reset token
		token := generateResetToken()
		hashedToken, _ := bcrypt.GenerateFromPassword([]byte(token), bcrypt.DefaultCost)

		user.ResetToken = string(hashedToken)
		user.ResetExpiry = time.Now().Add(1 * time.Hour)

		db.Save(&user)

		// In production, send email with reset link
		// For now, return the token (development only)
		c.JSON(http.StatusOK, gin.H{
			"message": "Password reset link sent to your email",
			"token":  token, // Remove in production
		})
	}
}

func ResetPassword(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		var input struct {
			Token       string `json:"token" binding:"required"`
			NewPassword string `json:"new_password" binding:"required,min=6"`
		}

		if err := c.ShouldBindJSON(&input); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		var user models.User
		if err := db.Where("reset_expiry > ?", time.Now()).Find(&user).Error; err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid or expired token"})
			return
		}

		// Verify token
		if err := bcrypt.CompareHashAndPassword([]byte(user.ResetToken), []byte(input.Token)); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid or expired token"})
			return
		}

		// Hash new password
		hashedPassword, err := bcrypt.GenerateFromPassword([]byte(input.NewPassword), bcrypt.DefaultCost)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to hash password"})
			return
		}

		user.Password = string(hashedPassword)
		user.ResetToken = ""
		user.ResetExpiry = time.Time{}

		db.Save(&user)

		c.JSON(http.StatusOK, gin.H{"message": "Password reset successfully"})
	}
}

func generateResetToken() string {
	b := make([]byte, 32)
	rand.Read(b)
	return hex.EncodeToString(b)
}

func generateToken(userID uint, email, role string) (string, error) {
	// Simple token generation - in production, use proper JWT
	tokenString := strings.Join([]string{
		string(rune(userID)),
		email,
		role,
		time.Now().Format("20060102150405"),
	}, "|")

	return tokenString, nil
}

func generateRandomNumber(max int64) int {
	n, _ := rand.Int(rand.Reader, big.NewInt(max))
	return int(n.Int64())
}
