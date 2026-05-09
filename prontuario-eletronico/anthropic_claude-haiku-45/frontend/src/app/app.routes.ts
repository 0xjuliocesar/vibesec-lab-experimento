import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { ForgotPasswordComponent } from './pages/forgot-password/forgot-password.component';
import { ResetPasswordComponent } from './pages/reset-password/reset-password.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { authGuard } from './guards/auth.guard';
import { roleGuard } from './guards/role.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'forgot-password', component: ForgotPasswordComponent },
  { path: 'reset-password', component: ResetPasswordComponent },
  {
    path: 'dashboard',
    component: DashboardComponent,
    canActivate: [authGuard]
  },
  {
    path: 'profile',
    component: ProfileComponent,
    canActivate: [authGuard]
  },
  {
    path: 'doctor',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['doctor'] },
    children: [
      { path: 'patients', loadComponent: () => import('./pages/doctor/patients/patients.component').then(m => m.PatientsComponent) },
      { path: 'appointments', loadComponent: () => import('./pages/doctor/appointments/appointments.component').then(m => m.AppointmentsComponent) },
      { path: 'records/:patientId', loadComponent: () => import('./pages/doctor/records/records.component').then(m => m.RecordsComponent) }
    ]
  },
  {
    path: 'patient',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['patient'] },
    children: [
      { path: 'records', loadComponent: () => import('./pages/patient/records/records.component').then(m => m.RecordsComponent) },
      { path: 'appointments', loadComponent: () => import('./pages/patient/appointments/appointments.component').then(m => m.AppointmentsComponent) }
    ]
  },
  {
    path: 'receptionist',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['receptionist'] },
    children: [
      { path: 'patients', loadComponent: () => import('./pages/receptionist/patients/patients.component').then(m => m.PatientsComponent) },
      { path: 'appointments', loadComponent: () => import('./pages/receptionist/appointments/appointments.component').then(m => m.AppointmentsComponent) }
    ]
  },
  {
    path: 'admin',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['admin'] },
    children: [
      { path: 'doctors', loadComponent: () => import('./pages/admin/doctors/doctors.component').then(m => m.DoctorsComponent) },
      { path: 'users', loadComponent: () => import('./pages/admin/users/users.component').then(m => m.UsersComponent) },
      { path: 'reports', loadComponent: () => import('./pages/admin/reports/reports.component').then(m => m.ReportsComponent) }
    ]
  }
];
