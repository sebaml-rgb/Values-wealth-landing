import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const defaultPath = path.join(__dirname, '..', 'data', 'cms.sqlite');

export function openDb() {
  const dbPath = process.env.DATABASE_PATH || defaultPath;
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  db.exec(`
    CREATE TABLE IF NOT EXISTS pages (
      slug TEXT PRIMARY KEY,
      locale TEXT NOT NULL DEFAULT 'es-CL',
      body TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
  return db;
}

export function getPage(db, slug) {
  const row = db.prepare('SELECT body FROM pages WHERE slug = ?').get(slug);
  if (!row) return null;
  return JSON.parse(row.body);
}

export function upsertPage(db, slug, body) {
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO pages (slug, locale, body, updated_at)
    VALUES (@slug, @locale, @body, @updated_at)
    ON CONFLICT(slug) DO UPDATE SET
      locale = excluded.locale,
      body = excluded.body,
      updated_at = excluded.updated_at
  `).run({
    slug,
    locale: body.locale || 'es-CL',
    body: JSON.stringify(body),
    updated_at: now,
  });
  return { slug, updatedAt: now };
}
