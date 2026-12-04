const REQUIRED_WEALTH = ['slug', 'seo', 'nav', 'hero', 'sections'];

export function validateWealthPage(body) {
  if (!body || typeof body !== 'object') return { ok: false, error: 'invalid_body' };
  for (const key of REQUIRED_WEALTH) {
    if (!(key in body)) return { ok: false, error: `missing_${key}` };
  }
  if (body.slug !== 'wealth') return { ok: false, error: 'invalid_slug' };
  if (!body.seo?.title || !body.seo?.description) return { ok: false, error: 'invalid_seo' };
  if (!body.hero?.title) return { ok: false, error: 'invalid_hero' };
  if (!Array.isArray(body.sections?.gestion?.cards)) return { ok: false, error: 'invalid_sections' };
  return { ok: true };
}
