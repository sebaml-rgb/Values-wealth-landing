# Values Wealth Landing

Landing **A&G Wealth Solutions**: legacy estático (`index.html`) + **Angular** con CMS **WordPress headless**.

## Desarrollo local (recomendado)

```bash
npm install
npm run cms:install          # solo formulario de contacto (Resend)
cd wordpress && docker compose up -d   # primera vez: instalar WP en :8080
npm run dev:wp
```

| Qué | URL |
|-----|-----|
| Sitio (Angular) | http://localhost:4200/ |
| **Editar contenido (WordPress)** | http://localhost:8080/wp-admin → **Wealth Landing** |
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
- **CMS Node (legacy):** `CMS_ADMIN_TOKEN` — no necesario si usas WordPress (`contentProvider: 'wordpress'` en Angular)

## Origen

Extraído del monorepo `Values-corp-holding`.
