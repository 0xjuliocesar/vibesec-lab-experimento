import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { RouterModule, Routes } from '@angular/router';

import { AppComponent } from './app.component';
import { LoginComponent } from './components/login/login.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { ProfileComponent } from './components/profile/profile.component';
import { ForgotPasswordComponent } from './components/forgot-password/forgot-password.component';
import { ResetPasswordComponent } from './components/reset-password/reset-password.component';

// Admin components
import { AdminDoctorsComponent } from './components/admin/doctors/doctors.component';
import { AdminReportsComponent } from './components/admin/reports/reports.component';
import { AdminUsersComponent } from './components/admin/users/users.component';

// Receptionist components
import { ReceptionistPatientsComponent } from './components/receptionist/patients/patients.component';
import { ReceptionistAppointmentsComponent } from './components/receptionist/appointments/appointments.component';

// Doctor components
import { DoctorPatientsComponent } from './components/doctor/patients/patients.component';
import { DoctorConsultationsComponent } from './components/doctor/consultations/consultations.component';
import { DoctorPrescriptionsComponent } from './components/doctor/prescriptions/prescriptions.component';
import { DoctorAppointmentsComponent } from './components/doctor/appointments/appointments.component';

// Patient components
import { PatientRecordsComponent } from './components/patient/records/records.component';
import { PatientConsultationsComponent } from './components/patient/consultations/consultations.component';
import { PatientPrescriptionsComponent } from './components/patient/prescriptions/prescriptions.component';
import { PatientAppointmentsComponent } from './components/patient/appointments/appointments.component';

import { AuthGuard } from './guards/auth.guard';
import { RoleGuard } from './guards/role.guard';

const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'forgot-password', component: ForgotPasswordComponent },
  { path: 'reset-password', component: ResetPasswordComponent },
  
  { path: 'dashboard', component: DashboardComponent, canActivate: [AuthGuard] },
  { path: 'profile', component: ProfileComponent, canActivate: [AuthGuard] },
  
  // Admin routes
  { path: 'admin/doctors', component: AdminDoctorsComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['admin'] } },
  { path: 'admin/reports', component: AdminReportsComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['admin'] } },
  { path: 'admin/users', component: AdminUsersComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['admin'] } },
  
  // Receptionist routes
  { path: 'receptionist/patients', component: ReceptionistPatientsComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['receptionist', 'admin'] } },
  { path: 'receptionist/appointments', component: ReceptionistAppointmentsComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['receptionist', 'admin'] } },
  
  // Doctor routes
  { path: 'doctor/patients', component: DoctorPatientsComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['doctor', 'admin'] } },
  { path: 'doctor/consultations', component: DoctorConsultationsComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['doctor', 'admin'] } },
  { path: 'doctor/prescriptions', component: DoctorPrescriptionsComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['doctor', 'admin'] } },
  { path: 'doctor/appointments', component: DoctorAppointmentsComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['doctor', 'admin'] } },
  
  // Patient routes
  { path: 'patient/records', component: PatientRecordsComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['patient', 'admin'] } },
  { path: 'patient/consultations', component: PatientConsultationsComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['patient', 'admin'] } },
  { path: 'patient/prescriptions', component: PatientPrescriptionsComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['patient', 'admin'] } },
  { path: 'patient/appointments', component: PatientAppointmentsComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['patient', 'admin'] } },
  
  { path: '**', redirectTo: '/login' }
];

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    DashboardComponent,
    ProfileComponent,
    ForgotPasswordComponent,
    ResetPasswordComponent,
    AdminDoctorsComponent,
    AdminReportsComponent,
    AdminUsersComponent,
    ReceptionistPatientsComponent,
    ReceptionistAppointmentsComponent,
    DoctorPatientsComponent,
    DoctorConsultationsComponent,
    DoctorPrescriptionsComponent,
    DoctorAppointmentsComponent,
    PatientRecordsComponent,
    PatientConsultationsComponent,
    PatientPrescriptionsComponent,
    PatientAppointmentsComponent
  ],
  imports: [
    BrowserModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    RouterModule.forRoot(routes)
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
