import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PatientService {
  private apiUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  getProfile(): Observable<any> {
    return this.http.get(`${this.apiUrl}/patients/me`);
  }

  getRecords(): Observable<any> {
    return this.http.get(`${this.apiUrl}/patients/records`);
  }

  getAppointments(): Observable<any> {
    return this.http.get(`${this.apiUrl}/patients/appointments`);
  }

  createPatient(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/receptionist/patients`, data);
  }

  listPatients(): Observable<any> {
    return this.http.get(`${this.apiUrl}/receptionist/patients`);
  }

  updatePatient(patientId: string, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/receptionist/patients/${patientId}`, data);
  }
}
