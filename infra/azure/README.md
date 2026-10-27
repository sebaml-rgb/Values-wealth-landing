# Despliegue en Azure (Angular + CMS Node legacy)

> **CMS principal (WordPress headless):** ver [README-wordpress.md](./README-wordpress.md).

Arquitectura alternativa con **apps/cms-api**:

| Componente | Servicio Azure | Rol |
|------------|----------------|-----|
| Sitio Angular | **Static Web Apps** (SWA) | SPA, CDN, TLS, rutas `/admin` protegidas con Entra ID |
| CMS + contacto | **App Service** (Linux, contenedor Node) | API REST `/api/v1/*` y `/api/contact` |
| Secretos | **Key Vault** + referencias en App Service | `CMS_ADMIN_TOKEN`, `RESEND_API_KEY` |
| Persistencia CMS | SQLite en volumen montado **o** Azure Database for PostgreSQL (fase 2) | Contenido editable |

## 1. CMS API (App Service)

```bash
cd apps/cms-api
npm ci
docker build -t values-wealth-cms .
```

Sube la imagen a **Azure Container Registry** y crea un **Web App for Containers**:

- Puerto: `8080`
- Variables de aplicación (desde Key Vault):
  - `CMS_ADMIN_TOKEN`
  - `CORS_ORIGINS` → URL de la SWA
  - `RESEND_API_KEY`, `CONTACT_TO`, `CONTACT_FROM`
  - `DATABASE_PATH=/home/site/wwwroot/data/cms.sqlite` (con almacenamiento persistente habilitado)

Al arrancar, el contenedor ejecuta `seed` y levanta Express.

## 2. Frontend Angular (Static Web Apps)

Workflow GitHub Actions (plantilla SWA):

- **App location:** `apps/web`
- **Output location:** `dist/web/browser`
- **Api location:** vacío; en su lugar configura **Linked APIs** o rewrites hacia el App Service del CMS.

En `staticwebapp.config.json` ya hay fallback SPA y rol `administrator` para `/admin*`. En el portal SWA:

1. **Authentication** → Microsoft Entra ID.
2. Asigna el rol `administrator` a los editores de contenido.

Para producción, el Angular usa `apiBaseUrl: ''` y la SWA debe **proxy** `/api/*` al hostname del App Service (Custom proxy en SWA o Azure Front Door delante de ambos).

## 3. Operación del CMS

1. Publicar contenido inicial: `npm run seed` (local o en el contenedor al boot).
2. Editar en `/admin` con el token `CMS_ADMIN_TOKEN` (hasta activar Entra ID en la SWA).
3. El JSON sigue el esquema en `apps/cms-api/seed/wealth.json`.

## 4. Evolución

- Migrar SQLite → **Azure SQL** o **PostgreSQL** cuando necesiten HA o varios slots.
- Añadir páginas `home` y `factoring` duplicando seeds y rutas Angular.
- Sustituir el editor JSON por formularios por sección en `/admin`.

## Desarrollo local

```bash
npm run cms:dev    # :7071
npm run web:dev    # :4200 con proxy /api → CMS
```
