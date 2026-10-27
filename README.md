# Values Wealth Landing

Landing de **Values Corp | A&G Wealth Solutions**. Convive la versión estática legacy (`index.html`) con la nueva stack **Angular + CMS** en `apps/`.

## Desarrollo local (Angular + CMS)

```bash
npm install
npm run cms:install
npm run dev
```

- Sitio: [http://localhost:4200/](http://localhost:4200/)
- CMS API: [http://localhost:7071/health](http://localhost:7071/health)
- Panel contenido: [http://localhost:4200/admin](http://localhost:4200/admin) (token `CMS_ADMIN_TOKEN` en `apps/cms-api/.env`)

## Legacy estático

```bash
npx serve -l 3456
```

## Azure

Guía de arquitectura y despliegue: [infra/azure/README.md](infra/azure/README.md)

## Variables (contacto)

- `RESEND_API_KEY` (requerida en CMS API o Vercel legacy)
- `CONTACT_TO`, `CONTACT_FROM` (opcionales)
- `CMS_ADMIN_TOKEN` (edición de contenido)

## Origen

Extraído del monorepo `Values-corp-holding` (página `wealth.html` y assets asociados).
