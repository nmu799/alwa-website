const fs = require('fs');
const path = require('path');

const SUPABASE_URL = 'https://biaasenkbydtmyqbtvzx.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable__aROsRno3ozsTymS1KTuGg_yazb3C_U';
const SITE_URL = 'https://alwairaq.com';
const STORIES_DIR = './docs/news/stories';
const COVER_TAG = 'تقرير زراعي'; // الوسم البرتقالي على الغلاف
const GENERATOR_MARK = '<meta name="generator" content="alwa-stories">';

// جلب البيانات من Supabase
async function fetchStories() {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/stories?status=eq.published&select=*,story_pages(*)`, {
        headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': `Bearer ${SUPABASE_ANON_KEY}` }
    });
    // إيقاف التشغيل عند الخطأ حتى لا تُمسح القصص أو السايت ماب
    if (!res.ok) throw new Error(`فشل جلب القصص: ${res.status} ${await res.text()}`);
    const data = await res.json();
    // ترتيب الصفحات داخل كل قصة
    data.forEach(story => {
        if (story.story_pages) {
            story.story_pages.sort((a, b) => a.page_order - b.page_order);
        }
    });
    return data;
}

// منع النصوص من كسر كود الصفحة
function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
}

const storyUrl = slug => `${SITE_URL}/news/stories/${encodeURIComponent(slug)}/`;

// حركة دخول العناصر بالتتابع
const anim = delay => `animate-in="fly-in-bottom" animate-in-delay="${delay}s"`;

function buildPage({ id, image, alt, content, shade = 'shade', layer = 'content', brand = true, extra = '' }) {
    return `
    <amp-story-page id="${id}">
        <amp-story-grid-layer template="fill">
            <amp-img src="${escapeHtml(image)}" layout="fill" alt="${escapeHtml(alt)}"></amp-img>
        </amp-story-grid-layer>
        <amp-story-grid-layer template="fill" class="${shade}"></amp-story-grid-layer>
        <amp-story-grid-layer template="vertical" class="${layer}">
            ${brand ? '<div class="brand">علوة نيوز</div>' : ''}
            ${content}
        </amp-story-grid-layer>${extra}
    </amp-story-page>`;
}

// جلب المقالات المنشورة وحساب رابط كل منها
async function fetchArticleUrls() {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/articles?status=eq.published&select=id,slug,published_at,created_at`, {
        headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': `Bearer ${SUPABASE_ANON_KEY}` }
    });
    if (!res.ok) throw new Error(`فشل جلب المقالات: ${res.status} ${await res.text()}`);
    return new Map((await res.json()).filter(a => a.slug).map(a => [String(a.id), articleUrlFor(a)]));
}

// نفس طريقة سكربت المقالات: /news/السنة/الشهر/اليوم/slug بتوقيت UTC
function articleUrlFor(article) {
    let date = new Date(article.published_at || article.created_at || Date.now());
    if (isNaN(date.getTime())) date = new Date();
    const [year, month, day] = date.toISOString().slice(0, 10).split('-');
    return `${SITE_URL}/news/${year}/${month}/${day}/${encodeURIComponent(article.slug)}`;
}

// دالة لتوليد كود AMP للقصة الواحدة
function generateAMPStory(story) {
    const canonicalUrl = storyUrl(story.slug);
    const articleUrl = story.articleUrl || `${SITE_URL}/news/`;

    // الصفحة الأولى: الغلاف
    let pagesHtml = buildPage({
        id: 'cover',
        image: story.poster_url,
        alt: story.title,
        content: `<span class="tag" ${anim(0.1)}>${COVER_TAG}</span>
            <h1 ${anim(0.25)}>${escapeHtml(story.title)}</h1>
            <div class="bar" ${anim(0.45)}></div>`
    });

    // صفحات المحتوى
    (story.story_pages || []).forEach((page, index) => {
        pagesHtml += buildPage({
            id: `page-${index + 1}`,
            image: page.image_url,
            alt: page.heading || 'صورة القصة',
            content: [
                page.heading ? `<h2 ${anim(0.15)}>${escapeHtml(page.heading)}</h2>
            <div class="bar" ${anim(0.35)}></div>` : '',
                page.text_content ? `<p ${anim(0.5)}>${escapeHtml(page.text_content)}</p>` : ''
            ].join('\n            ')
        });
    });

    // الصفحة الأخيرة: رابط المقال الأصلي
    pagesHtml += buildPage({
        id: 'outro',
        image: story.poster_url,
        alt: 'اقرأ المزيد',
        shade: 'end',
        layer: 'center',
        brand: false,
        content: `<h2 ${anim(0.15)}>هل تريد معرفة المزيد؟</h2>
            <div class="bar" ${anim(0.3)}></div>
            <p ${anim(0.45)}>اقرأ التقرير الكامل والتفاصيل على موقع علوة نيوز.</p>`,
        extra: `
        <amp-story-page-outlink layout="nodisplay" theme="custom" cta-accent-color="#ff6600" cta-accent-element="background">
            <a href="${articleUrl}">اقرأ المقال كاملاً</a>
        </amp-story-page-outlink>`
    });

    return `<!DOCTYPE html>
<html amp lang="ar" dir="rtl">
<head>
    <meta charset="utf-8">
    <title>${escapeHtml(story.title)} - علوة نيوز</title>
    ${GENERATOR_MARK}
    <link rel="canonical" href="${canonicalUrl}">
    <meta name="viewport" content="width=device-width,minimum-scale=1,initial-scale=1">
    <meta name="robots" content="index, follow, max-image-preview:large">
    <script async src="https://cdn.ampproject.org/v0.js"></script>
    <script async custom-element="amp-story" src="https://cdn.ampproject.org/v0/amp-story-1.0.js"></script>
    <style amp-boilerplate>body{-webkit-animation:-amp-start 8s steps(1,end) 0s 1 normal both;-moz-animation:-amp-start 8s steps(1,end) 0s 1 normal both;-ms-animation:-amp-start 8s steps(1,end) 0s 1 normal both;animation:-amp-start 8s steps(1,end) 0s 1 normal both}@-webkit-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-moz-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-ms-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-o-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}</style><noscript><style amp-boilerplate>body{-webkit-animation:none;-moz-animation:none;-ms-animation:none;animation:none}</style></noscript>
    <style amp-custom>
amp-story{font-family:'Tajawal',sans-serif;color:#fff}
amp-story-page{background:#06200f}
amp-img img{object-fit:cover}
.shade{background:linear-gradient(180deg,rgba(0,0,0,.45) 0%,rgba(0,0,0,0) 22%,rgba(0,0,0,0) 40%,rgba(3,22,11,.82) 68%,rgba(3,22,11,.97) 100%)}
.content{align-content:end;padding:24px 22px 48px;text-align:right}
.brand{position:absolute;top:26px;right:18px;background:#04722b;font:800 13px 'Alexandria',sans-serif;padding:6px 14px;border-radius:30px}
.tag{justify-self:start;background:#ff6600;font:700 13px 'Alexandria',sans-serif;padding:5px 12px;border-radius:6px;margin:0 0 14px}
h1,h2{font-family:'Alexandria',sans-serif;font-weight:800;margin:0;text-shadow:0 2px 12px rgba(0,0,0,.45)}
h1{font-size:34px;line-height:1.5}
h2{font-size:27px;line-height:1.55;color:#ffd34d}
.bar{width:64px;height:5px;border-radius:5px;background:#ff6600;margin:16px 0;justify-self:start}
p{font-size:19px;font-weight:500;line-height:1.75;margin:0}
.end{background:linear-gradient(160deg,rgba(4,114,43,.88),rgba(3,30,15,.96))}
.center{align-content:center;justify-items:center;text-align:center;padding:24px}
.center .bar{justify-self:center}
    </style>
    <link href="https://fonts.googleapis.com/css2?family=Alexandria:wght@700;800&family=Tajawal:wght@500;700&display=swap" rel="stylesheet">
</head>
<body>
    <amp-story standalone
        title="${escapeHtml(story.title)}"
        publisher="علوة نيوز"
        publisher-logo-src="${SITE_URL}/AlwaLogo.svg"
        poster-portrait-src="${escapeHtml(story.poster_url)}">
        ${pagesHtml}
    </amp-story>
</body>
</html>`;
}

// التشغيل الرئيسي
async function main() {
    console.log('جاري جلب القصص...');
    const stories = await fetchStories();
    const articleUrls = await fetchArticleUrls();
    stories.forEach(story => {
        story.articleUrl = articleUrls.get(String(story.article_id));
    });

    if (!fs.existsSync(STORIES_DIR)) {
        fs.mkdirSync(STORIES_DIR, { recursive: true });
    }

    let sitemapUrls = '';

    // تجاهل الروابط التي لا تصلح اسماً لمجلد
    const valid = stories.filter(s => s.slug && !/[\/\\]/.test(s.slug) && !['.', '..'].includes(s.slug));

    // حذف صفحات القصص المحذوفة أو التي رجعت مسودة (القصص المولّدة فقط)
    const slugs = new Set(valid.map(s => s.slug));
    for (const entry of fs.readdirSync(STORIES_DIR, { withFileTypes: true })) {
        if (!entry.isDirectory() || slugs.has(entry.name)) continue;
        const file = path.join(STORIES_DIR, entry.name, 'index.html');
        if (!fs.existsSync(file)) continue;
        const html = fs.readFileSync(file, 'utf8');
        if (html.includes(GENERATOR_MARK) || (html.includes('<amp-story') && html.includes('publisher="علوة نيوز"'))) {
            fs.rmSync(path.join(STORIES_DIR, entry.name), { recursive: true });
            console.log(`🗑️ تم حذف قصة: ${entry.name}`);
        }
    }

    valid.forEach(story => {
        // إنشاء مجلد لكل قصة
        const storyDir = path.join(STORIES_DIR, story.slug);
        if (!fs.existsSync(storyDir)) fs.mkdirSync(storyDir, { recursive: true });

        // توليد صفحة AMP
        const html = generateAMPStory(story);
        fs.writeFileSync(path.join(storyDir, 'index.html'), html, 'utf8');
        console.log(`✅ تم توليد قصة: ${story.slug}`);

        // إضافة الرابط للسايت ماب
        sitemapUrls += `
        <url>
            <loc>${storyUrl(story.slug)}</loc>
            <lastmod>${new Date(story.published_at || story.created_at).toISOString().split('T')[0]}</lastmod>
        </url>`;
    });

    // إنشاء سايت ماب خاص بالقصص
    const sitemapContent = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
    ${sitemapUrls}
</urlset>`;
    
    fs.writeFileSync(path.join('./docs', 'stories-sitemap.xml'), sitemapContent, 'utf8');
    console.log('✅ تم إنشاء ملف stories-sitemap.xml');
}

main().catch(err => {
    console.error(err);
    process.exit(1);
});
