// ===================== إعدادات رافديت =====================
// 1) الصق هنا إعدادات مشروع Firebase (Project settings > Your apps > Web app).
//    ما دام apiKey فارغًا يعمل المتجر في «الوضع التجريبي» داخل المتصفح فقط.
export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyC57It43Qy79ivvJ7zY016DVdWFAkemVEw",
  authDomain: "rafdates.firebaseapp.com",
  projectId: "rafdates",
  storageBucket: "rafdates.firebasestorage.app",
  messagingSenderId: "755141189489",
  appId: "1:755141189489:web:afc15d7de22f3dc52960d0"
};

// 2) حسابا الإدارة (يُنشآن في Firebase > Authentication > Users بالبريد وكلمة المرور)
//    الاسم المختصر يُكتب في شاشة دخول المدير: admin1 أو admin2
export const ADMINS = [
  { key: "admin1", email: "admin1@rafdates.app", name: "المدير الأول" },
  { key: "admin2", email: "admin2@rafdates.app", name: "المدير الثاني" }
];

// مؤقتًا: يدخل الزائر مباشرة بلا تسجيل ولا غوغل. اجعلها false لإعادة الدخول بغوغل.
export const GUEST_MODE = true;

// عدد الأجهزة المسموح بها لكل حساب إدارة
export const MAX_ADMIN_DEVICES = 2;

// بصمات كلمات المرور (SHA-256) للوضع التجريبي فقط
export const DEMO_ADMIN_HASHES = {
  admin1: "8244cfdee03cf618b8a7db83432890bffd0eff3cf24a1bad59f2f32360155cbc",
  admin2: "c8012affc976f801cb5991dfe1962b978e5ab42432fdfa5a887183620edec541"
};

export const STORE = {
  name: "رافديت",
  tagline: "تمور الرافدين إلى باب بيتك",
  currency: "د.ع",
  whatsapp: "9647700000000" // رقم واتساب المتجر بالصيغة الدولية بلا +
};
