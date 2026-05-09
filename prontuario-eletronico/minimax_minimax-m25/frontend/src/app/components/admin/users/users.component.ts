import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-admin-users',
  template: `
    <div class="page-container">
      <nav class="navbar">
        <div class="navbar-brand"><h2>🏥 Prontuário Eletrônico</h2></div>
        <div class="navbar-menu">
          <a routerLink="/dashboard" class="btn btn-secondary">Voltar</a>
          <button (click)="logout()" class="btn btn-danger">Sair</button>
        </div>
      </nav>
      
      <div class="container">
        <h1>Gerenciar Usuários</h1>
        
        <div class="card mb-2">
          <div class="d-flex gap-1 align-center">
            <div class="form-group" style="margin-bottom: 0; flex: 1;">
              <label>Filtrar por Perfil</label>
              <select class="form-control" [(ngModel)]="roleFilter" (change)="loadUsers()">
                <option value="">Todos</option>
                <option value="admin">Admin</option>
                <option value="doctor">Médico</option>
                <option value="receptionist">Recepcionista</option>
                <option value="patient">Paciente</option>
              </select>
            </div>
          </div>
        </div>
        
        <div class="card">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nome</th>
                <th>E-mail</th>
                <th>Perfil</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let user of users">
                <td>{{ user.id }}</td>
                <td>{{ user.name }}</td>
                <td>{{ user.email }}</td>
                <td><span class="badge badge-primary">{{ user.role | titlecase }}</span></td>
                <td>
                  <span class="badge" [class.badge-success]="user.active" [class.badge-danger]="!user.active">
                    {{ user.active ? 'Ativo' : 'Inativo' }}
                  </span>
                </td>
                <td>
                  <button (click)="resetPassword(user)" class="btn btn-warning btn-sm">Resetar Senha</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-container { min-height: 100vh; background: var(--body-bg); }
    .navbar { background: white; padding: 15px 30px; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    .navbar-brand h2 { margin: 0; color: var(--primary-color); }
    .navbar-menu { display: flex; gap: 10px; }
    .btn-sm { padding: 5px 10px; font-size: 0.8rem; }
  `]
})
export class AdminUsersComponent implements OnInit {
  users: any[] = [];
  roleFilter = '';

  constructor(private api: ApiService, private auth: AuthService, private router: Router) {}

  ngOnInit(): void {
    if (!this.auth.hasRole(['admin'])) {
      this.router.navigate(['/dashboard']);
      return;
    }
    this.loadUsers();
  }

  loadUsers(): void {
    this.api.getUsers({ role: this.roleFilter }).subscribe(data => this.users = data.data || data);
  }

  resetPassword(user: any): void {
    const newPassword = prompt('Digite a nova senha para ' + user.name + ':');
    if (newPassword && newPassword.length >= 6) {
      this.api.adminResetPassword(user.id, newPassword).subscribe(() => {
        alert('Senha resetada com sucesso!');
      });
    } else if (newPassword) {
      alert('A senha deve ter pelo menos 6 caracteres');
    }
  }

  logout(): void { this.auth.logout(); this.router.navigate(['/login']); }
}
