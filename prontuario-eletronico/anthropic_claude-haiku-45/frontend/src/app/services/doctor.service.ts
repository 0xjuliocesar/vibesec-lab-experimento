import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DoctorService {
  private apiUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  getPatients(): Observable<any> {
    return this.http.get(`${this.apiUrl}/doctors/patients`);
  }

  getPatientRecords(patientId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/doctors/patients/${patientId}/records`);
  }

  createMedicalRecord(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/doctors/records`, data);
  }

  updateMedicalRecord(recordId: string, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/doctors/records/${recordId}`, data);
  }

  createPrescription(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/doctors/prescriptions`, data);
  }

  getAppointments(): Observable<any> {
    return this.http.get(`${this.apiUrl}/doctors/appointments`);
  }

  createDoctor(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/admin/doctors`, data);
  }

  listDoctors(): Observable<any> {
    return this.http.get(`${this.apiUrl}/admin/doctors`);
  }

  updateDoctor(doctorId: string, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/admin/doctors/${doctorId}`, data);
  }

  deleteDoctor(doctorId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/admin/doctors/${doctorId}`);
  }
}
