const fs = require('fs');
const path = require('path');

const SUPABASE_URL = 'https://biaasenkbydtmyqbtvzx.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable__aROsRno3ozsTymS1KTuGg_yazb3C_U';
const SITE_URL = 'https://alwairaq.com';
const STORIES_DIR = './docs/news/stories';

// جلب البيانات من Supabase
async function fetchStories() {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/stories?status=eq.published&select=*,story_pages(*)`, {
        headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': `Bearer ${SUPABASE_ANON_KEY}` }
    });
    if (!res.ok) return [];
    const data = await res.json();
    // ترتيب الصفحات داخل كل قصة
    data.forEach(story => {
        if (story.story_pages) {
            story.story_pages.sort((a, b) => a.page_order - b.page_order);
        }
    });
    return data;
}

// دالة لتوليد كود AMP للقصة الواحدة
function generateAMPStory(story) {
    const canonicalUrl = `${SITE_URL}/news/stories/${story.slug}/`;
    // رابط المقال الأصلي (إذا وجد)
    const articleUrl = story.article_id ? `${SITE_URL}/news/` : `${SITE_URL}/news/`; // يمكنك تخصيصه لاحقاً بجلب الـ slug الحقيقي

    let pagesHtml = '';

    // الصفحة الأولى: الغلاف
    pagesHtml += `
    <amp-story-page id="cover">
        <amp-story-grid-layer template="fill">
            <amp-img src="${story.poster_url}" layout="responsive" width="720" height="1280" alt="${story.title}"></amp-img>
        </amp-story-grid-layer>
        <amp-story-grid-layer template="vertical" class="cover-layer">
            <h1 class="story-title">${story.title}</h1>
        </amp-story-grid-layer>
    </amp-story-page>`;

    // صفحات المحتوى
    if (story.story_pages && story.story_pages.length > 0) {
        story.story_pages.forEach((page, index) => {
            pagesHtml += `
            <amp-story-page id="page-${index + 1}">
                <amp-story-grid-layer template="fill">
                    <amp-img src="${page.image_url}" layout="responsive" width="720" height="1280" alt="${page.heading || 'صورة القصة'}"></amp-img>
                </amp-story-grid-layer>
                <amp-story-grid-layer template="vertical" class="text-layer">
                    ${page.heading ? `<h2 class="page-heading">${page.heading}</h2>` : ''}
                    ${page.text_content ? `<p class="page-text">${page.text_content}</p>` : ''}
                </amp-story-grid-layer>
            </amp-story-page>`;
        });
    }

    // الصفحة الأخيرة: رابط المقال الأصلي
    pagesHtml += `
    <amp-story-page id="outro">
        <amp-story-grid-layer template="fill">
            <amp-img src="${story.poster_url}" layout="responsive" width="720" height="1280" alt="اقرأ المزيد"></amp-img>
        </amp-story-grid-layer>
        <amp-story-grid-layer template="vertical" class="outro-layer">
            <h2>هل تريد معرفة المزيد؟</h2>
            <p>اقرأ التقرير الكامل والتفاصيل على موقع علوة نيوز.</p>
            <a href="${articleUrl}" class="cta-button">اقرأ المقال كاملاً</a>
        </amp-story-grid-layer>
    </amp-story-page>`;

    return `<!DOCTYPE html>
<html amp lang="ar" dir="rtl">
<head>
    <meta charset="utf-8">
    <title>${story.title} - علوة نيوز</title>
    <link rel="canonical" href="${canonicalUrl}">
    <meta name="viewport" content="width=device-width,minimum-scale=1,initial-scale=1">
    <meta name="robots" content="index, follow, max-image-preview:large">
    <script async src="https://cdn.ampproject.org/v0.js"></script>
    <script async custom-element="amp-story" src="https://cdn.ampproject.org/v0/amp-story-1.0.js"></script>
    <style amp-boilerplate>body{-webkit-animation:-amp-start 8s steps(1,end) 0s 1 normal both;-moz-animation:-amp-start 8s steps(1,end) 0s 1 normal both;-ms-animation:-amp-start 8s steps(1,end) 0s 1 normal both;animation:-amp-start 8s steps(1,end) 0s 1 normal both}@-webkit-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-moz-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-ms-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-o-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}</style><noscript><style amp-boilerplate>body{-webkit-animation:none;-moz-animation:none;-ms-animation:none;animation:none}</style></noscript>
    <style amp-custom>
        body { font-family: 'Cairo', sans-serif; }
        .story-title { color: #fff; font-size: 2.5rem; text-align: center; text-shadow: 2px 2px 10px rgba(0,0,0,0.9); padding: 20px; margin-top: 50%; font-weight: bold; }
        .cover-layer { background: linear-gradient(to top, rgba(0,0,0,0.8), transparent); }
        .text-layer { background: linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.5) 50%, transparent 100%); padding: 30px; justify-content: flex-end; }
        .page-heading { color: #f1c548; font-size: 2rem; margin: 0 0 15px 0; text-shadow: 1px 1px 5px rgba(0,0,0,0.8); }
        .page-text { color: #fff; font-size: 1.2rem; line-height: 1.6; margin: 0; text-shadow: 1px 1px 3px rgba(0,0,0,0.8); }
        .outro-layer { background: rgba(4, 114, 43, 0.9); justify-content: center; align-items: center; text-align: center; padding: 20px; }
        .outro-layer h2 { color: #fff; font-size: 2rem; margin-bottom: 10px; }
        .outro-layer p { color: #d4edda; font-size: 1.2rem; margin-bottom: 30px; }
        .cta-button { background: #ff6600; color: #fff; padding: 15px 30px; border-radius: 50px; text-decoration: none; font-weight: bold; font-size: 1.2rem; border: 2px solid #fff; }
    </style>
    <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap" rel="stylesheet">
</head>
<body>
    <amp-story standalone
        title="${story.title}"
        publisher="علوة نيوز"
        publisher-logo-src="${SITE_URL}/AlwaLogo.svg"
        poster-portrait-src="${story.poster_url}">
        ${pagesHtml}
    </amp-story>
</body>
</html>`;
}

// التشغيل الرئيسي
async function main() {
    console.log('جاري جلب القصص...');
    const stories = await fetchStories();
    
    if (!fs.existsSync(STORIES_DIR)) {
        fs.mkdirSync(STORIES_DIR, { recursive: true });
    }

    let sitemapUrls = '';

    stories.forEach(story => {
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
            <loc>${SITE_URL}/news/stories/${story.slug}/</loc>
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

main().catch(console.error);
