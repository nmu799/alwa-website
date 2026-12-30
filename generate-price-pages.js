// generate-price-pages.js
// يقرأ من Supabase ويولّد:
//   docs/prices/{product}/index.html          (hub المنتج)
//   docs/prices/{product}/{country}/index.html (صفحة المنتج×الدولة مع Schema.org)
const fs = require('fs');
const path = require('path');
const COUNTRIES = require('./countries.json');
const PRODUCTS = require('./products.json');

const SITE = 'https://alwairaq.com';
const SB_URL = 'https://biaasenkbydtmyqbtvzx.supabase.co';
const SB_KEY = 'sb_publishable__aROsRno3ozsTymS1KTuGg_yazb3C_U';
const MARKET = 'wholesale';
const STALE_DAYS = 60;   // أقدم من هذا → تنبيه "بيانات قديمة"
const COMPARISON_COUNT = 5;

// ---------- صور المنتجات (موجودة في docs/ لأن workflow ينسخ *.webp) ----------
const PRODUCT_IMAGE = {
  tomato: 'alwa-iraq-tomato-01.webp',
  potato: 'alwa-iraq-potato-01.webp',
  onion: 'alwa-iraq-onion-01.webp',
  cucumber: 'alwa-iraq-cucumber-01.webp',
  carrot: 'alwa-iraq-carrot-01.webp',
  cabbage: 'alwa-iraq-cabbage-01.webp',
  eggplant: 'alwa-iraq-eggplant-01.webp',
  zucchini: 'alwa-iraq-zucchini-01.webp',
  lettuce: 'alwa-iraq-lettuce-01.webp',
  garlic: 'alwa-iraq-garlic-01.webp',
  sweet_pepper: 'alwa-iraq-colored-bell-pepper-01.webp',
  hot_pepper: 'alwa-iraq-chili-01.webp',
  green_beans: 'alwa-iraq-green-beans-01.webp',
  peas: 'alwa-iraq-peas-01.webp',
  spinach: 'alwa-iraq-spinach-01.webp',
  cauliflower: 'alwa-iraq-cauliflower-01.webp',
  broccoli: 'alwa-iraq-broccoli-01.webp',
  pumpkin: 'alwa-iraq-pumpkin-01.webp',
  radish: 'alwa-iraq-red-radish-01.webp',
  beetroot: 'alwa-iraq-beetroot-01.webp',
  apple: 'alwa-iraq-apple-01.webp',
  banana: 'alwa-iraq-banana-01.webp',
  orange: 'alwa-iraq-orange-01.webp',
  lemon: 'alwa-iraq-lemon-01.webp',
  grapes: 'alwa-iraq-grape-01.webp',
  watermelon: 'alwa-iraq-watermelon-01.webp',
  strawberry: 'alwa-iraq-strawberry-01.webp',
  mango: 'alwa-iraq-mango-01.webp',
  peach: 'alwa-iraq-peach-01.webp',
  pear: 'alwa-iraq-pear-01.webp'
};
const FALLBACK_IMAGE = 'alwa-og.jpg';

// ---------- أدوات ----------
const pName = id => (PRODUCTS.find(p => p[0] === id) || [id, id])[1];
const pExists = id => PRODUCTS.some(p => p[0] === id);
const pImageFile = id => PRODUCT_IMAGE[id] || FALLBACK_IMAGE;
const pImageUrl = id => `${SITE}/${pImageFile(id)}`;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = n => '$' + Number(n).toFixed(2);
const today = () => new Date().toISOString().slice(0, 10);
const addDays = (d, n) => new Date(new Date(d).getTime() + n * 86400000).toISOString().slice(0, 10);
const daysAgo = (d) => Math.round((Date.now() - new Date(d).getTime()) / 86400000);

// ---------- جلب البيانات ----------
async function fetchAll(table, orderCols) {
  const out = [];
  for (let i = 0; ; i += 1000) {
    const url = `${SB_URL}/rest/v1/${table}?market=eq.${MARKET}&select=*&order=${orderCols}&limit=1000&offset=${i}`;
    const res = await fetch(url, { headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` } });
    if (!res.ok) throw new Error(`${table}: HTTP ${res.status}`);
    const data = await res.json();
    out.push(...data);
    if (data.length < 1000) return out;
  }
}

// ---------- JSON-LD ----------
function buildJsonLd({ product, cInfo, latest, forecast, firstObserved, isStale }) {
  const pAr = pName(product);
  const currency = (latest.currency || 'USD').toUpperCase();
  const validUntil = isStale ? latest.observed_on : addDays(latest.observed_on, 7);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${pAr} (سعر الجملة)`,
    category: 'Fresh Produce',
    // ✅ حقل إلزامي في بيانات التاجر — يحل الخطأ الأحمر في GSC
    image: [pImageUrl(product)],
    description: `آخر سعر جملة مسجّل لـ${pAr} في ${cInfo.en}: ${money(latest.price)}/kg بتاريخ ${latest.observed_on}.`,
    url: `${SITE}/prices/${product}/${cInfo.slug}/`,
    datePublished: firstObserved,
    dateModified: latest.observed_on,
    offers: {
      '@type': 'Offer',
      url: `${SITE}/prices/${product}/${cInfo.slug}/`,
      price: Number(latest.price).toFixed(2),
      priceCurrency: currency,
      priceValidUntil: validUntil,
      eligibleQuantity: { '@type': 'QuantitativeValue', value: 1, unitText: 'kg' },
      areaServed: { '@type': 'Country', name: cInfo.en }
    },
    additionalProperty: [
      { '@type': 'PropertyValue', name: 'آخر تحديث', value: latest.observed_on }
    ]
  };

  if (forecast && forecast.value && !isStale) {
    jsonLd.additionalProperty.push({
      '@type': 'PropertyValue',
      name: 'التوقع الأسبوعي',
      value: Number(forecast.value).toFixed(2),
      unitText: 'USD/kg'
    });
  }

  return jsonLd;
}

// ---------- صفحة المنتج × الدولة ----------
function buildCountryPage({ product, countryAr, countrySlug, countryEn, records, forecasts, otherCountries }) {
  const todayStr = today();
  const validForecasts = forecasts.filter(f => !f.forecast_to || f.forecast_to >= todayStr);

  const latest = records[0];
  const prev = records[1];
  const forecast = validForecasts[0];
  const firstObserved = records[records.length - 1].observed_on;

  const change = prev ? latest.price - prev.price : null;
  const chgCls = change === null ? '' : change > 0 ? 'up' : change < 0 ? 'down' : 'flat';
  const chgTxt = change === null ? '' : change > 0 ? `↑ +${money(change)}` : change < 0 ? `↓ ${money(change)}` : '= ثابت';

  const pAr = pName(product);
  const cInfo = { slug: countrySlug, en: countryEn };
  const imgFile = pImageFile(product);
  const imgUrl = pImageUrl(product);

  const staleDays = daysAgo(latest.observed_on);
  const isStale = staleDays > STALE_DAYS;

  const cutoff = addDays(todayStr, -90);
  const hist = records.filter(r => r.observed_on >= cutoff);

  const comparison = otherCountries
    .filter(x => x.countryAr !== countryAr && x.latest && COUNTRIES[x.countryAr])
    .slice(0, COMPARISON_COUNT);

  const historyRows = hist.map(r => `
    <tr>
      <td>${esc(r.observed_on)}</td>
      <td><b>${money(r.price)}</b></td>
      <td>${(r.sources || []).length}</td>
    </tr>`).join('') || '<tr><td colspan="3">لا توجد بيانات كافية</td></tr>';

  const comparisonRows = comparison.map(x => `
    <tr>
      <td><a href="/prices/${product}/${COUNTRIES[x.countryAr].slug}/">${esc(x.countryAr)}</a></td>
      <td><b>${money(x.latest.price)}</b></td>
      <td>${esc(x.latest.observed_on)}</td>
    </tr>`).join('');

  const jsonLd = buildJsonLd({ product, cInfo, latest, forecast, firstObserved, isStale });
  const jsonLdStr = JSON.stringify(jsonLd).replace(/</g, '\\u003c');

  const staleWarning = isStale ? `
<div style="background:#fff4df;border:1px solid #ead8b7;border-radius:8px;padding:12px;margin:12px 0;color:#765326;font-size:13px">
  ⚠️ <strong>تنبيه:</strong> آخر تحديث لهذا السعر قبل <strong>${staleDays} يوماً</strong> (${esc(latest.observed_on)}). قد لا يعكس السعر الحالي في السوق.
</div>` : '';

  const forecastNote = forecast && !isStale ? `
<span>التوقع الأسبوعي: <b>${money(forecast.value)}</b></span>` : '';

  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>سعر ${esc(pAr)} بالجملة في ${esc(countryAr)} — ${money(latest.price)}/كغم | علوة</title>
<meta name="description" content="آخر سعر جملة لـ${esc(pAr)} في ${esc(countryAr)}: ${money(latest.price)} للكيلوغرام بتاريخ ${latest.observed_on}.${forecast && !isStale ? ` التوقع للأسبوع القادم: ${money(forecast.value)}.` : ''} مقارنة مع ${comparison.length + 1} دولة ومصادر موثقة.">
<link rel="canonical" href="${SITE}/prices/${product}/${countrySlug}/">
<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">
<meta property="og:type" content="product">
<meta property="og:title" content="سعر ${esc(pAr)} بالجملة في ${esc(countryAr)} — ${money(latest.price)}/كغم">
<meta property="og:description" content="آخر سعر جملة لـ${esc(pAr)} في ${esc(countryAr)} بتاريخ ${latest.observed_on}.">
<meta property="og:image" content="${imgUrl}">
<meta property="og:url" content="${SITE}/prices/${product}/${countrySlug}/">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="سعر ${esc(pAr)} بالجملة في ${esc(countryAr)} — ${money(latest.price)}/كغم">
<meta name="twitter:image" content="${imgUrl}">
<link rel="preload" as="image" href="/${imgFile}">
<link rel="alternate" hreflang="ar" href="${SITE}/prices/${product}/${countrySlug}/">
<link rel="alternate" hreflang="x-default" href="${SITE}/prices/${product}/${countrySlug}/">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap">
<script type="application/ld+json">${jsonLdStr}</script>
<style>
:root{--g:#04722b;--d:#063d1b;--o:#ff6600;--ink:#1c1f26;--muted:#676d7a;--line:#dde1e7}
*{box-sizing:border-box}body{margin:0;background:#f6f7f9;color:var(--ink);font-family:Cairo,Tahoma,Arial,sans-serif;line-height:1.65}
.wrap{max-width:920px;margin:auto;padding:0 16px}
header{background:#fff;border-bottom:1px solid var(--line);border-top:4px solid var(--d)}
header .wrap{display:flex;justify-content:space-between;align-items:center;padding-block:10px}
header img{height:40px}header a.home{font-weight:700;text-decoration:none;border:1px solid var(--g);border-radius:6px;padding:6px 14px;color:var(--g)}
nav.bc{padding:12px 0;font-size:13px;color:var(--muted)}nav.bc a{color:var(--g);text-decoration:none}
h1{font-size:22px;color:var(--g);margin:8px 0}
.hero-row{display:flex;gap:14px;align-items:center;margin:8px 0}
.hero-row img{width:96px;height:96px;object-fit:cover;border-radius:10px;border:1px solid var(--line);background:#fff;flex:none}
.hero-row > div{flex:1;min-width:0}
@media(max-width:520px){.hero-row img{width:64px;height:64px}}
.price-big{font-size:38px;font-weight:800;color:var(--d);line-height:1.1}
.price-big span{font-size:14px;color:var(--muted);font-weight:400;margin-inline-start:4px}
.meta{display:flex;gap:16px;flex-wrap:wrap;margin:12px 0;font-size:14px;color:var(--muted)}
.meta .up{color:#c62828;font-weight:700}.meta .down{color:#2e7d32;font-weight:700}.meta .flat{color:var(--muted)}
section{background:#fff;border:1px solid var(--line);border-radius:8px;padding:16px;margin:16px 0}
h2{font-size:17px;margin:0 0 12px;color:var(--g)}
table{border-collapse:collapse;width:100%;font-size:14px}
th,td{text-align:right;padding:9px 8px;border-bottom:1px solid var(--line)}
th{font-size:12px;color:var(--muted);background:#f9fafb}
.cta{display:inline-block;background:var(--g);color:#fff;padding:10px 22px;border-radius:4px;font-weight:700;text-decoration:none;margin-top:8px}
a{color:var(--g)}
footer{background:var(--d);color:#cfe3d5;padding:20px 0;margin-top:32px;text-align:center;font-size:13px}
footer a{color:#fff}
</style>
</head>
<body>
<header><div class="wrap"><a href="/"><img src="/AlwaLogo.svg" alt="علوة"></a><a class="home" href="/prices.html">كل الأسعار</a></div></header>
<main class="wrap">
<nav class="bc"><a href="/">الرئيسية</a> / <a href="/prices.html">أسعار الجملة</a> / <a href="/prices/${product}/">${esc(pAr)}</a> / ${esc(countryAr)}</nav>
<div class="hero-row">
  <img src="/${imgFile}" alt="${esc(pAr)}" width="96" height="96" loading="eager" decoding="async">
  <div>
    <h1>سعر ${esc(pAr)} بالجملة في ${esc(countryAr)}</h1>
    <div class="price-big">${money(latest.price)}<span>/كغم</span></div>
    <div class="meta">
      <span>آخر تحديث: <b>${esc(latest.observed_on)}</b></span>
      ${change !== null ? `<span class="${chgCls}">${chgTxt}</span>` : ''}
      ${forecastNote}
    </div>
  </div>
</div>
${staleWarning}
<section>
<h2>تاريخ الأسعار (آخر 90 يوماً)</h2>
<table><thead><tr><th>التاريخ</th><th>السعر ($/كغم)</th><th>المصادر</th></tr></thead><tbody>${historyRows}</tbody></table>
</section>
${comparison.length ? `<section>
<h2>مقارنة مع دول أخرى (${esc(pAr)})</h2>
<table><thead><tr><th>الدولة</th><th>السعر</th><th>آخر تحديث</th></tr></thead><tbody>${comparisonRows}</tbody></table>
</section>` : ''}
<section>
<h2>هل تبيع أو تشتري ${esc(pAr)}؟</h2>
<p>سجّل شركتك في علوة مجاناً للتواصل مع المصدّرين والمشترين في ${esc(countryAr)} وحول العالم.</p>
<a class="cta" href="/#join">سجّل شركتك مجاناً</a>
</section>
</main>
<footer><div class="wrap"><p>الأسعار بالدولار الأمريكي للكيلوغرام الواحد — سوق الجملة.</p>
<p><a href="/prices.html">كل الأسعار</a> · <a href="/privacy-policy.html">الخصوصية</a> · <a href="/terms.html">الشروط</a></p></div></footer>
</body>
</html>`;
}

// ---------- hub المنتج ----------
function buildProductHub({ product, countriesData, hubDate }) {
  const pAr = pName(product);
  const imgFile = pImageFile(product);
  const imgUrl = pImageUrl(product);

  const rows = countriesData
    .filter(x => x.latest)
    .sort((a, b) => b.latest.observed_on.localeCompare(a.latest.observed_on))
    .map(x => `<tr><td><a href="/prices/${product}/${COUNTRIES[x.countryAr].slug}/">${esc(x.countryAr)}</a></td>
      <td><b>${money(x.latest.price)}</b></td>
      <td>${esc(x.latest.observed_on)}</td></tr>`).join('');

  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>أسعار ${esc(pAr)} بالجملة عالمياً — ${countriesData.length} دولة | علوة</title>
<meta name="description" content="أسعار الجملة لـ${esc(pAr)} في ${countriesData.length} دولة. آخر تحديث ${hubDate}. قارن الأسعار واعرف التوقعات الأسبوعية.">
<link rel="canonical" href="${SITE}/prices/${product}/">
<meta name="robots" content="index, follow">
<meta property="og:type" content="website">
<meta property="og:title" content="أسعار ${esc(pAr)} بالجملة عالمياً">
<meta property="og:image" content="${imgUrl}">
<meta property="og:url" content="${SITE}/prices/${product}/">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap">
<style>body{margin:0;background:#f6f7f9;font-family:Cairo,Tahoma,sans-serif;color:#1c1f26;line-height:1.65}
.wrap{max-width:920px;margin:auto;padding:0 16px}
.hero-row{display:flex;gap:14px;align-items:center;margin:16px 0 4px}
.hero-row img{width:72px;height:72px;object-fit:cover;border-radius:10px;border:1px solid #dde1e7;background:#fff;flex:none}
h1{font-size:24px;color:#04722b;margin:0}
table{border-collapse:collapse;width:100%;background:#fff;font-size:14px}
th,td{text-align:right;padding:10px;border-bottom:1px solid #dde1e7}th{background:#f9fafb;font-size:12px;color:#676d7a}
a{color:#04722b}header{background:#fff;border-bottom:1px solid #dde1e7;border-top:4px solid #063d1b}
header .wrap{display:flex;justify-content:space-between;align-items:center;padding-block:10px}header img{height:40px}</style>
</head>
<body>
<header><div class="wrap"><a href="/"><img src="/AlwaLogo.svg" alt="علوة"></a><a href="/prices.html">كل الأسعار</a></div></header>
<main class="wrap">
<nav style="padding:12px 0;font-size:13px"><a href="/">الرئيسية</a> / <a href="/prices.html">أسعار الجملة</a> / ${esc(pAr)}</nav>
<div class="hero-row">
  <img src="/${imgFile}" alt="${esc(pAr)}" width="72" height="72" loading="eager" decoding="async">
  <div>
    <h1>أسعار ${esc(pAr)} بالجملة عالمياً</h1>
    <p style="color:#676d7a;font-size:14px;margin:4px 0 0">آخر تحديث: ${hubDate} — ${countriesData.length} دولة</p>
  </div>
</div>
<table><thead><tr><th>الدولة</th><th>السعر ($/كغم)</th><th>آخر تحديث</th></tr></thead><tbody>${rows}</tbody></table>
</main></body></html>`;
}

// ---------- التشغيل ----------
async function main() {
  console.log('Fetching from Supabase...');
  const [records, forecasts] = await Promise.all([
    fetchAll('price_records', 'observed_on.desc,id.desc'),
    fetchAll('price_forecasts', 'published_on.desc,id.desc')
  ]);
  console.log(`Records: ${records.length}, Forecasts: ${forecasts.length}`);

  const validRecords = records.filter(r => {
    const p = Number(r.price);
    if (!Number.isFinite(p) || p <= 0) {
      console.warn(`Skip invalid price: ${r.product_id}/${r.country}=${r.price}`);
      return false;
    }
    return true;
  });
  console.log(`Valid records: ${validRecords.length}`);

  const recBy = {}, fcBy = {};
  for (const r of validRecords) (recBy[`${r.product_id}|${r.country}`] ||= []).push(r);
  for (const f of forecasts)    (fcBy[`${f.product_id}|${f.country}`] ||= []).push(f);

  const byProduct = {};
  for (const [key, recs] of Object.entries(recBy)) {
    const [prod, country] = key.split('|');
    (byProduct[prod] ||= []).push({ countryAr: country, latest: recs[0], records: recs });
  }

  let pages = 0, hubs = 0, skippedProducts = 0, skippedCountries = 0;

  for (const [product, list] of Object.entries(byProduct)) {
    if (!pExists(product)) {
      console.warn(`Skip unknown product "${product}" (${list.length} records)`);
      skippedProducts++;
      continue;
    }

    for (const item of list) {
      const cInfo = COUNTRIES[item.countryAr];
      if (!cInfo) {
        console.warn(`Skip unknown country "${item.countryAr}"`);
        skippedCountries++;
        continue;
      }

      const fc = fcBy[`${product}|${item.countryAr}`] || [];
      const html = buildCountryPage({
        product,
        countryAr: item.countryAr,
        countrySlug: cInfo.slug,
        countryEn: cInfo.en,
        records: item.records,
        forecasts: fc,
        otherCountries: list
      });

      const dir = path.join('./docs/prices', product, cInfo.slug);
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf8');
      pages++;
    }

    const validList = list.filter(x => COUNTRIES[x.countryAr]);
    if (validList.length) {
      const hubDate = validList.reduce((m, x) => x.latest.observed_on > m ? x.latest.observed_on : m, '2026-01-01');
      const hubHtml = buildProductHub({ product, countriesData: validList, hubDate });
      const hubDir = path.join('./docs/prices', product);
      fs.mkdirSync(hubDir, { recursive: true });
      fs.writeFileSync(path.join(hubDir, 'index.html'), hubHtml, 'utf8');
      hubs++;
    }
  }

  console.log(`✅ Generated ${pages} country pages + ${hubs} product hubs`);
  if (skippedProducts) console.log(`⚠️  Skipped unknown products: ${skippedProducts}`);
  if (skippedCountries) console.log(`⚠️  Skipped unknown countries: ${skippedCountries}`);
}

main().catch(e => { console.error(e); process.exit(1); });
