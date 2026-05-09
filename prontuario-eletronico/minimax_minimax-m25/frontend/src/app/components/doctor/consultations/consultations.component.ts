import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-doctor-consultations',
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
          <h1>Consultas</h1>
          <button (click)="showForm = !showForm" class="btn btn-primary">
            {{ showForm ? 'Cancelar' : '+ Nova Consulta' }}
          </button>
        </div>
        
        <div *ngIf="showForm" class="card mb-2">
          <div class="card-header">Nova Consulta</div>
          <form (ngSubmit)="createConsultation()">
            <div class="grid grid-2">
              <div class="form-group">
                <label>Paciente *</label>
                <select class="form-control" [(ngModel)]="consultationForm.patient_id" name="patient_id" required>
                  <option value="">Selecione</option>
                  <option *ngFor="let p of patients" [value]="p.id">{{ p.user?.name }}</option>
                </select>
              </div>
              <div class="form-group">
                <label>Data/Hora *</label>
                <input type="datetime-local" class="form-control" [(ngModel)]="consultationForm.date_time" name="date_time" required>
              </div>
            </div>
            <div class="form-group">
              <label>Queixa Principal</label>
              <input type="text" class="form-control" [(ngModel)]="consultationForm.chief_complaint" name="chief_complaint">
            </div>
            <div class="form-group">
              <label>Sintomas</label>
              <textarea class="form-control" [(ngModel)]="consultationForm.symptoms" name="symptoms" rows="2"></textarea>
            </div>
            <div class="form-group">
              <label>Diagnóstico *</label>
              <textarea class="form-control" [(ngModel)]="consultationForm.diagnosis" name="diagnosis" rows="2" required></textarea>
            </div>
            <div class="form-group">
              <label>Observações</label>
              <textarea class="form-control" [(ngModel)]="consultationForm.observations" name="observations" rows="2"></textarea>
            </div>
            <button type="submit" class="btn btn-primary">Salvar Consulta</button>
          </form>
        </div>
        
        <div class="card">
          <table>
            <thead>
              <tr>
                <th>Data</th>
                <th>Paciente</th>
                <th>Queixa</th>
                <th>Diagnóstico</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let cons of consultations">
                <td>{{ cons.date_time | date:'dd/MM/yyyy HH:mm' }}</td>
                <td>{{ cons.patient?.user?.name }}</td>
                <td>{{ cons.chief_complaint }}</td>
                <td>{{ cons.diagnosis }}</td>
              </tr>
              <tr *ngIf="consultations.length === 0">
                <td colspan="4" class="text-center">Nenhuma consulta registrada</td>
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
export class DoctorConsultationsComponent implements OnInit {
  patients: any[] = [];
  consultations: any[] = [];
  showForm = false;
  consultationForm: any = {};

  constructor(
    private api: ApiService,
    private auth: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    if (!this.auth.hasRole(['doctor', 'admin'])) {
      this.router.navigate(['/dashboard']);
      return;
    }
    this.loadData();
    
    this.route.queryParams.subscribe(params => {
      if (params['patientId']) {
        this.consultationForm.patient_id = params['patientId'];
        this.showForm = true;
      }
    });
  }

  loadData(): void {
    this.api.getMyPatients().subscribe(data => this.patients = data);
  }

  createConsultation(): void {
    this.api.createConsultation(this.consultationForm).subscribe(() => {
      this.showForm = false;
      this.consultationForm = {};
    });
  }

  logout(): void { this.auth.logout(); this.router.navigate(['/login']); }
}
