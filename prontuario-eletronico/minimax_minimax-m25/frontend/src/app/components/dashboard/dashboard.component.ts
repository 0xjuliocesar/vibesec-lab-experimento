import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-dashboard',
  template: `
    <div class="dashboard">
      <nav class="navbar">
        <div class="navbar-brand">
          <h2>🏥 Prontuário Eletrônico</h2>
        </div>
        <div class="navbar-menu">
          <span class="user-info">
            Olá, <strong>{{ user?.name }}</strong> 
            <span class="badge" [class]="'badge-' + getRoleBadgeClass()">{{ user?.role | titlecase }}</span>
          </span>
          <a routerLink="/profile" class="btn btn-secondary">Perfil</a>
          <button (click)="logout()" class="btn btn-danger">Sair</button>
        </div>
      </nav>
      
      <div class="container">
        <h1 class="page-title">Dashboard</h1>
        
        <!-- Admin Menu -->
        <div *ngIf="user?.role === 'admin'" class="menu-grid">
          <div class="menu-card" routerLink="/admin/doctors">
            <div class="menu-icon">👨‍⚕️</div>
            <h3>Médicos</h3>
            <p>Gerenciar cadastro de médicos</p>
          </div>
          <div class="menu-card" routerLink="/admin/users">
            <div class="menu-icon">👥</div>
            <h3>Usuários</h3>
            <p>Gerenciar usuários do sistema</p>
          </div>
          <div class="menu-card" routerLink="/admin/reports">
            <div class="menu-icon">📊</div>
            <h3>Relatórios</h3>
            <p>Visualizar relatórios de atendimento</p>
          </div>
        </div>
        
        <!-- Receptionist Menu -->
        <div *ngIf="user?.role === 'receptionist'" class="menu-grid">
          <div class="menu-card" routerLink="/receptionist/patients">
            <div class="menu-icon">👤</div>
            <h3>Pacientes</h3>
            <p>Cadastrar e gerenciar pacientes</p>
          </div>
          <div class="menu-card" routerLink="/receptionist/appointments">
            <div class="menu-icon">📅</div>
            <h3>Agendamentos</h3>
            <p>Agendar consultas</p>
          </div>
        </div>
        
        <!-- Doctor Menu -->
        <div *ngIf="user?.role === 'doctor'" class="menu-grid">
          <div class="menu-card" routerLink="/doctor/patients">
            <div class="menu-icon">👥</div>
            <h3>Meus Pacientes</h3>
            <p>Ver pacientes atribuídos</p>
          </div>
          <div class="menu-card" routerLink="/doctor/appointments">
            <div class="menu-icon">📅</div>
            <h3>Consultas do Dia</h3>
            <p>Ver agendamentos</p>
          </div>
          <div class="menu-card" routerLink="/doctor/consultations">
            <div class="menu-icon">📝</div>
            <h3>Consultas</h3>
            <p>Registrar consultas</p>
          </div>
          <div class="menu-card" routerLink="/doctor/prescriptions">
            <div class="menu-icon">💊</div>
            <h3>Prescrições</h3>
            <p>Emitir prescrições</p>
          </div>
        </div>
        
        <!-- Patient Menu -->
        <div *ngIf="user?.role === 'patient'" class="menu-grid">
          <div class="menu-card" routerLink="/patient/records">
            <div class="menu-icon">📋</div>
            <h3>Meu Prontuário</h3>
            <p>Ver histórico médico</p>
          </div>
          <div class="menu-card" routerLink="/patient/consultations">
            <div class="menu-icon">🩺</div>
            <h3>Consultas</h3>
            <p>Ver consultas realizadas</p>
          </div>
          <div class="menu-card" routerLink="/patient/prescriptions">
            <div class="menu-icon">💊</div>
            <h3>Prescrições</h3>
            <p>Ver prescrições</p>
          </div>
          <div class="menu-card" routerLink="/patient/appointments">
            <div class="menu-icon">📅</div>
            <h3>Agendamentos</h3>
            <p>Ver agendamentos</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard {
      min-height: 100vh;
      background: var(--body-bg);
    }
    
    .navbar {
      background: white;
      padding: 15px 30px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    
    .navbar-brand h2 {
      margin: 0;
      color: var(--primary-color);
    }
    
    .navbar-menu {
      display: flex;
      align-items: center;
      gap: 15px;
    }
    
    .user-info {
      margin-right: 10px;
    }
    
    .page-title {
      margin: 30px 0;
      color: #333;
    }
    
    .menu-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
      gap: 20px;
    }
    
    .menu-card {
      background: white;
      border-radius: var(--radius);
      padding: 30px;
      text-align: center;
      cursor: pointer;
      transition: all 0.3s ease;
      box-shadow: var(--shadow);
    }
    
    .menu-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 8px 25px rgba(0,0,0,0.15);
    }
    
    .menu-icon {
      font-size: 3rem;
      margin-bottom: 15px;
    }
    
    .menu-card h3 {
      margin: 0 0 10px;
      color: #333;
    }
    
    .menu-card p {
      margin: 0;
      color: #666;
      font-size: 0.9rem;
    }
    
    .badge-primary { background: var(--primary-color); color: white; }
    .badge-success { background: var(--success-color); color: white; }
    .badge-warning { background: var(--warning-color); color: #333; }
    .badge-secondary { background: var(--secondary-color); color: white; }
  `]
})
export class DashboardComponent implements OnInit {
  user: any;

  constructor(private authService: AuthService, private router: Router) {}

  ngOnInit(): void {
    this.user = this.authService.getCurrentUser();
    if (!this.user) {
      this.router.navigate(['/login']);
    }
  }

  getRoleBadgeClass(): string {
    const roleClasses: any = {
      'admin': 'primary',
      'doctor': 'success',
      'receptionist': 'warning',
      'patient': 'secondary'
    };
    return roleClasses[this.user?.role] || 'secondary';
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
