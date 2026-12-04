# Stack legacy vs Angular canónico (A-15, A-20, A-22)

| Artefacto | Estado en producción (Vercel) | Nota |
|-----------|-------------------------------|------|
| `apps/web` (Angular) | **Canónico** — `vercel.json` build | Fuente única de motion: npm (GSAP/Lenis/Swiper). |
| `wealth.html`, `index.html`, `support.js` | Excluidos (`.vercelignore`) | Referencia histórica; redirects 301 a `/` si se publican por error. |
| CSP `unsafe-eval` / CDN sin SRI | No aplica al deploy Angular | Solo riesgo si se reactiva el HTML legacy en el mismo host. |
| `ReactDOM.render` | Solo legacy | Sin doble stack en el artefacto desplegado. |

Mantenimiento: cambios de producto solo en Angular + plugin WP. Archivar o borrar legacy cuando el equipo confirme que no hay previews externos que dependan de `wealth.html`.
