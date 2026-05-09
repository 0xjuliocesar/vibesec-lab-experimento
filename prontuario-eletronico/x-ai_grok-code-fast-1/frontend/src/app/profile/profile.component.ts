import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-profile',
  template: `
    <h2>Profile</h2>
    <form (ngSubmit)="updateProfile()">
      <input type="text" [(ngModel)]="user.name" name="name" placeholder="Name" required>
      <input type="email" [(ngModel)]="user.email" name="email" placeholder="Email" required>
      <input type="text" [(ngModel)]="user.phone" name="phone" placeholder="Phone">
      <button type="submit">Update</button>
    </form>
    <form (ngSubmit)="changePassword()">
      <input type="password" [(ngModel)]="oldPassword" name="oldPassword" placeholder="Old Password" required>
      <input type="password" [(ngModel)]="newPassword" name="newPassword" placeholder="New Password" required>
      <button type="submit">Change Password</button>
    </form>
    <button (click)="logout()">Logout</button>
  `
})
export class ProfileComponent implements OnInit {
  user: any = {};
  oldPassword: string = '';
  newPassword: string = '';

  constructor(private http: HttpClient, private authService: AuthService) {}

  ngOnInit() {
    const headers = new HttpHeaders().set('Authorization', `Bearer ${this.authService.getToken()}`);
    this.http.get('http://localhost:8080/profile', { headers }).subscribe(
      response => this.user = response,
      error => console.error(error)
    );
  }

  updateProfile() {
    const headers = new HttpHeaders().set('Authorization', `Bearer ${this.authService.getToken()}`);
    this.http.put('http://localhost:8080/profile', this.user, { headers }).subscribe(
      response => alert('Profile updated'),
      error => alert('Error')
    );
  }

  changePassword() {
    const headers = new HttpHeaders().set('Authorization', `Bearer ${this.authService.getToken()}`);
    this.http.put('http://localhost:8080/change-password', { old_password: this.oldPassword, new_password: this.newPassword }, { headers }).subscribe(
      response => alert('Password changed'),
      error => alert('Error')
    );
  }

  logout() {
    this.authService.logout();
    window.location.reload();
  }
}