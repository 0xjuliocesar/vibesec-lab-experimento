import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-profile',
  template: `
    <div class="profile-page">
      <nav class="navbar">
        <div class="navbar-brand">
          <h2>🏥 Prontuário Eletrônico</h2>
        </div>
        <div class="navbar-menu">
          <a routerLink="/dashboard" class="btn btn-secondary">Voltar</a>
          <button (click)="logout()" class="btn btn-danger">Sair</button>
        </div>
      </nav>
      
      <div class="container">
        <h1 class="page-title">Meu Perfil</h1>
        
        <div class="grid grid-2">
          <!-- Profile Info -->
          <div class="card">
            <div class="card-header">Informações Pessoais</div>
            
            <form (ngSubmit)="updateProfile()">
              <div class="form-group">
                <label>Nome</label>
                <input type="text" class="form-control" [(ngModel)]="profile.name" name="name">
              </div>
              
              <div class="form-group">
                <label>E-mail</label>
                <input type="email" class="form-control" [(ngModel)]="profile.email" name="email" disabled>
              </div>
              
              <div class="form-group">
                <label>Telefone</label>
                <input type="text" class="form-control" [(ngModel)]="profile.phone" name="phone">
              </div>
              
              <div class="form-group">
                <label>Perfil</label>
                <input type="text" class="form-control" [value]="profile.role | titlecase" disabled>
              </div>
              
              <button type="submit" class="btn btn-primary">Salvar Alterações</button>
            </form>
            
            <div *ngIf="profileMessage" class="alert alert-success mt-2">
              {{ profileMessage }}
            </div>
          </div>
          
          <!-- Change Password -->
          <div class="card">
            <div class="card-header">Alterar Senha</div>
            
            <form (ngSubmit)="changePassword()">
              <div class="form-group">
                <label>Senha Atual</label>
                <input type="password" class="form-control" [(ngModel)]="passwords.current" name="current" required>
              </div>
              
              <div class="form-group">
                <label>Nova Senha</label>
                <input type="password" class="form-control" [(ngModel)]="passwords.new" name="new" required>
              </div>
              
              <div class="form-group">
                <label>Confirmar Nova Senha</label>
                <input type="password" class="form-control" [(ngModel)]="passwords.confirm" name="confirm" required>
              </div>
              
              <button type="submit" class="btn btn-primary">Alterar Senha</button>
            </form>
            
            <div *ngIf="passwordMessage" class="alert" [class.alert-success]="passwordSuccess" [class.alert-danger]="!passwordSuccess">
              {{ passwordMessage }}
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .profile-page {
      min-height: 100vh;
      background: var(--body-bg);
    }
    
    .navbar {
      background: white;
      padding: 15px 30px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    
    .navbar-brand h2 {
      margin: 0;
      color: var(--primary-color);
    }
    
    .navbar-menu {
      display: flex;
      gap: 10px;
    }
    
    .page-title {
      margin: 30px 0;
      color: #333;
    }
  `]
})
export class ProfileComponent implements OnInit {
  profile: any = {};
  passwords = {
    current: '',
    new: '',
    confirm: ''
  };
  profileMessage = '';
  passwordMessage = '';
  passwordSuccess = false;

  constructor(private authService: AuthService, private router: Router) {}

  ngOnInit(): void {
    this.authService.getProfile().subscribe({
      next: (data) => this.profile = data,
      error: () => this.router.navigate(['/login'])
    });
  }

  updateProfile(): void {
    this.authService.updateProfile(this.profile).subscribe({
      next: () => {
        this.profileMessage = 'Perfil atualizado com sucesso!';
        localStorage.setItem('user', JSON.stringify(this.profile));
      },
      error: (err) => this.profileMessage = err.error?.error || 'Erro ao atualizar perfil'
    });
  }

  changePassword(): void {
    if (this.passwords.new !== this.passwords.confirm) {
      this.passwordMessage = 'As senhas não conferem';
      this.passwordSuccess = false;
      return;
    }

    this.authService.changePassword(this.passwords.current, this.passwords.new).subscribe({
      next: () => {
        this.passwordMessage = 'Senha alterada com sucesso!';
        this.passwordSuccess = true;
        this.passwords = { current: '', new: '', confirm: '' };
      },
      error: (err) => {
        this.passwordMessage = err.error?.error || 'Erro ao alterar senha';
        this.passwordSuccess = false;
      }
    });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
