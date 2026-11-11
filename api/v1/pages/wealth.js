const fs = require('node:fs');
const path = require('node:path');

/** CMS Node fallback en Vercel: sirve el seed versionado hasta haber WordPress en producción. */
module.exports = (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).json({ ok: false });
  }

  try {
    const seedPath = path.join(process.cwd(), 'apps/cms-api/seed/wealth.json');
    const data = JSON.parse(fs.readFileSync(seedPath, 'utf8'));
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
    if (req.method === 'HEAD') return res.status(200).end();
    return res.status(200).json({ ok: true, data });
  } catch {
    return res.status(500).json({ ok: false, error: 'wealth_seed_unavailable' });
  }
};
