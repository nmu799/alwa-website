const fs = require('fs');
const path = require('path');

const SUPABASE_URL = 'https://biaasenkbydtmyqbtvzx.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable__aROsRno3ozsTymS1KTuGg_yazb3C_U';

const SITE_URL = 'https://alwairaq.com';
const NEWS_DIR = './docs/news';
const SITE_NAME = 'علوة نيوز';

// شعار الناشر: جوجل لا يدعم SVG في الشعار، لذلك نستخدم PNG
const PUBLISHER_LOGO = `${SITE_URL}/alwa.png`;
const DEFAULT_IMAGE = `${SITE_URL}/alwa-og.jpg`;

// 👇 أسماء الكُتاب وروابط صفحاتهم (نفس شكل الرابط الموجود في sitemap) 👇
const AUTHOR_1 = 'أحمد وليد عباس';
const AUTHOR_1_URL = `${SITE_URL}/authors/ahmed-waleed`;

const AUTHOR_2 = 'صاحب عادل عباس';
const AUTHOR_2_ROLE = 'محلل بيانات';
const AUTHOR_2_URL = `${SITE_URL}/authors/sahib-adel`;

// ---------- أدوات مساعدة ----------

// تعقيم النص قبل وضعه داخل HTML أو خصائص meta
function esc(str) {
    return String(str == null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// تحويل رابط الصورة إلى رابط مطلق (جوجل يحتاج رابطاً كاملاً)
function absImage(url) {
    if (!url) return DEFAULT_IMAGE;
    if (/^https?:\/\//i.test(url)) return url;
    return `${SITE_URL}/${String(url).replace(/^\/+/, '')}`;
}

// دالة جلب البيانات
async function fetchData(endpoint) {
    try {
        const url = `${SUPABASE_URL}/rest/v1/${endpoint}&limit=5000`;
        const res = await fetch(url, {
            headers: {
                'apikey': SUPABASE_ANON_KEY,
                'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
            }
        });

        if (!res.ok) {
            console.error('خطأ في جلب البيانات:', res.status);
            return null;
        }

        const data = await res.json();
        return Array.isArray(data) ? data : [];

    } catch (error) {
        console.error('فشل الاتصال:', error.message);
        return null;
    }
}

// دالة استخراج مسار التاريخ من المقال
function getArticlePathData(article) {
    if (!article.published_at) return { year: '', month: '', day: '', urlPath: `news/${article.slug}` };

    const date = new Date(article.published_at);
    const year = date.getFullYear().toString();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return {
        year, month, day,
        urlPath: `news/${year}/${month}/${day}/${article.slug}`
    };
}

// ---------- قالب صفحة المقال الفردي ----------
function generateArticleHtml(article, categoryName) {

    const dateObj = article.published_at ? new Date(article.published_at) : null;
    const dateStr = dateObj ? dateObj.toLocaleDateString('ar-IQ', { year: 'numeric', month: 'long', day: 'numeric' }) : '';

    const image = absImage(article.image_url);
    const pathData = getArticlePathData(article);
    const articleUrl = `${SITE_URL}/${pathData.urlPath}`;

    const title = esc(article.title);
    const excerpt = esc(article.excerpt || '');
    const published = article.published_at || '';
    const modified = article.updated_at || article.published_at || '';

    // بيانات NewsArticle Schema
    const articleSchema = {
        "@context": "https://schema.org",
        "@type": "NewsArticle",
        "headline": String(article.title || '').slice(0, 110),
        "description": article.excerpt || "",
        "image": [image],
        ...(published ? { "datePublished": published } : {}),
        ...(modified ? { "dateModified": modified } : {}),
        "author": [
            {
                "@type": "Person",
                "name": AUTHOR_1,
                "url": AUTHOR_1_URL
            },
            {
                "@type": "Person",
                "name": AUTHOR_2,
                "jobTitle": AUTHOR_2_ROLE,
                "url": AUTHOR_2_URL
            }
        ],
        "publisher": {
            "@type": "Organization",
            "name": SITE_NAME,
            "url": `${SITE_URL}/`,
            "logo": { "@type": "ImageObject", "url": PUBLISHER_LOGO }
        },
        "mainEntityOfPage": { "@type": "WebPage", "@id": articleUrl },
        "inLanguage": "ar"
    };

    const articleSchemaHtml = JSON.stringify(articleSchema).replace(/</g, '\\u003c');

    const breadcrumbSchema = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            { "@type": "ListItem", "position": 1, "name": "الرئيسية", "item": `${SITE_URL}/` },
            { "@type": "ListItem", "position": 2, "name": SITE_NAME, "item": `${SITE_URL}/news/` },
            { "@type": "ListItem", "position": 3, "name": article.title }
        ]
    };
    const breadcrumbHtml = JSON.stringify(breadcrumbSchema).replace(/</g, '\\u003c');

    return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title} | ${SITE_NAME}</title>
    <meta name="description" content="${excerpt}">
    <meta name="robots" content="index, follow, max-image-preview:large">
    <meta name="author" content="${esc(AUTHOR_1)}, ${esc(AUTHOR_2)}">
    <meta name="theme-color" content="#04722b">
    <link rel="canonical" href="${articleUrl}">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${excerpt}">
    <meta property="og:image" content="${esc(image)}">
    <meta property="og:url" content="${articleUrl}">
    <meta property="og:type" content="article">
    <meta property="og:site_name" content="${SITE_NAME}">
    <meta property="og:locale" content="ar_IQ">
    ${published ? `<meta property="article:published_time" content="${esc(published)}">` : ''}
    ${modified ? `<meta property="article:modified_time" content="${esc(modified)}">` : ''}
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${title}">
    <meta name="twitter:description" content="${excerpt}">
    <meta name="twitter:image" content="${esc(image)}">
    <script type="application/ld+json">${articleSchemaHtml}</script>
    <script type="application/ld+json">${breadcrumbHtml}</script>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap" rel="stylesheet">
    <style>
        :root { --primary: #04722b; --orange: #ff6600; --bg: #f9f9f9; --ink: #1c1f26; }
        body { font-family: 'Cairo', sans-serif; background: var(--bg); color: var(--ink); margin: 0; line-height: 1.8; }
        header { background: #fff; padding: 15px; border-bottom: 3px solid var(--primary); text-align: center; }
        header a { display: inline-block; }
        header img { height: 50px; }
        .container { max-width: 800px; margin: 20px auto; background: #fff; padding: 20px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.05); }
        .cat-badge { display: inline-block; background: #e8f3ec; color: var(--primary); padding: 4px 12px; border-radius: 4px; font-size: 0.9rem; font-weight: bold; margin-bottom: 10px; }
        h1 { color: var(--primary); font-size: 1.8rem; margin-bottom: 10px; line-height: 1.4; }

        .meta { margin-bottom: 20px; border-bottom: 1px solid #eee; padding-bottom: 15px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; }
        .author-info { color: #000; font-size: 1.15rem; font-weight: 700; }
        .author-info a { color: #000; text-decoration: none; }
        .date-info { color: #666; font-size: 0.9rem; }

        .main-image { width: 100%; height: auto; border-radius: 8px; margin-bottom: 20px; object-fit: cover; max-height: 500px; }
        .content { font-size: 1.1rem; color: #333; overflow-wrap: break-word; }
        .content img, .content video, .content iframe { max-width: 100%; height: auto; }
        .content table { max-width: 100%; display: block; overflow-x: auto; }
        footer { text-align: center; padding: 20px; color: #666; font-size: 0.9rem; margin-top: 40px; border-top: 1px solid #ddd; }
        footer a { color: var(--primary); text-decoration: none; font-weight: bold; }
        @media (max-width: 600px) { h1 { font-size: 1.5rem; } .container { margin: 10px; padding: 15px; } }
    </style>
</head>
<body>
    <header>
        <a href="${SITE_URL}/">
            <img src="${SITE_URL}/AlwaLogo.svg" alt="${SITE_NAME}">
        </a>
    </header>
    <article class="container">
        ${categoryName ? `<span class="cat-badge">${esc(categoryName)}</span>` : ''}
        <h1>${title}</h1>

        <div class="meta">
            <span class="author-info">
                اعداد <a href="${AUTHOR_1_URL}" rel="author">${esc(AUTHOR_1)}</a>
                &nbsp;&nbsp;&nbsp;
                تحليل بيانات <a href="${AUTHOR_2_URL}" rel="author">${esc(AUTHOR_2)}</a>
            </span>
            ${dateStr ? `<time class="date-info" datetime="${esc(published)}">📅 ${dateStr}</time>` : ''}
        </div>

        ${article.image_url ? `<img src="${esc(image)}" alt="${title}" class="main-image" fetchpriority="high">` : ''}
        <div class="content">
            ${article.content || ''}
        </div>
    </article>
    <footer>
        <p>جميع الحقوق محفوظة &copy; ${new Date().getFullYear()} <a href="${SITE_URL}/">علوة نيوز ALWA</a></p>
        <p><a href="${SITE_URL}/news/">العودة إلى قسم الأخبار</a></p>
    </footer>
</body>
</html>`;
}

// صفحة تحويل للرابط القديم (/news/slug) لأن _redirects لا يعمل على GitHub Pages
function generateRedirectHtml(targetUrl) {
    return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <title>جاري التحويل...</title>
    <link rel="canonical" href="${targetUrl}">
    <meta http-equiv="refresh" content="0; url=${targetUrl}">
    <meta name="robots" content="noindex, follow">
</head>
<body>
    <p>تم نقل هذه الصفحة: <a href="${targetUrl}">اضغط هنا</a></p>
</body>
</html>`;
}

// ---------- قالب صفحة الأرشيف ----------
function generateIndexHtml(articles, categories) {
    let cards = '';
    let sliderHtml = '';

    if (articles.length > 0) {
        const sliderArticles = articles.slice(0, 5);
        sliderArticles.forEach((a, index) => {
            const pathData = getArticlePathData(a);
            sliderHtml += `
            <a href="${SITE_URL}/${pathData.urlPath}" class="slide ${index === 0 ? 'active' : ''}">
                <img src="${esc(absImage(a.image_url))}" alt="${esc(a.title)}" class="slide-img"${index === 0 ? ' fetchpriority="high"' : ' loading="lazy"'}>
                <div class="slide-content">
                    <h2>${esc(a.title)}</h2>
                </div>
            </a>`;
        });
    }

    articles.forEach(a => {
        const dateStr = a.published_at ? new Date(a.published_at).toLocaleDateString('ar-IQ') : '';
        const cat = categories.find(c => c.id === a.category_id);
        const catName = cat ? cat.name : 'عام';
        const catId = a.category_id || 'no-cat';
        const pathData = getArticlePathData(a);

        cards += `
        <a href="${SITE_URL}/${pathData.urlPath}" class="card" data-category="${esc(catId)}">
            ${a.image_url ? `<img src="${esc(absImage(a.image_url))}" alt="${esc(a.title)}" loading="lazy">` : ''}
            <div class="card-body">
                <span class="cat-badge">${esc(catName)}</span>
                <h3>${esc(a.title)}</h3>
                <p>${esc(a.excerpt || '')}</p>
                <div class="card-meta">📅 ${dateStr}</div>
            </div>
        </a>`;
    });

    let filterButtons = `<button class="filter-btn active" onclick="filterNews('all', this)">كل الأخبار</button>`;
    categories.forEach(c => {
        filterButtons += `<button class="filter-btn" onclick="filterNews('${esc(c.id)}', this)">${esc(c.name)}</button>`;
    });

    return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>علوة نيوز | أخبار وأسواق الخضار والفواكه في العراق</title>
    <meta name="description" content="تابع أحدث أخبار الزراعة والإنتاج الزراعي وأسواق الخضار والفواكه والتجارة الزراعية والأمن الغذائي في العراق والوطن العربي عبر علوة نيوز.">
    <meta name="robots" content="index, follow, max-image-preview:large">
    <meta name="theme-color" content="#04722b">
    <link rel="canonical" href="${SITE_URL}/news/">
    <meta property="og:title" content="علوة نيوز | أخبار الزراعة والأسواق">
    <meta property="og:description" content="أخبار الزراعة والإنتاج وأسواق الخضار والفواكه في العراق والوطن العربي.">
    <meta property="og:image" content="${DEFAULT_IMAGE}">
    <meta property="og:url" content="${SITE_URL}/news/">
    <meta property="og:type" content="website">
    <meta property="og:locale" content="ar_IQ">
    <meta name="twitter:card" content="summary_large_image">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap" rel="stylesheet">
    <style>
        :root { --primary: #04722b; --orange: #ff6600; --bg: #f6f7f9; --ink: #1c1f26; }
        body { font-family: 'Cairo', sans-serif; background: var(--bg); margin: 0; color: var(--ink); }
        header { background: var(--primary); color: #fff; padding: 20px; text-align: center; }
        header h1 { margin: 0; font-size: 2rem; }
        header p { margin: 5px 0 0; color: #d4edda; }
        .slider-wrapper { max-width: 1200px; margin: 20px auto 0; padding: 0 15px; }
        .slider { position: relative; width: 100%; height: 350px; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.15); }
        .slide { position: absolute; top: 0; left: 0; width: 100%; height: 100%; opacity: 0; transition: opacity 0.8s ease-in-out; text-decoration: none; display: flex; align-items: flex-end; }
        .slide.active { opacity: 1; z-index: 2; }
        .slide-img { position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: cover; z-index: 1; }
        .slide-content { position: relative; z-index: 2; background: linear-gradient(transparent, rgba(0,0,0,0.85)); width: 100%; padding: 20px; color: #fff; box-sizing: border-box; }
        .slide-content h2 { margin: 0; font-size: 1.5rem; line-height: 1.4; color: #fff; text-shadow: 1px 1px 3px rgba(0,0,0,0.8); }
        .filters { text-align: center; margin: 30px auto 20px; max-width: 1200px; padding: 0 15px; }
        .filter-btn { background: #fff; border: 1px solid #ccc; padding: 8px 16px; margin: 5px; border-radius: 20px; cursor: pointer; font-family: 'Cairo'; font-weight: 600; color: #555; transition: 0.2s; }
        .filter-btn:hover { border-color: var(--primary); color: var(--primary); }
        .filter-btn.active { background: var(--primary); color: #fff; border-color: var(--primary); }
        .container { max-width: 1200px; margin: 0 auto 30px; padding: 0 15px; display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px; }
        .card { background: #fff; border-radius: 8px; overflow: hidden; text-decoration: none; color: inherit; box-shadow: 0 4px 10px rgba(0,0,0,0.05); transition: transform 0.2s; display: flex; flex-direction: column; }
        .card:hover { transform: translateY(-5px); }
        .card img { width: 100%; height: 200px; object-fit: cover; }
        .card-body { padding: 15px; flex-grow: 1; display: flex; flex-direction: column; }
        .cat-badge { display: inline-block; background: #fff0e6; color: var(--orange); padding: 2px 10px; border-radius: 4px; font-size: 0.8rem; font-weight: bold; margin-bottom: 10px; width: fit-content; }
        .card h3 { margin: 0 0 10px; color: var(--primary); font-size: 1.2rem; }
        .card p { margin: 0 0 15px; color: #666; font-size: 0.9rem; flex-grow: 1; }
        .card-meta { font-size: 0.8rem; color: #999; margin-top: auto; }
        footer { text-align: center; padding: 30px; background: #023d17; color: #aaa; margin-top: 40px; }
        footer a { color: var(--orange); text-decoration: none; }
        @media (max-width: 768px) { .slider { height: 250px; } .slide-content h2 { font-size: 1.2rem; } }
    </style>
</head>
<body>
    <header>
        <h1>علوة نيوز</h1>
        <p>أخبار وأسواق الخضار والفواكه في العراق</p>
    </header>
    ${articles.length > 0 ? `<div class="slider-wrapper"><div class="slider">${sliderHtml}</div></div>` : ''}
    <div class="filters">${filterButtons}</div>
    <div class="container" id="news-container">
        ${cards || '<p style="text-align:center; grid-column: 1/-1;">لا توجد مقالات منشورة بعد.</p>'}
    </div>
    <footer>
        <p>تابعنا على تطبيق <a href="${SITE_URL}/">علوة ALWA</a></p>
    </footer>
    <script>
        let currentSlide = 0;
        const slides = document.querySelectorAll('.slide');
        if (slides.length > 1) {
            setInterval(() => {
                slides[currentSlide].classList.remove('active');
                currentSlide = (currentSlide + 1) % slides.length;
                slides[currentSlide].classList.add('active');
            }, 3000);
        }
        function filterNews(categoryId, btn) {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const cards = document.querySelectorAll('.card');
            cards.forEach(card => {
                if (categoryId === 'all' || card.getAttribute('data-category') === categoryId) {
                    card.style.display = 'flex';
                } else {
                    card.style.display = 'none';
                }
            });
        }
    </script>
</body>
</html>`;
}

// دالة لحذف محتويات المجلد (عدا index.html في الجذر)
function cleanOldArticles(directory) {
    if (!fs.existsSync(directory)) return;

    const items = fs.readdirSync(directory);
    for (const item of items) {
        const fullPath = path.join(directory, item);
        if (item === 'index.html') continue; // لا تمسح صفحة الأرشيف

        if (fs.lstatSync(fullPath).isDirectory()) {
            fs.rmSync(fullPath, { recursive: true, force: true });
        } else if (item.endsWith('.html')) {
            fs.unlinkSync(fullPath);
        }
    }
}

// تشغيل عملية إنشاء الصفحات
async function main() {
    console.log('جاري جلب البيانات...');

    const articles = await fetchData('articles?status=eq.published&select=*&order=published_at.desc');
    const categories = await fetchData('categories?select=*');

    // آلية الحماية
    if (articles === null || articles.length === 0) {
        console.error('❌ لم يتم جلب أي مقالات. تم إيقاف العملية لحماية المقالات.');
        return;
    }

    console.log(`تم العثور على ${articles.length} مقال و ${categories ? categories.length : 0} تصنيف.`);

    if (!fs.existsSync(NEWS_DIR)) {
        fs.mkdirSync(NEWS_DIR, { recursive: true });
    }

    // تنظيف المقالات القديمة
    cleanOldArticles(NEWS_DIR);

    // إنشاء صفحات المقالات في مجلدات التاريخ
    articles.forEach(article => {
        if (!article.slug) return;

        const cat = categories ? categories.find(c => c.id === article.category_id) : null;
        const html = generateArticleHtml(article, cat ? cat.name : '');
        const pathData = getArticlePathData(article);

        let targetDir = NEWS_DIR;
        if (pathData.year) {
            targetDir = path.join(NEWS_DIR, pathData.year, pathData.month, pathData.day);
            fs.mkdirSync(targetDir, { recursive: true });
        }

        fs.writeFileSync(path.join(targetDir, `${article.slug}.html`), html, 'utf8');

        // صفحة تحويل للرابط القديم /news/slug (تعمل على GitHub Pages)
        if (pathData.year) {
            fs.writeFileSync(
                path.join(NEWS_DIR, `${article.slug}.html`),
                generateRedirectHtml(`${SITE_URL}/${pathData.urlPath}`),
                'utf8'
            );
        }

        console.log(`✅ تم إنشاء صفحة: ${pathData.urlPath}.html`);
    });

    // إنشاء صفحة الأرشيف
    const indexHtml = generateIndexHtml(articles, categories || []);
    fs.writeFileSync(path.join(NEWS_DIR, 'index.html'), indexHtml, 'utf8');
    console.log('✅ تم إنشاء صفحة الأرشيف الرئيسية news/index.html');

    // ملف _redirects (يعمل على Netlify فقط)
    let redirectsContent = '';
    articles.forEach(article => {
        const pathData = getArticlePathData(article);
        if (pathData.year) {
            redirectsContent += `/news/${article.slug}  /${pathData.urlPath}  301\n`;
        }
    });

    fs.writeFileSync(path.join('./docs', '_redirects'), redirectsContent, 'utf8');
    console.log('✅ تم إنشاء ملف _redirects');
}

main().catch(error => {
    console.error('❌ حدث خطأ أثناء إنشاء الصفحات:', error);
});
