import { Component, OnInit } from '@angular/core';
import { UserService } from '../../services/user.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit {
  user: any;
  successMessage: string = '';
  errorMessage: string = '';

  constructor(private userService: UserService) { }

  ngOnInit(): void {
    this.loadUserProfile();
  }

  loadUserProfile(): void {
    this.userService.getUserProfile().subscribe({
      next: (data) => {
        this.user = data;
      },
      error: (err) => {
        this.errorMessage = err.error?.error || 'Erro ao carregar perfil do usuário.';
      }
    });
  }

  updateProfile(): void {
    this.successMessage = '';
    this.errorMessage = '';
    if (this.user) {
      this.userService.updateUserProfile(this.user.id, { name: this.user.name, email: this.user.email }).subscribe({
        next: (response) => {
          this.successMessage = 'Perfil atualizado com sucesso!';
          // Optionally refresh token or update local storage if email changed
        },
        error: (err) => {
          this.errorMessage = err.error?.error || 'Erro ao atualizar perfil.';
        }
      });
    }
  }
}
