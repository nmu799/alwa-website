// generate-price-sitemaps.js
// يولّد docs/sitemaps/prices-{product}.xml — كل شظية تحمل منتجاً واحداً
// lastmod لكل رابط = observed_on الفعلي (ليس Date.now())
const fs = require('fs');
const path = require('path');
const COUNTRIES = require('./countries.json');

const SITE = 'https://alwairaq.com';
const SB_URL = 'https://biaasenkbydtmyqbtvzx.supabase.co';
const SB_KEY = 'sb_publishable__aROsRno3ozsTymS1KTuGg_yazb3C_U';
const MARKET = 'wholesale';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));

async function fetchLatest() {
  // نجلب الأحدث فقط لكل (منتج، دولة) — نستخدم order + نأخذ أول ظهور
  const out = [];
  for (let i = 0; ; i += 1000) {
    const res = await fetch(
      `${SB_URL}/rest/v1/price_records?market=eq.${MARKET}&select=product_id,country,observed_on&order=observed_on.desc&order=id.desc&limit=1000&offset=${i}`,
      { headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` } }
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    out.push(...data);
    if (data.length < 1000) break;
  }
  return out;
}

async function main() {
  console.log('Fetching latest dates...');
  const records = await fetchLatest();
  console.log(`Got ${records.length} records`);

  // أحدث تاريخ لكل (منتج، دولة)
  const latest = {};
  for (const r of records) {
    const k = `${r.product_id}|${r.country}`;
    if (!latest[k] || r.observed_on > latest[k]) latest[k] = r.observed_on;
  }

  // تجميع حسب المنتج
  const byProduct = {};
  for (const [k, d] of Object.entries(latest)) {
    const [product, country] = k.split('|');
    (byProduct[product] ||= []).push({ country, date: d });
  }

  fs.mkdirSync('./docs/sitemaps', { recursive: true });
  let shards = 0;

  for (const [product, items] of Object.entries(byProduct)) {
    const urls = items
      .filter(x => COUNTRIES[x.country]) // تجاهل دول بلا slug
      .map(x => ({
        loc: `${SITE}/prices/${product}/${COUNTRIES[x.country].slug}/`,
        lastmod: x.date
      }));

    if (!urls.length) continue;

    // hub المنتج — lastmod = أقصى تاريخ
    const maxDate = urls.reduce((m, u) => u.lastmod > m ? u.lastmod : m, '2026-01-01');
    urls.unshift({ loc: `${SITE}/prices/${product}/`, lastmod: maxDate });

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url>
    <loc>${esc(u.loc)}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.8</priority>
  </url>`).join('\n')}
</urlset>`;

    fs.writeFileSync(`./docs/sitemaps/prices-${product}.xml`, xml, 'utf8');
    shards++;
    console.log(`  prices-${product}.xml → ${urls.length} URLs (lastmod ${maxDate})`);
  }

  console.log(`✅ Generated ${shards} shards`);
}

main().catch(e => { console.error(e); process.exit(1); });
