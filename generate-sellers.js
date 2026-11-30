// generate-sellers.js — يولّد صفحات لاصطياد أصحاب محلات البقالة (البقالين) لكل منطقة
const fs = require('fs');
const path = require('path');
const regions = require('./regions.json'); 

const SITE = 'https://alwairaq.com';
const OUT = './docs/sellers'; 

// ==========================================
// 1. أتمتة نسخ الصور إلى مجلد docs (جذر الموقع)
// ==========================================
const imageNames = [
    'review1.webp', 'review2.webp', 'review3.webp', 'review4.webp', 'review5.webp',
    'review6.webp', 'review7.webp', 'review8.webp', 'review9.webp', 'review10.webp',
    'google-play-badge.webp', 'app-store-badge.webp'
];

const docsDir = path.join(__dirname, 'docs');
if (!fs.existsSync(docsDir)) {
    fs.mkdirSync(docsDir, { recursive: true });
}

console.log('⏳ جاري التأكد من صور المراجعات ونقلها إلى مجلد docs...');
imageNames.forEach(img => {
    const srcPath = path.join(__dirname, img); // مسار الصورة في الجذر الرئيسي
    const destPath = path.join(docsDir, img);  // مسار الصورة في مجلد docs

    if (fs.existsSync(srcPath)) {
        fs.copyFileSync(srcPath, destPath);
        console.log(`✅ تم نقل ${img} إلى مجلد docs بنجاح`);
    } else if (fs.existsSync(destPath)) {
        console.log(`ℹ️ الصورة ${img} موجودة بالفعل في مجلد docs`);
    } else {
        console.log(`⚠️ تحذير: الصورة ${img} غير موجودة! يرجى التأكد من رفعها في الجذر.`);
    }
});
console.log('-------------------------------------------');

// ==========================================
// 2. الإعدادات والبيانات الأساسية
// ==========================================
const KURDISH_GOVS = ['erbil', 'sulaymaniyah', 'duhok', 'halabja'];
const GOV_NAMES_KU = {
  erbil: 'هەولێر',
  sulaymaniyah: 'سلێمانی',
  duhok: 'دهۆک',
  halabja: 'هەڵەبجە'
};

// روابط التطبيق
const APP_GOOGLE = "https://play.google.com/store/apps/details?id=com.alwaa.app";
const APP_APPLE = "https://apps.apple.com/us/app/%D8%B9%D9%84%D9%88%D8%A9-%D8%AE%D8%B6%D8%A7%D8%B1-%D9%88%D9%81%D9%88%D8%A7%D9%83%D9%87-%D8%AC%D9%85%D9%84%D8%A9-%D9%88%D9%85%D9%81%D8%B1%D8%AF/id6766648439";
const WHATSAPP = "https://wa.me/9647813130254";

// شارات التحميل الرسمية (صور)
const BADGES_HTML = `<a href="${APP_GOOGLE}" target="_blank" rel="noopener" aria-label="حمّل تطبيق علوة من جوجل بلاي"><img src="/google-play-badge.webp" alt="Get it on Google Play" width="180" height="54" loading="eager" decoding="async"></a>
      <a href="${APP_APPLE}" target="_blank" rel="noopener" aria-label="حمّل تطبيق علوة من آب ستور"><img src="/app-store-badge.webp" alt="Download on the App Store" width="180" height="54" loading="eager" decoding="async"></a>`;

// اسم إنكليزي من الـ slug (إذا كان الـ slug لاتينياً) وإلا يبقى الاسم العربي
function enName(slug, fallback){
  if(/^[a-z0-9-]+$/i.test(slug||'')) return slug.split('-').map(w=>w.charAt(0).toUpperCase()+w.slice(1)).join(' ');
  return fallback;
}

const PRODUCTS = [
  { f:'alwa-iraq-tomato-01.webp', ar:'طماطم', ku:'تەماتە' },
  { f:'alwa-iraq-cucumber-01.webp', ar:'خيار', ku:'خەیار' },
  { f:'alwa-iraq-potato-01.webp', ar:'بطاطا', ku:'پەتاتە' },
  { f:'alwa-iraq-onion-01.webp', ar:'بصل', ku:'پیاز' },
  { f:'alwa-iraq-carrot-01.webp', ar:'جزر', ku:'گێزەر' },
  { f:'alwa-iraq-eggplant-01.webp', ar:'باذنجان', ku:'بادمجان' },
  { f:'alwa-iraq-zucchini-01.webp', ar:'كوسا', ku:'کولەکە' },
  { f:'alwa-iraq-okra-01.webp', ar:'بامية', ku:'بامیە' },
  { f:'alwa-iraq-green-beans-01.webp', ar:'لوبيا خضراء', ku:'لۆبیای سەوز' },
  { f:'alwa-iraq-peas-01.webp', ar:'بازلاء', ku:'بازێلا' },
  { f:'alwa-iraq-fava-beans-01.webp', ar:'فول', ku:'فاوا' },
  { f:'alwa-iraq-cabbage-01.webp', ar:'ملفوف', ku:'کەلەم' },
  { f:'alwa-iraq-cauliflower-01.webp', ar:'قرنبيط', ku:'گوڵپی' },
  { f:'alwa-iraq-broccoli-01.webp', ar:'بروكلي', ku:'برۆکلی' },
  { f:'alwa-iraq-beetroot-01.webp', ar:'شمندر', ku:'شەمەندەر' },
  { f:'alwa-iraq-turnip-01.webp', ar:'شلغم', ku:'شەلجام' },
  { f:'alwa-iraq-red-radish-01.webp', ar:'فجل أحمر', ku:'تورپی سوور' },
  { f:'alwa-iraq-leek-01.webp', ar:'كراث', ku:'کوڕاث' },
  { f:'alwa-iraq-garlic-01.webp', ar:'ثوم', ku:'سیر' },
  { f:'alwa-iraq-pumpkin-01.webp', ar:'يقطين', ku:'کەدوو' },
  { f:'alwa-iraq-sweet-potato-01.webp', ar:'بطاطا حلوة', ku:'پەتاتەی شیرین' },
  { f:'alwa-iraq-spinach-01.webp', ar:'سبانخ', ku:'سپێناخ' },
  { f:'alwa-iraq-swiss-chard-01.webp', ar:'سلق', ku:'سەلەق' },
  { f:'alwa-iraq-lettuce-01.webp', ar:'خس', ku:'کاهوو' },
  { f:'alwa-iraq-celery-01.webp', ar:'كرفس', ku:'کەرەوز' },
  { f:'alwa-iraq-green-onion-01.webp', ar:'بصل أخضر', ku:'پیازی سەوز' },
  { f:'alwa-iraq-arugula-01.webp', ar:'جرجير', ku:'جەرجیر' },
  { f:'alwa-iraq-parsley-01.webp', ar:'بقدونس', ku:'بەقدوونس' },
  { f:'alwa-iraq-coriander-01.webp', ar:'كزبرة', ku:'گشنیز' },
  { f:'alwa-iraq-dill-01.webp', ar:'شبت', ku:'شەوێت' },
  { f:'alwa-iraq-mint-01.webp', ar:'نعنع', ku:'نەعنا' },
  { f:'alwa-iraq-basil-01.webp', ar:'حبق', ku:'ڕەیحان' },
  { f:'alwa-iraq-malva-01.webp', ar:'خبازة', ku:'خەبازە' },
  { f:'alwa-iraq-chili-01.webp', ar:'فلفل حار', ku:'بیبەری تیژ' },
  { f:'alwa-iraq-green-pepper-mild-01.webp', ar:'فلفل أخضر', ku:'بیبەری سەوز' },
  { f:'alwa-iraq-colored-bell-pepper-01.webp',ar:'فلفل ملون', ku:'بیبەری ڕەنگاوڕەنگ' },
  { f:'alwa-iraq-mushroom-01.webp', ar:'مشروم', ku:'قارچک' },
  { f:'alwa-iraq-dates-01.webp', ar:'تمر', ku:'خورما' },
  { f:'alwa-iraq-banana-01.webp', ar:'موز', ku:'مۆز' },
  { f:'alwa-iraq-orange-01.webp', ar:'برتقال', ku:'پرتەقاڵ' },
  { f:'alwa-iraq-tangerine-01.webp', ar:'يوسفي', ku:'پرتەقاڵی مندەلین' },
  { f:'alwa-iraq-lemon-01.webp', ar:'ليمون', ku:'لیمۆ' },
  { f:'alwa-iraq-grape-01.webp', ar:'عنب', ku:'ترێ' },
  { f:'alwa-iraq-pomegranate-01.webp', ar:'رمان', ku:'هەنار' },
  { f:'alwa-iraq-fig-01.webp', ar:'تين', ku:'هەنجیر' },
  { f:'alwa-iraq-mulberry-01.webp', ar:'توت', ku:'توو' },
  { f:'alwa-iraq-apricot-01.webp', ar:'مشمش', ku:'قەیسی' },
  { f:'alwa-iraq-peach-01.webp', ar:'خوخ', ku:'قۆخ' },
  { f:'alwa-iraq-plum-01.webp', ar:'برقوق', ku:'هەڵووژە' },
  { f:'alwa-iraq-cherry-01.webp', ar:'كرز', ku:'گێلاس' },
  { f:'alwa-iraq-pear-01.webp', ar:'كمثرى', ku:'هەرمێ' },
  { f:'alwa-iraq-quince-01.webp', ar:'سفرجل', ku:'بێهی' },
  { f:'alwa-iraq-watermelon-01.webp', ar:'رقي', ku:'زەبەش' },
  { f:'alwa-iraq-melon-01.webp', ar:'شمام', ku:'شەمامە' },
  { f:'alwa-iraq-dosakai-melon-01.webp', ar:'بطيخ دوساكاي', ku:'دۆساکای' },
  { f:'alwa-iraq-strawberry-01.webp', ar:'فراولة', ku:'فڕاولە' },
  { f:'alwa-iraq-kiwi-01.webp', ar:'كيوي', ku:'کیوی' },
  { f:'alwa-iraq-guava-01.webp', ar:'جوافة', ku:'گوایا' },
  { f:'alwa-iraq-mango-01.webp', ar:'مانجو', ku:'مانگۆ' },
  { f:'alwa-iraq-pineapple-01.webp', ar:'أناناس', ku:'ئەناناس' },
  { f:'alwa-iraq-avocado-01.webp', ar:'أفوكادو', ku:'ئەڤۆکادۆ' },
  { f:'alwa-iraq-sidr-01.webp', ar:'سدر', ku:'سیدر' },
];

const CENTRAL_MARKETS = {
  baghdad: ['علوة بغداد المركزية (الرمل)','علوة الرشيد النموذجية','علوة التعاون','علوة جميلة','علوة التاجيات','علوة البالوني','علوة الزيدان'],
  karbala: ['علوة الإمامين - كربلاء'], wasit: ['علوة الكوت'], 'al-muthanna': ['علوة السماوة'],
  basra: ['علوة حمدان - البصرة'], kirkuk: ['علوة كركوك النموذجية'], erbil: ['علوة عنكاوا - أربيل'],
  sulaymaniyah: ['علوة السليمانية','علوة كلار'], anbar: ['علوة بغداد المركزية (الرمل)'],
  najaf: ['علوة كربلاء (الإمامين)','علوة الحلة'], babil: ['علوة الحلة'], 'dhi-qar': ['علوة الناصرية'],
  maysan: ['علوة العمارة'], 'al-qadisiyah': ['علوة الديوانية'], 'salah-al-din': ['علوة بغداد المركزية (الرمل)'],
  diyala: ['علوة بعقوبة'], duhok: ['علوة دهوك'], nineveh: ['علوة الموصل'], halabja: ['علوة السليمانية','علوة حلبجة']
};

const MARKETS_KU = {
  erbil: ['عەلوەی عەنکاوا - هەولێر'], sulaymaniyah: ['عەلوەی سلێمانی','عەلوەی کەلار'],
  duhok: ['عەلوەی دهۆک'], halabja: ['عەلوەی سلێمانی','عەلوەی هەڵەبجە']
};

// ==========================================
// 3. بيانات المراجعات (لا تعدّل — بدون أي تغيير)
// ==========================================
const REVIEWS_DATA = [
  { img: '/review1.webp', texts: [
      "استخدمتة اول مرة ما جاني اي عرض الصراحة جيت اليوم دا احذفة جربت جاني 5 عروض وافقت ودقايق وصل الطلب عاشت ايدكم",
      "اني طالبة و اصلا ماجرة ويا طالبات اهنا فمن اطلب يخون السعر غالي بس شفت وياكم نفس السعر بل سوك عدكم",
      "امس طلبت الصراحة بسرعة اجة الطلب", "مناسب السعر كلش والله عاشت ايدكم", "كل يلي يجيبون الطلبات زينين والله الف شكر"
  ]},
  { img: '/review2.webp', texts: [
      "لكم انتم وين جنت عنكم عاش حبايب موفقعين",
      "سعر مرتب جودة فول توصيل دقايق بل باب شنو رايي بيكم غير تشگون شك",
      "مرات ما يجيني عروض الصراحة بس هل اسبوع لا وضعكم لوز",
      "اي يمعودين واخبرا تطبيق براسة حض",
      "نسيت اتسوك وصلت البيت بل سارة طلبت شفت ريلز على انستا لكيت الطلب وصلك لك عاش"
  ]},
  { img: '/review3.webp', texts: [
      "طلبت اول مرة جان مو زين الصراحة يمكن اني جنت ما اعرفلة واختاريت اقل سعر اجة الطلب مو شي هسة اختار سعر زين يوصل الاوردر بيرفكت",
      "ما انصح بيكم غالين 🤣🤣 جذب والله عاشت ايدكم ذكرتوني راح اطلب هسة",
      "امي تگول جماعة علوة گطعم رزقي چنت اتسوك هسة بل شهر انزل مرة 🤣",
      "عرفتكم من خلال بنت خالتي الصراحة لا اعلان ولا شي",
      "تستاهلون كل الدعم والشغالين وياكم ذهب والله اصلا اكو ناس ما عدهم محل ودا يجهزون طلبات ويوصلوها اتوقع عموما ربي يوفقكم"
  ]},
  { img: '/review4.webp', texts: [
      "بيني وبينك لان سريعين اطلب منكم مالة علاقة بل جودة هيا فواكه قابل بيها صبغ لو طخه 🤣",
      "اخر مرة طلبت منكم البارحة، والله ما ادري البيت استلمم الطلب",
      "زميلة بل شركة سمعتها تحجي لان سريعين وطلبت اليوم الصراحة سريعين",
      "عاشت ايدكم بس ان شاء الله ما تتغيرون مو فرة عاروس يومين وتقل الجودة",
      "حسب السعر الجودة مرة الطلب فول ومرة لا الصراحة مو كلش عموما احنا نستخدمة دائما"
  ]},
  { img: '/review5.webp', texts: [
      "سالت امي تكول ليش الطماطة حمرة 🤣🤣جذب اشاقة عاشت ايدكم والله",
      "هوا اني اطلب كل يومين نص كيلو برتقال ونص بتيتة وكيلو طماطة شسوون برايي عموما تطبيق مرتب الصراحة وسرييييع",
      "بل بداية جنت اني اطلب هسة امي ما اعرف الصراحة غالبا زين تسلمون",
      "مرات يطلعلي بس عرض واحد وانجبر اوافق علية سوو اعلانات اصرفوا خلو المحلات تعرفة",
      "انصحكم تكملون الصراحة وان شاء الله نشوفكم بل توب فايف"
  ]},
  { img: '/review6.webp', texts: [
      "اني ما استخدم التطبيق الصراحة بس مسجل للبيت بحسابي وزين خوش تطبيق بل توفيق",
      "ضيفوا الدفع من خلال محفظة او شي مرات ما يكون اكو كاش بل بيت خاصة الصرف",
      "سالفة حفظ بيانات اخر طلب فد شي بس العروض مرات ما يطلع ولا عرض",
      "نصيحة اصرفو على الاعلانات لان التطبيق اذا نجح راح يكتسح السوك",
      "سعر مناسب وتوصيل سريع هذا يلي تتميزون بي"
  ]},
  { img: '/review7.webp', texts: [
      "نصيحتي الكم ضيفوا طلبات مطاعم بنفس الطريقة والله فكرة حلوة", "كلش سريعين عاشت ايدكم",
      "امي تطلب دائما والله وتمدح بيكم", "الاسعار حلو والتعامل محترم كلش",
      "والله استاذ قبل جان معقد احسة هسة صار سهل اصلا ولا نشتري من المحلات كلة منكم"
  ]},
  { img: '/review8.webp', texts: [
      "حجي الصراحة الشي الوحيد يلي يخليني اطبخ بل بيت وما اطلب مطاعم انتم",
      "اني اصلا ما ساكن ويا اهلي جاي اهنا ادرس ف دايم اطلب ويجي الطلب بسرعة",
      "مرات تتاخرون بل طلب بس عادي احنة عشرة ايام صرنا 🤣",
      "يا اخي ليش ماكو محلات تبقى فاتحة بعد 12 الواحد من يريد يسوي اكل بليل وين ينطي وجهة",
      "سعر معدلين جودة معدلين كل شي لوز ممنونكم"
  ]},
  { img: '/review9.webp', texts: [
      "اهلا امي والله تسلمون دايم مريحين بالي بل سعر وبل نظافة حتى ارخص من المحلات",
      "عرفتكم من زميلتي بل مدرسة اني مدرسة ونزلتلي التطبيق وسوتلي حساب",
      "كلش حبابين حتى كرامية توصيل ما يقبلون ياخذون",
      "فدوة الكم والله انتم محترمين تعاملكم حلو خلوقين و مناسبة اسعاركم",
      "اكو فواكه وخضار ما موجودة بس ضيفوها احسن حتى يصير تطبيقكم احسن"
  ]},
  { img: '/review10.webp', texts: [
      "اني ما استخدم التلفون بناتي هنه يطلبن", "اي اي يمدحون بيكم البيت الله يبارك بيكم عمو",
      "احنا انتقلنا بيت جديد وما نعرف اهنا ف الذكاء الاصطناعي اقترح تطبيقكم",
      "والله اسعاركم مناسبة و الخضار زوين", "اهم شي ما ننزل للمحلات ونتبهذل عادي حتى لو مو سريع نستخدمة"
  ]}
];

// أسماء كل شخصية (بنفس ترتيب REVIEWS_DATA: الفهرس 0 = review1 ... الفهرس 9 = review10)
// يظهر اسم واحد عشوائياً من الخمسة، ولا يختلط بين الصور
const NAMES_BY_IMG = [
  ["ملاك علي", "افراح محمد", "الطائية", "نسرين الخالدي", "وداد الجبوري"],            // review1
  ["احمد علي", "خالد وليد", "العيساوي", "احمد منير", "الشمري"],                      // review2
  ["ورد البنفسج", "ريحانه وليد", "نبراس احمد", "هناء خالد", "شهد علي"],              // review3
  ["العنزي", "عبود قيثارة", "احمد المالكي", "خالد سعد", "احمد خالد"],                // review4
  ["خلود", "سواد", "نبراس", "نهر الضلام", "السكون"],                                  // review5
  ["د احمد الوائلي", "استاذ علي مجر", "مهندس مروان محمد", "د مروان العبادي", "ا احمد العيساوي"], // review6
  ["نبراس وليد", "اسماء محمد", "عليا خالد", "مريم وليد", "ملاك احمد"],                // review7
  ["فرزدق", "وليد علي", "محمد احمد", "خالد العبيدي", "احمد الجبوري"],                 // review8
  ["ا علياء احمد", "د ولاء جواد", "ا هيام محمد", "ا منى حامد", "ا نبراس محمد"],       // review9
  ["حجي احمد يونس", "د فواد وليد", "dr mohammed ali", "علي احمد المشهداني", "ابو خالد"] // review10
];

// ==========================================
// نصوص الصفحة (معدّلة بلهجة قريبة من البقال العراقي)
// ==========================================
// رسائل التنبيه: بدون أي أرقام مختلقة عن عدد البقالين
const SCARCITY_MSGS = [
  (area) => `زباين <strong>${area}</strong> يطلبون خضار وفواكه من التطبيق كل يوم. كل ما تسجل أبكر، كل ما تكون اسم محلك مألوف عند الناس قبل غيرك.`,
  (area) => `الطلبات توصل لكل البقالين المسجلين بـ<strong>${area}</strong>، والزبون يختار الأنسب. سجل محلك هسة حتى تدخل المنافسة من أول يوم.`,
  (area) => `إذا بقالتك بـ<strong>${area}</strong>، التسجيل ياخذ دقايق وما يكلفك شي. لا تخلي الطلبات تروح لمحل ثاني.`,
  (area) => `منطقة <strong>${area}</strong> تنتظر محلات تستلم طلباتها. سجل هسة وابدأ استقبل الطلبات على تلفونك.`
];
const SELLER_TIPS_AR = [
  "إذا الزبون ما وافق على سعرك لا تنزعج، الطلبات تجي كل يوم. لا تنزل سعرك بس حتى تنطيه، بيع بسعر يضمن ربحك.",
  "الزبون يشوف عروض كل البقالين بمنطقته. اعطيه سعر عادل ووقت تجهيز سريع، ولا تخرب السوق بتنزيلات تخسرك.",
  "سرعة التجهيز بأهمية السعر. الزبون غالباً يختار العرض اللي يوصله بضاعة طازة بأسرع وقت.",
  "جودة الخضار والفواكه هي اللي تبني اسمك بالتطبيق. حتى لو سعرك أغلى شوية، الزبون يرجعلك إذا بضاعتك زينة.",
  "السعر قرارك أنت. التطبيق ما يفرض عليك شي. احسب تكلفتك، ضيف ربحك، وخلي الزبون يختار."
];
const EXTRA_SERVICES_AR=[
  'بدون أي رسوم تسجيل أو اشتراك شهري', 'بدون أي عمولة على الطلبات — كل الأرباح إلك',
  'تستلم طلبات زباين منطقتك بس', 'أنت اللي تحدد السعر ووقت التجهيز',
  'الدفع كاش من الزبون عند التسليم — بلا تعقيدات بنكية',
  'شراء بضاعتك من العلاوي المركزية بأسعار الجملة عبر البث المباشر',
  'بعد 5 طلبات ناجحة تصير "بقال موصى به" وتطلع بمقدمة النتائج',
  'تگدر ترفض الطلب إذا البضاعة مو متوفرة بدون أي عقوبة',
  'تطبيق سهل ويشتغل على أي موبايل', 'دعم فني مخصص للبائعين يجاوب على كل استفساراتك'
];
const EXTRA_FAQ_AR=[
  { q:'هل التسجيل في التطبيق مجاني؟', a:'إي، التسجيل مجاني 100% وما اكو أي عمولة على الطلبات. المبلغ اللي يدفعه الزبون كله إلك.' },
  { q:'شلون أستلم أرباحي؟', a:'الزبون يدفعلك كاش مباشرة عند التسليم. التطبيق ما يتدخل بالفلوس وما ياخذ أي نسبة.' },
  { q:'شنو أحتاج حتى أسجل محلي؟', a:'تحتاج بس: اسم المحل، رقم تلفونك، إيميل، واختيار منطقتك. بعدها تضيف منتجاتك وأسعارك.' },
  { q:'لازم يكون عندي دراجة أو سيارة للتوصيل؟', a:'لا، أنت مو شركة توصيل. أنت بقال تستلم الطلب وتجهزه. الزبون يجي لمحلك أو تتفق وياه على التوصيل بالطريقة اللي تناسبك.' },
  { q:'شنو يعني "البقال الموصى به"؟', a:'بعد ما تكمل 5 طلبات بنجاح وتاخذ تقييم زين من الزباين، التطبيق يعطيك شارة "موصى به" وتطلع بمقدمة قائمة البقالين بمنطقتك.' },
  { q:'أگدر أرفض الطلب إذا البضاعة مو متوفرة؟', a:'إي، التطبيق يعرض عليك الطلب أول. إذا ما عندك الكمية المطلوبة ارفضه، وراح يروح للعرض عند بقال ثاني بمنطقتك.' },
  { q:'أگدر أعدل السعر بعد ما أرسل العرض؟', a:'لا، بعد ما ترسل العرض للزبون ما يتعدل. فاحسب السعر والتكلفة زين قبل الإرسال.' },
  { q:'شنو يصير إذا تأخرت بتجهيز الطلب؟', a:'وقت التجهيز اللي تكتبه بعرضك هو وعد للزبون. التأخير المتكرر ينزّل تقييمك، فخلي الوقت واقعي.' }
];

// ==========================================
// 4. الدوال المساعدة (لا تعدّل)
// ==========================================
function hash(s){let h=0;for(let i=0;i<s.length;i++){h=((h<<5)-h+s.charCodeAt(i))|0;}return Math.abs(h);}
function pickN(seed,n,total){const h=hash(seed);const out=new Set();let i=0;while(out.size<n&&i<total*4){out.add((h+i*7)%total);i++;}return[...out].slice(0,n);}
function pickProducts(seed,n=9){return pickN(seed,n,PRODUCTS.length).map(i=>PRODUCTS[i]);}
function pickOne(seed,arr){return arr[hash(seed)%arr.length];}
function nearbyAreas(gov,currentSlug,n=5){const others=gov.a.filter(a=>a.s!==currentSlug);if(!others.length)return[];return pickN(currentSlug+gov.g,n,others.length).map(i=>others[i]);}
function getRandomInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

// طريقة اختيار التعليقات كما هي تماماً — الصورة فقط صارت أكبر (84)
function generateReviewsBlock(seed) {
    const numReviews = getRandomInt(3, 5);
    const shuffledIndices = [...Array(REVIEWS_DATA.length).keys()].sort(() => 0.5 - Math.random());
    const selectedIndices = shuffledIndices.slice(0, numReviews);
    
    let html = '<div class="reviews-container">';
    selectedIndices.forEach(idx => {
        const personData = REVIEWS_DATA[idx];
        const text = pickOne(seed + idx, personData.texts); 
        const name = pickOne(seed + idx + 'name', NAMES_BY_IMG[idx]); 
        
        html += `
        <div class="review-card">
            <img src="${personData.img}" alt="تعليق مستخدم على تطبيق علوة" class="review-avatar" loading="lazy" width="84" height="84">
            <div class="review-content">
                <div class="review-name">${name}</div>
                <div class="review-text">"${text}"</div>
            </div>
        </div>
        `;
    });
    html += '</div>';
    return html;
}

// ==========================================
// الستايل
// ==========================================
const SHARED_CSS=`<link rel="preconnect" href="https://fonts.googleapis.com">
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

/* الشريط العلوي */
.topbar{background:var(--green);color:#fff;padding:12px 0}
.topbar .wrap{display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-size:.92rem}
.topbar a{color:#fff;text-decoration:none;font-weight:700}
.topbar span{opacity:.7}

/* الواجهة الرئيسية */
.hero{background:linear-gradient(180deg,var(--green-soft) 0%,#fff 100%);padding:34px 0 10px;border-bottom:1px solid var(--green-line)}
.hero-grid{display:grid;grid-template-columns:1.15fr .85fr;gap:28px;align-items:center}
.hero h1{color:var(--green-dark);font-size:2.05rem;font-weight:800;line-height:1.5;margin-bottom:12px}
.hero .lead{color:var(--muted);font-size:1.05rem;margin-bottom:18px}
.pills{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:18px}
.pill{background:#fff;border:1px solid var(--green-line);color:var(--green-dark);font-weight:700;font-size:.88rem;padding:5px 14px;border-radius:999px}

/* بطاقة مثال توضيحي للمزايدة */
.sample{background:#fff;border:2px dashed var(--green);border-radius:14px;padding:16px 18px;position:relative}
.sample .tag{position:absolute;top:-13px;right:16px;background:var(--green);color:#fff;font-size:.78rem;font-weight:700;padding:2px 12px;border-radius:999px}
.sample .row{display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-bottom:1px solid #eef3ef;font-size:.95rem}
.sample .row:last-of-type{border-bottom:0}
.sample .row b{color:var(--green-dark)}
.sample .offer{background:var(--green-soft);border-radius:10px;padding:10px 12px;margin-top:10px;font-size:.93rem;color:var(--green-dark);font-weight:700}
.sample small{display:block;color:#8a8f9c;font-size:.75rem;margin-top:8px}

/* الأزرار */
.cta-group{display:flex;gap:12px;margin:18px 0 8px;flex-wrap:wrap}
.cta{display:inline-flex;align-items:center;justify-content:center;background:var(--orange);color:#fff;padding:13px 24px;border-radius:10px;font-weight:800;text-decoration:none;box-shadow:0 4px 10px rgba(255,102,0,.28);flex:1;min-width:190px;text-align:center;transition:background .15s}
.cta:hover{background:var(--orange-dark)}
.cta.apple{background:#111;box-shadow:0 4px 10px rgba(0,0,0,.2)}
.cta.apple:hover{background:#333}
.cta.wa{background:#fff;color:var(--green-dark);border:2px solid var(--green);box-shadow:none}
.cta.wa:hover{background:var(--green-soft)}
.badges{display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin:18px 0 8px}
.badges a{display:inline-block;line-height:0;border-radius:10px;transition:transform .15s}
.badges a:hover{transform:translateY(-2px)}
.badges img{display:block;height:54px;width:auto;max-width:100%}
.final-cta{background:linear-gradient(135deg,var(--green-dark),var(--green));color:#fff;border-radius:16px;padding:26px 22px;text-align:center;margin:30px 0 10px}
.final-cta h2{color:#fff;margin-bottom:8px}
.final-cta p{color:#e3f3e8;margin-bottom:6px}
.final-cta .badges{justify-content:center}
.final-cta .wa-link{display:inline-block;margin-top:8px;color:var(--gold);font-weight:800;text-decoration:none}

/* الأقسام */
section{padding:30px 0 6px}
h2{color:var(--green-dark);font-size:1.45rem;font-weight:800;margin-bottom:6px}
h3{color:var(--green-dark);font-size:1.05rem;margin:18px 0 6px}
p{margin-bottom:14px;color:var(--muted)}
.sub{color:var(--muted);margin-bottom:16px}

.alert{background:#fff7ed;border:1px solid #ffd9b3;border-right:5px solid var(--orange);padding:14px 16px;border-radius:10px;margin:20px 0;color:#7a3b00}
.alert strong{color:#b34700}
.tip-box{background:#eaf4fd;border-right:5px solid #1976d2;padding:14px 16px;border-radius:10px;margin:18px 0;color:#0d47a1;font-weight:700}

/* الخطوات */
.steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px;margin:16px 0}
.step{background:var(--green-soft);border:1px solid var(--green-line);border-radius:12px;padding:16px;text-align:right}
.step .num{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;background:var(--green);color:#fff;border-radius:50%;font-weight:800;margin-bottom:8px}
.step h4{color:var(--green-dark);font-size:1.02rem;margin-bottom:4px}
.step p{font-size:.88rem;margin:0}

/* مزايا */
.benefits{list-style:none;margin:12px 0 18px;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px}
.benefits li{background:#fff;border:1px solid var(--green-line);border-radius:10px;padding:12px 14px 12px 12px;color:var(--ink);font-weight:600;display:flex;gap:10px;align-items:flex-start}
.benefits li::before{content:"✓";color:#fff;background:var(--green);border-radius:50%;width:22px;height:22px;flex-shrink:0;display:inline-flex;align-items:center;justify-content:center;font-size:.8rem;margin-top:3px}

/* شبكة المنتجات (بدون تغيير) */
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px;margin:20px 0}
.card{background:#f6fbf7;border:1px solid #e2efe5;border-radius:10px;overflow:hidden;text-align:center;padding-bottom:12px}
.card img{width:100%;aspect-ratio:1/1;height:auto;object-fit:contain;display:block;background:#eaf3ec;padding:6px}
.card .name{font-weight:700;color:#04722b;margin:10px 4px 4px;font-size:.98rem}
.card .note{font-size:.72rem;color:#888;padding:0 6px}

/* العلاوي */
.markets-list{background:#fff8f0;border:1px solid #ffe2cc;border-radius:12px;padding:14px 22px;margin:12px 0;list-style:none}
.markets-list li{color:#8a4a00;padding:5px 0;font-weight:600}
.markets-list li::before{content:"🏬 "}

/* التعليقات — الصور أكبر */
.reviews-container{display:flex;flex-direction:column;gap:16px;margin:20px 0}
.review-card{display:flex;gap:18px;background:#f9f9f9;padding:18px;border-radius:14px;border:1px solid #eee;align-items:flex-start}
.review-avatar{width:84px;height:84px;border-radius:50%;object-fit:cover;border:3px solid #04722b;flex-shrink:0}
.review-content{flex-grow:1}
.review-name{font-weight:800;color:#04722b;margin-bottom:4px;font-size:1rem}
.review-text{color:#333;font-size:.98rem;line-height:1.7;margin:0}

/* تواصل */
.contact{background:var(--green-soft);border:1px solid var(--green-line);border-radius:12px;padding:16px 20px;margin:16px 0}
.contact a{display:inline-block;margin:4px 0 4px 14px;font-weight:700}

/* الأسئلة */
.faq details{border:1px solid var(--green-line);border-radius:10px;margin:10px 0;background:#fff}
.faq summary{cursor:pointer;padding:12px 16px;font-weight:700;color:var(--green-dark);list-style:none}
.faq summary::-webkit-details-marker{display:none}
.faq summary::after{content:"+";float:left;font-size:1.3rem;line-height:1;color:var(--green)}
.faq details[open] summary::after{content:"−"}
.faq details p{padding:0 16px;margin:0 0 14px}

/* مناطق قريبة */
.nearby{list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}
.nearby a{display:inline-block;background:#fff;border:1px solid var(--green-line);padding:6px 14px;border-radius:999px;text-decoration:none;font-weight:600;font-size:.92rem}
.nearby a:hover{background:var(--green-soft)}

footer{background:var(--green-deep);color:#fff;text-align:center;padding:24px;margin-top:44px}
footer a{color:var(--gold)}

/* شريط التسجيل الثابت */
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

function cardAr(p,areaName,isFirst){
  const loadAttr = isFirst ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"';
  return `<div class="card">
  <img src="/${p.f}" alt="بيع ${p.ar} في ${areaName} — سجل محلك في علوة ALWA" ${loadAttr} width="300" height="300" decoding="async">
  <div class="name">${p.ar}</div>
  <div class="note">أضف أسعارك لتبدأ البيع</div>
</div>`;
}

// ==========================================
// 5. توليد الصفحات
// ==========================================
function makeSellerPage(gov,area){
  const seed=`seller-${gov.g}/${area.s}`;
  
  const products=pickProducts(seed,9);
  const heroProduct=products[0];
  const sellerTip=pickOne(seed+'-tip',SELLER_TIPS_AR);
  const extraService=pickOne(seed+'-svc',EXTRA_SERVICES_AR);
  const extraFaq=pickOne(seed+'-faq',EXTRA_FAQ_AR);
  
  const scarcityMsg = pickOne(seed+'-scarcity', SCARCITY_MSGS)(area.n);
  const reviewsHtml = generateReviewsBlock(seed);

  const gridHtml=products.map((p,i)=>cardAr(p,area.n,i===0)).join('\n');
  const nearby=nearbyAreas(gov,area.s,5);
  const nearbyHtml=nearby.map(a=>`<li><a href="/sellers/iraq/${gov.g}/${a.s}/">${a.n}</a></li>`).join('');
  const markets=CENTRAL_MARKETS[gov.g]||['العلاوي المركزية في بغداد'];
  const marketsHtml=markets.map(m=>`<li>${m}</li>`).join('');

  const areaEn=enName(area.s,area.n);
  const govEn=enName(gov.g,gov.ga);
  const descEn=`Own a grocery shop in ${areaEn}, ${govEn}, Iraq? Join the Alwa app free: get local fruit and vegetable orders, set your own prices, get paid in cash. No commission.`;

  const faqList=[
    { q:`هل التسجيل مجاني لصاحب المحل في ${area.n}؟`, a:'إي، التسجيل مجاني 100%. ما نطلب أي رسوم اشتراك ولا عمولة على المبيعات.' },
    { q:`شلون أستلم المبلغ من الزبون في ${area.n}؟`, a:'الزبون يدفعلك نقداً (كاش) مباشرة عند تسليم الطلب. التطبيق ما يتدخل بالفلوس.' },
    extraFaq
  ];
  const faqHtml=faqList.map((f,i)=>`<details${i===0?' open':''}><summary>${f.q}</summary><p>${f.a}</p></details>`).join('\n');
  const faqSchema=JSON.stringify({
    "@context":"https://schema.org","@type":"FAQPage",
    "mainEntity":faqList.map(f=>({"@type":"Question","name":f.q,"acceptedAnswer":{"@type":"Answer","text":f.a}}))
  });

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>سجل بقالتك في ${area.n} | تطبيق علوة ALWA</title>
<meta name="description" content="${descEn}">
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
<meta property="og:description" content="${descEn}">
<meta property="og:image" content="${SITE}/${heroProduct.f}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">
{
  "@context":"https://schema.org",
  "@type":"WebPage",
  "name":"تسجيل محلات البقالة في ${area.n} — تطبيق علوة",
  "description":"دليل تسجيل أصحاب محلات البقالة في ${area.n}، ${gov.ga}، للانضمام كبائع في تطبيق علوة ALWA.",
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
  "@context":"https://schema.org",
  "@type":"BreadcrumbList",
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
  "@context":"https://schema.org",
  "@type":"MobileApplication",
  "name":"علوة ALWA",
  "alternateName":"Alwa Grocery Seller App",
  "applicationCategory":"ShoppingApplication",
  "operatingSystem":"Android, iOS",
  "description":${JSON.stringify(descEn)},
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
    <a href="/sellers/iraq/${gov.g}/">${gov.ga}</a><span>›</span>
    <span>${area.n}</span>
  </div>
</div>

<div class="hero">
  <div class="wrap hero-grid">
    <div>
      <h1>يا صاحب البقالة في ${area.n}، خلي زباين منطقتك يطلبون منك</h1>
      <p class="lead">سجل محلك بتطبيق علوة، استلم الطلبات على تلفونك، وانت تحدد سعرك. بدون اشتراك وبدون عمولة، والفلوس كاش بيدك.</p>
      <div class="pills">
        <span class="pill">تسجيل مجاني</span>
        <span class="pill">0% عمولة</span>
        <span class="pill">دفع كاش</span>
        <span class="pill">السعر سعرك</span>
      </div>
      <div class="badges">${BADGES_HTML}</div>
    </div>
    <div class="sample" aria-label="مثال توضيحي لطلب وعرض">
      <span class="tag">مثال توضيحي</span>
      <div class="row"><span>طلب زبون</span><b>طماطم + خيار + بصل</b></div>
      <div class="row"><span>المنطقة</span><b>${area.n}</b></div>
      <div class="offer">عرضك: تكتب السعر + وقت التجهيز، والزبون يختار</div>
      <small>مثال لشكل الطلب داخل التطبيق، الأرقام والمنتجات تختلف من طلب لطلب.</small>
    </div>
  </div>
</div>

<main class="wrap">

  <div class="alert">⚠️ ${scarcityMsg}</div>

  <section>
    <h2>شلون يشتغل التطبيق وياك؟</h2>
    <p class="sub">النظام يعتمد على العروض: الزبون يطلب، والبقالين يقدمون أسعارهم، والزبون يختار.</p>
    <div class="steps">
      <div class="step"><div class="num">1</div><h4>الزبون يطلب</h4><p>زبون من ${area.n} يختار المنتجات والأوزان ويرسل الطلب.</p></div>
      <div class="step"><div class="num">2</div><h4>الطلب يوصلك</h4><p>الطلب يوصل لك ولكل البقالين المسجلين بمنطقتك، وتشوف التفاصيل من التطبيق.</p></div>
      <div class="step"><div class="num">3</div><h4>تقدم عرضك</h4><p>تكتب السعر اللي يناسبك، وتحدد وقت التجهيز (مثلاً 15 دقيقة).</p></div>
      <div class="step"><div class="num">4</div><h4>الزبون يختار</h4><p>إذا اختارك، جهز الطلب واستلم المبلغ كاش.</p></div>
    </div>
  </section>

  <div class="tip-box">💡 نصيحة للبقال: ${sellerTip}</div>

  <section>
    <h2>شنو تستفيد لو تسجل؟</h2>
    <ul class="benefits">
      <li>طلبات مباشرة من زباين منطقتك</li>
      <li>أنت اللي تحدد السعر بكل حرية</li>
      <li>الدفع كاش من الزبون، بدون وسطاء ماليين</li>
      <li>شراء بضاعتك من العلاوي المركزية بأسعار الجملة</li>
      <li>${extraService}</li>
    </ul>
  </section>

  <section>
    <h2>شنو يگولون عن التطبيق؟</h2>
    <p class="sub">تعليقات وصلتنا من مستخدمين للتطبيق:</p>
    ${reviewsHtml}
  </section>

  <section>
    <h2>شنو تگدر تبيع بـ${area.n}؟</h2>
    <p class="sub">بعد التسجيل تضيف قائمة منتجاتك وأسعارك. هذي أمثلة على اللي يطلبه الزباين:</p>
    <div class="grid">${gridHtml}</div>
  </section>

  <section>
    <h2>من وين تجيب بضاعتك؟ (علاوي ${gov.ga})</h2>
    <p class="sub">تگدر تشتري من العلاوي المركزية بأسعار الجملة وتعرض بضاعتك للزباين بتطبيق علوة:</p>
    <ul class="markets-list">${marketsHtml}</ul>
  </section>

  <section class="faq">
    <h2>أسئلة يسألها أصحاب المحلات</h2>
    ${faqHtml}
  </section>

  <section>
    <h2>عندك سؤال؟ كلمنا</h2>
    <div class="contact">
      <p>فريق الدعم للبائعين جاهز يساعدك قبل التسجيل:</p>
      <a href="tel:+9647813130254">📞 +964 781 313 0254</a>
      <a href="${WHATSAPP}" target="_blank" rel="noopener">💬 واتساب</a>
      <a href="mailto:alwairaqe@gmail.com">✉️ alwairaqe@gmail.com</a>
    </div>
  </section>

  <section>
    <h2>مناطق ثانية بـ${gov.ga}</h2>
    <ul class="nearby">${nearbyHtml}</ul>
    <p><a href="/sellers/iraq/${gov.g}/">كل مناطق ${gov.ga} (${gov.a.length} منطقة) ←</a></p>
  </section>

  <div class="final-cta">
    <h2>جاهز تستلم أول طلب بـ${area.n}؟</h2>
    <p>حمّل التطبيق، سجل محلك بدقايق، وابدأ.</p>
    <div class="badges">${BADGES_HTML}</div>
    <a class="wa-link" href="${WHATSAPP}" target="_blank" rel="noopener">عندك سؤال؟ كلمنا واتساب 💬</a>
  </div>

</main>

<footer>
  <p>© 2026 علوة ALWA — سوق الجملة الرقمي للخضار والفواكه في العراق</p>
  <p><a href="/">الرئيسية</a></p>
</footer>

<div class="sticky-cta">
  <a class="go" href="${APP_GOOGLE}" target="_blank" rel="noopener">سجل محلك هسة</a>
  <a class="wa" href="${WHATSAPP}" target="_blank" rel="noopener">💬 واتساب</a>
</div>
</body>
</html>`;
}

function makeSellerGovPage(gov){
  const list=gov.a.map(a=>`<li><a href="/sellers/iraq/${gov.g}/${a.s}/">${a.n}</a></li>`).join('\n');
  const markets=CENTRAL_MARKETS[gov.g]||['العلاوي المركزية في بغداد'];
  const marketsHtml=markets.map(m=>`<li>${m}</li>`).join('');
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>سجل بقالتك في ${gov.ga} | تطبيق علوة ALWA</title>
<meta name="description" content="Grocery shop owner in ${enName(gov.g,gov.ga)}, Iraq? Pick your area (${gov.a.length} areas) and join the Alwa app free: local orders, your own prices, cash payment, no commission.">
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
    <h1>أصحاب البقالات في ${gov.ga}، سجلوا محلاتكم بعلوة</h1>
    <p class="lead">اختار منطقتك من القائمة، وسجل محلك مجاناً حتى تستلم طلبات زباين منطقتك على تلفونك. بدون عمولة والدفع كاش.</p>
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
// 6. التنفيذ (بدون تغيير)
// ==========================================
if(fs.existsSync(OUT))fs.rmSync(OUT,{recursive:true});
fs.mkdirSync(OUT, { recursive: true });

let arCount=0;

regions.forEach(gov=>{
  const govDir=path.join(OUT,'iraq',gov.g);
  fs.mkdirSync(govDir,{recursive:true});
  fs.writeFileSync(path.join(govDir,'index.html'),makeSellerGovPage(gov));

  gov.a.forEach(area=>{
    const d=path.join(govDir,area.s);
    fs.mkdirSync(d,{recursive:true});
    fs.writeFileSync(path.join(d,'index.html'),makeSellerPage(gov,area));
    arCount++;
  });
});

console.log(`✅ ${arCount} صفحة منطقة عربية (للبقالين) + ${regions.length} صفحة محافظة`);
console.log(`📂 تم الحفظ في المجلد الجديد: ${OUT}`);
