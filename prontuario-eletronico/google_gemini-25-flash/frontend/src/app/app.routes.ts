import { Routes } from '@angular/router';
import { LoginComponent } from './components/auth/login/login.component';
import { RegisterComponent } from './components/auth/register/register.component';
import { ForgotPasswordComponent } from './components/auth/forgot-password/forgot-password.component';
import { ResetPasswordComponent } from './components/auth/reset-password/reset-password.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { ProfileComponent } from './components/profile/profile.component';
import { PatientListComponent } from './components/patient/patient-list/patient-list.component';
import { PatientDetailComponent } from './components/patient/patient-detail/patient-detail.component';
import { PatientFormComponent } from './components/patient/patient-form/patient-form.component';
import { AppointmentListComponent } from './components/appointment/appointment-list/appointment-list.component';
import { AppointmentFormComponent } from './components/appointment/appointment-form/appointment-form.component';
import { MedicalRecordListComponent } from './components/medical-record/medical-record-list/medical-record-list.component';
import { MedicalRecordFormComponent } from './components/medical-record/medical-record-form/medical-record-form.component';
import { UserManagementComponent } from './components/admin/user-management/user-management.component';
import { AuthGuard } from './guards/auth.guard';
import { RoleGuard } from './guards/role.guard';
import { ChangePasswordComponent } from './components/profile/change-password/change-password.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['administrador'] } }, // Only admin can register new users
  { path: 'forgot-password', component: ForgotPasswordComponent },
  { path: 'reset-password', component: ResetPasswordComponent },
  { path: 'dashboard', component: DashboardComponent, canActivate: [AuthGuard] },
  { path: 'profile', component: ProfileComponent, canActivate: [AuthGuard] },
  { path: 'change-password', component: ChangePasswordComponent, canActivate: [AuthGuard] },

  // Patient Routes
  { path: 'patients', component: PatientListComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['administrador', 'recepcionista', 'medico', 'paciente'] } },
  { path: 'patients/new', component: PatientFormComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['administrador', 'recepcionista'] } },
  { path: 'patients/edit/:id', component: PatientFormComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['administrador', 'recepcionista'] } },
  { path: 'patients/:id', component: PatientDetailComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['administrador', 'recepcionista', 'medico', 'paciente'] } },

  // Appointment Routes
  { path: 'appointments', component: AppointmentListComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['administrador', 'recepcionista', 'medico', 'paciente'] } },
  { path: 'appointments/new', component: AppointmentFormComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['administrador', 'recepcionista'] } },
  { path: 'appointments/edit/:id', component: AppointmentFormComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['administrador', 'recepcionista', 'medico'] } }, // Doctor can update status

  // Medical Record Routes
  { path: 'medical-records', component: MedicalRecordListComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['administrador', 'medico', 'paciente'] } },
  { path: 'medical-records/new/:patientId', component: MedicalRecordFormComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['medico'] } },
  { path: 'medical-records/edit/:id', component: MedicalRecordFormComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['medico'] } },

  // Admin Routes
  { path: 'admin/users', component: UserManagementComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['administrador'] } },

  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: '**', redirectTo: '/dashboard' } // Wildcard route for a 404 page or redirect
];
