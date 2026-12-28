const fs = require('fs');
const path = require('path');

const SUPABASE_URL = 'https://biaasenkbydtmyqbtvzx.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable__aROsRno3ozsTymS1KTuGg_yazb3C_U';

// ============================================================
// شريط أسعار الجملة المصغّر
// ============================================================
const PT_NAMES = 'tomato:الطماطم,potato:البطاطس,onion:البصل,cucumber:الخيار,carrot:الجزر,cabbage:الملفوف,eggplant:الباذنجان,zucchini:الكوسا,lettuce:الخس,garlic:الثوم,sweet_pepper:الفلفل الحلو,hot_pepper:الفلفل الحار,green_beans:الفاصوليا الخضراء,peas:البازلاء,spinach:السبانخ,cauliflower:القرنبيط,broccoli:البروكلي,pumpkin:اليقطين,radish:الفجل,beetroot:الشمندر,apple:التفاح,banana:الموز,orange:البرتقال,lemon:الليمون,grapes:العنب,watermelon:البطيخ,strawberry:الفراولة,mango:المانجو,peach:الخوخ,pear:الإجاص';

const PT_TEMPLATE = String.raw`
<section class="pt" hidden aria-label="أسعار الجملة العالمية">
<style>
.pt{max-width:800px;margin:16px auto;padding:0 12px;cursor:pointer}
.pt-head{display:flex;justify-content:space-between;gap:8px;font-size:.82rem;font-weight:800;color:#04722b}
.pt-head a{color:#ff6600;text-decoration:none;font-weight:700}
.pt-row{display:flex;gap:14px;overflow-x:auto;scrollbar-width:none;margin-top:6px}
.pt-row::-webkit-scrollbar{display:none}
.pt-item{flex:0 0 112px;font-size:.7rem;color:#676d7a;line-height:1.5}
.pt-item img{width:56px;height:56px;object-fit:contain;mix-blend-mode:multiply;display:block}
.pt-item strong{display:block;color:#1c1f26;font-size:.78rem}
.pt-item b{color:#1c1f26;font-size:.82rem}
.pt-up{color:#c62828}.pt-down{color:#2e7d32}
</style>
<div class="pt-head"><span>أسعار الجملة عالمياً</span><a href="/prices.html">كل الأسعار</a></div>
<div class="pt-row"></div>
</section>
<script>
(function(){
  var box=document.querySelector('.pt'), row=box.querySelector('.pt-row'), names={};
  '__NAMES__'.split(',').forEach(function(x){var p=x.split(':');names[p[0]]=p[1];});
  var imgs={sweet_pepper:'colored-bell-pepper',hot_pepper:'chili',green_beans:'green-beans',radish:'red-radish',grapes:'grape'};
  function esc(s){return String(s).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';';});}
  fetch('__URL__/rest/v1/price_records?select=product_id,country,price,observed_on&market=eq.wholesale&order=observed_on.desc,id.desc&limit=1000',{headers:{apikey:'__KEY__'}})
  .then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json();})
  .then(function(rows){
    var by={};
    rows.forEach(function(r){if(names[r.product_id])(by[r.product_id]=by[r.product_id]||[]).push(r);});
    var ids=Object.keys(by).sort(function(){return Math.random()-.5;});
    if(!ids.length)return;
    row.innerHTML=ids.map(function(id){
      var list=by[id], r=list[Math.floor(Math.random()*list.length)];
      var same=list.filter(function(x){return x.country===r.country;});
      r=same[0];
      var d=same[1]?r.price-same[1].price:0;
      var arrow=d>0?' <span class="pt-up">↑</span>':d<0?' <span class="pt-down">↓</span>':'';
      return '<div class="pt-item"><img src="/alwa-iraq-'+(imgs[id]||id)+'-01.webp" alt="" loading="lazy"><strong>'+names[id]+'</strong>'+esc(r.country)+'<br><b>$'+Number(r.price).toFixed(2)+'</b>'+arrow+'</div>';
    }).join('');
    box.hidden=false;
    var touched=0, dir=1;
    ['touchstart','touchend','pointerdown','wheel'].forEach(function(n){row.addEventListener(n,function(){touched=Date.now();},{passive:true});});
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)setInterval(function(){
      if(Date.now()-touched<6000)return;
      var max=row.scrollWidth-row.clientWidth, pos=Math.abs(row.scrollLeft);
      if(pos>=max-4)dir=-1;else if(pos<=4)dir=1;
      row.scrollBy({left:-dir*126,behavior:'smooth'});
    },4000);
  })
  .catch(function(e){console.error('price ticker:',e.message);});
  box.addEventListener('click',function(e){if(!e.target.closest('a'))location.href='/prices.html';});
})();
</script>`;

const priceTicker = PT_TEMPLATE
    .replace('__NAMES__', PT_NAMES)
    .replace('__URL__', SUPABASE_URL)
    .replace('__KEY__', SUPABASE_ANON_KEY);

const SITE_URL = 'https://alwairaq.com';
const NEWS_DIR = './docs/news';
const SITE_NAME = 'علوة نيوز';

// شعار الناشر
const PUBLISHER_LOGO = `${SITE_URL}/alwa.png`;
const DEFAULT_IMAGE = `${SITE_URL}/alwa-og.jpg`;

// ============================================================
// إعدادات Google AdSense
// ============================================================
const ADSENSE_CLIENT = 'ca-pub-2158155377078355';

const ADSENSE_SCRIPT = `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}"
     crossorigin="anonymous"></script>`;

// ضع هنا رقم الوحدة الإعلانية (data-ad-slot) من AdSense إذا أردت وحدات يدوية
// اتركه فارغاً إذا كنت تعتمد على الإعلانات التلقائية Auto Ads فقط
const AD_SLOT_ID = '';

function adSlotHtml() {
    if (!AD_SLOT_ID) return '';
    return `
        <div class="ad-slot" aria-label="إعلان">
            <ins class="adsbygoogle"
                 style="display:block"
                 data-ad-client="${ADSENSE_CLIENT}"
                 data-ad-slot="${AD_SLOT_ID}"
                 data-ad-format="auto"
                 data-full-width-responsive="true"></ins>
            <script>(adsbygoogle = window.adsbygoogle || []).push({});</script>
        </div>`;
}

// أسماء الكُتاب وروابط صفحاتهم
const AUTHOR_1 = 'أحمد وليد عباس';
const AUTHOR_1_URL = `${SITE_URL}/authors/ahmed-waleed`;

const AUTHOR_2 = 'صاحب عادل عباس';
const AUTHOR_2_ROLE = 'محلل بيانات';
const AUTHOR_2_URL = `${SITE_URL}/authors/sahib-adel`;

const RELATED_COUNT = 6;

// ============================================================
// ميزة Google Favorite (المصادر المفضلة في Google)
// ============================================================
const SITE_DOMAIN = new URL(SITE_URL).hostname;
const GOOGLE_FAVORITE_URL = `https://www.google.com/preferences/source?q=${encodeURIComponent(SITE_DOMAIN)}`;

const GOOGLE_FAV_CSS = `
        /* زر Google Favorite */
        .google-fav {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            background: #fff;
            color: #1a1a1a;
            border: 1px solid #dadce0;
            border-radius: 24px;
            padding: 8px 16px;
            font-family: 'Cairo', sans-serif;
            font-weight: 700;
            font-size: 0.95rem;
            text-decoration: none;
            box-shadow: 0 1px 3px rgba(0,0,0,0.08);
            transition: box-shadow .2s, border-color .2s, transform .2s;
        }

        .google-fav:hover {
            border-color: #fbbc04;
            box-shadow: 0 3px 10px rgba(251,188,4,0.35);
            transform: translateY(-1px);
        }

        .google-fav .g-logo {
            width: 20px;
            height: 20px;
            flex: 0 0 20px;
        }

        .google-fav .g-star {
            width: 18px;
            height: 18px;
            flex: 0 0 18px;
            fill: #fbbc04;
        }

        .google-fav-wrap {
            text-align: center;
            margin: 18px 0;
        }

        .google-fav-note {
            display: block;
            margin-top: 6px;
            font-size: 0.8rem;
            color: #777;
        }
`;

const AD_CSS = `
        .ad-slot {
            margin: 20px auto;
            text-align: center;
            max-width: 800px;
            min-height: 90px;
            overflow: hidden;
        }
`;

function googleFavoriteHtml(withNote) {
    return `<div class="google-fav-wrap">
            <a class="google-fav" href="${GOOGLE_FAVORITE_URL}" target="_blank" rel="noopener" aria-label="أضف ${SITE_NAME} كمصدر مفضل في Google">
                <svg class="g-logo" viewBox="0 0 48 48" aria-hidden="true">
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
                </svg>
                <svg class="g-star" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>
                </svg>
                <span>أضف ${SITE_NAME} كمصدر مفضل في Google</span>
            </a>
            ${withNote ? '<span class="google-fav-note">لتظهر لك أخبارنا أولاً في نتائج Google (الأخبار الرئيسية)</span>' : ''}
        </div>`;
}

// ============================================================
// إعدادات صفحات التحويل (لحل مشكلة الروابط القديمة)
// ============================================================
const DATED_URLS_LAUNCH = new Date('2026-12-01T00:00:00Z');
const FORCE_REDIRECT_SLUGS = new Set([]);

function needsRedirect(article) {
    if (!article || !article.slug) return false;
    if (FORCE_REDIRECT_SLUGS.has(article.slug)) return true;
    if (!article.published_at) return false;
    const published = new Date(article.published_at);
    if (isNaN(published.getTime())) return false;
    return published < DATED_URLS_LAUNCH;
}

// ---------- أدوات مساعدة ----------

function esc(str) {
    return String(str == null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function absImage(url) {
    if (!url) return DEFAULT_IMAGE;
    if (/^https?:\/\//i.test(url)) return url;
    return `${SITE_URL}/${String(url).replace(/^\/+/, '')}`;
}

const baghdadDisplay = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Baghdad',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
});

function formatDate(value) {
    if (!value) return '';
    const d = new Date(value);
    if (isNaN(d)) return '';
    return baghdadDisplay.format(d);
}

// ---------- جلب البيانات ----------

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

async function fetchViewStats() {
    try {
        const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/get_blog_views`, {
            method: 'POST',
            headers: {
                'apikey': SUPABASE_ANON_KEY,
                'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({})
        });

        if (!res.ok) {
            console.error('فشل جلب إحصائيات المشاهدات:', res.status);
            return {};
        }

        const data = await res.json();
        return data || {};

    } catch (error) {
        console.error('فشل الاتصال بإحصائيات المشاهدات:', error.message);
        return {};
    }
}

// ---------- مسارات المقالات ----------

function getArticlePathData(article) {
    const dateValue = article.published_at || article.created_at || new Date().toISOString();
    const date = new Date(dateValue);

    if (isNaN(date.getTime())) {
        const now = new Date();
        const year = String(now.getUTCFullYear());
        const month = String(now.getUTCMonth() + 1).padStart(2, '0');
        const day = String(now.getUTCDate()).padStart(2, '0');

        return {
            year,
            month,
            day,
            urlPath: `news/${year}/${month}/${day}/${article.slug}`
        };
    }

    const year = String(date.getUTCFullYear());
    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    const day = String(date.getUTCDate()).padStart(2, '0');

    return {
        year,
        month,
        day,
        urlPath: `news/${year}/${month}/${day}/${article.slug}`
    };
}

// ---------- مقالات ذات صلة ----------

function buildRelatedHtml(article, allArticles) {
    if (!Array.isArray(allArticles) || !allArticles.length) return '';

    const others = allArticles.filter(
        a => a.slug && a.slug !== article.slug
    );

    const sameCat = others.filter(
        a => a.category_id && a.category_id === article.category_id
    );

    const rest = others.filter(a => !sameCat.includes(a));

    const picked = sameCat.concat(rest).slice(0, RELATED_COUNT);

    if (!picked.length) return '';

    const cards = picked.map(a => {
        const url = `${SITE_URL}/${getArticlePathData(a).urlPath}`;

        const img = a.image_url
            ? `<img src="${esc(absImage(a.image_url))}" alt="${esc(a.title)}" loading="lazy" width="320" height="180">`
            : '';

        return `<a class="related-card" href="${url}">${img}<span>${esc(a.title)}</span></a>`;
    }).join('\n            ');

    return `
    <section class="related" aria-label="مقالات ذات صلة">
        <h2>مقالات ذات صلة</h2>
        <div class="related-grid">
            ${cards}
        </div>
    </section>`;
}

// ---------- قالب صفحة المقال الفردي ----------

function generateArticleHtml(article, categoryName, allArticles) {

    const dateStr = formatDate(article.published_at);
    const image = absImage(article.image_url);

    const pathData = getArticlePathData(article);
    const articleUrl = `${SITE_URL}/${pathData.urlPath}`;

    const title = esc(article.title);
    const excerpt = esc(article.excerpt || '');

    const published = article.published_at || '';
    const modified = article.updated_at || article.published_at || '';

    const relatedHtml = buildRelatedHtml(article, allArticles);

    const viewsCount = Number(
        allArticles._viewStats?.[article.slug] || 0
    );

    const articleSchema = {
        "@context": "https://schema.org",
        "@type": "NewsArticle",
        "headline": String(article.title || '').slice(0, 110),
        "description": article.excerpt || "",
        "image": [{
            "@type": "ImageObject",
            "url": image,
            "creditText": SITE_NAME,
            "creator": {
                "@type": "Organization",
                "name": SITE_NAME,
                "url": SITE_URL
            },
            "copyrightNotice": "متاحة للاستخدام بدون حقوق",
            "license": "https://creativecommons.org/publicdomain/zero/1.0/",
            "acquireLicensePage": `${SITE_URL}/about-alwa/`
        }],

        ...(published ? { "datePublished": published } : {}),
        ...(modified ? { "dateModified": modified } : {}),

        "author": [
            {
                "@type": "Person",
                "@id": `${AUTHOR_1_URL}#person`,
                "name": AUTHOR_1,
                "url": AUTHOR_1_URL
            },
            {
                "@type": "Person",
                "@id": `${AUTHOR_2_URL}#person`,
                "name": AUTHOR_2,
                "jobTitle": AUTHOR_2_ROLE,
                "url": AUTHOR_2_URL
            }
        ],

        "publisher": {
            "@type": "Organization",
            "name": SITE_NAME,
            "url": `${SITE_URL}/`,
            "logo": {
                "@type": "ImageObject",
                "url": PUBLISHER_LOGO
            }
        },

        "mainEntityOfPage": {
            "@type": "WebPage",
            "@id": articleUrl
        },

        "inLanguage": "ar"
    };

    const articleSchemaHtml = JSON.stringify(articleSchema)
        .replace(/</g, '\\u003c');

    const breadcrumbSchema = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            {
                "@type": "ListItem",
                "position": 1,
                "name": "الرئيسية",
                "item": `${SITE_URL}/`
            },
            {
                "@type": "ListItem",
                "position": 2,
                "name": SITE_NAME,
                "item": `${SITE_URL}/news/`
            },
            {
                "@type": "ListItem",
                "position": 3,
                "name": article.title
            }
        ]
    };

    const breadcrumbHtml = JSON.stringify(breadcrumbSchema)
        .replace(/</g, '\\u003c');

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

    ${ADSENSE_SCRIPT}

    <script type="application/ld+json">${articleSchemaHtml}</script>
    <script type="application/ld+json">${breadcrumbHtml}</script>

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap" rel="stylesheet">

    <style>
        :root {
            --primary: #04722b;
            --orange: #ff6600;
            --bg: #f9f9f9;
            --ink: #1c1f26;
        }

        body {
            font-family: 'Cairo', sans-serif;
            background: var(--bg);
            color: var(--ink);
            margin: 0;
            line-height: 1.8;
        }

        header {
            background: #fff;
            padding: 15px;
            border-bottom: 3px solid var(--primary);
            text-align: center;
        }

        header a { display: inline-block; }
        header img { height: 50px; }

        .container {
            max-width: 800px;
            margin: 20px auto;
            background: #fff;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.05);
        }

        .crumbs {
            font-size: 0.85rem;
            color: #666;
            margin-bottom: 8px;
        }

        .crumbs a {
            color: var(--primary);
            text-decoration: none;
            font-weight: 600;
        }

        .cat-badge {
            display: inline-block;
            background: #e8f3ec;
            color: var(--primary);
            padding: 4px 12px;
            border-radius: 4px;
            font-size: 0.9rem;
            font-weight: bold;
            margin-bottom: 10px;
        }

        h1 {
            color: var(--primary);
            font-size: 1.8rem;
            margin-bottom: 10px;
            line-height: 1.4;
        }

        .meta {
            margin-bottom: 20px;
            border-bottom: 1px solid #eee;
            padding-bottom: 15px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 10px;
        }

        .author-info {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
        }

        .author-box {
            display: flex;
            flex-direction: column;
            background: #f1f8f3;
            border-right: 4px solid var(--primary);
            padding: 6px 14px;
            border-radius: 6px;
            line-height: 1.5;
        }

        .author-role {
            font-size: 0.85rem;
            color: #666;
            font-weight: 600;
        }

        .author-name {
            font-size: 1.25rem;
            font-weight: 800;
            color: #000;
            text-decoration: none;
        }

        .author-name:hover { color: var(--primary); }

        .date-info {
            color: #666;
            font-size: 0.9rem;
        }

        .view-stats {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            color: #666;
            font-size: 0.9rem;
            background: #f4f4f4;
            padding: 4px 10px;
            border-radius: 20px;
            font-weight: 700;
        }

        .eye-icon {
            display: inline-block;
            width: 18px;
            height: 18px;
            flex: 0 0 18px;
            background: url('${SITE_URL}/eye-open.svg') no-repeat center center;
            background-size: contain;
            animation: blinkEye 3s infinite;
        }

        @keyframes blinkEye {
            0%, 85% { background-image: url('${SITE_URL}/eye-open.svg'); }
            90%, 100% { background-image: url('${SITE_URL}/eye-blink.svg'); }
        }

        .main-image {
            width: 100%;
            height: auto;
            border-radius: 8px;
            margin-bottom: 20px;
            object-fit: cover;
            max-height: 500px;
        }

        .content {
            font-size: 1.1rem;
            color: #333;
            overflow-wrap: break-word;
        }

        .content img,
        .content video,
        .content iframe {
            max-width: 100%;
            height: auto;
        }

        .content table {
            max-width: 100%;
            display: block;
            overflow-x: auto;
        }

        .related {
            max-width: 800px;
            margin: 20px auto;
            background: #fff;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.05);
        }

        .related h2 {
            color: var(--primary);
            font-size: 1.3rem;
            margin: 0 0 15px;
        }

        .related-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
            gap: 14px;
        }

        .related-card {
            display: flex;
            flex-direction: column;
            text-decoration: none;
            color: var(--ink);
            background: #f6f7f9;
            border-radius: 8px;
            overflow: hidden;
            transition: transform .2s;
        }

        .related-card:hover { transform: translateY(-3px); }

        .related-card img {
            width: 100%;
            height: auto;
            aspect-ratio: 16 / 9;
            object-fit: cover;
            display: block;
            background: #eee;
        }

        .related-card span {
            padding: 8px 10px 10px;
            font-weight: 700;
            font-size: 0.95rem;
            line-height: 1.5;
        }

        footer {
            text-align: center;
            padding: 20px;
            color: #666;
            font-size: 0.9rem;
            margin-top: 40px;
            border-top: 1px solid #ddd;
        }

        footer a {
            color: var(--primary);
            text-decoration: none;
            font-weight: bold;
        }

        @media (max-width: 600px) {
            h1 { font-size: 1.5rem; }
            .container, .related { margin: 10px; padding: 15px; }
        }

        .suggest-box {
            position: fixed;
            left: 16px;
            bottom: 16px;
            width: 240px;
            overflow: hidden;
            max-width: calc(100vw - 32px);
            background: #fff;
            border-radius: 10px;
            box-shadow: 0 6px 24px rgba(0,0,0,0.18);
            border-right: 4px solid var(--orange);
            z-index: 50;
            visibility: hidden;
            transform: translateX(-120%);
            opacity: 0;
            transition: transform .5s ease, opacity .5s ease, visibility 0s linear .5s;
        }

        .suggest-box.show {
            visibility: visible;
            transform: none;
            opacity: 1;
            transition: transform .5s ease, opacity .5s ease;
        }

        .sg-link {
            display: flex;
            flex-direction: column;
            text-decoration: none;
            color: inherit;
        }

        .sg-link img {
            width: 100%;
            height: auto;
            aspect-ratio: 16 / 9;
            object-fit: cover;
            display: block;
            background: #eee;
        }

        .sg-text {
            display: flex;
            flex-direction: column;
            min-width: 0;
            padding: 6px 10px 8px;
        }

        .sg-label {
            font-size: 0.75rem;
            color: var(--orange);
            font-weight: 800;
        }

        .sg-title {
            font-size: 0.85rem;
            font-weight: 700;
            line-height: 1.4;
            color: var(--ink);
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
        }

        .sg-close {
            position: absolute;
            top: 6px;
            left: 6px;
            z-index: 2;
            background: rgba(0,0,0,0.55);
            border: 0;
            border-radius: 50%;
            width: 22px;
            height: 22px;
            font-size: 1rem;
            line-height: 1;
            color: #fff;
            cursor: pointer;
            padding: 0;
        }

        .sg-close:hover { background: rgba(0,0,0,0.8); }

        @media (max-width: 600px) {
            .suggest-box { left: 10px; bottom: 10px; width: 210px; }
        }

        @media (prefers-reduced-motion: reduce) {
            .suggest-box,
            .suggest-box.show,
            .eye-icon {
                transition: none;
                animation: none;
            }
            .google-fav { transition: none; }
        }
${GOOGLE_FAV_CSS}
${AD_CSS}
    </style>
</head>

<body>
    <header>
        <a href="${SITE_URL}/">
            <img src="${SITE_URL}/AlwaLogo.svg" alt="${SITE_NAME}" height="50">
        </a>
    </header>

    <article class="container">

        <nav class="crumbs" aria-label="مسار التنقل">
            <a href="${SITE_URL}/">الرئيسية</a> ›
            <a href="${SITE_URL}/news/">${SITE_NAME}</a>
        </nav>

        ${categoryName ? `<span class="cat-badge">${esc(categoryName)}</span>` : ''}

        <h1>${title}</h1>

        <div class="meta">

            <div class="author-info">
                <div class="author-box">
                    <span class="author-role">إعداد</span>
                    <a class="author-name" href="${AUTHOR_1_URL}" rel="author">${esc(AUTHOR_1)}</a>
                </div>

                <div class="author-box">
                    <span class="author-role">تحليل بيانات</span>
                    <a class="author-name" href="${AUTHOR_2_URL}" rel="author">${esc(AUTHOR_2)}</a>
                </div>
            </div>

            <div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap;">
                ${dateStr ? `<time class="date-info" datetime="${esc(published)}">📅 ${dateStr}</time>` : ''}

                <div class="view-stats" title="عدد المشاهدات">
                    <span class="eye-icon" aria-hidden="true"></span>
                    <span id="view-counter" data-slug="${esc(article.slug)}">${viewsCount.toLocaleString('ar-EG')}</span>
                </div>
            </div>

        </div>

        ${article.image_url ? `<img src="${esc(image)}" alt="${title}" class="main-image" fetchpriority="high">` : ''}

        ${adSlotHtml()}

        <div class="content">
            ${article.content || ''}
        </div>

        ${adSlotHtml()}

        ${googleFavoriteHtml(true)}

    </article>

    ${priceTicker}

    ${relatedHtml}

    <footer>
        <p>جميع الحقوق محفوظة &copy; ${new Date().getFullYear()} <a href="${SITE_URL}/">علوة نيوز ALWA</a></p>
        <p><a href="${SITE_URL}/news/">العودة إلى قسم الأخبار</a> · <a href="${SITE_URL}/about-alwa/">عن علوة</a></p>
    </footer>

    <aside id="suggest-box" class="suggest-box" aria-label="اقرأ أيضاً">
        <button class="sg-close" type="button" aria-label="إغلاق">&times;</button>

        <a class="sg-link" href="#">
            <img src="" alt="" width="240" height="135">

            <span class="sg-text">
                <span class="sg-label">اقرأ أيضاً</span>
                <span class="sg-title"></span>
            </span>
        </a>
    </aside>

    <script>
    (function() {

        var counterEl = document.getElementById('view-counter');
        if (!counterEl) return;

        var slug = counterEl.getAttribute('data-slug');
        if (!slug) return;

        fetch('${SUPABASE_URL}/rest/v1/rpc/increment_blog_view', {
            method: 'POST',
            headers: {
                'apikey': '${SUPABASE_ANON_KEY}',
                'Authorization': 'Bearer ${SUPABASE_ANON_KEY}',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ p_slug: slug })
        })
        .then(function(response) {
            if (!response.ok) throw new Error('HTTP ' + response.status);
            return response.json();
        })
        .then(function(newCount) {
            if (typeof newCount === 'number') {
                counterEl.textContent = newCount.toLocaleString('ar-EG');
            }
        })
        .catch(function(error) {
            console.error('فشل تحديث المشاهدات:', error);
        });

    })();
    </script>

    <script>
    (function () {

        var CURRENT = ${JSON.stringify(articleUrl)};
        var FIRST_DELAY = 10000;
        var EVERY = 60000;
        var STAY = 12000;

        var box = document.getElementById('suggest-box');
        if (!box) return;

        try {
            if (sessionStorage.getItem('suggestOff') === '1') return;
        } catch (e) {}

        var list = [];
        var shown = [];
        var timer = null;

        function pick() {
            var pool = list.filter(function (a) {
                return a.url !== CURRENT && shown.indexOf(a.url) === -1;
            });

            if (!pool.length) {
                shown = [];
                pool = list.filter(function (a) {
                    return a.url !== CURRENT;
                });
            }

            if (!pool.length) return null;

            var a = pool[Math.floor(Math.random() * pool.length)];
            shown.push(a.url);
            return a;
        }

        function hide() { box.classList.remove('show'); }

        function show() {
            if (document.hidden) return;
            var a = pick();
            if (!a) return;

            box.querySelector('.sg-link').href = a.url;
            box.querySelector('.sg-title').textContent = a.title;

            var img = box.querySelector('img');
            if (a.image) {
                img.src = a.image;
                img.style.display = '';
            } else {
                img.style.display = 'none';
            }

            box.classList.add('show');
            setTimeout(hide, STAY);
        }

        box.querySelector('.sg-close').addEventListener('click', function () {
            hide();
            clearInterval(timer);
            try { sessionStorage.setItem('suggestOff', '1'); } catch (e) {}
        });

        fetch('/news/suggestions.json')
            .then(function (r) { return r.json(); })
            .then(function (data) {
                list = Array.isArray(data) ? data : [];
                if (!list.length) return;
                setTimeout(function () {
                    show();
                    timer = setInterval(show, EVERY);
                }, FIRST_DELAY);
            })
            .catch(function () {});

    })();
    </script>

</body>
</html>`;
}

// ---------- صفحة تحويل للرابط القديم ----------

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
        if (!a.slug) return;

        const views = Number(articles._viewStats?.[a.slug] || 0);
        const dateStr = formatDate(a.published_at);
        const cat = categories.find(c => c.id === a.category_id);
        const catName = cat ? cat.name : 'عام';
        const catId = a.category_id || 'no-cat';
        const pathData = getArticlePathData(a);

        cards += `
        <a href="${SITE_URL}/${pathData.urlPath}" class="card" data-category="${esc(catId)}">

            ${a.image_url ? `<img src="${esc(absImage(a.image_url))}" alt="${esc(a.title)}" loading="lazy">` : ''}

            <div class="card-body">

                <div class="card-topline">
                    <span class="cat-badge">${esc(catName)}</span>

                    <span class="archive-views" title="عدد المشاهدات" data-slug="${esc(a.slug)}">
                        <span class="eye-icon" aria-hidden="true"></span>
                        <span class="views-number">${views.toLocaleString('ar-EG')}</span>
                    </span>
                </div>

                <h3>${esc(a.title)}</h3>
                <p>${esc(a.excerpt || '')}</p>

                <div class="card-meta">📅 ${dateStr}</div>

            </div>

        </a>`;
    });

    let filterButtons = `
        <button class="filter-btn active" onclick="filterNews('all', this)">
            كل الأخبار
        </button>
    `;

    categories.forEach(c => {
        filterButtons += `
            <button class="filter-btn" onclick="filterNews('${esc(c.id)}', this)">
                ${esc(c.name)}
            </button>
        `;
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

    ${ADSENSE_SCRIPT}

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap" rel="stylesheet">

    <style>

        :root {
            --primary: #04722b;
            --orange: #ff6600;
            --bg: #f6f7f9;
            --ink: #1c1f26;
        }

        body {
            font-family: 'Cairo', sans-serif;
            background: var(--bg);
            margin: 0;
            color: var(--ink);
        }

        header {
            background: var(--primary);
            color: #fff;
            padding: 20px;
            text-align: center;
        }

        header h1 {
            margin: 0;
            font-size: 2rem;
        }

        header p {
            margin: 5px 0 0;
            color: #d4edda;
        }

        .slider-wrapper {
            max-width: 1200px;
            margin: 20px auto 0;
            padding: 0 15px;
        }

        .slider {
            position: relative;
            width: 100%;
            height: 350px;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 4px 15px rgba(0,0,0,0.15);
        }

        .slide {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            opacity: 0;
            transition: opacity 0.8s ease-in-out;
            text-decoration: none;
            display: flex;
            align-items: flex-end;
        }

        .slide.active { opacity: 1; z-index: 2; }

        .slide-img {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            object-fit: cover;
            z-index: 1;
        }

        .slide-content {
            position: relative;
            z-index: 2;
            background: linear-gradient(transparent, rgba(0,0,0,0.85));
            width: 100%;
            padding: 20px;
            color: #fff;
            box-sizing: border-box;
        }

        .slide-content h2 {
            margin: 0;
            font-size: 1.5rem;
            line-height: 1.4;
            color: #fff;
            text-shadow: 1px 1px 3px rgba(0,0,0,0.8);
        }

        .filters {
            text-align: center;
            margin: 30px auto 20px;
            max-width: 1200px;
            padding: 0 15px;
        }

        .filter-btn {
            background: #fff;
            border: 1px solid #ccc;
            padding: 8px 16px;
            margin: 5px;
            border-radius: 20px;
            cursor: pointer;
            font-family: 'Cairo';
            font-weight: 600;
            color: #555;
            transition: 0.2s;
        }

        .filter-btn:hover {
            border-color: var(--primary);
            color: var(--primary);
        }

        .filter-btn.active {
            background: var(--primary);
            color: #fff;
            border-color: var(--primary);
        }

        .container {
            max-width: 1200px;
            margin: 0 auto 30px;
            padding: 0 15px;
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
            gap: 20px;
        }

        .card {
            background: #fff;
            border-radius: 8px;
            overflow: hidden;
            text-decoration: none;
            color: inherit;
            box-shadow: 0 4px 10px rgba(0,0,0,0.05);
            transition: transform 0.2s;
            display: flex;
            flex-direction: column;
        }

        .card:hover { transform: translateY(-5px); }

        .card img {
            width: 100%;
            height: 200px;
            object-fit: cover;
        }

        .card-body {
            padding: 15px;
            flex-grow: 1;
            display: flex;
            flex-direction: column;
        }

        .card-topline {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 10px;
            margin-bottom: 12px;
        }

        .card-topline .cat-badge { margin: 0; }

        .cat-badge {
            display: inline-block;
            background: #fff0e6;
            color: var(--orange);
            padding: 2px 10px;
            border-radius: 4px;
            font-size: 0.8rem;
            font-weight: bold;
            width: fit-content;
        }

        .card h3 {
            margin: 0 0 10px;
            color: var(--primary);
            font-size: 1.2rem;
        }

        .card p {
            margin: 0 0 15px;
            color: #666;
            font-size: 0.9rem;
            flex-grow: 1;
        }

        .card-meta {
            font-size: 0.8rem;
            color: #999;
            margin-top: auto;
        }

        .archive-views {
            display: inline-flex;
            align-items: center;
            gap: 5px;
            white-space: nowrap;
            color: #666;
            font-size: 0.85rem;
            font-weight: 700;
        }

        .archive-views .eye-icon {
            width: 17px;
            height: 17px;
            flex-basis: 17px;
        }

        footer {
            text-align: center;
            padding: 30px;
            background: #023d17;
            color: #aaa;
            margin-top: 40px;
        }

        footer a {
            color: var(--orange);
            text-decoration: none;
        }

        @media (max-width: 768px) {
            .slider { height: 250px; }
            .slide-content h2 { font-size: 1.2rem; }
        }

        .eye-icon {
            display: inline-block;
            width: 18px;
            height: 18px;
            flex: 0 0 18px;
            background: url('${SITE_URL}/eye-open.svg') no-repeat center center;
            background-size: contain;
            animation: blinkEye 3s infinite;
        }

        @keyframes blinkEye {
            0%, 85% { background-image: url('${SITE_URL}/eye-open.svg'); }
            90%, 100% { background-image: url('${SITE_URL}/eye-blink.svg'); }
        }

        @media (prefers-reduced-motion: reduce) {
            .eye-icon { animation: none; }
            .google-fav { transition: none; }
        }
${GOOGLE_FAV_CSS}
${AD_CSS}
    </style>

</head>

<body>

    <header>
        <h1>علوة نيوز</h1>
        <p>أخبار وأسواق الخضار والفواكه في العراق</p>
    </header>

    ${googleFavoriteHtml(true)}

    ${adSlotHtml()}

    ${articles.length > 0 ? `
        <div class="slider-wrapper">
            <div class="slider">
                ${sliderHtml}
            </div>
        </div>
    ` : ''}

    ${priceTicker}

    <div class="filters">
        ${filterButtons}
    </div>

    ${adSlotHtml()}

    <div class="container" id="news-container">
        ${cards || '<p style="text-align:center; grid-column: 1/-1;">لا توجد مقالات منشورة بعد.</p>'}
    </div>

    <footer>
        <p>
            تابعنا على تطبيق
            <a href="${SITE_URL}/">علوة ALWA</a>
            ·
            <a href="${SITE_URL}/about-alwa/">عن علوة</a>
            ·
            <a href="${GOOGLE_FAVORITE_URL}" target="_blank" rel="noopener">أضفنا كمصدر مفضل في Google</a>
        </p>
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
            document.querySelectorAll('.filter-btn').forEach(b => {
                b.classList.remove('active');
            });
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

    <script>
    document.addEventListener("DOMContentLoaded", function() {
        fetch('${SUPABASE_URL}/rest/v1/rpc/get_blog_views', {
            method: 'POST',
            headers: {
                'apikey': '${SUPABASE_ANON_KEY}',
                'Authorization': 'Bearer ${SUPABASE_ANON_KEY}',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({})
        })
        .then(function(res) { return res.json(); })
        .then(function(data) {
            if (!data || typeof data !== 'object') return;

            document.querySelectorAll('.archive-views').forEach(function(el) {
                var slug = el.getAttribute('data-slug');
                if (slug && data[slug] !== undefined) {
                    var numEl = el.querySelector('.views-number');
                    if (numEl) {
                        numEl.textContent = Number(data[slug]).toLocaleString('ar-EG');
                    }
                }
            });
        })
        .catch(function(err) {
            console.error('فشل تحديث عدادات الأرشيف:', err);
        });
    });
    </script>

</body>
</html>`;
}

// ---------- تنظيف المقالات القديمة ----------

function cleanOldArticles(directory) {
    if (!fs.existsSync(directory)) return;

    const items = fs.readdirSync(directory);

    for (const item of items) {
        const fullPath = path.join(directory, item);

        if (item === 'index.html' || item === 'stories') continue;

        if (fs.lstatSync(fullPath).isDirectory()) {
            fs.rmSync(fullPath, { recursive: true, force: true });
        } else if (item.endsWith('.html')) {
            fs.unlinkSync(fullPath);
        }
    }
}

// ---------- خريطة موقع خاصة بصفحة الأسعار ----------

async function writePricesSitemap() {
    const prices = await fetchData('price_records?select=*&market=eq.wholesale&order=observed_on.desc,id.desc');
    const forecasts = await fetchData('price_forecasts?select=*&market=eq.wholesale&order=published_on.desc,id.desc');

    // عند فشل الجلب أو غياب الأسعار تبقى الخريطة السابقة كما هي
    if (!prices || !forecasts || !prices.length) {
        console.error('⚠️ لم تُحدَّث خريطة الأسعار');
        return;
    }

    const file = path.join('./docs', 'sitemap-prices.xml');
    // بصمة البيانات: تتغير مع أي إضافة أو تعديل أو حذف
    const hash = require('crypto').createHash('sha1').update(JSON.stringify([prices, forecasts])).digest('hex');
    const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';

    if (!old.includes(hash)) {
        fs.writeFileSync(file, `<?xml version="1.0" encoding="UTF-8"?>
<!-- ${hash} -->
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${SITE_URL}/prices.html</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
  </url>
</urlset>
`, 'utf8');
        console.log('✅ تم تحديث sitemap-prices.xml');
    }

    const robots = path.join('./docs', 'robots.txt');
    const line = `Sitemap: ${SITE_URL}/sitemap-prices.xml`;
    const text = fs.existsSync(robots) ? fs.readFileSync(robots, 'utf8') : 'User-agent: *\nAllow: /\n';

    if (!text.includes(line)) {
        fs.writeFileSync(robots, `${text.trimEnd()}\n\n${line}\n`, 'utf8');
    }
}

// ---------- تشغيل عملية إنشاء الصفحات ----------

async function main() {

    console.log('جاري جلب البيانات...');

    if (!fs.existsSync('./docs')) fs.mkdirSync('./docs', { recursive: true });
    await writePricesSitemap();

    const articles = await fetchData(
        'articles?status=eq.published&select=*&order=published_at.desc'
    );

    const categories = await fetchData('categories?select=*');

    if (articles === null || articles.length === 0) {
        console.error('❌ لم يتم جلب أي مقالات. تم إيقاف العملية لحماية المقالات.');
        return;
    }

    const stats = await fetchViewStats();
    articles._viewStats = stats;

    console.log(`تم جلب إحصائيات المشاهدات لـ ${Object.keys(stats).length} مقال.`);
    console.log(`تم العثور على ${articles.length} مقال و ${categories ? categories.length : 0} تصنيف.`);

    if (!fs.existsSync(NEWS_DIR)) {
        fs.mkdirSync(NEWS_DIR, { recursive: true });
    }

    cleanOldArticles(NEWS_DIR);

    articles.forEach(article => {
        if (!article.slug) return;

        const cat = categories
            ? categories.find(c => c.id === article.category_id)
            : null;

        const html = generateArticleHtml(
            article,
            cat ? cat.name : '',
            articles
        );

        const pathData = getArticlePathData(article);

        let targetDir = NEWS_DIR;

        if (pathData.year) {
            targetDir = path.join(NEWS_DIR, pathData.year, pathData.month, pathData.day);
            fs.mkdirSync(targetDir, { recursive: true });
        }

        fs.writeFileSync(
            path.join(targetDir, `${article.slug}.html`),
            html,
            'utf8'
        );

        if (pathData.year && needsRedirect(article)) {
            fs.writeFileSync(
                path.join(NEWS_DIR, `${article.slug}.html`),
                generateRedirectHtml(`${SITE_URL}/${pathData.urlPath}`),
                'utf8'
            );
        }

        console.log(`✅ تم إنشاء صفحة: ${pathData.urlPath}.html`);
    });

    const indexHtml = generateIndexHtml(articles, categories || []);

    fs.writeFileSync(
        path.join(NEWS_DIR, 'index.html'),
        indexHtml,
        'utf8'
    );

    console.log('✅ تم إنشاء صفحة الأرشيف الرئيسية news/index.html');

    const suggestions = articles
        .filter(a => a.slug)
        .slice(0, 60)
        .map(a => ({
            title: a.title,
            url: `${SITE_URL}/${getArticlePathData(a).urlPath}`,
            image: a.image_url ? absImage(a.image_url) : ''
        }));

    fs.writeFileSync(
        path.join(NEWS_DIR, 'suggestions.json'),
        JSON.stringify(suggestions),
        'utf8'
    );

    console.log(`✅ تم إنشاء suggestions.json (${suggestions.length} مقال)`);

    let redirectsContent = '';
    let redirectsCount = 0;

    articles.forEach(article => {
        if (!article.slug) return;

        const pathData = getArticlePathData(article);

        if (pathData.year && needsRedirect(article)) {
            redirectsContent +=
                `/news/${article.slug}  /${pathData.urlPath}  301!\n`;
            redirectsCount++;
        }
    });

    fs.writeFileSync(
        path.join('./docs', '_redirects'),
        redirectsContent,
        'utf8'
    );

    console.log(`✅ تم إنشاء ملف _redirects (${redirectsCount} تحويل فقط)`);
}

main().catch(error => {
    console.error('❌ حدث خطأ أثناء إنشاء الصفحات:', error);
    process.exit(1);
});
