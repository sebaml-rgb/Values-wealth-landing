# Values Wealth Landing

Landing **A&G Wealth Solutions**: legacy estático (`index.html`) + **Angular** con CMS **WordPress headless**.

## Desarrollo local (recomendado)

```bash
npm run dev:local
```

Abre en Chrome **http://localhost:4200** (no uses `file://` ni abras `index.html` desde el Finder).

WordPress opcional: `npm run wp:up` → http://127.0.0.1:8080/wp-admin/install.php

### Si Chrome “no funciona”

| Problema | Solución |
|----------|----------|
| Blanco / error de carga | Mantén `npm run dev:local` abierto (Angular `:4200` + CMS `:7071`). |
| Abriste el HTML a mano | Solo vale **http://localhost:4200** con el servidor levantado. |
| wp-admin no carga | Usa **127.0.0.1:8080** en lugar de `localhost` (Docker en Mac). |
| Puerto en uso | Mata otros `ng serve` / `npx serve` y repite `npm run dev:local`. |

| Qué | URL |
|-----|-----|
| Sitio (Angular) | http://localhost:4200/ |
| **Editar contenido (WordPress)** | http://127.0.0.1:8080/wp-admin → **Wealth Landing** |
| Atajo desde Angular | http://localhost:4200/admin |
| API contenido | http://localhost:8080/wp-json/values/v1/wealth |
| Contacto (API Node) | `POST /api/contact` vía proxy → `:7071` |

Guía WordPress: [wordpress/README.md](wordpress/README.md)

## Legacy estático

```bash
npx serve -l 3456
```

## Azure

- WordPress headless: [infra/azure/README-wordpress.md](infra/azure/README-wordpress.md)
- Stack Node legacy (alternativa): [infra/azure/README.md](infra/azure/README.md)

## Variables

- **Contacto:** `RESEND_API_KEY`, `CONTACT_TO`, `CONTACT_FROM` en `apps/cms-api/.env`
- **Turnstile (opcional):** `TURNSTILE_SECRET_KEY` en Vercel/`apps/cms-api`; `TURNSTILE_SITE_KEY` en Vercel (build inyecta la clave al Angular)
- **CMS Node (legacy):** `CMS_ADMIN_TOKEN` — no necesario si usas WordPress (`contentProvider: 'wordpress'` en Angular)

## Origen

Extraído del monorepo `Values-corp-holding`.
