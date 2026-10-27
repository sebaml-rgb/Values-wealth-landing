# WordPress headless (CMS)

Angular muestra la landing; **WordPress solo sirve para editar** contenido vía `wp-admin`.

## Primera vez (obligatorio)

Sin este paso **no hay API** y Angular puede quedar en blanco hasta que reinicies con el CMS Node en marcha.

```bash
npm run wp:up
# o: cd wordpress && docker compose up -d
```

1. Abre **http://localhost:8080/wp-admin/install.php** y termina el asistente (título, usuario, contraseña).
2. Inicia sesión en http://localhost:8080/wp-admin
3. Menú **Wealth Landing** → edita por pestañas → **Actualizar**
4. Comprueba la API: http://localhost:8080/wp-json/values/v1/wealth

El plugin `values-wealth-headless` se carga vía **must-use plugin** (no hace falta activarlo a mano).

## Con Angular en local

Desde la raíz del repo:

```bash
npm run dev:wp
```

- WordPress: `:8080`
- Angular: `:4200` (proxy `/wp-json` → WordPress)
- Contacto: sigue en `apps/cms-api` (`/api/contact`) si usas `npm run dev:wp`

## Medios

Sube archivos en **Medios** de WordPress y pega la URL en los campos de imagen/video (las rutas `/assets/...` siguen sirviendo desde Angular).

## Azure

Ver [infra/azure/README-wordpress.md](../infra/azure/README-wordpress.md).
