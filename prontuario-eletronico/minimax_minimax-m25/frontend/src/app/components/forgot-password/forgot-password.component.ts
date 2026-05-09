import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-forgot-password',
  template: `
    <div class="forgot-container">
      <div class="forgot-card">
        <div class="forgot-header">
          <h1>🔐 Recuperar Senha</h1>
          <p>Digite seu e-mail para receber o link de recuperação</p>
        </div>
        
        <form (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label for="email">E-mail</label>
            <input 
              type="email" 
              id="email" 
              class="form-control" 
              [(ngModel)]="email" 
              name="email" 
              required
              placeholder="seu@email.com">
          </div>
          
          <div *ngIf="message" class="alert" [class.alert-success]="success" [class.alert-danger]="!success">
            {{ message }}
          </div>
          
          <button type="submit" class="btn btn-primary btn-block" [disabled]="loading">
            <span *ngIf="loading">Enviando...</span>
            <span *ngIf="!loading">Enviar Link</span>
          </button>
        </form>
        
        <div class="forgot-footer">
          <a routerLink="/login">Voltar para o login</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .forgot-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 20px;
    }
    
    .forgot-card {
      background: white;
      border-radius: 16px;
      padding: 40px;
      width: 100%;
      max-width: 420px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    }
    
    .forgot-header {
      text-align: center;
      margin-bottom: 30px;
    }
    
    .forgot-header h1 {
      font-size: 1.5rem;
      color: #333;
      margin-bottom: 8px;
    }
    
    .forgot-header p {
      color: #666;
      font-size: 0.9rem;
    }
    
    .forgot-footer {
      text-align: center;
      margin-top: 20px;
    }
    
    .forgot-footer a {
      color: #667eea;
      text-decoration: none;
    }
  `]
})
export class ForgotPasswordComponent {
  email = '';
  message = '';
  success = false;
  loading = false;

  constructor(private authService: AuthService, private router: Router) {}

  onSubmit(): void {
    this.loading = true;
    this.message = '';

    this.authService.forgotPassword(this.email).subscribe({
      next: (response) => {
        this.loading = false;
        this.success = true;
        this.message = response.message || 'Link de recuperação enviado para seu e-mail';
      },
      error: (err) => {
        this.loading = false;
        this.success = false;
        this.message = err.error?.message || 'Erro ao processar solicitação';
      }
    });
  }
}
