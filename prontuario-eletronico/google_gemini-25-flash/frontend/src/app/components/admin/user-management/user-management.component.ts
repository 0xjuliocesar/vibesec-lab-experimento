import { Component, OnInit } from '@angular/core';
import { UserService } from '../../../services/user.service';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './user-management.component.html',
  styleUrl: './user-management.component.css'
})
export class UserManagementComponent implements OnInit {
  users: any[] = [];
  errorMessage: string = '';

  showResetPasswordModal: boolean = false;
  selectedUser: any = null;
  adminNewPassword = '';
  adminConfirmNewPassword = '';
  adminResetSuccessMessage = '';
  adminResetErrorMessage = '';

  constructor(private userService: UserService) { }

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.userService.getAllUsers().subscribe({
      next: (data) => {
        this.users = data;
      },
      error: (err) => {
        this.errorMessage = err.error?.error || 'Erro ao carregar usuários.';
      }
    });
  }

  deleteUser(id: number): void {
    if (confirm('Tem certeza que deseja excluir este usuário?')) {
      this.userService.deleteUser(id).subscribe({
        next: () => {
          this.users = this.users.filter(u => u.id !== id);
        },
        error: (err) => {
          this.errorMessage = err.error?.error || 'Erro ao excluir usuário.';
        }
      });
    }
  }

  openResetPasswordModal(user: any): void {
    this.selectedUser = user;
    this.adminNewPassword = '';
    this.adminConfirmNewPassword = '';
    this.adminResetSuccessMessage = '';
    this.adminResetErrorMessage = '';
    this.showResetPasswordModal = true;
  }

  closeResetPasswordModal(): void {
    this.showResetPasswordModal = false;
    this.selectedUser = null;
  }

  adminResetPassword(): void {
    this.adminResetSuccessMessage = '';
    this.adminResetErrorMessage = '';

    if (this.adminNewPassword !== this.adminConfirmNewPassword) {
      this.adminResetErrorMessage = 'As senhas não coincidem.';
      return;
    }

    if (this.selectedUser) {
      this.userService.adminResetUserPassword(this.selectedUser.id, this.adminNewPassword).subscribe({
        next: (response) => {
          this.adminResetSuccessMessage = response.message || 'Senha redefinida com sucesso!';
          setTimeout(() => this.closeResetPasswordModal(), 2000);
        },
        error: (err) => {
          this.adminResetErrorMessage = err.error?.error || 'Erro ao redefinir senha.';
        }
      });
    }
  }
}
