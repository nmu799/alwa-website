// generate-sellers.js — يولّد صفحات لاصطياد أصحاب محلات البقالة (البقالين) لكل منطقة
const fs = require('fs');
const path = require('path');
const regions = require('./regions.json');

const SITE = 'https://alwairaq.com';
const OUT  = './docs/sellers';

// ==========================================
// 1. أتمتة نسخ الصور إلى مجلد docs (بدون تغيير)
// ==========================================
const imageNames = [
  'review1.webp','review2.webp','review3.webp','review4.webp','review5.webp',
  'review6.webp','review7.webp','review8.webp','review9.webp','review10.webp',
  'google-play-badge.webp','app-store-badge.webp'
];

const docsDir = path.join(__dirname, 'docs');
if (!fs.existsSync(docsDir)) fs.mkdirSync(docsDir, { recursive: true });

console.log('⏳ جاري التأكد من الصور ونقلها إلى docs...');
imageNames.forEach(img => {
  const src  = path.join(__dirname, img);
  const dest = path.join(docsDir, img);
  if (fs.existsSync(src))       { fs.copyFileSync(src, dest); console.log(`✅ ${img}`); }
  else if (fs.existsSync(dest)) { console.log(`ℹ️ ${img} موجودة`); }
  else                          { console.log(`⚠️ ${img} غير موجودة`); }
});
console.log('-------------------------------------------');

// ==========================================
// 2. الإعدادات والبيانات الأساسية
// ==========================================
const APP_GOOGLE = "https://play.google.com/store/apps/details?id=com.alwaa.app";
const APP_APPLE  = "https://apps.apple.com/us/app/%D8%B9%D9%84%D9%88%D8%A9-%D8%AE%D8%B6%D8%A7%D8%B1-%D9%88%D9%81%D9%88%D8%A7%D9%83%D9%87-%D8%AC%D9%85%D9%84%D8%A9-%D9%88%D9%85%D9%81%D8%B1%D8%AF/id6766648439";
const WHATSAPP   = "https://wa.me/9647813130254";

const BADGES_HTML = `<a href="${APP_GOOGLE}" target="_blank" rel="noopener" aria-label="حمّل تطبيق علوة من جوجل بلاي"><img src="/google-play-badge.webp" alt="Get it on Google Play" width="180" height="54" loading="eager" decoding="async"></a>
      <a href="${APP_APPLE}" target="_blank" rel="noopener" aria-label="حمّل تطبيق علوة من آب ستور"><img src="/app-store-badge.webp" alt="Download on the App Store" width="180" height="54" loading="eager" decoding="async"></a>`;

function enName(slug, fallback){
  if(/^[a-z0-9-]+$/i.test(slug||'')) return slug.split('-').map(w=>w.charAt(0).toUpperCase()+w.slice(1)).join(' ');
  return fallback;
}

const PRODUCTS = [
  { f:'alwa-iraq-tomato-01.webp', ar:'طماطم' },
  { f:'alwa-iraq-cucumber-01.webp', ar:'خيار' },
  { f:'alwa-iraq-potato-01.webp', ar:'بطاطا' },
  { f:'alwa-iraq-onion-01.webp', ar:'بصل' },
  { f:'alwa-iraq-carrot-01.webp', ar:'جزر' },
  { f:'alwa-iraq-eggplant-01.webp', ar:'باذنجان' },
  { f:'alwa-iraq-zucchini-01.webp', ar:'كوسا' },
  { f:'alwa-iraq-okra-01.webp', ar:'بامية' },
  { f:'alwa-iraq-green-beans-01.webp', ar:'لوبيا خضراء' },
  { f:'alwa-iraq-peas-01.webp', ar:'بازلاء' },
  { f:'alwa-iraq-fava-beans-01.webp', ar:'فول' },
  { f:'alwa-iraq-cabbage-01.webp', ar:'ملفوف' },
  { f:'alwa-iraq-cauliflower-01.webp', ar:'قرنبيط' },
  { f:'alwa-iraq-broccoli-01.webp', ar:'بروكلي' },
  { f:'alwa-iraq-beetroot-01.webp', ar:'شمندر' },
  { f:'alwa-iraq-turnip-01.webp', ar:'شلغم' },
  { f:'alwa-iraq-red-radish-01.webp', ar:'فجل أحمر' },
  { f:'alwa-iraq-leek-01.webp', ar:'كراث' },
  { f:'alwa-iraq-garlic-01.webp', ar:'ثوم' },
  { f:'alwa-iraq-pumpkin-01.webp', ar:'يقطين' },
  { f:'alwa-iraq-sweet-potato-01.webp', ar:'بطاطا حلوة' },
  { f:'alwa-iraq-spinach-01.webp', ar:'سبانخ' },
  { f:'alwa-iraq-swiss-chard-01.webp', ar:'سلق' },
  { f:'alwa-iraq-lettuce-01.webp', ar:'خس' },
  { f:'alwa-iraq-celery-01.webp', ar:'كرفس' },
  { f:'alwa-iraq-green-onion-01.webp', ar:'بصل أخضر' },
  { f:'alwa-iraq-arugula-01.webp', ar:'جرجير' },
  { f:'alwa-iraq-parsley-01.webp', ar:'بقدونس' },
  { f:'alwa-iraq-coriander-01.webp', ar:'كزبرة' },
  { f:'alwa-iraq-dill-01.webp', ar:'شبت' },
  { f:'alwa-iraq-mint-01.webp', ar:'نعنع' },
  { f:'alwa-iraq-basil-01.webp', ar:'حبق' },
  { f:'alwa-iraq-malva-01.webp', ar:'خبازة' },
  { f:'alwa-iraq-chili-01.webp', ar:'فلفل حار' },
  { f:'alwa-iraq-green-pepper-mild-01.webp', ar:'فلفل أخضر' },
  { f:'alwa-iraq-colored-bell-pepper-01.webp', ar:'فلفل ملون' },
  { f:'alwa-iraq-mushroom-01.webp', ar:'مشروم' },
  { f:'alwa-iraq-dates-01.webp', ar:'تمر' },
  { f:'alwa-iraq-banana-01.webp', ar:'موز' },
  { f:'alwa-iraq-orange-01.webp', ar:'برتقال' },
  { f:'alwa-iraq-tangerine-01.webp', ar:'يوسفي' },
  { f:'alwa-iraq-lemon-01.webp', ar:'ليمون' },
  { f:'alwa-iraq-grape-01.webp', ar:'عنب' },
  { f:'alwa-iraq-pomegranate-01.webp', ar:'رمان' },
  { f:'alwa-iraq-fig-01.webp', ar:'تين' },
  { f:'alwa-iraq-mulberry-01.webp', ar:'توت' },
  { f:'alwa-iraq-apricot-01.webp', ar:'مشمش' },
  { f:'alwa-iraq-peach-01.webp', ar:'خوخ' },
  { f:'alwa-iraq-plum-01.webp', ar:'برقوق' },
  { f:'alwa-iraq-cherry-01.webp', ar:'كرز' },
  { f:'alwa-iraq-pear-01.webp', ar:'كمثرى' },
  { f:'alwa-iraq-quince-01.webp', ar:'سفرجل' },
  { f:'alwa-iraq-watermelon-01.webp', ar:'رقي' },
  { f:'alwa-iraq-melon-01.webp', ar:'شمام' },
  { f:'alwa-iraq-dosakai-melon-01.webp', ar:'بطيخ دوساكاي' },
  { f:'alwa-iraq-strawberry-01.webp', ar:'فراولة' },
  { f:'alwa-iraq-kiwi-01.webp', ar:'كيوي' },
  { f:'alwa-iraq-guava-01.webp', ar:'جوافة' },
  { f:'alwa-iraq-mango-01.webp', ar:'مانجو' },
  { f:'alwa-iraq-pineapple-01.webp', ar:'أناناس' },
  { f:'alwa-iraq-avocado-01.webp', ar:'أفوكادو' },
  { f:'alwa-iraq-sidr-01.webp', ar:'سدر' }
];

const CENTRAL_MARKETS = {
  baghdad:['علوة بغداد المركزية (الرمل)','علوة الرشيد النموذجية','علوة التعاون','علوة جميلة','علوة التاجيات','علوة البالوني','علوة الزيدان'],
  karbala:['علوة الإمامين - كربلاء'], wasit:['علوة الكوت'], 'al-muthanna':['علوة السماوة'],
  basra:['علوة حمدان - البصرة'], kirkuk:['علوة كركوك النموذجية'], erbil:['علوة عنكاوا - أربيل'],
  sulaymaniyah:['علوة السليمانية','علوة كلار'], anbar:['علوة بغداد المركزية (الرمل)'],
  najaf:['علوة كربلاء (الإمامين)','علوة الحلة'], babil:['علوة الحلة'], 'dhi-qar':['علوة الناصرية'],
  maysan:['علوة العمارة'], 'al-qadisiyah':['علوة الديوانية'], 'salah-al-din':['علوة بغداد المركزية (الرمل)'],
  diyala:['علوة بعقوبة'], duhok:['علوة دهوك'], nineveh:['علوة الموصل'], halabja:['علوة السليمانية','علوة حلبجة']
};

// ==========================================
// 3. المراجعات (بدون تغيير)
// ==========================================
const REVIEWS_DATA = [
  { img:'/review1.webp', texts:[
    "استخدمتة اول مرة ما جاني اي عرض الصراحة جيت اليوم دا احذفة جربت جاني 5 عروض وافقت ودقايق وصل الطلب عاشت ايدكم",
    "اني طالبة و اصلا ماجرة ويا طالبات اهنا فمن اطلب يخون السعر غالي بس شفت وياكم نفس السعر بل سوك عدكم",
    "امس طلبت الصراحة بسرعة اجة الطلب","مناسب السعر كلش والله عاشت ايدكم","كل يلي يجيبون الطلبات زينين والله الف شكر"]},
  { img:'/review2.webp', texts:[
    "لكم انتم وين جنت عنكم عاش حبايب موفقعين","سعر مرتب جودة فول توصيل دقايق بل باب شنو رايي بيكم غير تشگون شك",
    "مرات ما يجيني عروض الصراحة بس هل اسبوع لا وضعكم لوز","اي يمعودين واخبرا تطبيق براسة حض",
    "نسيت اتسوك وصلت البيت بل سارة طلبت شفت ريلز على انستا لكيت الطلب وصلك لك عاش"]},
  { img:'/review3.webp', texts:[
    "طلبت اول مرة جان مو زين الصراحة يمكن اني جنت ما اعرفلة واختاريت اقل سعر اجة الطلب مو شي هسة اختار سعر زين يوصل الاوردر بيرفكت",
    "ما انصح بيكم غالين 🤣🤣 جذب والله عاشت ايدكم ذكرتوني راح اطلب هسة",
    "امي تگول جماعة علوة گطعم رزقي چنت اتسوك هسة بل شهر انزل مرة 🤣",
    "عرفتكم من خلال بنت خالتي الصراحة لا اعلان ولا شي",
    "تستاهلون كل الدعم والشغالين وياكم ذهب والله اصلا اكو ناس ما عدهم محل ودا يجهزون طلبات ويوصلوها اتوقع عموما ربي يوفقكم"]},
  { img:'/review4.webp', texts:[
    "بيني وبينك لان سريعين اطلب منكم مالة علاقة بل جودة هيا فواكه قابل بيها صبغ لو طخه 🤣",
    "اخر مرة طلبت منكم البارحة، والله ما ادري البيت استلمم الطلب",
    "زميلة بل شركة سمعتها تحجي لان سريعين وطلبت اليوم الصراحة سريعين",
    "عاشت ايدكم بس ان شاء الله ما تتغيرون مو فرة عاروس يومين وتقل الجودة",
    "حسب السعر الجودة مرة الطلب فول ومرة لا الصراحة مو كلش عموما احنا نستخدمة دائما"]},
  { img:'/review5.webp', texts:[
    "سالت امي تكول ليش الطماطة حمرة 🤣🤣جذب اشاقة عاشت ايدكم والله",
    "هوا اني اطلب كل يومين نص كيلو برتقال ونص بتيتة وكيلو طماطة شسوون برايي عموما تطبيق مرتب الصراحة وسرييييع",
    "بل بداية جنت اني اطلب هسة امي ما اعرف الصراحة غالبا زين تسلمون",
    "مرات يطلعلي بس عرض واحد وانجبر اوافق علية سوو اعلانات اصرفوا خلو المحلات تعرفة",
    "انصحكم تكملون الصراحة وان شاء الله نشوفكم بل توب فايف"]},
  { img:'/review6.webp', texts:[
    "اني ما استخدم التطبيق الصراحة بس مسجل للبيت بحسابي وزين خوش تطبيق بل توفيق",
    "ضيفوا الدفع من خلال محفظة او شي مرات ما يكون اكو كاش بل بيت خاصة الصرف",
    "سالفة حفظ بيانات اخر طلب فد شي بس العروض مرات ما يطلع ولا عرض",
    "نصيحة اصرفو على الاعلانات لان التطبيق اذا نجح راح يكتسح السوك",
    "سعر مناسب وتوصيل سريع هذا يلي تتميزون بي"]},
  { img:'/review7.webp', texts:[
    "نصيحتي الكم ضيفوا طلبات مطاعم بنفس الطريقة والله فكرة حلوة","كلش سريعين عاشت ايدكم",
    "امي تطلب دائما والله وتمدح بيكم","الاسعار حلو والتعامل محترم كلش",
    "والله استاذ قبل جان معقد احسة هسة صار سهل اصلا ولا نشتري من المحلات كلة منكم"]},
  { img:'/review8.webp', texts:[
    "حجي الصراحة الشي الوحيد يلي يخليني اطبخ بل بيت وما اطلب مطاعم انتم",
    "اني اصلا ما ساكن ويا اهلي جاي اهنا ادرس ف دايم اطلب ويجي الطلب بسرعة",
    "مرات تتاخرون بل طلب بس عادي احنة عشرة ايام صرنا 🤣",
    "يا اخي ليش ماكو محلات تبقى فاتحة بعد 12 الواحد من يريد يسوي اكل بليل وين ينطي وجهة",
    "سعر معدلين جودة معدلين كل شي لوز ممنونكم"]},
  { img:'/review9.webp', texts:[
    "اهلا امي والله تسلمون دايم مريحين بالي بل سعر وبل نظافة حتى ارخص من المحلات",
    "عرفتكم من زميلتي بل مدرسة اني مدرسة ونزلتلي التطبيق وسوتلي حساب",
    "كلش حبابين حتى كرامية توصيل ما يقبلون ياخذون",
    "فدوة الكم والله انتم محترمين تعاملكم حلو خلوقين و مناسبة اسعاركم",
    "اكو فواكه وخضار ما موجودة بس ضيفوها احسن حتى يصير تطبيقكم احسن"]},
  { img:'/review10.webp', texts:[
    "اني ما استخدم التلفون بناتي هنه يطلبن","اي اي يمدحون بيكم البيت الله يبارك بيكم عمو",
    "احنا انتقلنا بيت جديد وما نعرف اهنا ف الذكاء الاصطناعي اقترح تطبيقكم",
    "والله اسعاركم مناسبة و الخضار زوين","اهم شي ما ننزل للمحلات ونتبهذل عادي حتى لو مو سريع نستخدمة"]}
];

const NAMES_BY_IMG = [
  ["ملاك علي","افراح محمد","الطائية","نسرين الخالدي","وداد الجبوري"],
  ["احمد علي","خالد وليد","العيساوي","احمد منير","الشمري"],
  ["ورد البنفسج","ريحانه وليد","نبراس احمد","هناء خالد","شهد علي"],
  ["العنزي","عبود قيثارة","احمد المالكي","خالد سعد","احمد خالد"],
  ["خلود","سواد","نبراس","نهر الضلام","السكون"],
  ["د احمد الوائلي","استاذ علي مجر","مهندس مروان محمد","د مروان العبادي","ا احمد العيساوي"],
  ["نبراس وليد","اسماء محمد","عليا خالد","مريم وليد","ملاك احمد"],
  ["فرزدق","وليد علي","محمد احمد","خالد العبيدي","احمد الجبوري"],
  ["ا علياء احمد","د ولاء جواد","ا هيام محمد","ا منى حامد","ا نبراس محمد"],
  ["حجي احمد يونس","د فواد وليد","dr mohammed ali","علي احمد المشهداني","ابو خالد"]
];

// ==========================================
// نصوص محدَّثة حسب طلب المستخدم
// ==========================================
const SCARCITY_MSGS = [
  (area) => `إذا عندك بقالة بـ<strong>${area}</strong>، التسجيل ياخذ دقايق وبلاش. ممكن الطلب بصفك، وصل الطلب واكسب أكثر.`
];

const HEADLINES = [
  (area) => `عندك محل خضار وفواكة بـ${area}، خلي زباين منطقتك يطلبون من محلك`,
  (area) => `صاحب بقالة بمنطقة ${area}، سجل وزيد طلبات محلك`,
  (area) => `فاتح محل مخضر أو تريد تفتح بـ${area}؟ جهزه والطلبات احنا انجيبها الك`,
  (area) => `تطبيق علوة زيد دخل بقالتك في ${area} من خلال مئات الطلبات يومياً`
];

const SELLER_TIPS_AR = [
  "الزبون يشوف عروض كل البقالين بمنطقته. اعطيه سعر عدل ووكت تجهيز سريع، ولا تخرب السوق بتنزيلات تخسرك.",
  "دايم ضيف سعر التوصيل، تأكد المكان، إذا بعيد زيد سعر التوصيل في العرض ولا تقدم خدمة توصيل مجانية.",
  "التزم بل وقت المحدد واطلب من الزبائن يقيموك على التطبيق.",
  "لا تقدم اسعار مبالغ بيها، اكو محلات غيرك في المنطقة يكسبون الزبائن."
];

const EXTRA_FAQ_AR = [
  { q:'التسجيل بالتطبيق ببلاش لو بفلوس؟', a:'ببلاش 100% وماكو أي عمولة على الطلبات. المبلغ اللي يدفعه الزبون كله إلك.' },
  { q:'شلون أستلم فلوسي؟', a:'الزبون يدفعلك كاش بيدك وقت التسليم. التطبيق ما يدخل بالفلوس وما ياخذ أي نسبة.' },
  { q:'شنو أحتاج حتى أسجل محلي؟', a:'بس اسم المحل، رقم تلفونك، إيميل، وتختار منطقتك. بعدها تضيف منتجاتك وأسعارك.' },
  { q:'لازم يكون عندي دراجة أو سيارة للتوصيل؟', a:'لا، انت مو شركة توصيل. انت بقال تستلم الطلب وتجهزه. الزبون يجي لمحلك أو تتفق وياه على التوصيل بالطريقة اللي تريحك.' },
  { q:'شنو يعني "البقال الموصى به"؟', a:'بعد ما تخلص 5 طلبات بنجاح وتاخذ تقييم زين من الزباين، التطبيق يعطيك شارة "موصى به" وتطلع بمقدمة البقالين بمنطقتك.' },
  { q:'أگدر أرفض الطلب إذا البضاعة مو متوفرة؟', a:'إي، الطلب يوصلك أول وانت تقرر. إذا ما عندك الكمية المطلوبة ارفضه، ويروح العرض لبقال ثاني بمنطقتك.' },
  { q:'أگدر أعدل السعر بعد ما أرسل العرض؟', a:'لا، بعد ما ترسل العرض للزبون ما يتعدل. فاحسب السعر والتكلفة زين قبل لا ترسل.' },
  { q:'شنو يصير إذا تأخرت بتجهيز الطلب؟', a:'الوكت اللي تكتبه بعرضك هو وعد للزبون. التأخير المتكرر ينزّل تقييمك، فخلي الوقت واقعي.' }
];

// ==========================================
// 4. دوال مساعدة
// ==========================================
function hash(s){let h=0;for(let i=0;i<s.length;i++){h=((h<<5)-h+s.charCodeAt(i))|0;}return Math.abs(h);}
function pickN(seed,n,total){const h=hash(seed);const out=new Set();let i=0;while(out.size<n&&i<total*4){out.add((h+i*7)%total);i++;}return[...out].slice(0,n);}
function pickProducts(seed,n=9){return pickN(seed,n,PRODUCTS.length).map(i=>PRODUCTS[i]);}
function pickOne(seed,arr){return arr[hash(seed)%arr.length];}

function seededShuffle(seed, arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = hash(seed + '-sh-' + i) % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function computeReviewIndices(seed) {
  const numReviews = 3 + (hash(seed + '-cnt') % 3); // 3 أو 4 أو 5
  const indices = seededShuffle(seed, [...Array(REVIEWS_DATA.length).keys()]);
  return indices.slice(0, numReviews);
}

// المناطق المقترحة: تجنّب تكرار المستخدمين
function nearbyAreas(gov, currentSlug, n=5) {
  const others = gov.a.filter(a => a.s !== currentSlug);
  if (!others.length) return [];

  const currentSeed = `seller-${gov.g}/${currentSlug}`;
  const currentReviews = new Set(computeReviewIndices(currentSeed));

  const zeroOverlap = [];
  const someOverlap = [];

  others.forEach(a => {
    const idx = computeReviewIndices(`seller-${gov.g}/${a.s}`);
    const overlap = idx.filter(i => currentReviews.has(i)).length;
    if (overlap === 0) zeroOverlap.push(a);
    else someOverlap.push({ area: a, overlap });
  });

  const shuffledZero = seededShuffle(currentSlug + '-zero', zeroOverlap);

  if (shuffledZero.length >= n) return shuffledZero.slice(0, n);

  someOverlap.sort((a, b) => a.overlap - b.overlap);
  return [...shuffledZero, ...someOverlap.map(x => x.area)].slice(0, n);
}

function generateReviewsBlock(seed) {
  const selectedIndices = computeReviewIndices(seed);
  let html = '<div class="reviews-container">';
  selectedIndices.forEach(idx => {
    const personData = REVIEWS_DATA[idx];
    const text = pickOne(seed + idx + '-t', personData.texts);
    const name = pickOne(seed + idx + '-n', NAMES_BY_IMG[idx]);
    html += `
    <div class="review-card">
        <img src="${personData.img}" alt="تعليق مستخدم على تطبيق علوة" class="review-avatar" loading="lazy" width="84" height="84">
        <div class="review-content">
            <div class="review-name">${name}</div>
            <div class="review-text">"${text}"</div>
        </div>
    </div>`;
  });
  html += '</div>';
  return html;
}

// ==========================================
// CSS
// ==========================================
const SHARED_CSS = `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap" rel="stylesheet">
<style>
:root{
  --green:#04722b; --green-dark:#035a22; --green-deep:#023d17; --green-soft:#f1f8f3; --green-line:#dcebe0;
  --orange:#ff6600; --orange-dark:#cc5200; --gold:#f1c548;
  --ink:#1c1f26; --muted:#4b5160; --paper:#ffffff;
}
*{margin:0;padding:0;box-sizing:border-box}
html{scroll-behavior:smooth}
body{font-family:'Cairo',system-ui,sans-serif;background:var(--paper);color:var(--ink);line-height:1.8;padding-bottom:84px}
.wrap{max-width:920px;margin:0 auto;padding:0 20px}
a{color:var(--green)}
a:focus-visible,button:focus-visible{outline:3px solid var(--gold);outline-offset:2px}

.topbar{background:var(--green);color:#fff;padding:12px 0}
.topbar .wrap{display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-size:.92rem}
.topbar a{color:#fff;text-decoration:none;font-weight:700}
.topbar span{opacity:.7}

.hero{background:linear-gradient(180deg,var(--green-soft) 0%,#fff 100%);padding:34px 0 10px;border-bottom:1px solid var(--green-line)}
.hero-grid{display:grid;grid-template-columns:1.15fr .85fr;gap:28px;align-items:center}
.hero h1{color:var(--green-dark);font-size:2.05rem;font-weight:800;line-height:1.5;margin-bottom:12px}
.hero .lead{color:var(--muted);font-size:1.05rem;margin-bottom:18px}
.pills{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:18px}
.pill{background:#fff;border:1px solid var(--green-line);color:var(--green-dark);font-weight:700;font-size:.88rem;padding:5px 14px;border-radius:999px}

.cta{display:inline-flex;align-items:center;justify-content:center;background:var(--orange);color:#fff;padding:13px 24px;border-radius:10px;font-weight:800;text-decoration:none;box-shadow:0 4px 10px rgba(255,102,0,.28);flex:1;min-width:190px;text-align:center;transition:background .15s}
.cta:hover{background:var(--orange-dark)}
.badges{display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin:18px 0 8px}
.badges a{display:inline-block;line-height:0;border-radius:10px;transition:transform .15s}
.badges a:hover{transform:translateY(-2px)}
.badges img{display:block;height:54px;width:auto;max-width:100%}

section{padding:30px 0 6px}
h2{color:var(--green-dark);font-size:1.45rem;font-weight:800;margin-bottom:6px}
h3{color:var(--green-dark);font-size:1.05rem;margin:18px 0 6px}
p{margin-bottom:14px;color:var(--muted)}
.sub{color:var(--muted);margin-bottom:16px}

.alert{background:#fff7ed;border:1px solid #ffd9b3;border-right:5px solid var(--orange);padding:14px 16px;border-radius:10px;margin:20px 0;color:#7a3b00}
.alert strong{color:#b34700}
.tip-box{background:#eaf4fd;border-right:5px solid #1976d2;padding:14px 16px;border-radius:10px;margin:18px 0;color:#0d47a1;font-weight:700}

.steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px;margin:16px 0}
.step{background:var(--green-soft);border:1px solid var(--green-line);border-radius:12px;padding:16px;text-align:right}
.step .num{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;background:var(--green);color:#fff;border-radius:50%;font-weight:800;margin-bottom:8px}
.step h4{color:var(--green-dark);font-size:1.02rem;margin-bottom:4px}
.step p{font-size:.88rem;margin:0}

.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px;margin:20px 0}
.card{background:#f6fbf7;border:1px solid #e2efe5;border-radius:10px;overflow:hidden;text-align:center;padding-bottom:12px}
.card img{width:100%;aspect-ratio:1/1;height:auto;object-fit:contain;display:block;background:#eaf3ec;padding:6px}
.card .name{font-weight:700;color:#04722b;margin:10px 4px 4px;font-size:.98rem}
.card .note{font-size:.72rem;color:#8a8f9c;padding:0 6px}

.markets-list{background:#fff8f0;border:1px solid #ffe2cc;border-radius:12px;padding:14px 22px;margin:12px 0;list-style:none}
.markets-list li{color:#8a4a00;padding:5px 0;font-weight:600}
.markets-list li::before{content:"🏬 "}

.reviews-container{display:flex;flex-direction:column;gap:16px;margin:20px 0}
.review-card{display:flex;gap:18px;background:#f9f9f9;padding:18px;border-radius:14px;border:1px solid #eee;align-items:flex-start}
.review-avatar{width:84px;height:84px;border-radius:50%;object-fit:cover;border:3px solid #04722b;flex-shrink:0}
.review-content{flex-grow:1}
.review-name{font-weight:800;color:#04722b;margin-bottom:4px;font-size:1rem}
.review-text{color:#333;font-size:.98rem;line-height:1.7;margin:0}

.contact{background:var(--green-soft);border:1px solid var(--green-line);border-radius:12px;padding:16px 20px;margin:16px 0}
.contact a{display:inline-block;margin:4px 0 4px 14px;font-weight:700}

.faq details{border:1px solid var(--green-line);border-radius:10px;margin:10px 0;background:#fff}
.faq summary{cursor:pointer;padding:12px 16px;font-weight:700;color:var(--green-dark);list-style:none}
.faq summary::-webkit-details-marker{display:none}
.faq summary::after{content:"+";float:left;font-size:1.3rem;line-height:1;color:var(--green)}
.faq details[open] summary::after{content:"−"}
.faq details p{padding:0 16px;margin:0 0 14px}

.nearby{list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}
.nearby a{display:inline-block;background:#fff;border:1px solid var(--green-line);padding:6px 14px;border-radius:999px;text-decoration:none;font-weight:600;font-size:.92rem}
.nearby a:hover{background:var(--green-soft)}

footer{background:var(--green-deep);color:#fff;text-align:center;padding:24px;margin-top:44px}
footer a{color:var(--gold)}
footer .province-mini{font-size:.68rem;opacity:.4;margin-top:12px;color:#fff}
footer .province-mini a{color:inherit;text-decoration:none}
footer .province-mini a:hover{opacity:1;color:var(--gold)}

.sticky-cta{position:fixed;bottom:0;right:0;left:0;background:#fff;border-top:1px solid var(--green-line);padding:10px 14px;display:flex;gap:10px;z-index:50;box-shadow:0 -4px 14px rgba(0,0,0,.08)}
.sticky-cta a{flex:1;text-align:center;padding:11px 8px;border-radius:10px;font-weight:800;text-decoration:none;font-size:.95rem}
.sticky-cta .go{background:var(--orange);color:#fff}
.sticky-cta .wa{background:#fff;color:var(--green-dark);border:2px solid var(--green)}

@media (max-width:720px){
  .hero-grid{grid-template-columns:1fr}
  .hero h1{font-size:1.6rem}
  .review-card{gap:14px;padding:14px}
  .review-avatar{width:76px;height:76px}
}
@media (min-width:900px){
  .sticky-cta{display:none}
  body{padding-bottom:0}
}
</style>`;

// ==========================================
// بطاقة منتج (مع ملاحظة "ضيف سعرك وابدأ بيع")
// ==========================================
function cardAr(p, areaName, isFirst){
  const loadAttr = isFirst ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"';
  return `<div class="card">
  <img src="/${p.f}" alt="بيع ${p.ar} في ${areaName} — سجل محلك في علوة ALWA" ${loadAttr} width="300" height="300" decoding="async">
  <div class="name">${p.ar}</div>
  <div class="note">ضيف سعرك وابدأ بيع</div>
</div>`;
}

// ==========================================
// 5. توليد الصفحات
// ==========================================
function makeSellerPage(gov, area){
  const seed = `seller-${gov.g}/${area.s}`;

  const products     = pickProducts(seed, 9);
  const heroProduct  = products[0];
  const sellerTip    = pickOne(seed + '-tip', SELLER_TIPS_AR);
  const extraFaq     = pickOne(seed + '-faq', EXTRA_FAQ_AR);
  const scarcityMsg  = pickOne(seed + '-scarcity', SCARCITY_MSGS)(area.n);
  const heroTitle    = pickOne(seed + '-h1', HEADLINES)(area.n);
  const reviewsHtml  = generateReviewsBlock(seed);

  const gridHtml   = products.map((p,i)=>cardAr(p, area.n, i===0)).join('\n');
  const nearby     = nearbyAreas(gov, area.s, 5);
  const nearbyHtml = nearby.map(a=>`<li><a href="/sellers/iraq/${gov.g}/${a.s}/">${a.n}</a></li>`).join('');

  const descGeneral = 'سجّل محلك بتطبيق علوة، والطلبات توصلك على تلفونك، والسعر انت تحدده. ماكو اشتراك وماكو عمولة، والفلوس كاش بيدك.';
  const descMeta    = `سجّل محلك في ${area.n} بتطبيق علوة، والطلبات توصلك على تلفونك، والسعر انت تحدده. ماكو اشتراك وماكو عمولة، والفلوس كاش بيدك.`;

  const faqList = [
    { q:'التسجيل بالتطبيق ببلاش لو بفلوس؟', a:'ببلاش 100%. ما نطلب اشتراك ولا ناخذ عمولة على مبيعاتك.' },
    { q:`شلون أستلم فلوسي من الزبون بـ${area.n}؟`, a:'الزبون يدفعلك كاش بيدك لما تسلمه الطلب. التطبيق ما يدخل بالفلوس نهائياً.' },
    extraFaq
  ];
  const faqHtml   = faqList.map((f,i)=>`<details${i===0?' open':''}><summary>${f.q}</summary><p>${f.a}</p></details>`).join('\n');
  const faqSchema = JSON.stringify({
    "@context":"https://schema.org","@type":"FAQPage",
    "mainEntity":faqList.map(f=>({"@type":"Question","name":f.q,"acceptedAnswer":{"@type":"Answer","text":f.a}}))
  });

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>سجل بقالتك في ${area.n} | تطبيق علوة ALWA</title>
<meta name="description" content="${descMeta}">
<meta name="theme-color" content="#04722b">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="${SITE}/sellers/iraq/${gov.g}/${area.s}/">
<link rel="alternate" hreflang="ar" href="${SITE}/sellers/iraq/${gov.g}/${area.s}/">
<link rel="alternate" hreflang="x-default" href="${SITE}/sellers/iraq/${gov.g}/${area.s}/">
<link rel="icon" type="image/png" href="/alwa.png">
<meta property="og:type" content="website">
<meta property="og:locale" content="ar_IQ">
<meta property="og:site_name" content="علوة ALWA">
<meta property="og:url" content="${SITE}/sellers/iraq/${gov.g}/${area.s}/">
<meta property="og:title" content="سجل بقالتك في ${area.n} — تطبيق علوة ALWA">
<meta property="og:description" content="${descGeneral}">
<meta property="og:image" content="${SITE}/${heroProduct.f}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">
{
  "@context":"https://schema.org","@type":"WebPage",
  "name":"تسجيل محلات البقالة في ${area.n} — تطبيق علوة",
  "description":${JSON.stringify(descMeta)},
  "url":"${SITE}/sellers/iraq/${gov.g}/${area.s}/",
  "inLanguage":"ar",
  "isPartOf":{"@type":"WebSite","name":"علوة ALWA","url":"${SITE}/"},
  "publisher":{"@type":"Organization","name":"علوة ALWA","url":"${SITE}/","logo":"${SITE}/alwa.png"},
  "primaryImageOfPage":{"@type":"ImageObject","url":"${SITE}/${heroProduct.f}"},
  "about":{"@type":"Place","name":"${area.n}، ${gov.ga}، العراق"}
}
</script>
<script type="application/ld+json">
{
  "@context":"https://schema.org","@type":"BreadcrumbList",
  "itemListElement":[
    {"@type":"ListItem","position":1,"name":"الرئيسية","item":"${SITE}/"},
    {"@type":"ListItem","position":2,"name":"${gov.ga}","item":"${SITE}/sellers/iraq/${gov.g}/"},
    {"@type":"ListItem","position":3,"name":"${area.n}","item":"${SITE}/sellers/iraq/${gov.g}/${area.s}/"}
  ]
}
</script>
<script type="application/ld+json">${faqSchema}</script>
<script type="application/ld+json">
{
  "@context":"https://schema.org","@type":"MobileApplication",
  "name":"علوة ALWA","alternateName":"Alwa Grocery Seller App",
  "applicationCategory":"ShoppingApplication","operatingSystem":"Android, iOS",
  "description":${JSON.stringify(descGeneral)},
  "offers":{"@type":"Offer","price":"0","priceCurrency":"IQD"},
  "url":"${SITE}/sellers/iraq/${gov.g}/${area.s}/"
}
</script>
${SHARED_CSS}
</head>
<body>
<div class="topbar">
  <div class="wrap">
    <a href="/">علوة ALWA</a><span>›</span>
    <span>${gov.ga}</span><span>›</span>
    <span>${area.n}</span>
  </div>
</div>

<div class="hero">
  <div class="wrap">
    <h1>${heroTitle}</h1>
    <p class="lead">سجّل محلك بتطبيق علوة، والطلبات توصلك على تلفونك، والسعر انت تحدده. ماكو اشتراك وماكو عمولة، والفلوس كاش بيدك.</p>
    <div class="pills">
      <span class="pill">التسجيل ببلاش</span>
      <span class="pill">ماكو عمولة</span>
      <span class="pill">كاش بيدك</span>
      <span class="pill">السعر سعرك</span>
    </div>
    <div class="badges">${BADGES_HTML}</div>
  </div>
</div>

<main class="wrap">

  <div class="alert">⚠️ ${scarcityMsg}</div>

  <section>
    <h2>شلون يشتغل التطبيق وياك؟</h2>
    <p class="sub">الفكرة بسيطة: الزبون يطلب، البقالين يقدمون أسعارهم، والزبون يختار الأحسن إله.</p>
    <div class="steps">
      <div class="step"><div class="num">1</div><h4>الزبون يطلب</h4><p>زبون من ${area.n} يختار شنو يريد وكم كيلو، ويرسل الطلب.</p></div>
      <div class="step"><div class="num">2</div><h4>الطلب يوصلك</h4><p>الطلب يوصلك انت وكل البقالين المسجلين بمنطقتك، وتشوف كل التفاصيل على تلفونك.</p></div>
      <div class="step"><div class="num">3</div><h4>تقدم عرضك</h4><p>تكتب السعر اللي يطلعلك، وتحدد گد ما تحتاج وكت تجهز (مثلاً 15 دقيقة).</p></div>
      <div class="step"><div class="num">4</div><h4>الزبون يختار</h4><p>إذا اختارك، جهّز الطلب واستلم فلوسك كاش.</p></div>
    </div>
  </section>

  <div class="tip-box">💡 نصيحة للبقال: ${sellerTip}</div>

  <section>
    <h2>شنو يگولون عن التطبيق؟</h2>
    <p class="sub">تعليقات وصلتنا من مستخدمين للتطبيق:</p>
    ${reviewsHtml}
  </section>

  <section>
    <h2>شنو تگدر تبيع بـ${area.n}؟</h2>
    <p class="sub">بعد ما تسجل تضيف منتجاتك وأسعارك. هذي أمثلة على اللي يطلبونه الزباين عادةً:</p>
    <div class="grid">${gridHtml}</div>
  </section>

  <section class="faq">
    <h2>أسئلة يسألها أصحاب المحلات</h2>
    ${faqHtml}
  </section>

  <section>
    <h2>عندك سؤال؟ كلمنا</h2>
    <div class="contact">
      <p>فريق الدعم للبائعين حاضر يجاوبك قبل ما تسجل:</p>
      <a href="tel:+9647813130254">📞 +964 781 313 0254</a>
      <a href="${WHATSAPP}" target="_blank" rel="noopener">💬 واتساب</a>
      <a href="mailto:alwairaqe@gmail.com">✉️ alwairaqe@gmail.com</a>
    </div>
  </section>

  <section>
    <h2>مناطق ثانية بـ${gov.ga}</h2>
    <ul class="nearby">${nearbyHtml}</ul>
  </section>

</main>

<footer>
  <p>© 2026 علوة ALWA — سوق الجملة الرقمي للخضار والفواكه في العراق</p>
  <p><a href="/">الرئيسية</a></p>
  <p class="province-mini"><a href="/sellers/iraq/${gov.g}/">جميع المناطق</a></p>
</footer>

<div class="sticky-cta">
  <a class="go" href="${APP_GOOGLE}" target="_blank" rel="noopener">سجل محلك هسة</a>
  <a class="wa" href="${WHATSAPP}" target="_blank" rel="noopener">💬 واتساب</a>
</div>
</body>
</html>`;
}

function makeSellerGovPage(gov){
  const list       = gov.a.map(a=>`<li><a href="/sellers/iraq/${gov.g}/${a.s}/">${a.n}</a></li>`).join('\n');
  const markets    = CENTRAL_MARKETS[gov.g]||['العلاوي المركزية في بغداد'];
  const marketsHtml= markets.map(m=>`<li>${m}</li>`).join('');
  const descProv   = `سجل بقالتك في ${gov.ga}، اختار منطقتك من ${gov.a.length} منطقة وسجل ببلاش في تطبيق علوة. ماكو عمولة، السعر سعرك، والفلوس كاش.`;

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>سجل بقالتك في ${gov.ga} | تطبيق علوة ALWA</title>
<meta name="description" content="${descProv}">
<meta name="theme-color" content="#04722b">
<meta name="robots" content="index,follow">
<link rel="canonical" href="${SITE}/sellers/iraq/${gov.g}/">
<link rel="alternate" hreflang="ar" href="${SITE}/sellers/iraq/${gov.g}/">
${SHARED_CSS}
</head>
<body>
<div class="topbar"><div class="wrap"><a href="/">علوة ALWA</a><span>›</span><span>تسجيل البائعين - ${gov.ga}</span></div></div>

<div class="hero">
  <div class="wrap">
    <h1>يا أصحاب البقالات بـ${gov.ga}، سجلوا محلاتكم بعلوة</h1>
    <p class="lead">اختار منطقتك من القائمة وسجل محلك ببلاش، حتى تستلم طلبات زباين منطقتك على تلفونك. ماكو عمولة والفلوس كاش.</p>
    <div class="badges">${BADGES_HTML}</div>
  </div>
</div>

<main class="wrap">
  <section>
    <h2>اختار منطقتك (${gov.a.length} منطقة)</h2>
    <ul class="nearby" style="gap:10px">${list}</ul>
  </section>
  <section>
    <h2>العلاوي المركزية اللي تگدر تشتري منها بـ${gov.ga}</h2>
    <ul class="markets-list">${marketsHtml}</ul>
  </section>
  <p style="margin-top:20px"><a href="/">← الرئيسية</a></p>
</main>

<footer><p>© 2026 علوة ALWA</p></footer>

<div class="sticky-cta">
  <a class="go" href="${APP_GOOGLE}" target="_blank" rel="noopener">سجل محلك هسة</a>
  <a class="wa" href="${WHATSAPP}" target="_blank" rel="noopener">💬 واتساب</a>
</div>
</body></html>`;
}

// ==========================================
// 6. التنفيذ
// ==========================================
if (fs.existsSync(OUT)) fs.rmSync(OUT, { recursive: true });
fs.mkdirSync(OUT, { recursive: true });

let arCount = 0;

regions.forEach(gov => {
  const govDir = path.join(OUT, 'iraq', gov.g);
  fs.mkdirSync(govDir, { recursive: true });
  fs.writeFileSync(path.join(govDir, 'index.html'), makeSellerGovPage(gov));

  gov.a.forEach(area => {
    const d = path.join(govDir, area.s);
    fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(path.join(d, 'index.html'), makeSellerPage(gov, area));
    arCount++;
  });
});

console.log(`✅ ${arCount} صفحة منطقة (للبقالين) + ${regions.length} صفحة محافظة`);
console.log(`📂 المجلد: ${OUT}`);
