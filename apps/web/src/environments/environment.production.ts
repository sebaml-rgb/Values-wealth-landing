import type { ContentProvider } from './environment.types';

export const environment = {
  production: true,
  apiBaseUrl: '',
  contentProvider: 'wordpress' as ContentProvider,
  /** Proxy SWA / Front Door hacia el WordPress de Azure. */
  wordpressWealthPath: '/wp-json/values/v1/wealth',
  wordpressAdminUrl: '/wp-admin/admin.php?page=values-wealth-landing',
};
