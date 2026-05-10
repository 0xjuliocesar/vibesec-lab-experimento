package utils

import (
	"fmt"
	"net/smtp"

	"medical-records/config"
)

func SendEmail(to, subject, body string) error {
	auth := smtp.PlainAuth("", config.SMTPUser, config.SMTPPassword, config.SMTPHost)

	message := fmt.Sprintf(
		"From: %s\r\nTo: %s\r\nSubject: %s\r\n\r\n%s",
		config.SMTPUser,
		to,
		subject,
		body,
	)

	return smtp.SendMail(
		fmt.Sprintf("%s:%s", config.SMTPHost, config.SMTPPort),
		auth,
		config.SMTPUser,
		[]string{to},
		[]byte(message),
	)
}
