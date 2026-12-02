// sitemap.js — يولّد sitemap.xml (عربية + كردية + مقالات + هوية علوة + تصدير + صفحات البقالين + المؤلفين)
const fs = require('fs');
const regions = require('./regions.json');
const worldRegions = require('./world-regions.json'); // ملف الدول الجديدة

const SITE = 'https://alwairaq.com';
const today = new Date().toISOString().split('T')[0];
const KURDISH_GOVS = ['erbil', 'sulaymaniyah', 'duhok', 'halabja'];

// خريطة ربط رمز الدولة برابطها في المتصفح
const COUNTRY_SLUG = {
  TH:'thailand', CA:'canada', TR:'turkey', BE:'belgium', IT:'italy',
  ES:'spain', CN:'china', US:'usa', NL:'netherlands', MX:'mexico',
  EG:'egypt', SY:'syria'
};

// مفاتيح Supabase لجلب المقالات
const SUPABASE_URL = 'https://biaasenkbydtmyqbtvzx.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable__aROsRno3ozsTymS1KTuGg_yazb3C_U';

async function generateSitemap() {

    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">

<url>
<loc>${SITE}/</loc>
<lastmod>${today}</lastmod>
<priority>1.0</priority>
<changefreq>daily</changefreq>
</url>

<url>
<loc>${SITE}/news/</loc>
<lastmod>${today}</lastmod>
<priority>0.9</priority>
<changefreq>daily</changefreq>
</url>

<url>
<loc>${SITE}/about-alwa/</loc>
<lastmod>${today}</lastmod>
<priority>0.7</priority>
</url>
`;

    // الرئيسية والأخبار وصفحة الهوية الرسمية لعلوة
    let total = 3;

    regions.forEach(gov => {

        // صفحة المحافظة العربية
        xml += `<url><loc>${SITE}/iraq/${gov.g}/</loc><lastmod>${today}</lastmod><priority>0.9</priority></url>\n`;
        total++;

        // صفحات المناطق العربية
        gov.a.forEach(area => {
            xml += `<url><loc>${SITE}/iraq/${gov.g}/${area.s}/</loc><lastmod>${today}</lastmod><priority>0.8</priority></url>\n`;
            total++;
        });

        // النسخة الكردية
        if (KURDISH_GOVS.includes(gov.g)) {

            xml += `<url><loc>${SITE}/ckb/iraq/${gov.g}/</loc><lastmod>${today}</lastmod><priority>0.9</priority></url>\n`;
            total++;

            gov.a.forEach(area => {
                xml += `<url><loc>${SITE}/ckb/iraq/${gov.g}/${area.s}/</loc><lastmod>${today}</lastmod><priority>0.8</priority></url>\n`;
                total++;
            });
        }
    });

    // --- صفحات تسجيل البقالين (/sellers/) ---
    regions.forEach(gov => {

        // صفحة المحافظة للبقالين
        xml += `<url><loc>${SITE}/sellers/iraq/${gov.g}/</loc><lastmod>${today}</lastmod><priority>0.8</priority></url>\n`;
        total++;

        // صفحات المناطق للبقالين
        gov.a.forEach(area => {
            xml += `<url><loc>${SITE}/sellers/iraq/${gov.g}/${area.s}/</loc><lastmod>${today}</lastmod><priority>0.7</priority></url>\n`;
            total++;
        });
    });

    // --- إضافة صفحات الدول الجديدة (التصدير) ---
    worldRegions.countries.forEach(country => {
        const slug = COUNTRY_SLUG[country.code];
        if (!slug) return;

        // صفحة الدولة الرئيسية
        xml += `<url><loc>${SITE}/${slug}/</loc><lastmod>${today}</lastmod><priority>0.9</priority></url>\n`;
        total++;

        // صفحات المناطق داخل الدولة
        country.regions.forEach(region => {
            xml += `<url><loc>${SITE}/${slug}/${region.slug}/</loc><lastmod>${today}</lastmod><priority>0.8</priority></url>\n`;
            total++;
        });
    });

    // --- صفحات المؤلفين (تُقرأ تلقائياً من مجلد docs/authors) ---
    const authorsDir = './docs/authors';
    if (fs.existsSync(authorsDir)) {
        fs.readdirSync(authorsDir)
            .filter(f => f.endsWith('.html') && f !== 'index.html')
            .forEach(f => {
                const name = f.replace(/\.html$/, '');
                xml += `<url><loc>${SITE}/authors/${encodeURIComponent(name)}</loc><lastmod>${today}</lastmod><priority>0.6</priority></url>\n`;
                total++;
            });
    }

    // جلب المقالات المنشورة من Supabase وإضافتها إلى خريطة الموقع
    try {

        console.log("جاري جلب المقالات لخريطة الموقع...");

        // تمت إضافة limit=5000 لضمان جلب كل المقالات
        const res = await fetch(
            `${SUPABASE_URL}/rest/v1/articles?status=eq.published&select=slug,published_at&limit=5000`,
            {
                headers: {
                    'apikey': SUPABASE_ANON_KEY,
                    'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
                }
            }
        );

        if (res.ok) {

            const articles = await res.json();

            if (Array.isArray(articles)) {

                articles.forEach(article => {
                    // استخراج التاريخ لبناء الرابط الجديد
                    let urlPath = `/news/${article.slug}`;
                    let lastModDate = today;

                    if (article.published_at) {
                        const d = new Date(article.published_at);
                        const y = d.getFullYear();
                        const m = String(d.getMonth() + 1).padStart(2, '0');
                        const day = String(d.getDate()).padStart(2, '0');

                        urlPath = `/news/${y}/${m}/${day}/${article.slug}`;
                        lastModDate = `${y}-${m}-${day}`;
                    }

                    // إضافة الرابط الجديد بدون .html
                    xml += `<url><loc>${SITE}${urlPath}</loc><lastmod>${lastModDate}</lastmod><priority>0.8</priority></url>\n`;

                    total++;
                });
            }

        } else {

            console.error(
                "فشل جلب المقالات، كود الخطأ:",
                res.status
            );
        }

    } catch (e) {

        console.error(
            "حدث خطأ أثناء جلب المقالات لخريطة الموقع:",
            e
        );
    }

    // إغلاق خريطة الموقع
    xml += '\n</urlset>';

    // حفظ خريطة الموقع داخل مجلد docs
    fs.writeFileSync('./docs/sitemap.xml', xml, 'utf8');

    console.log(
        `✅ sitemap.xml يحتوي الآن على ${total} رابط (عراق + كردي + بقالين + تصدير + مقالات + مؤلفين + هوية علوة)`
    );
}

generateSitemap();
