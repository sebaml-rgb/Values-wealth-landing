import 'dotenv/config';
import { timingSafeEqual } from 'node:crypto';
import cors from 'cors';
import express from 'express';
import { openDb, getPage, upsertPage } from './db.js';
import { handleContact } from './contact.js';
import { validateWealthPage } from './validate-page.js';

const app = express();
const db = openDb();
const port = Number(process.env.PORT || 7071);
const adminToken = process.env.CMS_ADMIN_TOKEN || '';

const corsOrigins = (process.env.CORS_ORIGINS || 'http://localhost:4200')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, cb) {
      if (!origin || corsOrigins.includes(origin)) return cb(null, true);
      return cb(new Error('CORS blocked'));
    },
  }),
);
app.use(express.json({ limit: '512kb' }));

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'wealth-cms-api' });
});

app.get('/api/v1/pages/:slug', (req, res) => {
  const page = getPage(db, req.params.slug);
  if (!page) return res.status(404).json({ ok: false, error: 'not_found' });
  res.json({ ok: true, data: page });
});

function requireAdmin(req, res, next) {
  if (!adminToken) {
    return res.status(503).json({ ok: false, error: 'admin_disabled' });
  }
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  const a = Buffer.from(token);
  const b = Buffer.from(adminToken);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return res.status(401).json({ ok: false, error: 'unauthorized' });
  }
  next();
}

app.put('/api/v1/admin/pages/:slug', requireAdmin, (req, res) => {
  const slug = req.params.slug;
  const body = req.body;
  const validation = validateWealthPage(body);
  if (!validation.ok) {
    return res.status(400).json({ ok: false, error: validation.error });
  }
  body.slug = slug;
  const meta = upsertPage(db, slug, body);
  res.json({ ok: true, meta });
});

app.post('/api/contact', (req, res) => handleContact(req, res));

app.listen(port, () => {
  console.log(`wealth-cms-api listening on :${port}`);
});
