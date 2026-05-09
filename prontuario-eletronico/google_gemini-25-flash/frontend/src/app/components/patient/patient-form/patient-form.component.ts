import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PatientService } from '../../../services/patient.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-patient-form',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './patient-form.component.html',
  styleUrl: './patient-form.component.css'
})
export class PatientFormComponent implements OnInit {
  patient: any = { name: '', email: '', phone: '', date_of_birth: '', gender: '', address: '' };
  isEditMode: boolean = false;
  patientId: number | null = null;
  successMessage: string = '';
  errorMessage: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private patientService: PatientService
  ) { }

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.isEditMode = true;
        this.patientId = Number(id);
        this.loadPatient(this.patientId);
      }
    });
  }

  loadPatient(id: number): void {
    this.patientService.getPatientById(id).subscribe({
      next: (data) => {
        this.patient = data;
        // Format date for input type="date"
        if (this.patient.date_of_birth) {
          this.patient.date_of_birth = new Date(this.patient.date_of_birth).toISOString().split('T')[0];
        }
      },
      error: (err) => {
        this.errorMessage = err.error?.error || 'Erro ao carregar paciente para edição.';
      }
    });
  }

  savePatient(): void {
    this.successMessage = '';
    this.errorMessage = '';

    // Ensure date_of_birth is in a format Go backend expects (ISO 8601)
    if (this.patient.date_of_birth) {
      this.patient.date_of_birth = new Date(this.patient.date_of_birth).toISOString();
    }

    if (this.isEditMode && this.patientId) {
      this.patientService.updatePatient(this.patientId, this.patient).subscribe({
        next: (response) => {
          this.successMessage = 'Paciente atualizado com sucesso!';
          this.router.navigate(['/patients', this.patientId]);
        },
        error: (err) => {
          this.errorMessage = err.error?.error || 'Erro ao atualizar paciente.';
        }
      });
    } else {
      this.patientService.createPatient(this.patient).subscribe({
        next: (response) => {
          this.successMessage = 'Paciente cadastrado com sucesso!';
          this.router.navigate(['/patients']);
        },
        error: (err) => {
          this.errorMessage = err.error?.error || 'Erro ao cadastrar paciente.';
        }
      });
    }
  }
}
