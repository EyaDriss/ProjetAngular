import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

/**
 * Guard canActivate : protège l'espace conducteur.
 * Sans session, redirige vers /login?returnUrl=… pour revenir ensuite sur la page demandée.
 */
export const authGuard: CanActivateFn = (_route, state) => {
  if (inject(AuthService).isLoggedIn()) {
    return true;
  }
  inject(NotificationService).info("Choisis ton profil conducteur pour accéder à cet espace.");
  return inject(Router).createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};
