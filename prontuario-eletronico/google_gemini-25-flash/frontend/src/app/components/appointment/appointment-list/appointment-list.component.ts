import { Component, OnInit } from '@angular/core';
import { AppointmentService } from '../../../services/appointment.service';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-appointment-list',
  standalone: true,
  imports: [CommonModule, RouterLink, DatePipe],
  templateUrl: './appointment-list.component.html',
  styleUrl: './appointment-list.component.css'
})
export class AppointmentListComponent implements OnInit {
  appointments: any[] = [];
  errorMessage: string = '';

  constructor(private appointmentService: AppointmentService, public authService: AuthService) { }

  ngOnInit(): void {
    this.loadAppointments();
  }

  loadAppointments(): void {
    this.appointmentService.getAppointments().subscribe({
      next: (data) => {
        this.appointments = data;
      },
      error: (err) => {
        this.errorMessage = err.error?.error || 'Erro ao carregar consultas.';
      }
    });
  }

  deleteAppointment(id: number): void {
    if (confirm('Tem certeza que deseja excluir esta consulta?')) {
      this.appointmentService.deleteAppointment(id).subscribe({
        next: () => {
          this.appointments = this.appointments.filter(a => a.id !== id);
        },
        error: (err) => {
          this.errorMessage = err.error?.error || 'Erro ao excluir consulta.';
        }
      });
    }
  }
}
