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
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function handleContact(req, res) {
  let body = req.body || {};
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }

  if (body.website) return res.status(200).json({ ok: true });

  const clean = (v, max) => String(v ?? '').trim().slice(0, max);
  const fields = {};
  for (const key of Object.keys(LABELS)) {
    const value = clean(body[key], key === 'mensaje' ? 4000 : 200);
    if (value) fields[key] = value;
  }
  const page = PAGES[body.page] ? body.page : 'wealth';

  if (!fields.email || !EMAIL_RE.test(fields.email)) {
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
