import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MedicalRecordService } from '../../../services/medical-record.service';
import { PatientService } from '../../../services/patient.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-medical-record-form',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './medical-record-form.component.html',
  styleUrl: './medical-record-form.component.css'
})
export class MedicalRecordFormComponent implements OnInit {
  medicalRecord: any = { patient_id: null, diagnosis: '', prescription: '', notes: '' };
  isEditMode: boolean = false;
  recordId: number | null = null;
  patients: any[] = [];
  successMessage: string = '';
  errorMessage: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private medicalRecordService: MedicalRecordService,
    private patientService: PatientService
  ) { }

  ngOnInit(): void {
    this.loadPatients();

    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      const patientId = params.get('patientId');

      if (id) {
        this.isEditMode = true;
        this.recordId = Number(id);
        this.loadMedicalRecord(this.recordId);
      } else if (patientId) {
        this.medicalRecord.patient_id = Number(patientId);
      }
    });
  }

  loadPatients(): void {
    // Doctors should only see their own patients here, but for simplicity, fetching all
    // The backend authorization will enforce this.
    this.patientService.getPatients().subscribe({
      next: (data) => {
        this.patients = data;
      },
      error: (err) => {
        console.error('Erro ao carregar pacientes:', err);
        this.errorMessage = err.error?.error || 'Erro ao carregar pacientes.';
      }
    });
  }

  loadMedicalRecord(id: number): void {
    this.medicalRecordService.getMedicalRecordById(id).subscribe({
      next: (data) => {
        this.medicalRecord = data;
      },
      error: (err) => {
        this.errorMessage = err.error?.error || 'Erro ao carregar prontuário médico para edição.';
      }
    });
  }

  saveMedicalRecord(): void {
    this.successMessage = '';
    this.errorMessage = '';

    if (this.isEditMode && this.recordId) {
      this.medicalRecordService.updateMedicalRecord(this.recordId, this.medicalRecord).subscribe({
        next: (response) => {
          this.successMessage = 'Prontuário médico atualizado com sucesso!';
          this.router.navigate(['/medical-records']);
        },
        error: (err) => {
          this.errorMessage = err.error?.error || 'Erro ao atualizar prontuário médico.';
        }
      });
    } else {
      this.medicalRecordService.createMedicalRecord(this.medicalRecord).subscribe({
        next: (response) => {
          this.successMessage = 'Prontuário médico criado com sucesso!';
          this.router.navigate(['/medical-records']);
        },
        error: (err) => {
          this.errorMessage = err.error?.error || 'Erro ao criar prontuário médico.';
        }
      });
    }
  }
}
