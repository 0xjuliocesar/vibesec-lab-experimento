import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-reset-password',
  template: `
    <div class="reset-container">
      <div class="reset-card">
        <div class="reset-header">
          <h1>🔑 Nova Senha</h1>
          <p>Digite sua nova senha</p>
        </div>
        
        <form (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label for="token">Token de Recuperação</label>
            <input 
              type="text" 
              id="token" 
              class="form-control" 
              [(ngModel)]="token" 
              name="token" 
              required
              placeholder="Cole o token recebido por e-mail">
          </div>
          
          <div class="form-group">
            <label for="password">Nova Senha</label>
            <input 
              type="password" 
              id="password" 
              class="form-control" 
              [(ngModel)]="password" 
              name="password" 
              required
              minlength="6"
              placeholder="Mínimo 6 caracteres">
          </div>
          
          <div class="form-group">
            <label for="confirmPassword">Confirmar Senha</label>
            <input 
              type="password" 
              id="confirmPassword" 
              class="form-control" 
              [(ngModel)]="confirmPassword" 
              name="confirmPassword" 
              required
              placeholder="Repita a senha">
          </div>
          
          <div *ngIf="error" class="alert alert-danger">
            {{ error }}
          </div>
          
          <div *ngIf="success" class="alert alert-success">
            Senha redefinida com sucesso! Redirecionando para login...
          </div>
          
          <button type="submit" class="btn btn-primary btn-block" [disabled]="loading || success">
            <span *ngIf="loading">Processando...</span>
            <span *ngIf="!loading">Redefinir Senha</span>
          </button>
        </form>
        
        <div class="reset-footer">
          <a routerLink="/login">Voltar para o login</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .reset-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 20px;
    }
    
    .reset-card {
      background: white;
      border-radius: 16px;
      padding: 40px;
      width: 100%;
      max-width: 420px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    }
    
    .reset-header {
      text-align: center;
      margin-bottom: 30px;
    }
    
    .reset-header h1 {
      font-size: 1.5rem;
      color: #333;
      margin-bottom: 8px;
    }
    
    .reset-header p {
      color: #666;
      font-size: 0.9rem;
    }
    
    .reset-footer {
      text-align: center;
      margin-top: 20px;
    }
    
    .reset-footer a {
      color: #667eea;
      text-decoration: none;
    }
  `]
})
export class ResetPasswordComponent implements OnInit {
  token = '';
  password = '';
  confirmPassword = '';
  error = '';
  success = false;
  loading = false;

  constructor(
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      if (params['token']) {
        this.token = params['token'];
      }
    });
  }

  onSubmit(): void {
    this.error = '';
    
    if (this.password !== this.confirmPassword) {
      this.error = 'As senhas não conferem';
      return;
    }

    if (this.password.length < 6) {
      this.error = 'A senha deve ter pelo menos 6 caracteres';
      return;
    }

    this.loading = true;

    this.authService.resetPassword(this.token, this.password).subscribe({
      next: () => {
        this.loading = false;
        this.success = true;
        setTimeout(() => this.router.navigate(['/login']), 2000);
      },
      error: (err) => {
        this.loading = false;
        this.error = err.error?.error || 'Erro ao redefinir senha';
      }
    });
  }
}
