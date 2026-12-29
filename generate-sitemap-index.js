// generate-sitemap-index.js
// ينقل sitemap.xml/news-sitemap.xml/stories-sitemap.xml إلى sitemaps/
// ثم ينشئ sitemap.xml كفهرس يشمل كل شيء (بما فيه شظايا الأسعار)
const fs = require('fs');
const path = require('path');

const SITE = 'https://alwairaq.com';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const today = new Date().toISOString().slice(0, 10);

function moveIfExists(from, to) {
  if (!fs.existsSync(from)) return false;
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
  fs.unlinkSync(from);
  return true;
}
function mtime(file) {
  try { return fs.statSync(file).mtime.toISOString().slice(0, 10); }
  catch { return today; }
}

function main() {
  fs.mkdirSync('./docs/sitemaps', { recursive: true });
  const entries = [];

  // نقل الخرائط الموجودة
  if (moveIfExists('./docs/sitemap.xml', './docs/sitemaps/main.xml'))
    entries.push({ loc: `${SITE}/sitemaps/main.xml`, lastmod: mtime('./docs/sitemaps/main.xml') });
  if (moveIfExists('./docs/news-sitemap.xml', './docs/sitemaps/news.xml'))
    entries.push({ loc: `${SITE}/sitemaps/news.xml`, lastmod: mtime('./docs/sitemaps/news.xml') });
  if (moveIfExists('./docs/stories-sitemap.xml', './docs/sitemaps/stories.xml'))
    entries.push({ loc: `${SITE}/sitemaps/stories.xml`, lastmod: mtime('./docs/sitemaps/stories.xml') });

  // إضافة شظايا الأسعار
  const sdir = './docs/sitemaps';
  for (const f of fs.readdirSync(sdir)) {
    if (f.startsWith('prices-') && f.endsWith('.xml')) {
      entries.push({ loc: `${SITE}/sitemaps/${f}`, lastmod: mtime(path.join(sdir, f)) });
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map(e => `  <sitemap>
    <loc>${esc(e.loc)}</loc>
    <lastmod>${e.lastmod}</lastmod>
  </sitemap>`).join('\n')}
</sitemapindex>`;

  fs.writeFileSync('./docs/sitemap.xml', xml, 'utf8');
  console.log(`✅ sitemap index → ${entries.length} sitemaps`);
}

main();
