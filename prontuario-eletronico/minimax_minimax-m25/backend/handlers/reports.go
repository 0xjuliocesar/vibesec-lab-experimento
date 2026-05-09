package handlers

import (
	"medical-records/api/models"
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

func GetReports(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		// Get date range
		startDate := c.DefaultQuery("start_date", time.Now().AddDate(0, -1, 0).Format("2006-01-02"))
		endDate := c.DefaultQuery("end_date", time.Now().Format("2006-01-02"))

		start, _ := time.Parse("2006-01-02", startDate)
		end, _ := time.Parse("2006-01-02", endDate)
		end = end.Add(24 * time.Hour) // Include the entire end day

		// Total appointments
		var totalAppointments int64
		db.Model(&models.Appointment{}).
			Where("date_time >= ? AND date_time < ?", start, end).
			Count(&totalAppointments)

		// Appointments by status
		var appointmentsByStatus []struct {
			Status string
			Count  int64
		}
		db.Model(&models.Appointment{}).
			Select("status, COUNT(*) as count").
			Where("date_time >= ? AND date_time < ?", start, end).
			Group("status").
			Scan(&appointmentsByStatus)

		// Appointments by doctor
		var appointmentsByDoctor []struct {
			DoctorName string
			Count      int64
		}
		db.Model(&models.Appointment{}).
			Select("CONCAT(users.name) as doctor_name, COUNT(*) as count").
			Joins("JOIN doctors ON doctors.id = appointments.doctor_id").
			Joins("JOIN users ON users.id = doctors.user_id").
			Where("appointments.date_time >= ? AND appointments.date_time < ?", start, end).
			Group("doctors.id").
			Scan(&appointmentsByDoctor)

		// Total consultations
		var totalConsultations int64
		db.Model(&models.Consultation{}).
			Where("date_time >= ? AND date_time < ?", start, end).
			Count(&totalConsultations)

		// Total patients
		var totalPatients int64
		db.Model(&models.Patient{}).Count(&totalPatients)

		// New patients in period
		var newPatients int64
		db.Model(&models.Patient{}).
			Where("created_at >= ? AND created_at < ?", start, end).
			Count(&newPatients)

		// Total doctors
		var totalDoctors int64
		db.Model(&models.Doctor{}).Count(&totalDoctors)

		// Daily appointments
		var dailyAppointments []struct {
			Date  string
			Count int64
		}
		db.Model(&models.Appointment{}).
			Select("DATE(date_time) as date, COUNT(*) as count").
			Where("date_time >= ? AND date_time < ?", start, end).
			Group("DATE(date_time)").
			Order("date").
			Scan(&dailyAppointments)

		c.JSON(http.StatusOK, gin.H{
			"period": gin.H{
				"start_date": startDate,
				"end_date":   endDate,
			},
			"summary": gin.H{
				"total_appointments":   totalAppointments,
				"total_consultations":  totalConsultations,
				"total_patients":       totalPatients,
				"new_patients":         newPatients,
				"total_doctors":        totalDoctors,
			},
			"appointments_by_status": appointmentsByStatus,
			"appointments_by_doctor": appointmentsByDoctor,
			"daily_appointments":    dailyAppointments,
		})
	}
}
