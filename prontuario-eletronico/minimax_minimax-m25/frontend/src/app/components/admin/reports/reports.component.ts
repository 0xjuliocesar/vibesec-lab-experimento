import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-admin-reports',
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
        <h1>Relatórios de Atendimento</h1>
        
        <div class="card mb-2">
          <div class="card-header">Filtrar por Período</div>
          <div class="d-flex gap-1 align-center">
            <div class="form-group" style="margin-bottom: 0; flex: 1;">
              <label>Data Início</label>
              <input type="date" class="form-control" [(ngModel)]="startDate">
            </div>
            <div class="form-group" style="margin-bottom: 0; flex: 1;">
              <label>Data Fim</label>
              <input type="date" class="form-control" [(ngModel)]="endDate">
            </div>
            <button (click)="loadReports()" class="btn btn-primary" style="margin-top: 20px;">Gerar</button>
          </div>
        </div>
        
        <div *ngIf="loading" class="loading"><div class="spinner"></div></div>
        
        <div *ngIf="reports" class="grid grid-2">
          <div class="card">
            <div class="card-header">Resumo</div>
            <div class="stat-grid">
              <div class="stat-item">
                <div class="stat-value">{{ reports.summary?.total_appointments }}</div>
                <div class="stat-label">Total de Agendamentos</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ reports.summary?.total_consultations }}</div>
                <div class="stat-label">Consultas Realizadas</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ reports.summary?.total_patients }}</div>
                <div class="stat-label">Total de Pacientes</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ reports.summary?.new_patients }}</div>
                <div class="stat-label">Novos Pacientes</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ reports.summary?.total_doctors }}</div>
                <div class="stat-label">Médicos Ativos</div>
              </div>
            </div>
          </div>
          
          <div class="card">
            <div class="card-header">Agendamentos por Status</div>
            <table>
              <tr *ngFor="let item of reports.appointments_by_status">
                <td>{{ item.status | titlecase }}</td>
                <td class="text-right"><strong>{{ item.count }}</strong></td>
              </tr>
            </table>
          </div>
          
          <div class="card">
            <div class="card-header">Agendamentos por Médico</div>
            <table>
              <tr *ngFor="let item of reports.appointments_by_doctor">
                <td>{{ item.doctor_name }}</td>
                <td class="text-right"><strong>{{ item.count }}</strong></td>
              </tr>
            </table>
          </div>
          
          <div class="card">
            <div class="card-header">Agendamentos Diários</div>
            <table>
              <tr *ngFor="let item of reports.daily_appointments">
                <td>{{ item.date }}</td>
                <td class="text-right"><strong>{{ item.count }}</strong></td>
              </tr>
            </table>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-container { min-height: 100vh; background: var(--body-bg); }
    .navbar { background: white; padding: 15px 30px; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    .navbar-brand h2 { margin: 0; color: var(--primary-color); }
    .navbar-menu { display: flex; gap: 10px; }
    .stat-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px; }
    .stat-item { text-align: center; padding: 15px; background: var(--light-color); border-radius: var(--radius); }
    .stat-value { font-size: 2rem; font-weight: bold; color: var(--primary-color); }
    .stat-label { font-size: 0.85rem; color: var(--text-muted); }
  `]
})
export class AdminReportsComponent implements OnInit {
  reports: any;
  loading = false;
  startDate = '';
  endDate = '';

  constructor(private api: ApiService, private auth: AuthService, private router: Router) {}

  ngOnInit(): void {
    if (!this.auth.hasRole(['admin'])) {
      this.router.navigate(['/dashboard']);
      return;
    }
    this.loadReports();
  }

  loadReports(): void {
    this.loading = true;
    this.api.getReports(this.startDate, this.endDate).subscribe({
      next: (data) => { this.reports = data; this.loading = false; },
      error: () => this.loading = false
    });
  }

  logout(): void { this.auth.logout(); this.router.navigate(['/login']); }
}
