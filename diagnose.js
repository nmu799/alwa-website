const SUPABASE_URL = 'https://biaasenkbydtmyqbtvzx.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable__aROsRno3ozsTymS1KTuGg_yazb3C_U';

async function main() {
    const res = await fetch(
        `${SUPABASE_URL}/rest/v1/articles?status=eq.published&select=slug,title,published_at&order=published_at.asc`,
        {
            headers: {
                'apikey': SUPABASE_ANON_KEY,
                'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
            }
        }
    );

    const articles = await res.json();

    if (!Array.isArray(articles)) {
        console.error('❌ خطأ:', articles);
        return;
    }

    console.log('='.repeat(70));
    console.log(`📊 عدد المقالات المنشورة: ${articles.length}`);
    console.log('='.repeat(70));

    const oldest = articles[0];
    const newest = articles[articles.length - 1];

    console.log(`\n🕐 أقدم مقال:`);
    console.log(`   التاريخ : ${oldest.published_at}`);
    console.log(`   Slug    : ${oldest.slug}`);
    console.log(`   العنوان : ${oldest.title}`);

    console.log(`\n🕐 أحدث مقال:`);
    console.log(`   التاريخ : ${newest.published_at}`);
    console.log(`   Slug    : ${newest.slug}`);

    console.log(`\n📅 توزيع المقالات حسب الشهر:`);
    const byMonth = {};
    articles.forEach(a => {
        if (!a.published_at) return;
        const d = new Date(a.published_at);
        const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth()+1).padStart(2,'0')}`;
        byMonth[key] = (byMonth[key] || 0) + 1;
    });
    Object.entries(byMonth).sort().forEach(([m, c]) => {
        console.log(`   ${m}  →  ${c} مقال`);
    });

    console.log(`\n📋 كل المقالات (من الأقدم إلى الأحدث):`);
    articles.forEach((a, i) => {
        const d = a.published_at 
            ? new Date(a.published_at).toISOString().split('T')[0] 
            : 'بلا تاريخ';
        console.log(`${String(i + 1).padStart(4, ' ')}. ${d}  ${a.slug}`);
    });
}

main().catch(console.error);
