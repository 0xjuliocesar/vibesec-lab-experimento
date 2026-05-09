import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-receptionist-appointments',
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
        <div class="d-flex justify-between align-center mb-2">
          <h1>Agendamentos</h1>
          <button (click)="showForm = !showForm" class="btn btn-primary">
            {{ showForm ? 'Cancelar' : '+ Novo Agendamento' }}
          </button>
        </div>
        
        <div *ngIf="showForm" class="card mb-2">
          <div class="card-header">Novo Agendamento</div>
          <form (ngSubmit)="createAppointment()">
            <div class="grid grid-2">
              <div class="form-group">
                <label>Paciente *</label>
                <select class="form-control" [(ngModel)]="appointmentForm.patient_id" name="patient_id" required>
                  <option value="">Selecione</option>
                  <option *ngFor="let p of patients" [value]="p.id">{{ p.user?.name }} - {{ p.cpf }}</option>
                </select>
              </div>
              <div class="form-group">
                <label>Médico *</label>
                <select class="form-control" [(ngModel)]="appointmentForm.doctor_id" name="doctor_id" required>
                  <option value="">Selecione</option>
                  <option *ngFor="let d of doctors" [value]="d.id">{{ d.user?.name }} - {{ d.specialty }}</option>
                </select>
              </div>
              <div class="form-group">
                <label>Data/Hora *</label>
                <input type="datetime-local" class="form-control" [(ngModel)]="appointmentForm.date_time" name="date_time" required>
              </div>
              <div class="form-group">
                <label>Duração (minutos)</label>
                <input type="number" class="form-control" [(ngModel)]="appointmentForm.duration" name="duration" value="30">
              </div>
              <div class="form-group">
                <label>Tipo</label>
                <select class="form-control" [(ngModel)]="appointmentForm.type" name="type">
                  <option value="consultation">Consulta</option>
                  <option value="return">Retorno</option>
                  <option value="exam">Exame</option>
                </select>
              </div>
            </div>
            <div class="form-group">
              <label>Observações</label>
              <textarea class="form-control" [(ngModel)]="appointmentForm.notes" name="notes" rows="2"></textarea>
            </div>
            <button type="submit" class="btn btn-primary">Agendar</button>
          </form>
        </div>
        
        <div class="card">
          <table>
            <thead>
              <tr>
                <th>Data/Hora</th>
                <th>Paciente</th>
                <th>Médico</th>
                <th>Tipo</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let apt of appointments">
                <td>{{ apt.date_time | date:'dd/MM/yyyy HH:mm' }}</td>
                <td>{{ apt.patient?.user?.name }}</td>
                <td>{{ apt.doctor?.user?.name }}</td>
                <td>{{ apt.type | titlecase }}</td>
                <td>
                  <span class="badge" [class.badge-warning]="apt.status === 'scheduled'" [class.badge-success]="apt.status === 'completed'" [class.badge-danger]="apt.status === 'cancelled'">
                    {{ apt.status | titlecase }}
                  </span>
                </td>
                <td>
                  <button *ngIf="apt.status === 'scheduled'" (click)="cancelAppointment(apt.id)" class="btn btn-danger btn-sm">Cancelar</button>
                </td>
              </tr>
              <tr *ngIf="appointments.length === 0">
                <td colspan="6" class="text-center">Nenhum agendamento encontrado</td>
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
export class ReceptionistAppointmentsComponent implements OnInit {
  appointments: any[] = [];
  patients: any[] = [];
  doctors: any[] = [];
  showForm = false;
  appointmentForm: any = { duration: 30, type: 'consultation' };

  constructor(private api: ApiService, private auth: AuthService, private router: Router) {}

  ngOnInit(): void {
    if (!this.auth.hasRole(['receptionist', 'admin'])) {
      this.router.navigate(['/dashboard']);
      return;
    }
    this.loadData();
  }

  loadData(): void {
    this.api.getAppointments().subscribe(data => this.appointments = data.data || data);
    this.api.getPatients().subscribe(data => this.patients = data.data || data);
    this.api.getDoctors().subscribe(data => this.doctors = data);
  }

  createAppointment(): void {
    this.api.createAppointment(this.appointmentForm).subscribe(() => {
      this.loadData();
      this.showForm = false;
      this.appointmentForm = { duration: 30, type: 'consultation' };
    });
  }

  cancelAppointment(id: number): void {
    if (confirm('Deseja cancelar este agendamento?')) {
      this.api.deleteAppointment(id).subscribe(() => this.loadData());
    }
  }

  logout(): void { this.auth.logout(); this.router.navigate(['/login']); }
}
