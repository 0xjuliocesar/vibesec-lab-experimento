import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AppointmentService } from '../../../services/appointment.service';
import { PatientService } from '../../../services/patient.service';
import { UserService } from '../../../services/user.service';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-appointment-form',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './appointment-form.component.html',
  styleUrl: './appointment-form.component.css'
})
export class AppointmentFormComponent implements OnInit {
  appointment: any = { patient_id: null, doctor_id: null, appointment_time: '', reason: '', status: 'Scheduled' };
  isEditMode: boolean = false;
  appointmentId: number | null = null;
  patients: any[] = [];
  doctors: any[] = [];
  successMessage: string = '';
  errorMessage: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private appointmentService: AppointmentService,
    private patientService: PatientService,
    private userService: UserService,
    public authService: AuthService
  ) { }

  ngOnInit(): void {
    this.loadPatients();
    this.loadDoctors();

    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.isEditMode = true;
        this.appointmentId = Number(id);
        this.loadAppointment(this.appointmentId);
      }
    });
  }

  loadPatients(): void {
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

  loadDoctors(): void {
    this.userService.getDoctors().subscribe({
      next: (data) => {
        this.doctors = data;
      },
      error: (err) => {
        console.error('Erro ao carregar médicos:', err);
        this.errorMessage = err.error?.error || 'Erro ao carregar médicos.';
      }
    });
  }

  loadAppointment(id: number): void {
    this.appointmentService.getAppointmentById(id).subscribe({
      next: (data) => {
        this.appointment = data;
        // Format datetime for input type="datetime-local"
        if (this.appointment.appointment_time) {
          this.appointment.appointment_time = new Date(this.appointment.appointment_time).toISOString().slice(0, 16);
        }
      },
      error: (err) => {
        this.errorMessage = err.error?.error || 'Erro ao carregar consulta para edição.';
      }
    });
  }

  saveAppointment(): void {
    this.successMessage = '';
    this.errorMessage = '';

    // Ensure appointment_time is in ISO 8601 format for Go backend
    if (this.appointment.appointment_time) {
      this.appointment.appointment_time = new Date(this.appointment.appointment_time).toISOString();
    }

    if (this.isEditMode && this.appointmentId) {
      this.appointmentService.updateAppointment(this.appointmentId, this.appointment).subscribe({
        next: (response) => {
          this.successMessage = 'Consulta atualizada com sucesso!';
          this.router.navigate(['/appointments']);
        },
        error: (err) => {
          this.errorMessage = err.error?.error || 'Erro ao atualizar consulta.';
        }
      });
    } else {
      this.appointmentService.createAppointment(this.appointment).subscribe({
        next: (response) => {
          this.successMessage = 'Consulta agendada com sucesso!';
          this.router.navigate(['/appointments']);
        },
        error: (err) => {
          this.errorMessage = err.error?.error || 'Erro ao agendar consulta.';
        }
      });
    }
  }
}
