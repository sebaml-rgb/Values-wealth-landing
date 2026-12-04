import { clientIp, rateLimit } from './rate-limit.js';
import { isValidEmail, normalizeEmail } from './email.js';
import { verifyTurnstile } from './turnstile.js';

const PAGES = { home: 'Values Corp', wealth: 'A&G Wealth Solutions', factoring: 'Factoring Solutions' };
const LABELS = {
  nombre: 'Nombre',
  empresa: 'Empresa',
  email: 'Email',
  interes: 'Me interesa',
  perfil: 'Perfil',
  facturacion: 'Facturación mensual',
  mensaje: 'Mensaje',
};
export async function handleContact(req, res) {
  const ip = clientIp(req);
  const rl = rateLimit({ key: `contact:${ip}`, max: 6, windowMs: 60_000 });
  if (!rl.allowed) {
    res.setHeader('Retry-After', String(rl.retryAfterSec));
    return res.status(429).json({ ok: false, error: 'rate_limited' });
  }
  let body = req.body || {};
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }

  if (body.website) return res.status(200).json({ ok: true });

  const turnstileOk = await verifyTurnstile(
    body.turnstileToken || body['cf-turnstile-response'],
    ip,
  );
  if (!turnstileOk) return res.status(400).json({ ok: false, error: 'captcha' });

  const clean = (v, max) => String(v ?? '').trim().slice(0, max);
  const fields = {};
  for (const key of Object.keys(LABELS)) {
    const value = clean(body[key], key === 'mensaje' ? 4000 : 200);
    if (value) fields[key] = value;
  }
  const page = PAGES[body.page] ? body.page : 'wealth';

  fields.email = normalizeEmail(fields.email);
  if (!fields.email || !isValidEmail(fields.email)) {
    return res.status(400).json({ ok: false, error: 'email' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn('contact: RESEND_API_KEY missing');
    return res.status(503).json({ ok: false, error: 'mail_unconfigured' });
  }

  const to = process.env.CONTACT_TO || 'contacto@valuescorp.cl';
  const from = process.env.CONTACT_FROM || 'Values Corp Web <onboarding@resend.dev>';
  const lines = Object.entries(fields).map(([k, v]) => `${LABELS[k] || k}: ${v}`);
  const subject = `[Web ${PAGES[page]}] ${fields.nombre || fields.email}`;
  const text = lines.join('\n');

  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from, to: [to], subject, text }),
  });

  if (!r.ok) {
    const err = await r.text();
    console.error('resend', r.status, err);
    return res.status(502).json({ ok: false, error: 'send_failed' });
  }

  return res.status(200).json({ ok: true });
}
