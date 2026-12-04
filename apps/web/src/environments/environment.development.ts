import type { ContentProvider } from './environment.types';

export const environment = {
  production: false,
  apiBaseUrl: '',
  contentProvider: 'wordpress' as ContentProvider,
  /** Proxy dev → :8080; fallback CMS Node si WP no está listo. */
  wordpressWealthPath: '/wp-json/values/v1/wealth',
  /** Evita localhost→IPv6; Docker suele escuchar en 127.0.0.1 */
  wordpressDirectUrl: 'http://127.0.0.1:8080/wp-json/values/v1/wealth',
  wordpressAdminUrl: 'http://127.0.0.1:8080/wp-admin/admin.php?page=values-wealth-landing',
  turnstileSiteKey: '',
};
