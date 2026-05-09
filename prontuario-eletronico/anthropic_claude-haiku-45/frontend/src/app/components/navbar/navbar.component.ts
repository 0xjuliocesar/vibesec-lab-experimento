import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { AuthService, User } from '../../services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark">
      <div class="container-fluid">
        <a class="navbar-brand" routerLink="/dashboard">Medical Records</a>
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="navbarNav">
          <ul class="navbar-nav ms-auto">
            <li class="nav-item" *ngIf="currentUser$ | async as user">
              <span class="nav-link">{{ user.firstName }} {{ user.lastName }}</span>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/profile">Profile</a>
            </li>
            <li class="nav-item" *ngIf="(currentUser$ | async)?.role === 'doctor'">
              <a class="nav-link" routerLink="/doctor/patients">My Patients</a>
            </li>
            <li class="nav-item" *ngIf="(currentUser$ | async)?.role === 'receptionist'">
              <a class="nav-link" routerLink="/receptionist/patients">Patients</a>
            </li>
            <li class="nav-item" *ngIf="(currentUser$ | async)?.role === 'admin'">
              <a class="nav-link" routerLink="/admin/doctors">Doctors</a>
            </li>
            <li class="nav-item">
              <button class="btn btn-outline-light" (click)="logout()">Logout</button>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  `,
  styles: []
})
export class NavbarComponent implements OnInit {
  currentUser$ = this.authService.currentUser$;

  constructor(private authService: AuthService, private router: Router) {}

  ngOnInit(): void {}

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
