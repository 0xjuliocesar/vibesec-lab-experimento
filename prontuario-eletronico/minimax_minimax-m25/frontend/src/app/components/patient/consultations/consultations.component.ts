import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-patient-consultations',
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
        <h1>Minhas Consultas</h1>
        
        <div class="card">
          <table>
            <thead>
              <tr>
                <th>Data</th>
                <th>Médico</th>
                <th>Queixa</th>
                <th>Diagnóstico</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let cons of consultations">
                <td>{{ cons.date_time | date:'dd/MM/yyyy HH:mm' }}</td>
                <td>Dr(a). {{ cons.doctor?.user?.name }}</td>
                <td>{{ cons.chief_complaint || '-' }}</td>
                <td>{{ cons.diagnosis || '-' }}</td>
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
export class PatientConsultationsComponent implements OnInit {
  consultations: any[] = [];

  constructor(private api: ApiService, private auth: AuthService, private router: Router) {}

  ngOnInit(): void {
    if (!this.auth.hasRole(['patient', 'admin'])) {
      this.router.navigate(['/dashboard']);
      return;
    }
    this.api.getMyConsultations().subscribe(data => this.consultations = data);
  }

  logout(): void { this.auth.logout(); this.router.navigate(['/login']); }
}
