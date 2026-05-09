import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  // Admin - Doctors
  getDoctors(params?: any): Observable<any> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key]) httpParams = httpParams.set(key, params[key]);
      });
    }
    return this.http.get<any>(`${this.apiUrl}/admin/doctors`, { params: httpParams });
  }

  createDoctor(data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/admin/doctors`, data);
  }

  updateDoctor(id: number, data: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/admin/doctors/${id}`, data);
  }

  deleteDoctor(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/admin/doctors/${id}`);
  }

  // Admin - Users
  getUsers(params?: any): Observable<any> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key]) httpParams = httpParams.set(key, params[key]);
      });
    }
    return this.http.get<any>(`${this.apiUrl}/admin/users`, { params: httpParams });
  }

  adminResetPassword(userId: number, newPassword: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/admin/users/reset-password`, {
      user_id: userId,
      new_password: newPassword
    });
  }

  // Admin - Reports
  getReports(startDate?: string, endDate?: string): Observable<any> {
    let params = new HttpParams();
    if (startDate) params = params.set('start_date', startDate);
    if (endDate) params = params.set('end_date', endDate);
    return this.http.get<any>(`${this.apiUrl}/admin/reports`, { params });
  }

  // Receptionist - Patients
  getPatients(params?: any): Observable<any> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key]) httpParams = httpParams.set(key, params[key]);
      });
    }
    return this.http.get<any>(`${this.apiUrl}/receptionist/patients`, { params: httpParams });
  }

  createPatient(data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/receptionist/patients`, data);
  }

  updatePatient(id: number, data: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/receptionist/patients/${id}`, data);
  }

  // Receptionist - Appointments
  getAppointments(params?: any): Observable<any> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key]) httpParams = httpParams.set(key, params[key]);
      });
    }
    return this.http.get<any>(`${this.apiUrl}/receptionist/appointments`, { params: httpParams });
  }

  createAppointment(data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/receptionist/appointments`, data);
  }

  updateAppointment(id: number, data: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/receptionment/appointments/${id}`, data);
  }

  deleteAppointment(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/receptionist/appointments/${id}`);
  }

  // Doctor - Patients
  getMyPatients(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/doctor/patients`);
  }

  getPatientDetails(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/doctor/patients/${id}`);
  }

  // Doctor - Appointments
  getDoctorAppointments(params?: any): Observable<any> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key]) httpParams = httpParams.set(key, params[key]);
      });
    }
    return this.http.get<any>(`${this.apiUrl}/doctor/appointments`, { params: httpParams });
  }

  // Doctor - Consultations
  getPatientConsultations(patientId: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/doctor/consultations/${patientId}`);
  }

  createConsultation(data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/doctor/consultations`, data);
  }

  updateConsultation(id: number, data: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/doctor/consultations/${id}`, data);
  }

  // Doctor - Prescriptions
  createPrescription(data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/doctor/prescriptions`, data);
  }

  // Patient - Records
  getMyRecords(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/patient/records`);
  }

  getMyConsultations(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/patient/consultations`);
  }

  getMyPrescriptions(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/patient/prescriptions`);
  }

  getMyAppointments(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/patient/appointments`);
  }
}
