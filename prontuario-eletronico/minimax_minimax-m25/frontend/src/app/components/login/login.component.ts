import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  template: `
    <div class="login-container">
      <div class="login-card">
        <div class="login-header">
          <h1>🏥 Sistema de Prontuário Eletrônico</h1>
          <p>Acesse sua conta para continuar</p>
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
          
          <div class="form-group">
            <label for="password">Senha</label>
            <input 
              type="password" 
              id="password" 
              class="form-control" 
              [(ngModel)]="password" 
              name="password" 
              required
              placeholder="••••••••">
          </div>
          
          <div *ngIf="error" class="alert alert-danger">
            {{ error }}
          </div>
          
          <button type="submit" class="btn btn-primary btn-block" [disabled]="loading">
            <span *ngIf="loading">Entrando...</span>
            <span *ngIf="!loading">Entrar</span>
          </button>
        </form>
        
        <div class="login-footer">
          <a routerLink="/forgot-password">Esqueceu a senha?</a>
        </div>
        
        <div class="demo-accounts">
          <h4>Contas de demonstração:</h4>
          <ul>
            <li><strong>Admin:</strong> admin@clinic.com / admin123</li>
          </ul>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 20px;
    }
    
    .login-card {
      background: white;
      border-radius: 16px;
      padding: 40px;
      width: 100%;
      max-width: 420px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    }
    
    .login-header {
      text-align: center;
      margin-bottom: 30px;
    }
    
    .login-header h1 {
      font-size: 1.5rem;
      color: #333;
      margin-bottom: 8px;
    }
    
    .login-header p {
      color: #666;
      font-size: 0.9rem;
    }
    
    .login-footer {
      text-align: center;
      margin-top: 20px;
    }
    
    .login-footer a {
      color: #667eea;
      text-decoration: none;
    }
    
    .login-footer a:hover {
      text-decoration: underline;
    }
    
    .demo-accounts {
      margin-top: 30px;
      padding-top: 20px;
      border-top: 1px solid #eee;
    }
    
    .demo-accounts h4 {
      font-size: 0.85rem;
      color: #666;
      margin-bottom: 10px;
    }
    
    .demo-accounts ul {
      list-style: none;
      font-size: 0.8rem;
      color: #888;
    }
    
    .demo-accounts li {
      margin-bottom: 5px;
    }
  `]
})
export class LoginComponent {
  email = '';
  password = '';
  error = '';
  loading = false;

  constructor(private authService: AuthService, private router: Router) {
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/dashboard']);
    }
  }

  onSubmit(): void {
    this.loading = true;
    this.error = '';

    this.authService.login(this.email, this.password).subscribe({
      next: (response) => {
        this.loading = false;
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading = false;
        this.error = err.error?.error || 'Erro ao fazer login';
      }
    });
  }
}
