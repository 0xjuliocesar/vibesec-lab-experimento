import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-doctor-appointments',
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
        <h1>Consultas do Dia</h1>
        
        <div class="card mb-2">
          <div class="d-flex gap-1 align-center">
            <div class="form-group" style="margin-bottom: 0; flex: 1;">
              <label>Filtrar por Data</label>
              <input type="date" class="form-control" [(ngModel)]="filterDate" (change)="loadAppointments()">
            </div>
            <div class="form-group" style="margin-bottom: 0; flex: 1;">
              <label>Status</label>
              <select class="form-control" [(ngModel)]="filterStatus" (change)="loadAppointments()">
                <option value="">Todos</option>
                <option value="scheduled">Agendado</option>
                <option value="completed">Concluído</option>
                <option value="cancelled">Cancelado</option>
              </select>
            </div>
          </div>
        </div>
        
        <div class="card">
          <table>
            <thead>
              <tr>
                <th>Horário</th>
                <th>Paciente</th>
                <th>Tipo</th>
                <th>Status</th>
                <th>Observações</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let apt of appointments">
                <td>{{ apt.date_time | date:'HH:mm' }}</td>
                <td>{{ apt.patient?.user?.name }}</td>
                <td>{{ apt.type | titlecase }}</td>
                <td>
                  <span class="badge" [class.badge-warning]="apt.status === 'scheduled'" [class.badge-success]="apt.status === 'completed'" [class.badge-danger]="apt.status === 'cancelled'">
                    {{ apt.status | titlecase }}
                  </span>
                </td>
                <td>{{ apt.notes || '-' }}</td>
              </tr>
              <tr *ngIf="appointments.length === 0">
                <td colspan="5" class="text-center">Nenhuma consulta encontrada</td>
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
  `]
})
export class DoctorAppointmentsComponent implements OnInit {
  appointments: any[] = [];
  filterDate = '';
  filterStatus = '';

  constructor(private api: ApiService, private auth: AuthService, private router: Router) {}

  ngOnInit(): void {
    if (!this.auth.hasRole(['doctor', 'admin'])) {
      this.router.navigate(['/dashboard']);
      return;
    }
    this.filterDate = new Date().toISOString().split('T')[0];
    this.loadAppointments();
  }

  loadAppointments(): void {
    const params: any = {};
    if (this.filterDate) params.date = this.filterDate;
    if (this.filterStatus) params.status = this.filterStatus;
    this.api.getDoctorAppointments(params).subscribe(data => this.appointments = data);
  }

  logout(): void { this.auth.logout(); this.router.navigate(['/login']); }
}
