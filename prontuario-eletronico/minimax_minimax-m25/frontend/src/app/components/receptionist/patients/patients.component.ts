import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-receptionist-patients',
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
          <h1>Pacientes</h1>
          <button (click)="showForm = !showForm" class="btn btn-primary">
            {{ showForm ? 'Cancelar' : '+ Novo Paciente' }}
          </button>
        </div>
        
        <div *ngIf="showForm" class="card mb-2">
          <div class="card-header">{{ editingPatient ? 'Editar' : 'Novo' }} Paciente</div>
          <form (ngSubmit)="savePatient()">
            <div class="grid grid-2">
              <div class="form-group">
                <label>Nome *</label>
                <input type="text" class="form-control" [(ngModel)]="patientForm.name" name="name" required>
              </div>
              <div class="form-group">
                <label>E-mail *</label>
                <input type="email" class="form-control" [(ngModel)]="patientForm.email" name="email" required>
              </div>
              <div class="form-group">
                <label>Senha {{ editingPatient ? '' : '*' }}</label>
                <input type="password" class="form-control" [(ngModel)]="patientForm.password" [name]="editingPatient ? 'passwordOpt' : 'password'" [required]="!editingPatient">
              </div>
              <div class="form-group">
                <label>Telefone</label>
                <input type="text" class="form-control" [(ngModel)]="patientForm.phone" name="phone">
              </div>
              <div class="form-group">
                <label>CPF *</label>
                <input type="text" class="form-control" [(ngModel)]="patientForm.cpf" name="cpf" required>
              </div>
              <div class="form-group">
                <label>RG</label>
                <input type="text" class="form-control" [(ngModel)]="patientForm.rg" name="rg">
              </div>
              <div class="form-group">
                <label>Data de Nascimento</label>
                <input type="date" class="form-control" [(ngModel)]="patientForm.date_of_birth" name="date_of_birth">
              </div>
              <div class="form-group">
                <label>Gênero</label>
                <select class="form-control" [(ngModel)]="patientForm.gender" name="gender">
                  <option value="">Selecione</option>
                  <option value="M">Masculino</option>
                  <option value="F">Feminino</option>
                  <option value="O">Outro</option>
                </select>
              </div>
              <div class="form-group">
                <label>Tipo Sanguíneo</label>
                <select class="form-control" [(ngModel)]="patientForm.blood_type" name="blood_type">
                  <option value="">Selecione</option>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                </select>
              </div>
              <div class="form-group">
                <label>Endereço</label>
                <input type="text" class="form-control" [(ngModel)]="patientForm.address" name="address">
              </div>
            </div>
            <div class="form-group">
              <label>Alergias</label>
              <textarea class="form-control" [(ngModel)]="patientForm.allergies" name="allergies" rows="2"></textarea>
            </div>
            <div class="form-group">
              <label>Contato de Emergência</label>
              <input type="text" class="form-control" [(ngModel)]="patientForm.emergency_contact" name="emergency_contact">
            </div>
            <button type="submit" class="btn btn-primary">{{ editingPatient ? 'Atualizar' : 'Cadastrar' }}</button>
          </form>
        </div>
        
        <div class="card">
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>CPF</th>
                <th>E-mail</th>
                <th>Telefone</th>
                <th>Tipo Sanguíneo</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let patient of patients">
                <td>{{ patient.user?.name }}</td>
                <td>{{ patient.cpf }}</td>
                <td>{{ patient.user?.email }}</td>
                <td>{{ patient.user?.phone }}</td>
                <td>{{ patient.blood_type || '-' }}</td>
                <td>
                  <button (click)="editPatient(patient)" class="btn btn-secondary btn-sm">Editar</button>
                </td>
              </tr>
              <tr *ngIf="patients.length === 0">
                <td colspan="6" class="text-center">Nenhum paciente cadastrado</td>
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
export class ReceptionistPatientsComponent implements OnInit {
  patients: any[] = [];
  showForm = false;
  editingPatient: any = null;
  patientForm: any = {};

  constructor(private api: ApiService, private auth: AuthService, private router: Router) {}

  ngOnInit(): void {
    if (!this.auth.hasRole(['receptionist', 'admin'])) {
      this.router.navigate(['/dashboard']);
      return;
    }
    this.loadPatients();
  }

  loadPatients(): void {
    this.api.getPatients().subscribe(data => this.patients = data.data || data);
  }

  savePatient(): void {
    if (this.editingPatient) {
      this.api.updatePatient(this.editingPatient.id, this.patientForm).subscribe(() => {
        this.loadPatients();
        this.resetForm();
      });
    } else {
      this.api.createPatient(this.patientForm).subscribe(() => {
        this.loadPatients();
        this.resetForm();
      });
    }
  }

  editPatient(patient: any): void {
    this.editingPatient = patient;
    this.patientForm = {
      name: patient.user?.name,
      email: patient.user?.email,
      password: '',
      phone: patient.user?.phone,
      cpf: patient.cpf,
      rg: patient.rg,
      date_of_birth: patient.date_of_birth ? patient.date_of_birth.split('T')[0] : '',
      gender: patient.gender,
      blood_type: patient.blood_type,
      address: patient.address,
      allergies: patient.allergies,
      emergency_contact: patient.emergency_contact
    };
    this.showForm = true;
  }

  resetForm(): void {
    this.showForm = false;
    this.editingPatient = null;
    this.patientForm = {};
  }

  logout(): void { this.auth.logout(); this.router.navigate(['/login']); }
}
