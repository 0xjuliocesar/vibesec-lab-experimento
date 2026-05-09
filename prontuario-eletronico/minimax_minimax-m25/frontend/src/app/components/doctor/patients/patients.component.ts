import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-doctor-patients',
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
        <h1>Meus Pacientes</h1>
        
        <div class="card">
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>CPF</th>
                <th>Data Nasc.</th>
                <th>Tipo Sanguíneo</th>
                <th>Alergias</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let patient of patients">
                <td>{{ patient.user?.name }}</td>
                <td>{{ patient.cpf }}</td>
                <td>{{ patient.date_of_birth | date:'dd/MM/yyyy' }}</td>
                <td>{{ patient.blood_type || '-' }}</td>
                <td>{{ patient.allergies || 'Nenhuma' }}</td>
                <td>
                  <button (click)="viewPatient(patient)" class="btn btn-primary btn-sm">Ver Prontuário</button>
                </td>
              </tr>
              <tr *ngIf="patients.length === 0">
                <td colspan="6" class="text-center">Nenhum paciente encontrado</td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <!-- Patient Details Modal -->
        <div *ngIf="selectedPatient" class="modal-overlay" (click)="selectedPatient = null">
          <div class="modal-content" (click)="$event.stopPropagation()">
            <div class="d-flex justify-between align-center mb-2">
              <h2>Prontuário de {{ selectedPatient.user?.name }}</h2>
              <button (click)="selectedPatient = null" class="btn btn-secondary">X</button>
            </div>
            
            <div class="grid grid-2 mb-2">
              <div><strong>CPF:</strong> {{ selectedPatient.cpf }}</div>
              <div><strong>RG:</strong> {{ selectedPatient.rg || '-' }}</div>
              <div><strong>Data Nasc.:</strong> {{ selectedPatient.date_of_birth | date:'dd/MM/yyyy' }}</div>
              <div><strong>Gênero:</strong> {{ selectedPatient.gender }}</div>
              <div><strong>Tipo Sanguíneo:</strong> {{ selectedPatient.blood_type || '-' }}</div>
              <div><strong>Endereço:</strong> {{ selectedPatient.address || '-' }}</div>
            </div>
            
            <div class="mb-2">
              <strong>Alergias:</strong> {{ selectedPatient.allergies || 'Nenhuma' }}
            </div>
            
            <div class="mb-2">
              <strong>Contato de Emergência:</strong> {{ selectedPatient.emergency_contact || '-' }}
            </div>
            
            <h3>Histórico de Consultas</h3>
            <div *ngIf="patientConsultations.length === 0" class="empty-state">Nenhuma consulta registrada</div>
            <div *ngFor="let cons of patientConsultations" class="consultation-card">
              <div><strong>Data:</strong> {{ cons.date_time | date:'dd/MM/yyyy HH:mm' }}</div>
              <div><strong>Queixa:</strong> {{ cons.chief_complaint }}</div>
              <div><strong>Diagnóstico:</strong> {{ cons.diagnosis }}</div>
              <div><strong>Observações:</strong> {{ cons.observations }}</div>
            </div>
            
            <button routerLink="/doctor/consultations" [queryParams]="{patientId: selectedPatient.id}" class="btn btn-primary mt-2">
              Nova Consulta
            </button>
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
    .btn-sm { padding: 5px 10px; font-size: 0.8rem; }
    .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .modal-content { background: white; padding: 30px; border-radius: var(--radius); max-width: 700px; width: 90%; max-height: 80vh; overflow-y: auto; }
    .consultation-card { background: var(--light-color); padding: 15px; border-radius: var(--radius); margin-bottom: 10px; }
  `]
})
export class DoctorPatientsComponent implements OnInit {
  patients: any[] = [];
  selectedPatient: any = null;
  patientConsultations: any[] = [];

  constructor(private api: ApiService, private auth: AuthService, private router: Router) {}

  ngOnInit(): void {
    if (!this.auth.hasRole(['doctor', 'admin'])) {
      this.router.navigate(['/dashboard']);
      return;
    }
    this.loadPatients();
  }

  loadPatients(): void {
    this.api.getMyPatients().subscribe(data => this.patients = data);
  }

  viewPatient(patient: any): void {
    this.selectedPatient = patient;
    this.api.getPatientConsultations(patient.id).subscribe(data => this.patientConsultations = data);
  }

  logout(): void { this.auth.logout(); this.router.navigate(['/login']); }
}
