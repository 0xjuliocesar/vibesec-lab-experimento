import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-patient',
  template: `
    <h2>Patient Panel</h2>
    <h3>My Medical Records</h3>
    <ul>
      <li *ngFor="let record of records">{{ record.diagnosis }} - {{ record.prescription }}</li>
    </ul>
  `
})
export class PatientComponent implements OnInit {
  records: any[] = [];

  constructor(private http: HttpClient, private authService: AuthService) {}

  ngOnInit() {
    const headers = new HttpHeaders().set('Authorization', `Bearer ${this.authService.getToken()}`);
    this.http.get('http://localhost:8080/patient/records', { headers }).subscribe(
      response => this.records = response as any[],
      error => console.error(error)
    );
  }
}