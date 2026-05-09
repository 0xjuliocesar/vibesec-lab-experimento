import { Component } from '@angular/core';
import { AuthService } from '../auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  template: `
    <form (ngSubmit)="onSubmit()">
      <input type="email" [(ngModel)]="email" name="email" placeholder="Email" required>
      <input type="password" [(ngModel)]="password" name="password" placeholder="Password" required>
      <button type="submit">Login</button>
    </form>
    <button (click)="forgotPassword()">Forgot Password</button>
  `
})
export class LoginComponent {
  email: string = '';
  password: string = '';

  constructor(private authService: AuthService, private router: Router) {}

  onSubmit() {
    this.authService.login({ email: this.email, password: this.password }).subscribe(
      response => {
        this.authService.setToken(response.token);
        this.router.navigate(['/profile']);
      },
      error => alert('Login failed')
    );
  }

  forgotPassword() {
    const email = prompt('Enter your email');
    if (email) {
      this.authService.forgotPassword(email).subscribe(
        response => alert('Reset token sent'),
        error => alert('Error')
      );
    }
  }
}