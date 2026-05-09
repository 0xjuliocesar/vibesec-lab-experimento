import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-doctor',
  template: `
    <h2>Doctor Panel</h2>
    <h3>Patients</h3>
    <ul>
      <li *ngFor="let patient of patients" (click)="selectPatient(patient)">{{ patient.name }}</li>
    </ul>
    <div *ngIf="selectedPatient">
      <h3>Records for {{ selectedPatient.name }}</h3>
      <ul>
        <li *ngFor="let record of records">{{ record.diagnosis }} - {{ record.prescription }}</li>
      </ul>
      <form (ngSubmit)="createRecord()">
        <input type="text" [(ngModel)]="newRecord.diagnosis" name="diagnosis" placeholder="Diagnosis" required>
        <input type="text" [(ngModel)]="newRecord.prescription" name="prescription" placeholder="Prescription" required>
        <textarea [(ngModel)]="newRecord.notes" name="notes" placeholder="Notes"></textarea>
        <button type="submit">Add Record</button>
      </form>
    </div>
  `
})
export class DoctorComponent implements OnInit {
  patients: any[] = [];
  selectedPatient: any = null;
  records: any[] = [];
  newRecord: any = {};

  constructor(private http: HttpClient, private authService: AuthService) {}

  ngOnInit() {
    const headers = new HttpHeaders().set('Authorization', `Bearer ${this.authService.getToken()}`);
    this.http.get('http://localhost:8080/doctor/patients', { headers }).subscribe(
      response => this.patients = response as any[],
      error => console.error(error)
    );
  }

  selectPatient(patient: any) {
    this.selectedPatient = patient;
    const headers = new HttpHeaders().set('Authorization', `Bearer ${this.authService.getToken()}`);
    this.http.get(`http://localhost:8080/records/${patient.ID}`, { headers }).subscribe(
      response => this.records = response as any[],
      error => console.error(error)
    );
  }

  createRecord() {
    const headers = new HttpHeaders().set('Authorization', `Bearer ${this.authService.getToken()}`);
    this.http.post('http://localhost:8080/records', { ...this.newRecord, patient_id: this.selectedPatient.ID }, { headers }).subscribe(
      response => {
        this.records.push(response);
        this.newRecord = {};
      },
      error => alert('Error')
    );
  }
}