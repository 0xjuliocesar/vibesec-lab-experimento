import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-patient-appointments',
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
        <h1>Meus Agendamentos</h1>
        
        <div class="card">
          <table>
            <thead>
              <tr>
                <th>Data/Hora</th>
                <th>Médico</th>
                <th>Tipo</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let apt of appointments">
                <td>{{ apt.date_time | date:'dd/MM/yyyy HH:mm' }}</td>
                <td>Dr(a). {{ apt.doctor?.user?.name }}</td>
                <td>{{ apt.type | titlecase }}</td>
                <td>
                  <span class="badge" [class.badge-warning]="apt.status === 'scheduled'" [class.badge-success]="apt.status === 'completed'" [class.badge-danger]="apt.status === 'cancelled'">
                    {{ apt.status | titlecase }}
                  </span>
                </td>
              </tr>
              <tr *ngIf="appointments.length === 0">
                <td colspan="4" class="text-center">Nenhum agendamento encontrado</td>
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
export class PatientAppointmentsComponent implements OnInit {
  appointments: any[] = [];

  constructor(private api: ApiService, private auth: AuthService, private router: Router) {}

  ngOnInit(): void {
    if (!this.auth.hasRole(['patient', 'admin'])) {
      this.router.navigate(['/dashboard']);
      return;
    }
    this.api.getMyAppointments().subscribe(data => this.appointments = data);
  }

  logout(): void { this.auth.logout(); this.router.navigate(['/login']); }
}
