import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MedicalRecordService {
  private apiUrl = 'http://localhost:8080/medical-records'; // Adjust if your backend runs on a different port

  constructor(private http: HttpClient) { }

  createMedicalRecord(recordData: any): Observable<any> {
    return this.http.post(this.apiUrl, recordData);
  }

  getMedicalRecords(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  getMedicalRecordById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  updateMedicalRecord(id: number, recordData: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, recordData);
  }

  deleteMedicalRecord(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
