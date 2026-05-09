import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../../services/user.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent {
  newUser = { name: '', email: '', password: '', role: 'medico' };
  successMessage: string = '';
  errorMessage: string = '';

  constructor(private userService: UserService) { }

  register(): void {
    this.successMessage = '';
    this.errorMessage = '';
    this.userService.createUser(this.newUser).subscribe({
      next: (response) => {
        this.successMessage = 'Usuário registrado com sucesso!';
        this.newUser = { name: '', email: '', password: '', role: 'medico' }; // Clear form
      },
      error: (err) => {
        this.errorMessage = err.error?.error || 'Erro ao registrar usuário.';
      }
    });
  }
}
