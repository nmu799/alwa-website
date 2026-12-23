const fs = require('fs');
const path = require('path');

// ============================================================
// إعدادات AdSense
// ============================================================
const ADSENSE_CLIENT = 'ca-pub-2158155377078355';

const ADSENSE_SCRIPT = `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}"
     crossorigin="anonymous"></script>`;

// ضع رقم الوحدة الإعلانية من AdSense إذا أردت وحدات يدوية (Display Responsive)
// اتركه فارغاً إذا كنت تعتمد على Auto Ads فقط
const AD_SLOT_ID = '';

// مجلد النشر
const DOCS_DIR = './docs';

// صفحات تُستثنى من الحقن (إدارية أو بدون محتوى)
const SKIP_FILE_PATTERNS = [
    'admin.html',
    'admin-chat.html',
    'news-admin.html',
    'story-editor.html'
];

// ============================================================
// أدوات
// ============================================================

function shouldSkipFile(filePath) {
    const base = path.basename(filePath);
    return SKIP_FILE_PATTERNS.includes(base);
}

function walk(dir) {
    let files = [];
    if (!fs.existsSync(dir)) return files;

    for (const entry of fs.readdirSync(dir)) {
        const full = path.join(dir, entry);
        const stat = fs.lstatSync(full);

        if (stat.isDirectory()) {
            files = files.concat(walk(full));
        } else if (entry.endsWith('.html')) {
            files.push(full);
        }
    }
    return files;
}

function adUnitHtml() {
    return `
    <div class="alwa-ad-slot" style="margin:18px auto;text-align:center;max-width:900px;min-height:90px;overflow:hidden;">
      <ins class="adsbygoogle"
           style="display:block"
           data-ad-client="${ADSENSE_CLIENT}"
           data-ad-slot="${AD_SLOT_ID}"
           data-ad-format="auto"
           data-full-width-responsive="true"></ins>
      <script>(adsbygoogle = window.adsbygoogle || []).push({});</script>
    </div>`;
}

// ============================================================
// الحقن
// ============================================================

function injectIntoHtml(html) {

    // تجاهل صفحات التحويل القديمة (301 redirects)
    if (/http-equiv=["']refresh["']/i.test(html) || html.includes('جاري التحويل')) {
        return html;
    }

    // تجاهل الصفحات الصغيرة جداً (error / empty)
    if (html.length < 500) {
        return html;
    }

    // (1) حقن سكريبت AdSense في <head> إذا لم يكن موجوداً
    if (!html.includes(`client=${ADSENSE_CLIENT}`)) {
        if (/<\/head>/i.test(html)) {
            html = html.replace(
                /<\/head>/i,
                `    ${ADSENSE_SCRIPT}\n</head>`
            );
        } else {
            html = ADSENSE_SCRIPT + '\n' + html;
        }
    }

    // (2) حقن وحدات إعلانية (فقط إذا تم تحديد AD_SLOT_ID ولم تكن موجودة)
    if (AD_SLOT_ID && !html.includes('alwa-ad-slot') && !html.includes('class="ad-slot"')) {
        const unit = adUnitHtml();

        // إعلان أعلى <body>
        if (/<body[^>]*>/i.test(html)) {
            html = html.replace(
                /<body[^>]*>/i,
                (match) => `${match}\n${unit}`
            );
        }

        // إعلان أسفل </body>
        html = html.replace(
            /<\/body>/i,
            `${unit}\n</body>`
        );
    }

    return html;
}

// ============================================================
// التشغيل
// ============================================================

function main() {
    console.log('🔍 بدء حقن AdSense في صفحات docs/ ...');

    const files = walk(DOCS_DIR);
    let injectedScript = 0;
    let injectedUnits = 0;
    let skipped = 0;
    let alreadyHad = 0;

    for (const file of files) {

        if (shouldSkipFile(file)) {
            skipped++;
            continue;
        }

        let html = fs.readFileSync(file, 'utf8');
        const hadScript = html.includes(`client=${ADSENSE_CLIENT}`);
        const updated = injectIntoHtml(html);

        if (updated === html) {
            if (hadScript) alreadyHad++;
            continue;
        }

        fs.writeFileSync(file, updated, 'utf8');

        if (!hadScript) injectedScript++;
        if (updated.includes('alwa-ad-slot')) injectedUnits++;
    }

    console.log(`✅ اكتمل: ${files.length} صفحة HTML`);
    console.log(`   • تم حقن سكريبت AdSense في: ${injectedScript} صفحة`);
    console.log(`   • كانت تحتوي عليه مسبقاً:  ${alreadyHad} صفحة`);
    console.log(`   • تم تجاهلها (إدارية):     ${skipped} صفحة`);
    if (AD_SLOT_ID) {
        console.log(`   • تم حقن وحدات إعلانية في: ${injectedUnits} صفحة`);
    } else {
        console.log(`   • وضع Auto Ads (بدون وحدات يدوية)`);
    }
}

main();
