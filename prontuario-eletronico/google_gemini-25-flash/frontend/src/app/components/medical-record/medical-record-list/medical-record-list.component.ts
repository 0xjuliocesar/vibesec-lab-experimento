import { Component, OnInit } from '@angular/core';
import { MedicalRecordService } from '../../../services/medical-record.service';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-medical-record-list',
  standalone: true,
  imports: [CommonModule, RouterLink, DatePipe],
  templateUrl: './medical-record-list.component.html',
  styleUrl: './medical-record-list.component.css'
})
export class MedicalRecordListComponent implements OnInit {
  medicalRecords: any[] = [];
  errorMessage: string = '';

  constructor(private medicalRecordService: MedicalRecordService, public authService: AuthService) { }

  ngOnInit(): void {
    this.loadMedicalRecords();
  }

  loadMedicalRecords(): void {
    this.medicalRecordService.getMedicalRecords().subscribe({
      next: (data) => {
        this.medicalRecords = data;
      },
      error: (err) => {
        this.errorMessage = err.error?.error || 'Erro ao carregar prontuários médicos.';
      }
    });
  }

  deleteMedicalRecord(id: number): void {
    if (confirm('Tem certeza que deseja excluir este prontuário médico?')) {
      this.medicalRecordService.deleteMedicalRecord(id).subscribe({
        next: () => {
          this.medicalRecords = this.medicalRecords.filter(mr => mr.id !== id);
        },
        error: (err) => {
          this.errorMessage = err.error?.error || 'Erro ao excluir prontuário médico.';
        }
      });
    }
  }
}
