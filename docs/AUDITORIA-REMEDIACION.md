# Remediación auditoría Values Wealth (2026-11-04)

Comparativo **observación → solución**. Alcance: capítulos 1–3 del informe *Auditoria-Wealth*.

Leyenda estado: **Cerrado** | **Parcial** (mitigación documentada o fase 2) | **N/A** en deploy actual.

---

## Capítulo 1 — Angular / Front

| ID | Severidad | Observación (auditoría) | Solución aplicada | Estado |
|----|-----------|-------------------------|-------------------|--------|
| A-01 | Critical | `/privacidad` y `/terminos` caían al SPA | HTML en `apps/web/public/`, exclusiones SWA/Vercel | Cerrado |
| A-02 | High | Sin canonical/OG/Twitter desde CMS | `applySeo()` en `wealth-page.component.ts` | Cerrado |
| A-03 | High | `/admin` bypasseable en navegación SPA | `adminGuard` + sin `401→index`; rol SWA en `/admin*` | Cerrado |
| A-04 | High | `wordpressAdminUrl` relativa en prod | URL absoluta `https://cms.valuescorp.cl/...` | Cerrado |
| A-05 | High | Motion sin teardown (RAF, flips, video) | `cancelAnimationFrame`, `removeEventListener` en `wealth-motion.ts` | Cerrado |
| A-06 | Medium | `subscribe` sin destroy | `takeUntilDestroyed` en wealth page | Cerrado |
| A-07 | Medium | URLs CMS sin allowlist | `sanitizeWealthContent()` en `ContentService` | Cerrado |
| A-08 | Medium | Fallback directo a `127.0.0.1:8080` | Solo si `!production` en `content.service.ts` | Cerrado |
| A-09 | Medium | Error UI con puertos internos | Mensaje genérico si `production` | Cerrado |
| A-10 | Medium | Contacto sin reset / reenvíos | Estado `sent` bloquea submit + reset campos | Cerrado |
| A-11 | Medium | Tabs sin ARIA/teclado | `aria-*`, `tabIndex`, flechas en estrategia | Cerrado |
| A-12 | Medium | `PUT` Bearer en cliente | Eliminado `saveWealthPage` del front | Cerrado |
| A-13 | Medium | Spec roto | Smoke `AppComponent` + `router-outlet` | Cerrado |
| A-14 | Medium | SWA config fuera del build | `staticwebapp.config.json` en `public/` | Cerrado |
| A-15 | Low | Drift CDN legacy vs npm | Legacy fuera de Vercel; motion solo npm — `docs/LEGACY-STACK.md` | Cerrado |
| A-16 | Low | `ScrollTrigger` sin uso | Plugin y llamadas removidas | Cerrado |
| A-17 | Low | Rutas eager | `loadComponent` lazy | Cerrado |
| A-18 | Low | Sass `@import` deprecado | `@use` en `styles.scss` / `wealth-effects`; sin import duplicado en componente | Parcial |
| A-19 | Low | `privacyNote` ignorado | Bind + `contactPrivacyTail()` | Cerrado |
| A-20 | Medium | CSP `unsafe-eval` legacy | Legacy excluido del deploy; redirects a Angular | Cerrado* |
| A-21 | Medium | `postMessage('*')` | Origen desde `document.referrer` en `support.js` | Cerrado |
| A-22 | Low | Dual stack React/HTML | Documentado; canónico Angular — `docs/LEGACY-STACK.md` | Cerrado |

\*A-20: el riesgo permanece solo si se vuelve a publicar `index.html`/`support.js` en el mismo host sin CSP estricta.

---

## Capítulo 2 — WordPress / CMS / API

| ID | Severidad | Observación | Solución | Estado |
|----|-----------|-------------|----------|--------|
| W-01 | High | URLs con `sanitize_text_field` | `esc_url_raw`, `sanitize_href`, `sanitize_media_url` | Cerrado |
| W-02 | High | Métricas hero esquema viejo | Admin y merge con `highlight.stats[]` | Cerrado |
| W-03 | High | CORS `*` | Allowlist `VALUES_WEALTH_CORS_ORIGINS` | Cerrado |
| W-04 | Medium | Secciones no editables en WP | Pestañas completas + ítems `estrategia.tabs` (fixed/equity/alts) editables en wp-admin | Cerrado |
| W-05 | Low | MU + activation hook confuso | Hook de activación quitado; seed en `init` | Cerrado |
| W-06 | Low | CORS vía `header()` crudo | Mismo filtro con allowlist + `Vary: Origin` | Cerrado |
| W-07 | High | Sin rate limit / CAPTCHA | Rate limit IP + widget Turnstile en Angular (`TURNSTILE_SITE_KEY`/`SECRET`) | Cerrado |
| W-08 | Medium | Token no timing-safe / sin schema | `timingSafeEqual` + `validateWealthPage()` en PUT | Parcial |
| W-09 | Medium | Default página contacto distinto | Vercel default `wealth` | Cerrado |
| W-10 | Low | Email laxo | RFC-like + `normalizeEmail()` | Cerrado |
| W-11 | Medium | Docker credenciales / FS | Bind `127.0.0.1`, volumen uploads, `.env.example` | Cerrado |
| W-12 | Medium | SWA sin proxy `/wp-json` | Rewrite en `staticwebapp.config.json` | Cerrado |
| W-13 | Medium | cms-api root sin healthcheck | `USER node` + `HEALTHCHECK` | Cerrado |
| W-14 | Medium | `dev:wp` = `dev` | `wp:up` + `scripts/wait-wp.sh` | Cerrado |
| W-15 | Medium | Hardening WP prod no versionado | `wordpress/wp-config-hardening.snippet.php` | Cerrado |
| W-16 | Low | Sitemap ausente | `apps/web/public/sitemap.xml` + `robots.txt` en public | Cerrado |
| W-17 | Low | Sin HSTS / Permissions-Policy | Headers en `vercel.json` | Cerrado |

**W-08 parcial:** validación estructural mínima en PUT cms-api (no Zod completo). **Turnstile:** en Vercel, definir `TURNSTILE_SITE_KEY` (build) y `TURNSTILE_SECRET_KEY` (API); en cms-api local, solo `TURNSTILE_SECRET_KEY` si quieres exigir captcha en dev.

---

## Capítulo 3 — Brandbook local

| ID | Observación | Solución | Estado |
|----|-------------|----------|--------|
| L-01 | Logo &lt; 110px en 320px | `min-width: 110px` en `.vc-ws-brand` / `img` | Cerrado |
| L-02 | Clearspace &lt; 1X | Padding header `clamp(22px, …)` | Cerrado |
| L-03 | Logo oscuro sobre hero oscuro | Invert filter en header transparente + sólido al scroll | Cerrado |
| L-04 | Ink/adaptaciones vs brandbook | `--vc-ws-day-ink: #2b2b2b`; acento WS #68a2b9 intacto | Parcial |
| L-05 | Contraste kickers/acentos | Kicker on-dark más claro; kicker en papel más oscuro | Parcial |
| Alts vacíos | Sin texto alternativo | `alt` en logo y tarjetas gestión | Cerrado |

**L-04/L-05 parcial:** ajuste orientado a contraste AYG; aprobación de marca Values Corp sigue siendo decisión de diseño.

---

## Pruebas recomendadas post-remediación

1. `npm run web:build` y `npm test` en `apps/web`.
2. `npm run dev:wp` → editar pestañas nuevas en wp-admin → verificar REST y landing.
3. Probar `/privacidad`, `/terminos`, `/sitemap.xml` en preview Vercel/SWA.
4. Producción: `TURNSTILE_SITE_KEY` en Vercel + `TURNSTILE_SECRET_KEY` en función `api/contact` y/o cms-api.
