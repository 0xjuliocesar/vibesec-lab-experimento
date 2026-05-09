import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private apiUrl = 'http://localhost:8080/users'; // Adjust if your backend runs on a different port

  constructor(private http: HttpClient) { }

  // Admin only: Create a new user (doctor, receptionist, admin)
  createUser(userData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/`, userData);
  }

  // Get current user's profile
  getUserProfile(): Observable<any> {
    return this.http.get(`${this.apiUrl}/profile`);
  }

  // Update current user's profile
  updateUserProfile(userId: number, userData: any): Observable<any> {
    // Note: Backend update profile doesn't use ID in URL, it uses token's user_id
    return this.http.put(`${this.apiUrl}/profile`, userData);
  }

  // Admin/Receptionist: Get list of doctors
  getDoctors(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/doctors`);
  }

  // Admin only: Get all users
  getAllUsers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/`);
  }

  // Admin only: Reset a specific user's password
  adminResetUserPassword(userId: number, newPassword: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/${userId}/reset-password`, { new_password: newPassword });
  }

  // Admin only: Delete a user
  deleteUser(userId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${userId}`);
  }
}
