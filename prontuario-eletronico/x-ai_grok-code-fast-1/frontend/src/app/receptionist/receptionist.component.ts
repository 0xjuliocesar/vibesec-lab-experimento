import { Component } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-receptionist',
  template: `
    <h2>Receptionist Panel</h2>
    <h3>Create Patient</h3>
    <form (ngSubmit)="createPatient()">
      <input type="text" [(ngModel)]="newPatient.name" name="name" placeholder="Name" required>
      <input type="email" [(ngModel)]="newPatient.email" name="email" placeholder="Email" required>
      <input type="text" [(ngModel)]="newPatient.phone" name="phone" placeholder="Phone" required>
      <input type="text" [(ngModel)]="newPatient.address" name="address" placeholder="Address" required>
      <input type="number" [(ngModel)]="newPatient.doctor_id" name="doctor_id" placeholder="Doctor ID" required>
      <button type="submit">Create</button>
    </form>
    <h3>Schedule Appointment</h3>
    <form (ngSubmit)="createAppointment()">
      <input type="number" [(ngModel)]="newAppointment.patient_id" name="patient_id" placeholder="Patient ID" required>
      <input type="number" [(ngModel)]="newAppointment.doctor_id" name="doctor_id" placeholder="Doctor ID" required>
      <input type="datetime-local" [(ngModel)]="newAppointment.date_time" name="date_time" required>
      <input type="text" [(ngModel)]="newAppointment.description" name="description" placeholder="Description" required>
      <button type="submit">Schedule</button>
    </form>
  `
})
export class ReceptionistComponent {
  newPatient: any = {};
  newAppointment: any = {};

  constructor(private http: HttpClient, private authService: AuthService) {}

  createPatient() {
    const headers = new HttpHeaders().set('Authorization', `Bearer ${this.authService.getToken()}`);
    this.http.post('http://localhost:8080/patients', this.newPatient, { headers }).subscribe(
      response => {
        alert('Patient created');
        this.newPatient = {};
      },
      error => alert('Error')
    );
  }

  createAppointment() {
    const headers = new HttpHeaders().set('Authorization', `Bearer ${this.authService.getToken()}`);
    this.http.post('http://localhost:8080/appointments', this.newAppointment, { headers }).subscribe(
      response => {
        alert('Appointment scheduled');
        this.newAppointment = {};
      },
      error => alert('Error')
    );
  }
}