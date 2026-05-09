package auth

import (
	"crypto/rand"
	"encoding/base64"
	"fmt"
	"net/smtp"
	"time"

	"prontuario-eletronico/backend/config"
)

func GenerateResetToken() string {
	b := make([]byte, 32)
	rand.Read(b)
	return base64.URLEncoding.EncodeToString(b)
}

func SendPasswordResetEmail(toEmail, token string, cfg *config.Config) error {
	from := cfg.SMTPUser
	password := cfg.SMTPPass
	smtpHost := cfg.SMTPHost
	smtpPort := fmt.Sprintf("%d", cfg.SMTPPort)

	resetLink := fmt.Sprintf("%s/reset-password?token=%s", cfg.FrontendURL, token)

	msg := []byte("To: " + toEmail + "\r\n" +
		"Subject: Redefinição de Senha - Prontuário Eletrônico\r\n" +
		"MIME-version: 1.0;\r\n" +
		"Content-Type: text/html; charset=\"UTF-8\";\r\n" +
		"\r\n" +
		"<h1>Redefinição de Senha</h1>" +
		"<p>Você solicitou uma redefinição de senha para sua conta.</p>" +
		"<p>Clique no link abaixo para redefinir sua senha:</p>" +
		"<p><a href=\"" + resetLink + "\">Redefinir Senha</a></p>" +
		"<p>Este link expirará em 1 hora.</p>" +
		"<p>Se você não solicitou esta redefinição, por favor, ignore este e-mail.</p>")

	auth := smtp.PlainAuth("", from, password, smtpHost)
	err := smtp.SendMail(smtpHost+":"+smtpPort, auth, from, []string{toEmail}, msg)

	if err != nil {
		return fmt.Errorf("failed to send email: %w", err)
	}
	return nil
}

// PasswordReset struct to store token and expiration
type PasswordReset struct {
	Token      string
	UserID     uint
	Expiration time.Time
}

var passwordResets = make(map[string]PasswordReset)

func StoreResetToken(userID uint, token string) {
	passwordResets[token] = PasswordReset{
		Token:      token,
		UserID:     userID,
		Expiration: time.Now().Add(time.Hour),
	}
}

func GetResetToken(token string) (PasswordReset, bool) {
	pr, ok := passwordResets[token]
	if !ok || pr.Expiration.Before(time.Now()) {
		return PasswordReset{}, false
	}
	return pr, true
}

func InvalidateResetToken(token string) {
	delete(passwordResets, token)
}
