// البيانات الأساسية والمنتجات الأولية (الأسعار أولية يعدّلها المدير)
export const CATEGORIES = [
  { id: "premium", name: "تمور فاخرة", icon: "crown", color: "#c8862a" },
  { id: "daily", name: "تمور يومية", icon: "date", color: "#8a4b1a" },
  { id: "fresh", name: "رطب وخلال", icon: "leaf", color: "#3f7d3a" },
  { id: "dibs", name: "دبس التمر", icon: "jar", color: "#5b2c12" },
  { id: "sweets", name: "حلويات التمر", icon: "cookie", color: "#b86b2b" },
  { id: "gifts", name: "علب هدايا", icon: "gift", color: "#7a1f3d" },
  { id: "stuffed", name: "تمور محشية", icon: "star", color: "#a0551f" }
];

export const GOVERNORATES = [
  "بغداد", "البصرة", "نينوى", "أربيل", "السليمانية", "دهوك", "حلبجة", "كركوك", "ديالى",
  "الأنبار", "صلاح الدين", "بابل", "كربلاء", "النجف", "واسط", "القادسية", "ميسان", "ذي قار", "المثنى"
];

export const ORDER_STATUSES = [
  { id: "new", name: "قيد المراجعة", icon: "clock" },
  { id: "confirmed", name: "تم التأكيد", icon: "check" },
  { id: "preparing", name: "قيد التجهيز", icon: "box" },
  { id: "shipping", name: "مع المندوب", icon: "truck" },
  { id: "delivered", name: "تم التسليم", icon: "home" }
];
export const CANCELLED = { id: "cancelled", name: "ملغي", icon: "x" };

export const DEFAULT_SETTINGS = {
  deliveryBaghdad: 5000,
  deliveryOther: 7000,
  freeOver: 75000,
  whatsapp: "",
  announcement: "التوصيل لكل محافظات العراق • الدفع عند الاستلام",
  flashEndsHours: 12,
  banners: [
    { title: "برحي البصرة الذهبي", sub: "طازج من البستان مباشرة", cta: "اطلب الآن", link: "#/p/barhi", art: "barhi" },
    { title: "علب هدايا رافديت", sub: "أجمل هدية للمناسبات والضيافة", cta: "تصفّح الهدايا", link: "#/cat/gifts", art: "gift" },
    { title: "دبس التمر الأصلي", sub: "بلا سكر مضاف • صناعة عراقية", cta: "اكتشف", link: "#/cat/dibs", art: "dibs" }
  ]
};

const o = (a, b, c) => [
  { label: "١ كغم", kg: 1, price: a },
  { label: "٢ كغم", kg: 2, price: b },
  { label: "٥ كغم", kg: 5, price: c }
];

export const SEED_PRODUCTS = [
  { id: "barhi", name: "تمر برحي", category: "premium", art: "barhi", origin: "البصرة", options: o(9000, 17000, 40000), offerPct: 10, featured: true, rating: 4.9, ratingCount: 128, sold: 940,
    desc: "صنف عراقي محبوب، طري القوام حلو الطعم، يؤكل خلالًا أصفر ورطبًا وتمرًا. منتقى ومعبأ بعناية." },
  { id: "khastawi", name: "تمر خستاوي", category: "premium", art: "khastawi", origin: "بغداد", options: o(8000, 15000, 36000), offerPct: 0, featured: true, rating: 4.8, ratingCount: 96, sold: 710,
    desc: "من أشهر تمور بغداد، صغير الحجم دبق لذيذ، يحفظ مدة طويلة ويصلح للضيافة وصناعة الحلويات." },
  { id: "zahdi", name: "تمر زهدي", category: "daily", art: "zahdi", origin: "ديالى", options: o(3000, 5500, 12500), offerPct: 0, featured: true, rating: 4.6, ratingCount: 210, sold: 1800,
    desc: "التمر اليومي للعائلة العراقية، متماسك القوام اقتصادي السعر، ممتاز للفطور والسحور والطبخ." },
  { id: "sayer", name: "تمر ساير", category: "daily", art: "sayer", origin: "البصرة", options: o(3500, 6500, 15000), offerPct: 15, featured: false, rating: 4.5, ratingCount: 74, sold: 620,
    desc: "صنف بصري معروف بلونه المائل إلى الحمرة وطعمه المعتدل، مناسب للاستهلاك اليومي." },
  { id: "halawi", name: "تمر حلاوي", category: "premium", art: "halawi", origin: "البصرة", options: o(7000, 13000, 31000), offerPct: 0, featured: true, rating: 4.7, ratingCount: 88, sold: 530,
    desc: "كاسمه حلو المذاق، ذهبي اللون رقيق القشرة، يذوب في الفم." },
  { id: "khadrawi", name: "تمر خضراوي", category: "daily", art: "khadrawi", origin: "كربلاء", options: o(5000, 9500, 22000), offerPct: 0, featured: false, rating: 4.6, ratingCount: 61, sold: 400,
    desc: "طري غامق اللون، معتدل الحلاوة، يحبه الكبار والصغار." },
  { id: "breem", name: "تمر بريم", category: "fresh", art: "breem", origin: "البصرة", options: o(6000, 11000, 26000), offerPct: 0, featured: false, rating: 4.5, ratingCount: 39, sold: 210,
    desc: "يؤكل في مرحلة الخلال والرطب، مقرمش في بدايته حلو في نضجه." },
  { id: "ashrasi", name: "تمر أشرسي", category: "premium", art: "ashrasi", origin: "ديالى", options: o(10000, 19000, 45000), offerPct: 0, featured: true, rating: 4.8, ratingCount: 52, sold: 260,
    desc: "صنف نادر فاخر ذو نكهة مميزة، يقدَّم في الضيافة الراقية." },
  { id: "deri", name: "تمر ديري", category: "daily", art: "deri", origin: "كربلاء", options: o(4500, 8500, 20000), offerPct: 5, featured: false, rating: 4.4, ratingCount: 47, sold: 330,
    desc: "غامق اللون طويل الشكل، قليل اللزوجة، يناسب من يحب التمر الأقل حلاوة." },
  { id: "maktoum", name: "تمر مكتوم", category: "premium", art: "maktoum", origin: "بابل", options: o(8500, 16000, 38000), offerPct: 0, featured: false, rating: 4.7, ratingCount: 33, sold: 150,
    desc: "حبات كبيرة لحمية، طعم غني ولون كهرماني جميل." },
  { id: "rutab", name: "رطب برحي طازج", category: "fresh", art: "rutab", origin: "البصرة", options: o(7000, 13000, 30000), offerPct: 0, featured: true, rating: 4.9, ratingCount: 70, sold: 380,
    desc: "رطب موسمي طري يُقطف ويُرسل مبردًا. يُحفظ في الثلاجة." },
  { id: "dibs-1", name: "دبس تمر أصلي", category: "dibs", art: "dibs", origin: "كربلاء",
    options: [{ label: "٥٠٠ غم", kg: 0.5, price: 3500 }, { label: "١ كغم", kg: 1, price: 6000 }, { label: "٣ كغم", kg: 3, price: 16000 }],
    offerPct: 0, featured: true, rating: 4.8, ratingCount: 150, sold: 1200, desc: "دبس عراقي من تمر الزهدي، بلا سكر مضاف ولا مواد حافظة." },
  { id: "dibs-rashi", name: "دبس وراشي", category: "dibs", art: "dibs2", origin: "بغداد",
    options: [{ label: "علبتان", kg: 1, price: 7500 }, { label: "٤ علب", kg: 2, price: 14000 }],
    offerPct: 0, featured: false, rating: 4.7, ratingCount: 58, sold: 300, desc: "الفطور العراقي الأصيل: دبس التمر مع الراشي (الطحينة)." },
  { id: "kleicha", name: "كليجة بالتمر", category: "sweets", art: "kleicha", origin: "بغداد",
    options: [{ label: "٥٠٠ غم", kg: 0.5, price: 6000 }, { label: "١ كغم", kg: 1, price: 11000 }],
    offerPct: 0, featured: true, rating: 4.9, ratingCount: 112, sold: 860, desc: "كليجة بيتية محشوة بعجينة التمر والهيل، طعم العيد في كل يوم." },
  { id: "maamoul", name: "معمول التمر", category: "sweets", art: "maamoul", origin: "الأنبار",
    options: [{ label: "٥٠٠ غم", kg: 0.5, price: 7000 }, { label: "١ كغم", kg: 1, price: 13000 }],
    offerPct: 10, featured: false, rating: 4.6, ratingCount: 44, sold: 240, desc: "معمول هش بالسمن محشو بتمر فاخر." },
  { id: "ajwa-paste", name: "عجينة تمر", category: "sweets", art: "paste", origin: "البصرة",
    options: [{ label: "١ كغم", kg: 1, price: 4000 }, { label: "٥ كغم", kg: 5, price: 18000 }],
    offerPct: 0, featured: false, rating: 4.5, ratingCount: 29, sold: 190, desc: "عجينة تمر نظيفة منزوعة النوى، جاهزة للحلويات والمعجنات." },
  { id: "gift-royal", name: "علبة رافديت الملكية", category: "gifts", art: "gift", origin: "تشكيلة",
    options: [{ label: "علبة ١ كغم", kg: 1, price: 25000 }, { label: "علبة ٢ كغم", kg: 2, price: 45000 }],
    offerPct: 0, featured: true, rating: 5, ratingCount: 41, sold: 170, desc: "تشكيلة من أفخر التمور العراقية في علبة خشبية أنيقة، مع بطاقة إهداء باسمك." },
  { id: "gift-eid", name: "صينية العيد", category: "gifts", art: "tray", origin: "تشكيلة",
    options: [{ label: "صينية صغيرة", kg: 1, price: 30000 }, { label: "صينية كبيرة", kg: 2, price: 55000 }],
    offerPct: 0, featured: false, rating: 4.9, ratingCount: 22, sold: 90, desc: "تمور محشية وكليجة ومعمول على صينية تقديم فاخرة." },
  { id: "stuffed-almond", name: "تمر محشي باللوز", category: "stuffed", art: "stuffed", origin: "بغداد",
    options: [{ label: "٥٠٠ غم", kg: 0.5, price: 9000 }, { label: "١ كغم", kg: 1, price: 17000 }],
    offerPct: 0, featured: true, rating: 4.8, ratingCount: 66, sold: 320, desc: "تمر منزوع النوى محشو بلوز محمّص." },
  { id: "stuffed-choco", name: "تمر بالشوكولاتة", category: "stuffed", art: "choco", origin: "بغداد",
    options: [{ label: "٥٠٠ غم", kg: 0.5, price: 11000 }, { label: "١ كغم", kg: 1, price: 21000 }],
    offerPct: 20, featured: false, rating: 4.7, ratingCount: 38, sold: 210, desc: "تمر محشي مغطى بالشوكولاتة البلجيكية." }
].map(p => ({ ...p, rating: 0, ratingCount: 0, sold: 0, status: "active", inStock: true, sellerId: "", sellerName: "رافديت", image: "" }));

export const SEED_COUPONS = [
  { code: "RAFD10", pct: 10, minTotal: 20000, active: true },
  { code: "NAKHLA", pct: 15, minTotal: 50000, active: true }
];
