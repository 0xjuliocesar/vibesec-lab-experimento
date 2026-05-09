import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-admin-doctors',
  template: `
    <div class="page-container">
      <nav class="navbar">
        <div class="navbar-brand">
          <h2>🏥 Prontuário Eletrônico</h2>
        </div>
        <div class="navbar-menu">
          <a routerLink="/dashboard" class="btn btn-secondary">Voltar</a>
          <button (click)="logout()" class="btn btn-danger">Sair</button>
        </div>
      </nav>
      
      <div class="container">
        <div class="d-flex justify-between align-center mb-2">
          <h1>Gerenciar Médicos</h1>
          <button (click)="showForm = !showForm" class="btn btn-primary">
            {{ showForm ? 'Cancelar' : '+ Novo Médico' }}
          </button>
        </div>
        
        <!-- Form -->
        <div *ngIf="showForm" class="card mb-2">
          <div class="card-header">{{ editingDoctor ? 'Editar' : 'Novo' }} Médico</div>
          <form (ngSubmit)="saveDoctor()">
            <div class="grid grid-2">
              <div class="form-group">
                <label>Nome *</label>
                <input type="text" class="form-control" [(ngModel)]="doctorForm.name" name="name" required>
              </div>
              <div class="form-group">
                <label>E-mail *</label>
                <input type="email" class="form-control" [(ngModel)]="doctorForm.email" name="email" required>
              </div>
              <div class="form-group">
                <label>Senha {{ editingDoctor ? '' : '*' }}</label>
                <input type="password" class="form-control" [(ngModel)]="doctorForm.password" [name]="editingDoctor ? 'passwordOpt' : 'password'" [required]="!editingDoctor">
              </div>
              <div class="form-group">
                <label>Telefone</label>
                <input type="text" class="form-control" [(ngModel)]="doctorForm.phone" name="phone">
              </div>
              <div class="form-group">
                <label>Especialidade *</label>
                <input type="text" class="form-control" [(ngModel)]="doctorForm.specialty" name="specialty" required>
              </div>
              <div class="form-group">
                <label>CRM *</label>
                <input type="text" class="form-control" [(ngModel)]="doctorForm.crm" name="crm" required>
              </div>
              <div class="form-group">
                <label>Estado do CRM</label>
                <input type="text" class="form-control" [(ngModel)]="doctorForm.crm_state" name="crm_state">
              </div>
            </div>
            <div class="form-group">
              <label>Biografia</label>
              <textarea class="form-control" [(ngModel)]="doctorForm.bio" name="bio" rows="3"></textarea>
            </div>
            <button type="submit" class="btn btn-primary">{{ editingDoctor ? 'Atualizar' : 'Cadastrar' }}</button>
          </form>
        </div>
        
        <!-- List -->
        <div class="card">
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>E-mail</th>
                <th>Especialidade</th>
                <th>CRM</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let doctor of doctors">
                <td>{{ doctor.user?.name }}</td>
                <td>{{ doctor.user?.email }}</td>
                <td>{{ doctor.specialty }}</td>
                <td>{{ doctor.crm }}-{{ doctor.crm_state }}</td>
                <td>
                  <span class="badge" [class.badge-success]="doctor.user?.active" [class.badge-danger]="!doctor.user?.active">
                    {{ doctor.user?.active ? 'Ativo' : 'Inativo' }}
                  </span>
                </td>
                <td>
                  <button (click)="editDoctor(doctor)" class="btn btn-secondary btn-sm">Editar</button>
                  <button (click)="toggleDoctor(doctor)" class="btn btn-warning btn-sm">
                    {{ doctor.user?.active ? 'Desativar' : 'Ativar' }}
                  </button>
                </td>
              </tr>
              <tr *ngIf="doctors.length === 0">
                <td colspan="6" class="text-center">Nenhum médico cadastrado</td>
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
    .btn-sm { padding: 5px 10px; font-size: 0.8rem; margin-left: 5px; }
  `]
})
export class AdminDoctorsComponent implements OnInit {
  doctors: any[] = [];
  showForm = false;
  editingDoctor: any = null;
  doctorForm: any = {
    name: '', email: '', password: '', phone: '', specialty: '', crm: '', crm_state: '', bio: ''
  };

  constructor(
    private api: ApiService,
    private auth: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (!this.auth.hasRole(['admin'])) {
      this.router.navigate(['/dashboard']);
      return;
    }
    this.loadDoctors();
  }

  loadDoctors(): void {
    this.api.getDoctors().subscribe(data => this.doctors = data);
  }

  saveDoctor(): void {
    if (this.editingDoctor) {
      this.api.updateDoctor(this.editingDoctor.id, this.doctorForm).subscribe(() => {
        this.loadDoctors();
        this.resetForm();
      });
    } else {
      this.api.createDoctor(this.doctorForm).subscribe(() => {
        this.loadDoctors();
        this.resetForm();
      });
    }
  }

  editDoctor(doctor: any): void {
    this.editingDoctor = doctor;
    this.doctorForm = {
      name: doctor.user?.name,
      email: doctor.user?.email,
      password: '',
      phone: doctor.user?.phone,
      specialty: doctor.specialty,
      crm: doctor.crm,
      crm_state: doctor.crm_state,
      bio: doctor.bio
    };
    this.showForm = true;
  }

  toggleDoctor(doctor: any): void {
    this.api.updateDoctor(doctor.id, { active: !doctor.user?.active }).subscribe(() => this.loadDoctors());
  }

  resetForm(): void {
    this.showForm = false;
    this.editingDoctor = null;
    this.doctorForm = { name: '', email: '', password: '', phone: '', specialty: '', crm: '', crm_state: '', bio: '' };
  }

  logout(): void { this.auth.logout(); this.router.navigate(['/login']); }
}
