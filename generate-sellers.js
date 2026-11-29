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
    'review6.webp', 'review7.webp', 'review8.webp', 'review9.webp', 'review10.webp'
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
// 3. بيانات المراجعات الحقيقية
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

const RANDOM_NAMES = ["أبو علي", "أم حسين", "مصطفى", "زينب", "حيدر", "أم كرار", "محمد", "نور", "أبو تراب", "سجاد"];
const SCARCITY_MSGS = [
  (num, area) => `عزيزي البقال، حالياً اكو بس <strong>${num}</strong> بقال يخدمون بمنطقة <strong>${area}</strong>، والطلب هائل. حتى لا نضطر نلغي طلبات الزباين، <strong>سجل محلك هسة بسرعة</strong>!`,
  (num, area) => `انتبه! منطقة <strong>${area}</strong> بيها بس <strong>${num}</strong> بقال مسجل ويانا، والزباين يواجهون صعوبة بلحصول على عروض. <strong>سجل هسة</strong> لتستلم طلباتك وتجهزها قبل غيرك.`,
  (num, area) => `الطلب على <strong>${area}</strong> وايد والزحام شديد! حالياً عنا بس <strong>${num}</strong> بقال يغطون هالمنطقة. <strong>سارع بالتسجيل</strong> لتكون من الموردين الأساسيين وتستفيد من الطلبات اليومية.`,
  (num, area) => `فرصة ذهبية لأصحاب المحلات في <strong>${area}</strong>! اكو <strong>${num}</strong> بقال بس يخدمون المنطقة، والطلبات أكثر من قدراتهم. <strong>سجل محلك هسة</strong> حتى نوجه الطلبات إلك.`
];
const SELLER_TIPS_AR = [
  "لا تقلق أبداً إذا لم يوافق العميل على سعرك. يوجد آلاف الطلبات يومياً. لا تقلل السعر من أجل أن يوافق العميل، بل بِع بسعر مناسب يضمن لك ربحك.",
  "تذكر دائماً: العميل يرى عروض جميع البقالين في منطقته. قدم سعراً عادلاً ووقت تجهيز سريعاً، ولا تحرق السوق بتخفيضات غير مجدية.",
  "سرعة تجهيز الطلب لا تقل أهمية عن السعر. العميل غالباً ما يختار العرض الذي يوفر له طعاماً طازجاً في وقت أسرع.",
  "جودة الخضار والفواكه التي تقدمها تصنع اسمك في التطبيق. حتى لو كان سعرك أعلى قليلاً، سيعود إليك العميل إذا كانت بضاعتك ممتازة.",
  "أنت صاحب القرار في التسعير. التطبيق لا يفرض عليك سعراً. ادرس تكلفتك وأضف هامش ربحك، واترك العميل يختار."
];
const EXTRA_SERVICES_AR=[
  'بدون أي رسوم تسجيل أو اشتراك شهري', 'بدون أي عمولة على الطلبات — كل الأرباح لك',
  'استقبال الطلبات من زبائن منطقتك فقط', 'أنت من يحدد السعر ووقت التوصيل',
  'الدفع نقداً للزبون عند التسليم — لا توجد تعقيدات بنكية',
  'شراء بضاعتك من العلاوي المركزية بأسعار الجملة عبر البث المباشر',
  'بعد 5 طلبات ناجحة، تصبح "بقال موصى به" وتظهر في مقدمة النتائج',
  'إمكانية رفض الطلب إذا لم تتوفر البضاعة دون أي عقوبات',
  'تطبيق سهل الاستخدام يعمل على أي هاتف ذكي', 'دعم فني مخصص للبائعين للإجابة على استفساراتك'
];
const EXTRA_FAQ_AR=[
  { q:'هل التسجيل في التطبيق مجاني؟', a:'نعم، التسجيل مجاني 100% ولا توجد أي عمولات على الطلبات. أنت تحتفظ بكامل المبلغ الذي يدفعه الزبون.' },
  { q:'كيف أستلم أرباحي؟', a:'الزبون يدفع لك كاش مباشرة عند التسليم. التطبيق لا يتدخل في الأموال ولا يقتطع أي نسبة.' },
  { q:'ماذا أحتاج لكي أسجل محلي؟', a:'تحتاج فقط: اسم المحل، رقم هاتفك، بريد إلكتروني، واختيار اسم منطقتك. بعدها يمكنك إضافة منتجاتك وأسعارك.' },
  { q:'هل يجب أن أملك دراجة أو سيارة للتوصيل؟', a:'لا، أنت لست شركة توصيل. أنت بقال يستقبل طلبات ويجهزها. الزبون يأتي لمحلك أو تتفق معه على التوصيل حسب ما يناسبك.' },
  { q:'ما هو "البقال الموصى به"؟', a:'بعد إكمال 5 طلبات بنجاح وتقييم إيجابي من الزبائن، يمنحك التطبيق شارة "موصى به" لتظهر في مقدمة قائمة البقالين لمنطقتك.' },
  { q:'هل يمكنني رفض الطلب إذا لم تتوفر البضاعة؟', a:'نعم، التطبيق يعرض عليك الطلب أولاً. إذا لم تتوفر لديك الكمية المطلوبة، يمكنك رفضه، وسيذهب العرض لبقال آخر في منطقتك.' },
  { q:'هل يمكنني تعديل السعر بعد إرسال العرض؟', a:'لا، بمجرد إرسال العرض للعميل لا يمكن تعديله. لذلك تأكد من حساب السعر والتكلفة بشكل صحيح قبل الإرسال.' },
  { q:'ماذا يحدث إذا تأخرت في تجهيز الطلب؟', a:'وقت التجهيز الذي تحدده في عرضك هو وعد للعميل. التأخير المتكرر قد يقلل من تقييمك، لذا كن واقعياً في تحديد الوقت.' }
];

// ==========================================
// 4. الدوال المساعدة
// ==========================================
function hash(s){let h=0;for(let i=0;i<s.length;i++){h=((h<<5)-h+s.charCodeAt(i))|0;}return Math.abs(h);}
function pickN(seed,n,total){const h=hash(seed);const out=new Set();let i=0;while(out.size<n&&i<total*4){out.add((h+i*7)%total);i++;}return[...out].slice(0,n);}
function pickProducts(seed,n=9){return pickN(seed,n,PRODUCTS.length).map(i=>PRODUCTS[i]);}
function pickOne(seed,arr){return arr[hash(seed)%arr.length];}
function nearbyAreas(gov,currentSlug,n=5){const others=gov.a.filter(a=>a.s!==currentSlug);if(!others.length)return[];return pickN(currentSlug+gov.g,n,others.length).map(i=>others[i]);}
function getRandomInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

function generateReviewsBlock(seed) {
    const numReviews = getRandomInt(3, 5);
    const shuffledIndices = [...Array(REVIEWS_DATA.length).keys()].sort(() => 0.5 - Math.random());
    const selectedIndices = shuffledIndices.slice(0, numReviews);
    
    let html = '<div class="reviews-container">';
    selectedIndices.forEach(idx => {
        const personData = REVIEWS_DATA[idx];
        const text = pickOne(seed + idx, personData.texts); 
        const name = pickOne(seed + idx + 'name', RANDOM_NAMES); 
        
        html += `
        <div class="review-card">
            <img src="${personData.img}" alt="رأي زبون في تطبيق علوة" class="review-avatar" loading="lazy" width="60" height="60">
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

const SHARED_CSS=`<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:'Cairo',system-ui,sans-serif;background:#fff;color:#1c1f26;line-height:1.75}
.wrap{max-width:900px;margin:0 auto;padding:20px}
header{background:#04722b;color:#fff;padding:14px 0;margin-bottom:24px}
header .wrap{display:flex;gap:12px;align-items:center;padding:0 20px;flex-wrap:wrap}
header a{color:#fff;text-decoration:none;font-weight:600}
h1{color:#04722b;font-size:1.9rem;margin-bottom:12px}
h2{color:#035a22;font-size:1.3rem;margin:28px 0 12px}
h3{color:#035a22;font-size:1.1rem;margin:18px 0 8px}
p{margin-bottom:14px;color:#4b5160}
ul{margin:12px 0 20px 20px;color:#4b5160}
li{padding:4px 0}
a{color:#04722b}
.cta-group {display: flex; gap: 12px; margin: 20px 0; flex-wrap: wrap;}
.cta{display:inline-flex; align-items:center; justify-content:center; background:#ff6600;color:#fff;padding:12px 24px;border-radius:6px;font-weight:700;text-decoration:none; box-shadow:0 4px 6px rgba(255,102,0,0.3); flex: 1; min-width: 200px; text-align:center;}
.cta:hover{background:#cc5200}
.cta.apple{background:#000;}
.cta.apple:hover{background:#333;}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px;margin:20px 0}
.card{background:#f6fbf7;border:1px solid #e2efe5;border-radius:10px;overflow:hidden;text-align:center;padding-bottom:12px}
.card img{width:100%;aspect-ratio:1/1;height:auto;object-fit:contain;display:block;background:#eaf3ec;padding:6px}
.card .name{font-weight:700;color:#04722b;margin:10px 4px 4px;font-size:.98rem}
.card .note{font-size:.72rem;color:#888;padding:0 6px}
.steps{background:#f6fbf7;border:1px solid #e2efe5;border-radius:10px;padding:20px;margin:20px 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px}
.step{text-align:center}
.step .num{display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;background:#04722b;color:#fff;border-radius:50%;font-weight:700;margin-bottom:10px}
.step h4{color:#035a22;font-size:1rem;margin-bottom:6px}
.step p{font-size:.87rem;color:#4b5160;margin:0}
.markets-list{background:#fff8f0;border:1px solid #ffe2cc;border-radius:10px;padding:16px 20px;margin:16px 0}
.markets-list li{color:#8a4a00}
footer{background:#023d17;color:#fff;text-align:center;padding:24px;margin-top:48px}
footer a{color:#f1c548}
.contact{background:#f6fbf7;border:1px solid #e2efe5;border-radius:10px;padding:16px 20px;margin:20px 0}
.contact a{display:inline-block;margin:4px 10px 4px 0;font-weight:600}
.tip-box{background:#e8f4fd;border-right:4px solid #1976d2;padding:16px;border-radius:4px;margin:20px 0;font-weight:bold;color:#0d47a1;font-size:1.05rem}
.scarcity-box{background:#fff3f3;border:1px solid #ffcdd2; border-right:4px solid #d32f2f; padding:16px; border-radius:6px; margin:20px 0; color:#b71c1c; font-size:1.1rem;}
.reviews-container { display: flex; flex-direction: column; gap: 16px; margin: 20px 0; }
.review-card { display: flex; gap: 16px; background: #f9f9f9; padding: 16px; border-radius: 12px; border: 1px solid #eee; align-items: flex-start;}
.review-avatar { width: 60px; height: 60px; border-radius: 50%; object-fit: cover; border: 2px solid #04722b; flex-shrink: 0;}
.review-content { flex-grow: 1; }
.review-name { font-weight: bold; color: #04722b; margin-bottom: 4px; font-size: 0.95rem;}
.review-text { color: #333; font-size: 0.95rem; line-height: 1.6; margin: 0;}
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
  
  const randomNum = getRandomInt(3, 20);
  const scarcityMsg = pickOne(seed+'-scarcity', SCARCITY_MSGS)(randomNum, area.n);
  const reviewsHtml = generateReviewsBlock(seed);

  const gridHtml=products.map((p,i)=>cardAr(p,area.n,i===0)).join('\n');
  const nearby=nearbyAreas(gov,area.s,5);
  const nearbyHtml=nearby.map(a=>`<li><a href="/sellers/iraq/${gov.g}/${a.s}/">تسجيل محلات البقالة في ${a.n}</a></li>`).join('');
  const markets=CENTRAL_MARKETS[gov.g]||['العلاوي المركزية في بغداد'];
  const marketsHtml=markets.map(m=>`<li>${m}</li>`).join('');

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>تسجيل محلات البقالة في ${area.n} | تطبيق علوة ALWA لأصحاب المحلات</title>
<meta name="description" content="هل تملك بقالة في ${area.n}، ${gov.ga}؟ سجل محلك مجاناً في تطبيق علوة ALWA، واستقبل طلبات الزبائن في منطقتك. بدون عمولات، الدفع كاش.">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="${SITE}/sellers/iraq/${gov.g}/${area.s}/">
<link rel="alternate" hreflang="ar" href="${SITE}/sellers/iraq/${gov.g}/${area.s}/">
<link rel="alternate" hreflang="x-default" href="${SITE}/sellers/iraq/${gov.g}/${area.s}/">
<link rel="icon" type="image/png" href="/alwa.png">
<meta property="og:type" content="website">
<meta property="og:title" content="سجل بقالتك في ${area.n} — تطبيق علوة ALWA">
<meta property="og:description" content="انضم كبائع في تطبيق علوة لاستقبال طلبات الخضار والفواكه في ${area.n} بدون عمولات.">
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
${SHARED_CSS}
</head>
<body>
<header>
  <div class="wrap">
    <a href="/">علوة ALWA</a><span>›</span>
    <a href="/sellers/iraq/${gov.g}/">${gov.ga}</a><span>›</span>
    <span>${area.n}</span>
  </div>
</header>
<main class="wrap">
  <h1>سجل محلك في ${area.n} وابدأ البيع عبر علوة</h1>
  
  <div class="scarcity-box">
    ⚠️ ${scarcityMsg}
  </div>

  <p>أصحاب محلات المقاضي في <strong>${area.n}</strong>، تطبيق علوة يربطك بآلاف الزبائن في منطقتك. سجل محلك الآن، أضف منتجاتك، واستقبل الطلبات على هاتفك. أنت من يحدد السعر ووقت التوصيل.</p>
  
  <div class="tip-box">
    💡 نصيحة ذهبية للبقالين: ${sellerTip}
  </div>

  <div class="cta-group">
    <a class="cta" href="${APP_GOOGLE}" target="_blank" rel="noopener">📱 حمل من جوجل بلاي</a>
    <a class="cta apple" href="${APP_APPLE}" target="_blank" rel="noopener">🍏 حمل من آب ستور</a>
  </div>

  <h2>شوف شيقول زباين علوة في منطقتك!</h2>
  <p>هذي آراء حقيقية من زباين يستخدمون التطبيق يومياً. هم ينتظرون محلك ينضم وياهم:</p>
  ${reviewsHtml}

  <h2>كيف يعمل التطبيق للبائع في ${area.n}؟</h2>
  <p>نظامنا يعتمد على "المزايدة" لضمان حصولك على سعر عادل يضمن ربحك. إليك كيف تسير الأمور:</p>
  <div class="steps">
    <div class="step"><div class="num">1</div><h4>العميل يطلب</h4><p>العميل في ${area.n} يختار المنتجات والأوزان ويضغط "إنشاء طلب".</p></div>
    <div class="step"><div class="num">2</div><h4>الطلب يصلك</h4><p>يصل الطلب إليك وإلى جميع البقالين في منطقتك. تفتح التطبيق وتشاهد تفاصيل الطلب.</p></div>
    <div class="step"><div class="num">3</div><h4>أنت تقدم عرضك</h4><p>تكتب السعر المناسب لك، وتحدد وقت التجهيز (مثلاً: 15 دقيقة).</p></div>
    <div class="step"><div class="num">4</div><h4>العميل يختار</h4><p>يقارن العميل العروض ويختار الأنسب له. إذا اخترك، تجهز الطلب وتستلم المبلغ كاش.</p></div>
  </div>

  <h2>ماذا يمكنك أن تبيع في ${area.n}؟</h2>
  <p>بمجرد تسجيلك، يمكنك إضافة قائمة منتجاتك وأسعارك. هذه أمثلة على المنتجات التي يبحث عنها الزبائن في منطقتك:</p>
  <div class="grid">${gridHtml}</div>

  <h2>لماذا تنضم كبائع في ${area.n}؟</h2>
  <ul>
    <li>استقبال طلبات مباشرة من زبائن منطقتك</li>
    <li>أنت من يحدد السعر بالكامل وبكل حرية</li>
    <li>الدفع كاش مباشرة من الزبون (لا وسطاء ماليون)</li>
    <li>شراء بضاعتك من العلاوي المركزية بأسعار الجملة</li>
    <li>${extraService}</li>
  </ul>

  <h2>مصادر البضاعة (العلاوي المركزية لـ ${gov.ga})</h2>
  <p>يمكنك كمزود (بقال) شراء بضاعتك من العلاوي المركزية التالية بأسعار الجملة، وعرضها للزبائن في تطبيق علوة:</p>
  <ul class="markets-list">${marketsHtml}</ul>

  <h2>تواصل معنا للدعم كبائع</h2>
  <div class="contact">
    <p>هل لديك استفسار قبل التسجيل؟ فريق الدعم الفني للبائعين جاهز لمساعدتك:</p>
    <a href="tel:+9647813130254">📞 +964 781 313 0254</a>
    <a href="https://wa.me/9647813130254" target="_blank" rel="noopener">💬 واتساب</a>
    <a href="mailto:alwairaqe@gmail.com">✉️ alwairaqe@gmail.com</a>
  </div>

  <h2>أسئلة شائعة لأصحاب المحلات في ${area.n}</h2>
  <h3>هل التسجيل مجاني لصاحب المحل في ${area.n}؟</h3>
  <p>نعم، التسجيل مجاني 100%. لا نطلب أي رسوم اشتراك أو عمولة على المبيعات.</p>
  <h3>كيف أستلم المبلغ من الزبون في ${area.n}؟</h3>
  <p>الزبون يدفع لك نقداً (كاش) مباشرة عند تسليم الطلب. التطبيق لا يتدخل في الأموال.</p>
  <h3>${extraFaq.q}</h3>
  <p>${extraFaq.a}</p>

  <h2>تصفح مناطق ${gov.ga} الأخرى</h2>
  <p><a href="/sellers/iraq/${gov.g}/">جميع مناطق ${gov.ga} (${gov.a.length} منطقة) ←</a></p>
</main>
<footer>
  <p>© 2026 علوة ALWA — سوق الجملة الرقمي للخضار والفواكه في العراق</p>
  <p><a href="/">الرئيسية</a></p>
</footer>
</body>
</html>`;
}

function makeSellerGovPage(gov){
  const list=gov.a.map(a=>`<li><a href="/sellers/iraq/${gov.g}/${a.s}/">تسجيل محلات البقالة في ${a.n}</a></li>`).join('\n');
  const markets=CENTRAL_MARKETS[gov.g]||['العلاوي المركزية في بغداد'];
  const marketsHtml=markets.map(m=>`<li>${m}</li>`).join('');
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>تسجيل محلات البقالة في ${gov.ga} | تطبيق علوة ALWA للبائعين</title>
<meta name="description" content="دليل تسجيل محلات البقالة والخضار في محافظة ${gov.ga} عبر تطبيق علوة. انضم كبائع في ${gov.a.length} منطقة وابدأ استقبال الطلبات.">
<link rel="canonical" href="${SITE}/sellers/iraq/${gov.g}/">
<link rel="alternate" hreflang="ar" href="${SITE}/sellers/iraq/${gov.g}/">
${SHARED_CSS}
</head>
<body>
<header><div class="wrap"><a href="/">علوة ALWA</a><span>›</span><span>تسجيل البائعين - ${gov.ga}</span></div></header>
<main class="wrap">
<h1>تسجيل محلات البقالة في ${gov.ga} — دليل البائعين</h1>
<p>تصفح جميع مناطق ${gov.ga} (${gov.a.length} منطقة) وسجل محلك كبقال لتبدأ استقبال طلبات الزبائن عبر تطبيق علوة.</p>
<h2>العلاوي المركزية التي يمكنك الشراء منها في ${gov.ga}</h2>
<ul class="markets-list">${marketsHtml}</ul>
<h2>جميع مناطق ${gov.ga}</h2>
<ul style="columns:2;list-style:none;padding:0">${list}</ul>
<p style="margin-top:20px"><a href="/">← الرئيسية</a></p>
</main>
<footer><p>© 2026 علوة ALWA</p></footer>
</body></html>`;
}

// ==========================================
// 6. التنفيذ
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
