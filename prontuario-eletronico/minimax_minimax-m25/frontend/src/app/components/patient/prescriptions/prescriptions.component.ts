import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-patient-prescriptions',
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
        <h1>Minhas Prescrições</h1>
        
        <div class="card">
          <table>
            <thead>
              <tr>
                <th>Data</th>
                <th>Médico</th>
                <th>Medicamentos</th>
                <th>Validade</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let pres of prescriptions">
                <td>{{ pres.date_time | date:'dd/MM/yyyy' }}</td>
                <td>Dr(a). {{ pres.doctor?.user?.name }}</td>
                <td>{{ pres.medications | slice:0:50 }}...</td>
                <td>{{ pres.valid_until | date:'dd/MM/yyyy' }}</td>
              </tr>
              <tr *ngIf="prescriptions.length === 0">
                <td colspan="4" class="text-center">Nenhuma prescrição encontrada</td>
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
export class PatientPrescriptionsComponent implements OnInit {
  prescriptions: any[] = [];

  constructor(private api: ApiService, private auth: AuthService, private router: Router) {}

  ngOnInit(): void {
    if (!this.auth.hasRole(['patient', 'admin'])) {
      this.router.navigate(['/dashboard']);
      return;
    }
    this.api.getMyPrescriptions().subscribe(data => this.prescriptions = data);
  }

  logout(): void { this.auth.logout(); this.router.navigate(['/login']); }
}
