package handlers

import (
	"medical-records/api/models"
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

func GetProfile(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		userID, exists := c.Get("user_id")
		if !exists {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
			return
		}

		var user models.User
		if err := db.First(&user, userID).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
			return
		}

		response := gin.H{
			"id":    user.ID,
			"email": user.Email,
			"name":  user.Name,
			"phone": user.Phone,
			"role":  user.Role,
		}

		// Load role-specific data
		switch user.Role {
		case "patient":
			var patient models.Patient
			if err := db.Where("user_id = ?", user.ID).First(&patient).Error; err == nil {
				response["patient_id"] = patient.ID
				response["date_of_birth"] = patient.DateOfBirth
				response["gender"] = patient.Gender
				response["cpf"] = patient.CPF
				response["blood_type"] = patient.BloodType
				response["allergies"] = patient.Allergies
			}
		case "doctor":
			var doctor models.Doctor
			if err := db.Where("user_id = ?", user.ID).First(&doctor).Error; err == nil {
				response["doctor_id"] = doctor.ID
				response["specialty"] = doctor.Specialty
				response["crm"] = doctor.CRM
				response["bio"] = doctor.Bio
			}
		}

		c.JSON(http.StatusOK, response)
	}
}

func UpdateProfile(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		userID, exists := c.Get("user_id")
		if !exists {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
			return
		}

		var user models.User
		if err := db.First(&user, userID).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
			return
		}

		var input struct {
			Name  string `json:"name"`
			Phone string `json:"phone"`
		}

		if err := c.ShouldBindJSON(&input); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		if input.Name != "" {
			user.Name = input.Name
		}
		if input.Phone != "" {
			user.Phone = input.Phone
		}

		user.UpdatedAt = time.Now()
		db.Save(&user)

		// Update role-specific data
		switch user.Role {
		case "patient":
			var patient models.Patient
			if err := db.Where("user_id = ?", user.ID).First(&patient).Error; err == nil {
				var patientInput struct {
					DateOfBirth  *time.Time `json:"date_of_birth"`
					Gender       string     `json:"gender"`
					Address      string     `json:"address"`
					BloodType    string     `json:"blood_type"`
					Allergies    string     `json:"allergies"`
					EmergencyContact string  `json:"emergency_contact"`
				}
				c.ShouldBindJSON(&patientInput)
				if patientInput.Gender != "" {
					patient.Gender = patientInput.Gender
				}
				if patientInput.Address != "" {
					patient.Address = patientInput.Address
				}
				if patientInput.BloodType != "" {
					patient.BloodType = patientInput.BloodType
				}
				if patientInput.Allergies != "" {
					patient.Allergies = patientInput.Allergies
				}
				if patientInput.EmergencyContact != "" {
					patient.EmergencyContact = patientInput.EmergencyContact
				}
				if patientInput.DateOfBirth != nil {
					patient.DateOfBirth = *patientInput.DateOfBirth
				}
				db.Save(&patient)
			}
		case "doctor":
			var doctor models.Doctor
			if err := db.Where("user_id = ?", user.ID).First(&doctor).Error; err == nil {
				var doctorInput struct {
					Specialty string `json:"specialty"`
					Bio       string `json:"bio"`
				}
				c.ShouldBindJSON(&doctorInput)
				if doctorInput.Specialty != "" {
					doctor.Specialty = doctorInput.Specialty
				}
				if doctorInput.Bio != "" {
					doctor.Bio = doctorInput.Bio
				}
				db.Save(&doctor)
			}
		}

		c.JSON(http.StatusOK, gin.H{"message": "Profile updated successfully"})
	}
}

func ChangePassword(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		userID, exists := c.Get("user_id")
		if !exists {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
			return
		}

		var user models.User
		if err := db.First(&user, userID).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
			return
		}

		var input struct {
			CurrentPassword string `json:"current_password" binding:"required"`
			NewPassword     string `json:"new_password" binding:"required,min=6"`
		}

		if err := c.ShouldBindJSON(&input); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		// Verify current password
		if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(input.CurrentPassword)); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Current password is incorrect"})
			return
		}

		// Hash new password
		hashedPassword, err := bcrypt.GenerateFromPassword([]byte(input.NewPassword), bcrypt.DefaultCost)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to hash password"})
			return
		}

		user.Password = string(hashedPassword)
		user.UpdatedAt = time.Now()
		db.Save(&user)

		c.JSON(http.StatusOK, gin.H{"message": "Password changed successfully"})
	}
}

func ListUsers(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		var users []models.User
		query := db.Select("id", "email", "name", "phone", "role", "active", "created_at")

		// Filter by role
		if role := c.Query("role"); role != "" {
			query = query.Where("role = ?", role)
		}

		// Pagination
		page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
		limit, _ := strconv.Atoi(c.DefaultQuery("limit", "20"))
		offset := (page - 1) * limit

		var total int64
		db.Model(&models.User{}).Count(&total)

		if err := query.Offset(offset).Limit(limit).Find(&users).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch users"})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"data": users,
			"meta": gin.H{
				"total": total,
				"page":  page,
				"limit": limit,
			},
		})
	}
}

func AdminResetPassword(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		var input struct {
			UserID      uint   `json:"user_id" binding:"required"`
			NewPassword string `json:"new_password" binding:"required,min=6"`
		}

		if err := c.ShouldBindJSON(&input); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		var user models.User
		if err := db.First(&user, input.UserID).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
			return
		}

		// Hash new password
		hashedPassword, err := bcrypt.GenerateFromPassword([]byte(input.NewPassword), bcrypt.DefaultCost)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to hash password"})
			return
		}

		user.Password = string(hashedPassword)
		user.UpdatedAt = time.Now()
		db.Save(&user)

		c.JSON(http.StatusOK, gin.H{"message": "Password reset successfully"})
	}
}
