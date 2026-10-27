import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openDb, getPage, upsertPage } from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const seedDir = path.join(__dirname, '..', 'seed');

const db = openDb();
for (const file of fs.readdirSync(seedDir).filter((f) => f.endsWith('.json'))) {
  const slug = path.basename(file, '.json');
  if (getPage(db, slug)) {
    console.log(`skip ${slug} (already seeded)`);
    continue;
  }
  const body = JSON.parse(fs.readFileSync(path.join(seedDir, file), 'utf8'));
  upsertPage(db, slug, body);
  console.log(`seeded ${slug}`);
}
db.close();
