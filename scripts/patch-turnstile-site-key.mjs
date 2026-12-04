#!/usr/bin/env node
/**
 * Copia TURNSTILE_SITE_KEY al environment de producción antes de ng build (Vercel/CI).
 */
import fs from 'node:fs';
import path from 'node:path';

const key = (process.env.TURNSTILE_SITE_KEY || '').trim();
const target = path.resolve(
  'apps/web/src/environments/environment.production.ts',
);

if (!fs.existsSync(target)) {
  console.warn('patch-turnstile: environment.production.ts no encontrado');
  process.exit(0);
}

let src = fs.readFileSync(target, 'utf8');
const escaped = key.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
const next = src.replace(
  /turnstileSiteKey:\s*'[^']*'/,
  `turnstileSiteKey: '${escaped}'`,
);

if (next === src && key) {
  console.warn('patch-turnstile: no se encontró turnstileSiteKey en environment.production.ts');
}

fs.writeFileSync(target, next);
console.log(
  key
    ? 'patch-turnstile: site key aplicada a environment.production.ts'
    : 'patch-turnstile: TURNSTILE_SITE_KEY vacía (widget desactivado)',
);
