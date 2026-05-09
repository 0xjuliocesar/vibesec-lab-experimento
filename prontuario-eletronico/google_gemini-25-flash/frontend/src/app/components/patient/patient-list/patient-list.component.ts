import { Component, OnInit } from '@angular/core';
import { PatientService } from '../../../services/patient.service';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-patient-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './patient-list.component.html',
  styleUrl: './patient-list.component.css'
})
export class PatientListComponent implements OnInit {
  patients: any[] = [];
  errorMessage: string = '';

  constructor(private patientService: PatientService, public authService: AuthService) { }

  ngOnInit(): void {
    this.loadPatients();
  }

  loadPatients(): void {
    this.patientService.getPatients().subscribe({
      next: (data) => {
        this.patients = data;
      },
      error: (err) => {
        this.errorMessage = err.error?.error || 'Erro ao carregar pacientes.';
      }
    });
  }

  deletePatient(id: number): void {
    if (confirm('Tem certeza que deseja excluir este paciente?')) {
      this.patientService.deletePatient(id).subscribe({
        next: () => {
          this.patients = this.patients.filter(p => p.id !== id);
        },
        error: (err) => {
          this.errorMessage = err.error?.error || 'Erro ao excluir paciente.';
        }
      });
    }
  }
}
