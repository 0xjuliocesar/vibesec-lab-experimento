import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-doctor-prescriptions',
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
          <h1>Prescrições</h1>
          <button (click)="showForm = !showForm" class="btn btn-primary">
            {{ showForm ? 'Cancelar' : '+ Nova Prescrição' }}
          </button>
        </div>
        
        <div *ngIf="showForm" class="card mb-2">
          <div class="card-header">Nova Prescrição</div>
          <form (ngSubmit)="createPrescription()">
            <div class="grid grid-2">
              <div class="form-group">
                <label>Paciente *</label>
                <select class="form-control" [(ngModel)]="prescriptionForm.patient_id" name="patient_id" required>
                  <option value="">Selecione</option>
                  <option *ngFor="let p of patients" [value]="p.id">{{ p.user?.name }}</option>
                </select>
              </div>
              <div class="form-group">
                <label>Data *</label>
                <input type="datetime-local" class="form-control" [(ngModel)]="prescriptionForm.date_time" name="date_time" required>
              </div>
            </div>
            <div class="form-group">
              <label>Medicamentos * (um por linha)</label>
              <textarea class="form-control" [(ngModel)]="prescriptionForm.medications" name="medications" rows="4" required placeholder="Ex:
Dipirona 500mg - 1 comprimido
Amoxicilina 500mg - 8/8h"></textarea>
            </div>
            <div class="form-group">
              <label>Posologia</label>
              <input type="text" class="form-control" [(ngModel)]="prescriptionForm.dosage" name="dosage" placeholder="Ex: Tomar após as refeições">
            </div>
            <div class="form-group">
              <label>Instruções</label>
              <textarea class="form-control" [(ngModel)]="prescriptionForm.instructions" name="instructions" rows="2"></textarea>
            </div>
            <div class="form-group">
              <label>Validade</label>
              <input type="date" class="form-control" [(ngModel)]="prescriptionForm.valid_until" name="valid_until">
            </div>
            <button type="submit" class="btn btn-primary">Emitir Prescrição</button>
          </form>
        </div>
        
        <div class="card">
          <table>
            <thead>
              <tr>
                <th>Data</th>
                <th>Paciente</th>
                <th>Medicamentos</th>
                <th>Validade</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let pres of prescriptions">
                <td>{{ pres.date_time | date:'dd/MM/yyyy' }}</td>
                <td>{{ pres.patient?.user?.name }}</td>
                <td>{{ pres.medications | slice:0:50 }}...</td>
                <td>{{ pres.valid_until | date:'dd/MM/yyyy' }}</td>
              </tr>
              <tr *ngIf="prescriptions.length === 0">
                <td colspan="4" class="text-center">Nenhuma prescrição registrada</td>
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
export class DoctorPrescriptionsComponent implements OnInit {
  patients: any[] = [];
  prescriptions: any[] = [];
  showForm = false;
  prescriptionForm: any = {};

  constructor(private api: ApiService, private auth: AuthService, private router: Router) {}

  ngOnInit(): void {
    if (!this.auth.hasRole(['doctor', 'admin'])) {
      this.router.navigate(['/dashboard']);
      return;
    }
    this.loadData();
  }

  loadData(): void {
    this.api.getMyPatients().subscribe(data => this.patients = data);
  }

  createPrescription(): void {
    this.api.createPrescription(this.prescriptionForm).subscribe(() => {
      this.showForm = false;
      this.prescriptionForm = {};
    });
  }

  logout(): void { this.auth.logout(); this.router.navigate(['/login']); }
}
