import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const RoleGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const expectedRoles = route.data['roles'] as string[];
  const userRole = authService.getUserRole();

  if (authService.isAuthenticated() && userRole && expectedRoles.includes(userRole)) {
    return true;
  } else {
    // Redirect to dashboard or an access denied page
    router.navigate(['/dashboard']);
    alert('Acesso negado. Você não tem permissão para acessar esta página.');
    return false;
  }
};
