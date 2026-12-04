import type { ContentProvider } from './environment.types';

export const environment = {
  production: true,
  apiBaseUrl: '',
  contentProvider: 'wordpress' as ContentProvider,
  /** Proxy SWA / Front Door hacia el WordPress de Azure. */
  wordpressWealthPath: '/wp-json/values/v1/wealth',
  /** CMS en App Service (ver infra/azure/README-wordpress.md). */
  wordpressAdminUrl:
    'https://cms.valuescorp.cl/wp-admin/admin.php?page=values-wealth-landing',
  /** Inyectado en build Vercel (TURNSTILE_SITE_KEY) vía scripts/patch-turnstile-site-key.mjs */
  turnstileSiteKey: '',
};
