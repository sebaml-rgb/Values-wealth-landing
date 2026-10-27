import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
let defaultsCache = null;

function loadDefaults() {
  if (!defaultsCache) {
    const p = path.join(__dirname, '..', 'seed', 'wealth.json');
    defaultsCache = JSON.parse(fs.readFileSync(p, 'utf8'));
  }
  return defaultsCache;
}

export function mergeWealthContent(stored) {
  const defaults = loadDefaults();
  if (!stored || typeof stored !== 'object') return structuredClone(defaults);
  return deepMerge(structuredClone(defaults), stored);
}

function deepMerge(base, patch) {
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) return patch ?? base;
  for (const key of Object.keys(patch)) {
    if (
      patch[key] &&
      typeof patch[key] === 'object' &&
      !Array.isArray(patch[key]) &&
      base[key] &&
      typeof base[key] === 'object' &&
      !Array.isArray(base[key])
    ) {
      base[key] = deepMerge(base[key], patch[key]);
    } else if (patch[key] !== undefined) {
      base[key] = patch[key];
    }
  }
  return base;
}
