import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.css'
})
export class ForgotPasswordComponent {
  email: string = '';
  message: string = '';
  errorMessage: string = '';

  constructor(private authService: AuthService) { }

  requestReset(): void {
    this.message = '';
    this.errorMessage = '';
    this.authService.forgotPassword(this.email).subscribe({
      next: (response) => {
        this.message = response.message || 'Se uma conta com este email existir, um link de redefinição de senha foi enviado.';
      },
      error: (err) => {
        this.errorMessage = err.error?.error || 'Erro ao solicitar redefinição de senha.';
      }
    });
  }
}
