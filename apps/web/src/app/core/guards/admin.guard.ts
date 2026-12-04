import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { environment } from '../../../environments/environment';

/**
 * La ruta /admin solo redirige a wp-admin; en producción no expone UI local.
 * SWA + Entra protege el acceso en carga directa; este guard evita bypass por navegación SPA.
 */
export const adminGuard: CanActivateFn = () => {
  if (!environment.production) return true;
  const router = inject(Router);
  const url = environment.wordpressAdminUrl;
  if (url.startsWith('http')) {
    window.location.href = url;
    return false;
  }
  return router.createUrlTree(['/']);
};
