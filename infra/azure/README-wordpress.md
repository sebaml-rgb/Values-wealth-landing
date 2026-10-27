# Azure: WordPress headless + Angular

Arquitectura **opción 1** — editores en **wp-admin**, visitantes en **Angular**.

```
                    ┌─────────────────────┐
  Editores ────────►│ WordPress (CMS)     │
                    │ App Service + MySQL │
                    └──────────┬──────────┘
                               │ GET /wp-json/values/v1/wealth
                    ┌──────────▼──────────┐
  Público ─────────►│ Static Web Apps     │
                    │ Angular (dist/web)  │
                    └──────────┬──────────┘
                               │ POST /api/contact (opcional)
                    ┌──────────▼──────────┐
                    │ App Service Node    │
                    │ o Azure Function    │
                    └─────────────────────┘
```

## 1. WordPress en Azure

Opciones habituales:

| Enfoque | Notas |
|---------|--------|
| **App Service + contenedor WordPress** | Imagen oficial + volumen persistente para `wp-content` |
| **Marketplace “WordPress on App Service”** | MySQL incluido o Azure Database for MySQL |
| **AKS / Container Apps** | Más control, más operación |

Recursos mínimos:

- **Azure Database for MySQL** (Flexible Server)
- **App Service** (Linux) con el sitio WordPress
- Copiar el plugin `wordpress/wp-content/plugins/values-wealth-headless` y el mu-plugin al `wp-content` del servidor (Git deploy, ZIP o imagen Docker propia)
- **Key Vault**: credenciales DB, claves SMTP si usas wp_mail más adelante

Restringe el acceso a `/wp-admin` (IP allowlist, Entra ID con plugin, o VPN) — el sitio WP no debe ser la home pública.

## 2. Angular (Static Web Apps)

- Build: `apps/web` → `dist/web/browser`
- **Rewrite / proxy**: `/wp-json/*` → hostname del App Service WordPress (misma idea que el proxy local en `proxy.conf.json`)
- `environment.production.ts`: `wordpressWealthPath: '/wp-json/values/v1/wealth'`
- `wordpressAdminUrl`: URL real del CMS, p. ej. `https://cms.valuescorp.cl/wp-admin/admin.php?page=values-wealth-landing`

## 3. Contacto

Mientras tanto, mantén **Resend** en `apps/cms-api` o migra a plugin WP / Logic App. La SWA puede enrutar `/api/contact` al servicio Node.

## 4. Imágenes

- **Medios** en WordPress → URLs absolutas al dominio CMS o CDN
- Assets estáticos de la landing (logo, video hero) pueden seguir en el build Angular / Blob Storage

## 5. CI/CD sugerido

1. Pipeline A: despliega WordPress (plugin versionado desde este repo).
2. Pipeline B: `npm run web:build` → SWA.

## Desarrollo local

Ver [wordpress/README.md](../../wordpress/README.md).
