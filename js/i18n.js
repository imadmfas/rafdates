// الترجمة: العربية أصل، والإنجليزية قاموس مفاتيحه النص العربي نفسه
let LANG = (() => { try { return JSON.parse(localStorage.getItem("rd_prefs") || "{}").lang || "ar"; } catch { return "ar"; } })();
export const lang = () => LANG;
export const isEN = () => LANG === "en";
export function setLang(l) {
  LANG = l === "en" ? "en" : "ar";
  document.documentElement.lang = LANG;
  document.documentElement.dir = LANG === "en" ? "ltr" : "rtl";
}
export const t = s => (LANG === "en" && EN[s]) || s;
// اسم بلغتين من كائن {ar,en}
export const tn = o => (o ? (LANG === "en" ? o.en || o.ar : o.ar) : "");

const EN = {
  "الرئيسية": "Home", "السوق": "Market", "الوكيل": "Agent", "الرسائل": "Messages", "حسابي": "Account",
  "المنصة التجارية الذكية للتمور وصناعاتها": "The smart trade platform for dates & date industries",
  "من أرض الرافدين إلى أسواق العالم": "From Mesopotamia to Global Markets",
  "سوق التمور": "Dates Market", "عروض البيع": "Sale Offers", "طلبات الشراء والتوريد": "Purchase & Supply Requests",
  "طلبات الشراء": "Purchase Requests", "المنتجون والبساتين": "Producers & Orchards", "التجار والشركات التجارية": "Traders & Trading Companies",
  "المصانع والصناعات التحويلية": "Factories & Processing", "منتجات التمور ومشتقاتها": "Date Products & Derivatives",
  "الاستيراد والتصدير": "Import & Export", "الخارطة الجغرافية لمناطق الإنتاج": "Production Regions Map", "الخارطة": "Map",
  "مؤشرات السوق والأسعار": "Market & Price Indicators", "مؤشرات السوق": "Market Indicators", "وكيل رافديت للذكاء الاصطناعي": "Rafdate AI Agent",
  "وكيل رافديت": "Rafdate Agent", "الإشعارات والمتابعات": "Notifications & Follow-ups", "الإشعارات": "Notifications",
  "الحسابات الشخصية والتجارية": "Personal & Business Accounts", "الأقسام": "Sections", "الكل": "All",
  "تكلّم مع وكيل رافديت": "Talk to the Rafdate Agent", "اكتب أو تكلّم: ماذا تبيع؟ ماذا تحتاج؟": "Type or speak: what do you sell? what do you need?",
  "أحدث عروض البيع": "Latest sale offers", "أحدث طلبات الشراء": "Latest purchase requests", "المزيد": "More",
  "انشر عرض بيع": "Post a sale offer", "انشر طلب شراء": "Post a purchase request", "سجّل منشأتك": "Register your business",
  "كيف تعمل رافديت؟": "How does Rafdate work?",
  "سجّل منشأتك وبياناتك مرة واحدة": "Register your business once",
  "انشر عرضك أو طلبك أو أخبر الوكيل": "Post your offer or request, or tell the agent",
  "يطابق الوكيل العرض والطلب ويدير التواصل": "The agent matches supply & demand and manages contact",
  "بيانات اتصالك محمية": "Your contact details are protected",
  "لا تظهر أرقام الهواتف ولا البريد لأي طرف؛ يجري التواصل كله عبر رافديت ووكيلها.": "Phone numbers and emails are never shown to anyone; all contact runs through Rafdate and its agent.",
  "عضو": "members", "عرض بيع": "sale offer", "طلب شراء": "purchase request", "طن": "tons", "كغم": "kg",
  "عرض": "Offer", "طلب": "Request", "منتج": "Producer", "تاجر": "Trader", "مصنع": "Factory",
  "لا توجد عروض بعد": "No offers yet", "لا توجد طلبات بعد": "No requests yet", "كن أول من ينشر": "Be the first to post",
  "بحث": "Search", "ابحث بالصنف أو المحافظة": "Search by variety or province", "الصنف": "Variety", "كل الأصناف": "All varieties",
  "المحافظة": "Province", "كل المحافظات": "All provinces", "النطاق": "Scope", "محلي": "Local", "تصدير": "Export", "استيراد": "Import",
  "نوع التعاقد": "Contract type", "فوري": "Spot", "موسمي": "Seasonal", "سنوي": "Annual", "توريد مسبق": "Forward supply",
  "الكمية": "Quantity", "السعر": "Price", "حسب الاتفاق": "Negotiable", "المواصفات": "Specifications", "التعبئة": "Packaging",
  "موعد التوفر / التسليم": "Availability / delivery", "ملاحظات": "Notes", "المنتج": "Product", "الفئة": "Category",
  "تواصل عبر رافديت": "Contact via Rafdate", "قدّم عرض سعر": "Send a price quote", "اسأل الوكيل عن بدائل": "Ask the agent for alternatives",
  "مطابقات مقترحة من الوكيل": "Agent-suggested matches", "موثّق": "Verified", "قيد التوثيق": "Pending verification",
  "إغلاق": "Close", "حذف": "Delete", "تعديل": "Edit", "حفظ": "Save", "إرسال": "Send", "رجوع": "Back", "تراجع": "Cancel", "نعم": "Yes",
  "سجّل في رافديت": "Join Rafdate", "اختر نوع نشاطك": "Choose your business type", "متابعة": "Continue",
  "بيانات الاتصال (خاصة ومحمية)": "Contact details (private & protected)", "اسم المسؤول": "Contact person", "رقم الموبايل": "Mobile number",
  "البريد الإلكتروني (اختياري)": "Email (optional)",
  "أوافق على سياسة الخصوصية: تُحفظ بيانات اتصالي في قاعدة محمية لا يطّلع عليها إلا صاحب المنصة ومن يفوّضه، ويجري التواصل التجاري عبر رافديت ووكيلها.": "I agree to the privacy policy: my contact details are stored in a protected database accessible only to the platform owner and those they authorize, and business contact runs through Rafdate and its agent.",
  "اسم المنتج أو المنشأة": "Producer or business name", "الدولة": "Country", "المدينة": "City", "موقع البستان (القضاء/الناحية)": "Orchard location (district)",
  "مساحة البستان (دونم)": "Orchard area (dunum)", "عدد أشجار النخيل": "Number of palm trees", "الأصناف المنتجة": "Varieties produced",
  "الإنتاج السنوي (طن)": "Annual production (tons)", "الكمية المتاحة للبيع (طن)": "Quantity available for sale (tons)", "موسم الحصاد والتجهيز": "Harvest & processing season",
  "صور المحصول أو البستان": "Crop or orchard photos", "طبيعة النشاط": "Business activity", "الأصناف المطلوبة": "Varieties wanted",
  "الاحتياج الموسمي (طن)": "Seasonal need (tons)", "الاحتياج السنوي (طن)": "Annual need (tons)", "الأسواق التي تعمل فيها": "Markets you serve",
  "الاختصاص الصناعي": "Industrial specialty", "أنواع المنتجات": "Product types", "القدرة الإنتاجية السنوية (طن)": "Annual capacity (tons)",
  "المواصفات والكميات المطلوبة": "Required specs & quantities", "يقبل التعاقد والتوريد المسبق": "Accepts contracts & forward supply",
  "نبذة": "About", "عضويتي التجارية": "My business membership", "عروضي وطلباتي": "My offers & requests",
  "المحادثات": "Conversations", "لا توجد محادثات بعد": "No conversations yet", "لا توجد إشعارات": "No notifications",
  "اكتب رسالتك…": "Write your message…", "أرقام الهواتف والبريد تُحجب تلقائيًا حمايةً للطرفين": "Phone numbers and emails are hidden automatically to protect both parties",
  "مرحلة الصفقة": "Deal stage", "استفسار": "Inquiry", "تفاوض": "Negotiation", "اتفاق مبدئي": "Preliminary agreement", "مغلقة": "Closed",
  "أوافق مبدئيًا": "I agree in principle", "رافديت ووكيلها لا يبرمان الصفقة ولا يلتزمان ماليًا؛ القرار النهائي للطرفين.": "Rafdate and its agent do not conclude deals or make financial commitments; the final decision belongs to the parties.",
  "الأصناف": "Varieties", "عروض": "Offers", "طلبات": "Requests", "متوسط سعر العروض": "Avg. offer price", "متوسط سعر الطلبات": "Avg. request price",
  "الكمية المعروضة": "Quantity offered", "الكمية المطلوبة": "Quantity requested", "أسعار استرشادية": "Reference prices",
  "المؤشرات محسوبة من العروض والطلبات المنشورة في رافديت، وهي استرشادية لا أسعار رسمية.": "Indicators are computed from offers and requests published on Rafdate; they are indicative, not official prices.",
  "منتجون": "Producers", "عروض بيع": "Sale offers", "اللغة": "Language", "حجم الخط": "Text size", "عادي": "Normal", "كبير": "Large", "كبير جدًا": "Extra large",
  "الوضع الليلي": "Dark mode", "دخول المدير": "Admin login", "الشروط والخصوصية": "Terms & privacy", "الدعم": "Support", "المفضلة": "Favorites", "طلباتي": "My orders",
  "متجر المنتجات": "Product store", "تسوّق منتجات التمور": "Shop date products",
  "أهلًا بك": "Welcome", "انضم إلى رافديت": "Join Rafdate", "عضو موثّق": "Verified member",
  "تكلّم": "Speak", "استمع": "Listen", "جارٍ التفكير…": "Thinking…",
  "أرسل عبر الوكيل": "Send via the agent", "انشر هذا في السوق": "Post this to the market",
  "يجب التسجيل أولًا": "Please register first", "سجّل الآن": "Register now",
  "لا توجد بيانات كافية بعد": "Not enough data yet", "الأعضاء": "Members", "كل الأنواع": "All types",
  "لا يوجد أعضاء بعد": "No members yet", "عروضه وطلباته": "Their offers & requests", "تواصل": "Contact",
  "تم الإرسال": "Sent", "حُفظ": "Saved", "تم النشر": "Published", "مفتوح": "Open", "مغلق": "Closed",
  "قيد المراجعة": "Under review", "الصور": "Photos", "رفع صورة": "Upload photo", "اختياري": "optional",
  "طن/سنة": "tons/yr", "دونم": "dunum", "نخلة": "palms", "تمر": "Dates"
};
