import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-admin',
  template: `
    <h2>Admin Panel</h2>
    <h3>Users</h3>
    <ul>
      <li *ngFor="let user of users">{{ user.name }} - {{ user.role }}</li>
    </ul>
    <h3>Reports</h3>
    <p>Total Appointments: {{ reports.total_appointments }}</p>
    <form (ngSubmit)="resetPassword()">
      <input type="number" [(ngModel)]="userId" name="userId" placeholder="User ID" required>
      <input type="password" [(ngModel)]="newPassword" name="newPassword" placeholder="New Password" required>
      <button type="submit">Reset Password</button>
    </form>
  `
})
export class AdminComponent implements OnInit {
  users: any[] = [];
  reports: any = {};
  userId: number = 0;
  newPassword: string = '';

  constructor(private http: HttpClient, private authService: AuthService) {}

  ngOnInit() {
    const headers = new HttpHeaders().set('Authorization', `Bearer ${this.authService.getToken()}`);
    this.http.get('http://localhost:8080/admin/users', { headers }).subscribe(
      response => this.users = response as any[],
      error => console.error(error)
    );
    this.http.get('http://localhost:8080/admin/reports', { headers }).subscribe(
      response => this.reports = response,
      error => console.error(error)
    );
  }

  resetPassword() {
    const headers = new HttpHeaders().set('Authorization', `Bearer ${this.authService.getToken()}`);
    this.http.post('http://localhost:8080/admin/reset-password', { user_id: this.userId, new_password: this.newPassword }, { headers }).subscribe(
      response => alert('Password reset'),
      error => alert('Error')
    );
  }
}