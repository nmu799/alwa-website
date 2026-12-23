const fs = require('fs');
const path = require('path');

const ADSENSE_CLIENT = 'ca-pub-2158155377078355';

const ADSENSE_SCRIPT = `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}"
     crossorigin="anonymous"></script>`;

// ضع هنا رقم الوحدة الإعلانية (data-ad-slot) من AdSense إذا أردت حقن وحدات يدوية في كل الصفحات
// اتركه فارغاً إذا كنت تعتمد على Auto Ads فقط
const AD_SLOT_ID = '';

const DOCS_DIR = './docs';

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

function injectIntoHtml(html) {
    // تجاهل صفحات التحويل القديمة
    if (/http-equiv=["']refresh["']/i.test(html) || html.includes('جاري التحويل')) {
        return html;
    }

    // 1) حقن سكريبت AdSense في <head> إذا لم يكن موجوداً
    if (!html.includes(`client=${ADSENSE_CLIENT}`)) {
        if (/<\/head>/i.test(html)) {
            html = html.replace(/<\/head>/i, `    ${ADSENSE_SCRIPT}\n</head>`);
        } else {
            html = ADSENSE_SCRIPT + '\n' + html;
        }
    }

    // 2) حقن وحدات إعلانية إذا تم تحديد AD_SLOT_ID ولم تكن الصفحة تحتوي عليها مسبقاً
    if (AD_SLOT_ID && !html.includes('alwa-ad-slot') && !html.includes('class="ad-slot"')) {
        const unit = adUnitHtml();

        if (/<body[^>]*>/i.test(html)) {
            html = html.replace(/<body[^>]*>/i, (match) => `${match}\n${unit}`);
        }

        html = html.replace(/<\/body>/i, `${unit}\n</body>`);
    }

    return html;
}

function main() {
    const files = walk(DOCS_DIR);
    let updatedCount = 0;

    for (const file of files) {
        let html = fs.readFileSync(file, 'utf8');
        const updated = injectIntoHtml(html);

        if (updated !== html) {
            fs.writeFileSync(file, updated, 'utf8');
            updatedCount++;
        }
    }

    console.log(`✅ تم فحص ${files.length} صفحة HTML، وتم حقن AdSense في ${updatedCount} صفحة.`);
}

main();
