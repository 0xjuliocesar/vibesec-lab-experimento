import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-patient-records',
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
        <h1>Meu Prontuário</h1>
        
        <div class="card">
          <div class="card-header">Histórico Médico</div>
          <div *ngIf="records.length === 0" class="empty-state">Nenhum registro encontrado</div>
          <div *ngFor="let record of records" class="record-item">
            <div class="record-date">{{ record.created_at | date:'dd/MM/yyyy' }}</div>
            <div class="record-type"><span class="badge badge-primary">{{ record.record_type | titlecase }}</span></div>
            <div class="record-doctor">Dr(a). {{ record.doctor?.user?.name }}</div>
            <div class="record-description">{{ record.description }}</div>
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
    .record-item { padding: 15px; border-bottom: 1px solid var(--border-color); }
    .record-item:last-child { border-bottom: none; }
    .record-date { color: var(--text-muted); font-size: 0.85rem; }
    .record-type { margin: 5px 0; }
    .record-doctor { font-weight: 500; }
    .record-description { margin-top: 5px; color: #555; }
  `]
})
export class PatientRecordsComponent implements OnInit {
  records: any[] = [];

  constructor(private api: ApiService, private auth: AuthService, private router: Router) {}

  ngOnInit(): void {
    if (!this.auth.hasRole(['patient', 'admin'])) {
      this.router.navigate(['/dashboard']);
      return;
    }
    this.api.getMyRecords().subscribe(data => this.records = data);
  }

  logout(): void { this.auth.logout(); this.router.navigate(['/login']); }
}
