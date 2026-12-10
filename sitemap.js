// sitemap.js — يولّد sitemap.xml + news-sitemap.xml + stories-sitemap.xml
// (عربية + كردية + مقالات + هوية علوة + تصدير + صفحات البقالين + المؤلفين + القصص)
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const regions = require('./regions.json');
const worldRegions = require('./world-regions.json'); // ملف الدول الجديدة

const SITE = 'https://alwairaq.com';
const SITE_NAME = 'علوة نيوز';
const KURDISH_GOVS = ['erbil', 'sulaymaniyah', 'duhok', 'halabja'];

// خريطة ربط رمز الدولة برابطها في المتصفح
const COUNTRY_SLUG = {
  TH:'thailand', CA:'canada', TR:'turkey', BE:'belgium', IT:'italy',
  ES:'spain', CN:'china', US:'usa', NL:'netherlands', MX:'mexico',
  EG:'egypt', SY:'syria'
};

// مفاتيح Supabase لجلب المقالات والقصص
const SUPABASE_URL = 'https://biaasenkbydtmyqbtvzx.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable__aROsRno3ozsTymS1KTuGg_yazb3C_U';

const today = new Date().toISOString().split('T')[0];

// ---------- أدوات مساعدة ----------

// تعقيم النص داخل XML
function xmlEsc(str) {
    return String(str == null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}

// تاريخ آخر تعديل حقيقي للملف من سجل git (YYYY-MM-DD)، وإلا تاريخ اليوم
function gitDate(...files) {
    let latest = '';
    for (const f of files) {
        try {
            const d = execSync(`git log -1 --format=%cs -- "${f}"`, { stdio: ['ignore', 'pipe', 'ignore'] })
                .toString().trim();
            if (d && d > latest) latest = d;
        } catch (e) { /* تجاهل */ }
    }
    return latest || today;
}

// تحويل أي تاريخ إلى YYYY-MM-DD بتوقيت بغداد
const baghdadFmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Baghdad' });
function toYMD(value) {
    const d = new Date(value);
    if (isNaN(d)) return today;
    return baghdadFmt.format(d);
}

// مسار المقال بتوقيت UTC: يجب أن يطابق تماماً getArticlePathData في generate-news.js
function articlePath(article) {
    // تطابق المنطق: published_at ثم created_at ثم تاريخ اليوم
    const dateValue = article.published_at || article.created_at || new Date().toISOString();
    const d = new Date(dateValue);

    if (isNaN(d.getTime())) {
        const now = new Date();
        const y = now.getUTCFullYear();
        const m = String(now.getUTCMonth() + 1).padStart(2, '0');
        const day = String(now.getUTCDate()).padStart(2, '0');
        return `/news/${y}/${m}/${day}/${article.slug}`;
    }

    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, '0');
    const day = String(d.getUTCDate()).padStart(2, '0');
    return `/news/${y}/${m}/${day}/${article.slug}`;
}

// جلب المقالات المنشورة
async function fetchArticles() {
    const res = await fetch(
        `${SUPABASE_URL}/rest/v1/articles?status=eq.published&select=slug,title,published_at,created_at,updated_at&order=published_at.desc&limit=5000`,
        {
            headers: {
                'apikey': SUPABASE_ANON_KEY,
                'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
            }
        }
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return Array.isArray(data) ? data : [];
}

// جلب القصص (Web Stories) المنشورة
async function fetchStories() {
    const res = await fetch(
        `${SUPABASE_URL}/rest/v1/stories?status=eq.published&select=slug,published_at,created_at,updated_at&order=published_at.desc&limit=5000`,
        {
            headers: {
                'apikey': SUPABASE_ANON_KEY,
                'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
            }
        }
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return Array.isArray(data) ? data : [];
}

async function generateSitemap() {

    // تواريخ تعديل حقيقية بدل "اليوم" لكل الصفحات
    const iraqPagesDate = gitDate('generate.js', 'regions.json');
    const sellersDate   = gitDate('generate-sellers.js', 'regions.json');
    const worldDate     = gitDate('generate-world.js', 'world-regions.json');
    const homeDate      = gitDate('index.html');
    const aboutExists   = fs.existsSync('./about-alwa/index.html') || fs.existsSync('./docs/about-alwa/index.html');
    const aboutDate     = gitDate('about-alwa');

    // جلب المقالات أولاً
    let articles = null;
    try {
        console.log('جاري جلب المقالات لخريطة الموقع...');
        articles = await fetchArticles();
    } catch (e) {
        console.error('فشل جلب المقالات:', e.message);
    }

    // حماية: إذا فشل الجلب وكانت هناك خريطة قديمة، لا نستبدلها بنسخة ناقصة
    if (articles === null && fs.existsSync('./docs/sitemap.xml')) {
        console.error('⚠️ تم الإبقاء على sitemap.xml القديم لأن جلب المقالات فشل.');
        return;
    }
    articles = articles || [];

    // جلب القصص
    let stories = null;
    try {
        console.log('جاري جلب القصص لخريطة الموقع...');
        stories = await fetchStories();
    } catch (e) {
        console.error('فشل جلب القصص:', e.message);
    }
    stories = stories || [];

    // أحدث تاريخ تعديل بين المقالات (لصفحة الأخبار)
    let newsIndexDate = iraqPagesDate;
    articles.forEach(a => {
        const d = toYMD(a.updated_at || a.published_at || a.created_at);
        if (d > newsIndexDate) newsIndexDate = d;
    });

    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">

<url>
<loc>${SITE}/</loc>
<lastmod>${homeDate}</lastmod>
<priority>1.0</priority>
<changefreq>daily</changefreq>
</url>

<url>
<loc>${SITE}/news/</loc>
<lastmod>${newsIndexDate}</lastmod>
<priority>0.9</priority>
<changefreq>daily</changefreq>
</url>
`;

    // الرئيسية والأخبار
    let total = 2;

    // صفحة الهوية الرسمية لعلوة (تُضاف فقط إذا كانت موجودة فعلاً)
    if (aboutExists) {
        xml += `
<url>
<loc>${SITE}/about-alwa/</loc>
<lastmod>${aboutDate}</lastmod>
<priority>0.7</priority>
</url>
`;
        total++;
    } else {
        console.warn('⚠️ صفحة about-alwa غير موجودة، لم تُضف إلى الخريطة.');
    }

    regions.forEach(gov => {

        // صفحة المحافظة العربية
        xml += `<url><loc>${SITE}/iraq/${gov.g}/</loc><lastmod>${iraqPagesDate}</lastmod><priority>0.9</priority></url>\n`;
        total++;

        // صفحات المناطق العربية
        gov.a.forEach(area => {
            xml += `<url><loc>${SITE}/iraq/${gov.g}/${area.s}/</loc><lastmod>${iraqPagesDate}</lastmod><priority>0.8</priority></url>\n`;
            total++;
        });

        // النسخة الكردية
        if (KURDISH_GOVS.includes(gov.g)) {

            xml += `<url><loc>${SITE}/ckb/iraq/${gov.g}/</loc><lastmod>${iraqPagesDate}</lastmod><priority>0.9</priority></url>\n`;
            total++;

            gov.a.forEach(area => {
                xml += `<url><loc>${SITE}/ckb/iraq/${gov.g}/${area.s}/</loc><lastmod>${iraqPagesDate}</lastmod><priority>0.8</priority></url>\n`;
                total++;
            });
        }
    });

    // --- صفحات تسجيل البقالين (/sellers/) ---
    regions.forEach(gov => {

        xml += `<url><loc>${SITE}/sellers/iraq/${gov.g}/</loc><lastmod>${sellersDate}</lastmod><priority>0.8</priority></url>\n`;
        total++;

        gov.a.forEach(area => {
            xml += `<url><loc>${SITE}/sellers/iraq/${gov.g}/${area.s}/</loc><lastmod>${sellersDate}</lastmod><priority>0.7</priority></url>\n`;
            total++;
        });
    });

    // --- صفحات الدول الجديدة (التصدير) ---
    worldRegions.countries.forEach(country => {
        const slug = COUNTRY_SLUG[country.code];
        if (!slug) return;

        xml += `<url><loc>${SITE}/${slug}/</loc><lastmod>${worldDate}</lastmod><priority>0.9</priority></url>\n`;
        total++;

        country.regions.forEach(region => {
            xml += `<url><loc>${SITE}/${slug}/${region.slug}/</loc><lastmod>${worldDate}</lastmod><priority>0.8</priority></url>\n`;
            total++;
        });
    });

    // --- صفحات المؤلفين (تُقرأ من مجلد authors في المستودع) ---
    const authorsDir = fs.existsSync('./authors') ? './authors' : './docs/authors';
    if (fs.existsSync(authorsDir)) {
        fs.readdirSync(authorsDir)
            .filter(f => f.endsWith('.html') && f !== 'index.html')
            .forEach(f => {
                const name = f.replace(/\.html$/, '');
                const lm = gitDate(path.join('authors', f));
                xml += `<url><loc>${SITE}/authors/${encodeURIComponent(name)}</loc><lastmod>${lm}</lastmod><priority>0.6</priority></url>\n`;
                total++;
            });
    }

    // --- المقالات ---
    articles.forEach(article => {
        if (!article.slug) return;
        const lm = toYMD(article.updated_at || article.published_at || article.created_at);
        xml += `<url><loc>${SITE}${articlePath(article)}</loc><lastmod>${lm}</lastmod><priority>0.8</priority></url>\n`;
        total++;
    });

    xml += '\n</urlset>';

    fs.mkdirSync('./docs', { recursive: true });
    fs.writeFileSync('./docs/sitemap.xml', xml, 'utf8');

    console.log(
        `✅ sitemap.xml يحتوي الآن على ${total} رابط (عراق + كردي + بقالين + تصدير + مقالات + مؤلفين + هوية علوة)`
    );

    // ---------- news-sitemap.xml: مقالات آخر 48 ساعة ----------
    const cutoff = Date.now() - 48 * 3600 * 1000;
    const recent = articles.filter(a =>
        a.slug && a.published_at && new Date(a.published_at).getTime() > cutoff
    );

    let nx = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
`;
    recent.forEach(a => {
        nx += `<url>
<loc>${SITE}${articlePath(a)}</loc>
<news:news>
<news:publication><news:name>${xmlEsc(SITE_NAME)}</news:name><news:language>ar</news:language></news:publication>
<news:publication_date>${new Date(a.published_at).toISOString()}</news:publication_date>
<news:title>${xmlEsc(a.title)}</news:title>
</news:news>
</url>
`;
    });
    nx += '</urlset>';

    fs.writeFileSync('./docs/news-sitemap.xml', nx, 'utf8');
    console.log(`✅ news-sitemap.xml يحتوي على ${recent.length} مقال (آخر 48 ساعة)`);

    // ---------- stories-sitemap.xml: قصص الويب (Web Stories) ----------
    let sx = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
`;
    stories.forEach(s => {
        const lm = toYMD(s.updated_at || s.published_at || s.created_at);
        // رابط الستوري كما تم توليده في generate-stories.js
        sx += `<url>
<loc>${SITE}/news/stories/${s.slug}/</loc>
<lastmod>${lm}</lastmod>
</url>
`;
    });
    sx += '</urlset>';

    fs.writeFileSync('./docs/stories-sitemap.xml', sx, 'utf8');
    console.log(`✅ stories-sitemap.xml يحتوي على ${stories.length} قصة منشورة`);
}

generateSitemap();
