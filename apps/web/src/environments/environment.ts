import type { ContentProvider } from './environment.types';

export const environment = {
  production: false,
  apiBaseUrl: '',
  contentProvider: 'wordpress' as ContentProvider,
  wordpressWealthPath: '/wp-json/values/v1/wealth',
  wordpressDirectUrl: 'http://127.0.0.1:8080/wp-json/values/v1/wealth',
  wordpressAdminUrl: 'http://127.0.0.1:8080/wp-admin/admin.php?page=values-wealth-landing',
  /** Vacío en local: sin widget; el backend no exige captcha sin TURNSTILE_SECRET_KEY. */
  turnstileSiteKey: '',
};
