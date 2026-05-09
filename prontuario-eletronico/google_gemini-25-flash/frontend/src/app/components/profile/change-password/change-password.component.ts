import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../services/auth.service';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './change-password.component.html',
  styleUrl: './change-password.component.css'
})
export class ChangePasswordComponent {
  oldPassword = '';
  newPassword = '';
  confirmNewPassword = '';
  successMessage = '';
  errorMessage = '';

  constructor(private authService: AuthService, private router: Router) { }

  changePassword(): void {
    this.successMessage = '';
    this.errorMessage = '';

    if (this.newPassword !== this.confirmNewPassword) {
      this.errorMessage = 'A nova senha e a confirmação não coincidem.';
      return;
    }

    this.authService.changePassword(this.oldPassword, this.newPassword).subscribe({
      next: (response) => {
        this.successMessage = response.message || 'Senha alterada com sucesso!';
        this.oldPassword = '';
        this.newPassword = '';
        this.confirmNewPassword = '';
        // Optionally redirect after a short delay
        setTimeout(() => this.router.navigate(['/profile']), 2000);
      },
      error: (err) => {
        this.errorMessage = err.error?.error || 'Erro ao alterar senha.';
      }
    });
  }
}
