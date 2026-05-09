import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PatientService } from '../../../services/patient.service';
import { CommonModule, DatePipe } from '@angular/common';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-patient-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, DatePipe],
  templateUrl: './patient-detail.component.html',
  styleUrl: './patient-detail.component.css'
})
export class PatientDetailComponent implements OnInit {
  patient: any;
  errorMessage: string = '';

  constructor(
    private route: ActivatedRoute,
    private patientService: PatientService,
    public authService: AuthService
  ) { }

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.patientService.getPatientById(Number(id)).subscribe({
          next: (data) => {
            this.patient = data;
          },
          error: (err) => {
            this.errorMessage = err.error?.error || 'Erro ao carregar detalhes do paciente.';
          }
        });
      }
    });
  }
}
