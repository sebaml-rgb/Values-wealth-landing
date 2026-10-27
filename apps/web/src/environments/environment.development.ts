import type { ContentProvider } from './environment.types';

export const environment = {
  production: false,
  apiBaseUrl: '',
  contentProvider: 'wordpress' as ContentProvider,
  wordpressWealthPath: '/wp-json/values/v1/wealth',
  wordpressAdminUrl: 'http://localhost:8080/wp-admin/admin.php?page=values-wealth-landing',
};
