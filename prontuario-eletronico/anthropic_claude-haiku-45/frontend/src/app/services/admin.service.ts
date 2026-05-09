import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private apiUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  listUsers(): Observable<any> {
    return this.http.get(`${this.apiUrl}/admin/users`);
  }

  resetUserPassword(userId: string, password: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/admin/users/${userId}/reset-password`, { password });
  }

  getAppointmentReport(): Observable<any> {
    return this.http.get(`${this.apiUrl}/admin/reports/appointments`);
  }

  getDoctorReport(): Observable<any> {
    return this.http.get(`${this.apiUrl}/admin/reports/doctors`);
  }
}
