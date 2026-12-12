// ================= منصة رافديت التجارية: الأعضاء، العروض والطلبات، الوكيل، المراسلات =================
import { db } from "./db.js?v=7";
import { t, tn, isEN, lang } from "./i18n.js?v=7";
import { icon } from "./art.js?v=7";
import { GOVERNORATES } from "./data.js?v=7";

// ---------- القوائم الثابتة ----------
export const TYPES = {
  producer: { ar: "منتج / صاحب بستان", en: "Producer / Orchard owner", icon: "leaf", color: "#3E7D1A", group: "producers" },
  company: { ar: "شركة زراعية / مستثمر", en: "Agri company / Investor", icon: "chart", color: "#2f6b14", group: "producers" },
  trader: { ar: "تاجر جملة أو مفرد", en: "Wholesale / retail trader", icon: "store", color: "#0D8BE8", group: "traders" },
  distributor: { ar: "شركة أو مركز توزيع", en: "Distribution company / center", icon: "truck", color: "#0a6fc0", group: "traders" },
  exporter: { ar: "مستورد / مصدّر", en: "Importer / Exporter", icon: "globe", color: "#082E57", group: "traders" },
  factory: { ar: "مصنع", en: "Factory", icon: "factory", color: "#7A2E13", group: "factories" }
};
export const GROUPS = {
  producers: { ar: "المنتجون والبساتين", en: "Producers & Orchards", icon: "leaf", types: ["producer", "company"], color: "#3E7D1A" },
  traders: { ar: "التجار والشركات التجارية", en: "Traders & Trading Companies", icon: "store", types: ["trader", "distributor", "exporter"], color: "#0D8BE8" },
  factories: { ar: "المصانع والصناعات التحويلية", en: "Factories & Processing", icon: "factory", types: ["factory"], color: "#7A2E13" }
};
export const VARIETIES = [
  ["برحي", "Barhi", ["برحى"]], ["خستاوي", "Khastawi", ["خستاوى"]], ["زهدي", "Zahdi", ["زهدى", "زاهدي"]], ["ساير", "Sayer", ["اسطة عمران", "أسطة عمران", "سائر"]],
  ["حلاوي", "Halawi", ["حلاوى"]], ["خضراوي", "Khadrawi", ["خضراوى"]], ["بريم", "Breem", []], ["أشرسي", "Ashrasi", ["اشرسي"]],
  ["ديري", "Deri", ["ديرى"]], ["مكتوم", "Maktoum", []], ["مجهول", "Medjool", ["مجدول"]], ["بربن", "Barban", []], ["تبرزل", "Tabarzal", []],
  ["أصناف مشكّلة", "Mixed varieties", ["مشكل", "مشكلة"]]
].map(([ar, en, alt]) => ({ ar, en, alt }));
export const CATS = [
  ["dates", "تمر", "Dates"], ["fresh", "رطب وخلال", "Fresh rutab & khalal"], ["dibs", "دبس التمر", "Date syrup (dibs)"],
  ["paste", "عجينة التمر", "Date paste"], ["sugar", "سكر التمر", "Date sugar"], ["vinegar", "خل التمر", "Date vinegar"],
  ["food", "منتجات غذائية مصنّعة", "Processed food products"], ["offshoots", "فسائل النخيل", "Palm offshoots"]
].map(([id, ar, en]) => ({ id, ar, en }));
const CONTRACTS = [["spot", "فوري"], ["seasonal", "موسمي"], ["annual", "سنوي"], ["forward", "توريد مسبق"]];
const SCOPES = [["local", "محلي"], ["export", "تصدير"], ["import", "استيراد"]];
const AUDIENCE = [["wholesale", "تجار الجملة", "Wholesalers"], ["retail", "تجار المفرد", "Retailers"], ["distribution", "مراكز التوزيع", "Distribution centers"], ["factories", "المصانع", "Factories"], ["intl", "المستوردون الدوليون", "International importers"]];
const FACTORY_SPECS = ["فرز وتعبئة", "تغليف وتعليب", "دبس التمر", "عجينة التمر", "سكر التمر", "خل التمر", "منتجات غذائية", "أعلاف من مخلفات التمور"];
const TRADER_ACTS = ["تجارة جملة", "تجارة مفرد", "توزيع", "استيراد", "تصدير"];
const GOV_LL = {
  "بغداد": [33.31, 44.36], "البصرة": [30.51, 47.78], "نينوى": [36.34, 43.13], "أربيل": [36.19, 44.01], "السليمانية": [35.56, 45.43], "دهوك": [36.87, 42.99],
  "حلبجة": [35.18, 45.99], "كركوك": [35.47, 44.39], "ديالى": [33.75, 44.64], "الأنبار": [33.42, 43.30], "صلاح الدين": [34.60, 43.68], "بابل": [32.48, 44.42],
  "كربلاء": [32.62, 44.02], "النجف": [31.99, 44.33], "واسط": [32.51, 45.82], "القادسية": [31.99, 44.92], "ميسان": [31.84, 47.14], "ذي قار": [31.04, 46.26], "المثنى": [31.31, 45.28]
};
const vName = v => (isEN() ? (VARIETIES.find(x => x.ar === v)?.en || v) : v);
const cName = id => tn(CATS.find(c => c.id === id)) || "";
const typeName = ty => tn(TYPES[ty]) || "";

// ---------- إخفاء بيانات الاتصال ----------
export function maskContacts(s) {
  let x = String(s || "").replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));
  const lock = "[🔒]";
  x = x.replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, lock)
    .replace(/(https?:\/\/|www\.)\S+/gi, lock)
    .replace(/\b(wa\.me|t\.me|instagram\.com|facebook\.com|fb\.me|tiktok\.com|snapchat\.com)\S*/gi, lock)
    .replace(/@[A-Za-z0-9_.]{3,}/g, lock)
    .replace(/\+?\d[\d\s\-().]{5,}\d/g, m => (m.replace(/\D/g, "").length >= 7 ? lock : m));
  return x;
}

// ---------- محرك الوكيل (قواعد ومطابقة) ----------
const norm = s => String(s || "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/[ًٌٍَُِّْـ]/g, "").toLowerCase();
const digits = s => String(s || "").replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
export function parseIntent(text) {
  const n = norm(digits(text));
  const has = arr => arr.some(w => n.includes(norm(w)));
  let intent = "unknown";
  if (has(["سجل", "تسجيل", "اسجل", "انضم", "register", "sign up", "join"])) intent = "register";
  else if (has(["ابيع", "للبيع", "عندي", "عدنا", "متوفر", "متوفره", "اعرض", "بيع", "sell", "selling", "available", "have"])) intent = "sell";
  else if (has(["اشتري", "اشتراء", "شراء", "احتاج", "نحتاج", "محتاج", "مطلوب", "اريد", "اطلب", "نريد", "ابحث عن", "buy", "need", "looking for", "want"])) intent = "buy";
  if (has(["سعر", "اسعار", "بكم", "شكد", "price", "prices", "cost"]) && intent === "unknown") intent = "price";
  if (has(["خارطه", "خريطه", "مناطق", "map"]) && intent === "unknown") intent = "map";
  if (has(["مرحبا", "هلو", "السلام", "اهلا", "hello", "hi"]) && intent === "unknown") intent = "greet";
  const variety = VARIETIES.find(v => [v.ar, v.en, ...v.alt].some(w => n.includes(norm(w))))?.ar || "";
  const cat = n.includes("دبس") || n.includes("syrup") ? "dibs" : n.includes("عجين") || n.includes("paste") ? "paste" : n.includes("سكر") || n.includes("sugar") ? "sugar"
    : n.includes("خل") && n.includes("تمر") ? "vinegar" : n.includes("رطب") || n.includes("خلال") ? "fresh" : n.includes("فسيل") || n.includes("فسائل") ? "offshoots" : (variety || n.includes("تمر") || n.includes("date")) ? "dates" : "";
  let qty = 0, unit = "طن";
  const m = n.match(/(\d+(?:[.,]\d+)?)\s*(طن|اطنان|ton|tons|t\b|كيلو|كغم|كغ|كيلوغرام|kg)/);
  if (m) { qty = parseFloat(m[1].replace(",", ".")); unit = /كيلو|كغ|kg/.test(m[2]) ? "كغم" : "طن"; }
  const gov = GOVERNORATES.find(g => n.includes(norm(g))) || "";
  const scope = has(["تصدير", "اصدر", "export"]) ? "export" : has(["استيراد", "استورد", "import"]) ? "import" : "";
  return { intent, variety, cat, qty, unit, gov, scope, text };
}
const tons = l => (l.unit === "كغم" ? (+l.qty || 0) / 1000 : +l.qty || 0);
export function scoreMatch(a, b) {
  // a: ما يبحث عنه المستخدم، b: عرض أو طلب منشور
  let s = 0;
  if (a.variety && b.variety === a.variety) s += 50; else if (a.variety && b.variety === "أصناف مشكّلة") s += 15;
  if (a.cat && b.category === a.cat) s += 20;
  if (!a.variety && !a.cat) s += 20;
  if (a.gov && b.gov === a.gov) s += 10;
  if (a.scope && b.scope === a.scope) s += 8;
  const qa = tons(a), qb = tons(b);
  if (qa && qb) s += 15 * Math.min(qa, qb) / Math.max(qa, qb);
  s += Math.max(0, 5 - (Date.now() - (b.createdAt || 0)) / 864e5 / 6);
  return Math.round(s);
}

// =====================================================================
export function installB2B(K) {
  const { R, ACT, S, $, $$, esc, ar, setView, sheet, closeSheet, toast, ask, back, empty, compressImage, vibrate, fmtDate, confetti, phoneError, normPhone, productArt, STORE } = K;
  const num = n => (isEN() ? Number(n || 0).toLocaleString("en") : ar(n));
  const me = () => S.user?.uid || "";
  // صلاحيات الموظفين: members (الأعضاء)، contacts (بيانات الاتصال)، listings، threads، reports
  const can = role => !!S.user?.isAdmin || !!(S.staff?.active && (S.staff.roles || []).includes(role));
  K.can = can;
  const isMember = () => !!S.member && S.member.status !== "suspended";
  const settings = () => S.settings || {};
  // بيانات البائعين خاصة بالإدارة وحدها: الزائر يرى اسم المادة وصورتها فقط
  const full = () => !!S.user?.isAdmin || can("members") || can("listings");
  const isGoogle = () => !!me() && !S.user?.isGuest && !S.user?.isAdmin;
  // تفاصيل البضاعة (الكمية والسعر والمحافظة) للزائر، ويمكن إيقافها من لوحة الإدارة. هوية البائع لا تظهر أبدًا
  const showInfo = () => settings().showDetails !== false;
  const shopOn = () => settings().shopEnabled === true || !!S.user?.isAdmin;
  K.shopOn = shopOn;
  const adminWA = () => { const w = String(settings().whatsapp || "").replace(/\D/g, ""); return w && w !== "9647700000000" ? w : ""; };
  const itemName = l => `${cName(l.category)}${l.variety ? " — " + vName(l.variety) : ""}`;

  // ---------- تحميل بيانات المنصة ----------
  async function loadMember() { S.member = me() ? await db.cGet("members", me()).catch(() => null) : null; return S.member; }
  async function activeListings() { return (await db.cFind("listings", "status", "==", "active").catch(() => [])).sort((a, b) => b.createdAt - a.createdAt); }
  async function activeMembers() { return (await db.cFind("members", "status", "==", "active").catch(() => [])).sort((a, b) => (b.verified ? 1 : 0) - (a.verified ? 1 : 0) || b.createdAt - a.createdAt); }
  K.loadMember = loadMember;

  async function refreshBadges() {
    if (!me()) return;
    const [th, nf] = await Promise.all([db.cFind("threads", "participants", "array-contains", me()).catch(() => []), db.cFind("notifs", "to", "==", me()).catch(() => [])]);
    const unread = th.reduce((a, x) => a + ((x.unread || {})[me()] || 0), 0) + nf.filter(x => !x.read).length;
    $$(".msg-badge").forEach(b => { b.textContent = num(unread); b.hidden = !unread; });
  }
  K.refreshBadges = refreshBadges;

  // ---------- مكوّنات العرض ----------
  const verified = m => (m?.verified ? `<span class="vbadge" title="${t("موثّق")}">${icon("check")}</span>` : "");
  const chips = (arr = []) => arr.filter(Boolean).map(v => `<span class="tagchip">${esc(vName(v))}</span>`).join("");
  const priceTxt = l => (l.price ? `${num(l.price)} ${esc(l.priceUnit || "د.ع/كغم")}` : t("حسب الاتفاق"));
  const listingImg = l => (l.image ? `<img src="${esc(l.image)}" alt="" loading="lazy">` : productArt(l.category === "dibs" ? "dibs" : l.category === "paste" ? "paste" : l.category === "offshoots" ? "rutab" : l.category === "fresh" ? "rutab" : "barhi", false));

  function listingCard(l, i = 0) {
    const kind = l.kind === "offer";
    if (!full() && l.uid !== me()) return `<a href="#/l/${esc(l.id)}" class="lcard card bare ${kind ? "offer" : "request"}" style="--i:${i}">
      <div class="limg">${listingImg(l)}</div><div class="lbody"><h3>${esc(itemName(l))}</h3>
      ${showInfo() ? `<div class="lmeta"><b>${num(l.qty)} ${t(l.unit || "طن")}</b><span>${priceTxt(l)}</span></div>${l.gov ? `<div class="lmeta2">${icon("map")}<span>${esc(l.gov)}</span></div>` : ""}` : ""}</div></a>`;
    return `<a href="#/l/${esc(l.id)}" class="lcard card ${kind ? "offer" : "request"}" style="--i:${i}">
      <span class="lkind">${icon(kind ? "tag" : "search")}${kind ? t("عرض") : t("طلب")}</span>
      <div class="limg">${listingImg(l)}</div>
      <div class="lbody">
        <h3>${esc(cName(l.category))}${l.variety ? " — " + esc(vName(l.variety)) : ""}</h3>
        <div class="lmeta"><b>${num(l.qty)} ${t(l.unit || "طن")}</b><span>${priceTxt(l)}</span></div>
        <div class="lmeta2">${icon("map")}<span>${esc(l.gov || l.country || "")}</span>${l.scope && l.scope !== "local" ? `<span class="scope">${t(SCOPES.find(s => s[0] === l.scope)?.[1] || "")}</span>` : ""}<span class="who">${esc(typeName(l.ownerType))}</span></div>
      </div></a>`;
  }
  function memberCard(m, i = 0) {
    const ty = TYPES[m.type] || {};
    const facts = m.type === "factory" ? [m.capacity && `${num(m.capacity)} ${t("طن/سنة")}`, m.specialty?.slice(0, 2).join("، ")]
      : TYPES[m.type]?.group === "producers" ? [m.palms && `${num(m.palms)} ${t("نخلة")}`, m.annualProduction && `${num(m.annualProduction)} ${t("طن/سنة")}`]
        : [m.activity?.slice(0, 2).join("، "), m.annualNeed && `${num(m.annualNeed)} ${t("طن/سنة")}`];
    return `<a href="#/member/${esc(m.id)}" class="mcard card" style="--i:${i};--c:${ty.color}">
      <span class="mav">${m.photo ? `<img src="${esc(m.photo)}" alt="">` : icon(ty.icon)}</span>
      <div><h3>${esc(m.name)} ${verified(m)}</h3><small>${esc(typeName(m.type))} • ${esc(m.gov || m.city || "")}${m.country && m.country !== "العراق" ? "، " + esc(m.country) : ""}</small>
      <div class="mfacts">${facts.filter(Boolean).map(f => `<span>${esc(f)}</span>`).join("")}</div>
      <div class="tagrow">${chips((m.varieties || m.wanted || []).slice(0, 4))}</div></div></a>`;
  }
  const opt = (arr, cur, lab = x => x) => arr.map(x => `<option value="${esc(Array.isArray(x) ? x[0] : x)}" ${(Array.isArray(x) ? x[0] : x) === cur ? "selected" : ""}>${esc(lab(x))}</option>`).join("");
  const micBtn = target => ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) ? `<button type="button" class="iconbtn mic sm" data-act="dictate" data-target="${target}" aria-label="${t("تكلّم")}">${icon("mic")}</button>` : "";
  const checks = (name, arr, cur = [], lab = x => x) => `<div class="checks">${arr.map(x => { const v = Array.isArray(x) ? x[0] : x; return `<label class="ck"><input type="checkbox" name="${name}" value="${esc(v)}" ${cur.includes(v) ? "checked" : ""}><span>${esc(lab(x))}</span></label>`; }).join("")}</div>`;
  const getChecks = (name, root = document) => $$(`input[name="${name}"]:checked`, root).map(i => i.value);

  function decorateMics(root) {
    if (!("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) return;
    $$('input:not([type]), input[type="text"], input[type="search"]', root).forEach(inp => {
      if (!inp.id || inp.dir === "ltr" || inp.closest(".withmic") || inp.closest(".sinput")) return;
      const w = document.createElement("div"); w.className = "withmic";
      inp.parentNode.insertBefore(w, inp); w.appendChild(inp);
      w.insertAdjacentHTML("beforeend", micBtn(inp.id));
    });
  }
  K.decorateMics = decorateMics;
  ACT.dictate = el => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return;
    const tgt = document.getElementById(el.dataset.target); const r = new SR();
    r.lang = isEN() ? "en-US" : "ar-IQ"; el.classList.add("rec"); toast(isEN() ? "Speak now…" : "تكلّم الآن…");
    r.onresult = e => { const s = e.results[0][0].transcript; tgt.value = tgt.value ? tgt.value + " " + s : s; tgt.dispatchEvent(new Event("input")); };
    r.onend = () => el.classList.remove("rec"); r.onerror = () => el.classList.remove("rec"); r.start();
  };

  // ================= الرئيسية =================
  R.home = async () => {
    const st = settings();
    const sections = [
      ["#/market", "grid", "سوق التمور", "#0D8BE8"], ["#/market?k=offer", "tag", "عروض البيع", "#3E7D1A"], ["#/market?k=request", "search", "طلبات الشراء والتوريد", "#082E57"],
      ["#/members/producers", "leaf", "المنتجون والبساتين", "#3E7D1A"], ["#/members/traders", "store", "التجار والشركات التجارية", "#0D8BE8"], ["#/members/factories", "factory", "المصانع والصناعات التحويلية", "#7A2E13"],
      ...(shopOn() ? [["#/shop", "box", "منتجات التمور ومشتقاتها", "#B84A1F"]] : []), ["#/trade", "globe", "الاستيراد والتصدير", "#082E57"], ["#/map", "map", "الخارطة الجغرافية لمناطق الإنتاج", "#2f6b14"],
      ["#/prices", "chart", "مؤشرات السوق والأسعار", "#0a6fc0"], ["#/agent", "bot", "وكيل رافديت للذكاء الاصطناعي", "#7A2E13"], ["#/notifs", "bell", "الإشعارات والمتابعات", "#B84A1F"],
      ["#/account", "user", "الحسابات الشخصية والتجارية", "#082E57"], ["#/about", "info", isEN() ? "About Rafdate" : "عن رافديت", "#3E7D1A"]
    ].filter(([h]) => full() || !/^#\/(members|map)/.test(h));
    setView(`
    <section class="bhero">
      <div class="bh-bg"><i class="w1"></i><i class="w2"></i><i class="w3"></i></div>
      <img class="bh-emb" src="icons/emblem.webp" alt="" width="180" height="144">
      <h1 class="bh-t"><span class="lat">RAFDATE</span><span class="arw">رافـديت</span></h1>
      <p class="bh-s">${t("المنصة التجارية الذكية للتمور وصناعاتها")}</p>
      <p class="bh-m">${t("من أرض الرافدين إلى أسواق العالم")}</p>
    </section>
    <section class="stats four" id="pstats"></section>
    <a href="#/agent" class="agent-cta card"><span class="ag-ic">${icon("bot")}</span><div><b>${t("تكلّم مع وكيل رافديت")}</b><small>${t("اكتب أو تكلّم: ماذا تبيع؟ ماذا تحتاج؟")}</small></div><span class="ag-mic">${icon("mic")}</span></a>
    <div class="qact">
      <a href="#/post?k=offer" class="btn big primary">${icon("tag")}<span>${t("انشر عرض بيع")}</span></a>
      <a href="#/post?k=request" class="btn big blue">${icon("search")}<span>${t("انشر طلب شراء")}</span></a>
    </div>
    ${!isMember() ? `<a href="#/join" class="joinbar card">${icon("users")}<span>${t("سجّل منشأتك")}</span>${icon(isEN() ? "back" : "next")}</a>` : ""}
    <section class="sec"><div class="sec-h"><h2>${t("الأقسام")}</h2></div>
      <div class="secgrid">${sections.map(([h, ic, n, c], i) => `<a href="${h}" class="sgi" style="--c:${c};--i:${i}"><span class="cic">${icon(ic)}</span><b>${t(n)}</b></a>`).join("")}</div></section>
    ${full() ? `<section class="stats" id="hstats"></section>` : ""}
    <section class="sec"><div class="sec-h"><h2>${t("أحدث عروض البيع")}</h2><a href="#/market?k=offer">${t("المزيد")}</a></div><div class="hscroll" id="hoff"><div class="skel w"></div></div></section>
    <section class="sec"><div class="sec-h"><h2>${t("أحدث طلبات الشراء")}</h2><a href="#/market?k=request">${t("المزيد")}</a></div><div class="hscroll" id="hreq"><div class="skel w"></div></div></section>
    <section class="sec card how"><h2>${t("كيف تعمل رافديت؟")}</h2>
      <ol><li>${icon("users")}<span>${t("سجّل منشأتك وبياناتك مرة واحدة")}</span></li><li>${icon("tag")}<span>${t("انشر عرضك أو طلبك أو أخبر الوكيل")}</span></li><li>${icon("bot")}<span>${t("يطابق الوكيل العرض والطلب ويدير التواصل")}</span></li></ol></section>
    <section class="card privacy">${icon("shield", "xl")}<div><h3>${t("بيانات اتصالك محمية")}</h3><p>${t("لا تظهر أرقام الهواتف ولا البريد لأي طرف؛ يجري التواصل كله عبر رافديت ووكيلها.")}</p></div></section>
    <footer class="foot"><img src="icons/logo-full.webp" alt="RAFDATE رافديت" width="220"><p>${t("من أرض الرافدين إلى أسواق العالم")}</p><p class="lat">From Mesopotamia to Global Markets</p><a href="#/about">${isEN() ? "About Rafdate" : "عن رافديت"}</a> • <a href="#" data-act="terms">${t("الشروط والخصوصية")}</a></footer>
    `, "home");
    const [ls, ms, ps] = await Promise.all([activeListings(), full() ? activeMembers() : [], db.cGet("stats", "public").catch(() => null)]);
    const offers = ls.filter(l => l.kind === "offer"), reqs = ls.filter(l => l.kind === "request");
    const el = $("#hoff"); if (!el) return;
    const P = ps || {}, nVars = Object.values(P.vars || {}).filter(x => x > 0).length;
    $("#pstats").innerHTML = [[P.orchards, isEN() ? "Orchards" : "عدد البساتين", "leaf"], [P.palms, isEN() ? "Palm trees" : "عدد النخلات", "chart"], [nVars, isEN() ? "Date varieties" : "عدد أنواع التمور", "box"], [P.purchases, isEN() ? "Purchase requests" : "عدد عمليات الشراء", "bag"]]
      .map(([n, l, ic], i) => `<div style="--i:${i}">${icon(ic)}<b data-count="${Math.max(0, +n || 0)}">0</b><small>${l}</small></div>`).join("");
    el.innerHTML = offers.slice(0, 8).map(listingCard).join("") || `<div class="mini-empty">${t("لا توجد عروض بعد")} — <a href="#/post?k=offer">${t("كن أول من ينشر")}</a></div>`;
    $("#hreq").innerHTML = reqs.slice(0, 8).map(listingCard).join("") || `<div class="mini-empty">${t("لا توجد طلبات بعد")} — <a href="#/post?k=request">${t("كن أول من ينشر")}</a></div>`;
    const g = k => ms.filter(m => GROUPS[k].types.includes(m.type)).length;
    if ($("#hstats")) $("#hstats").innerHTML = [[g("producers"), "منتجون", "leaf"], [g("traders"), "التجار والشركات التجارية", "store"], [g("factories"), "المصانع والصناعات التحويلية", "factory"], [offers.length, "عروض بيع", "tag"], [reqs.length, "طلبات الشراء", "search"]]
      .map(([n, l, ic], i) => `<div style="--i:${i}">${icon(ic)}<b data-count="${n}">0</b><small>${t(l)}</small></div>`).join("");
    $$("[data-count]").forEach(b => { const to = +b.dataset.count; let c = 0; const st = Math.max(1, Math.ceil(to / 20)); const iv = setInterval(() => { c = Math.min(to, c + st); b.textContent = num(c); if (c >= to) clearInterval(iv); }, 40); });
  };

  // ================= السوق =================
  R.market = async params => {
    const k0 = params.get("k") || "offer", scope0 = params.get("scope") || "";
    setView(`${back(t("سوق التمور"))}
      <div class="tabs2"><a href="#/market?k=offer" class="${k0 === "offer" ? "on" : ""}">${icon("tag")}${t("عروض البيع")}</a><a href="#/market?k=request" class="${k0 === "request" ? "on" : ""}">${icon("search")}${t("طلبات الشراء")}</a></div>
      <div class="sbox"><div class="sinput">${icon("search")}<input id="mq" type="search" placeholder="${full() || showInfo() ? t("ابحث بالصنف أو المحافظة") : (isEN() ? "Search by variety" : "ابحث بالصنف")}">${micBtn("mq")}</div>
      <div class="frow"><select id="mc" class="sel"><option value="">${t("الفئة")}: ${t("الكل")}</option>${opt(CATS.map(c => [c.id, tn(c)]), "", x => x[1])}</select>
      <select id="mv" class="sel"><option value="">${t("كل الأصناف")}</option>${opt(VARIETIES.map(v => [v.ar, tn(v)]), "", x => x[1])}</select>
      ${full() || showInfo() ? `<select id="mg" class="sel"><option value="">${t("كل المحافظات")}</option>${opt(GOVERNORATES, "")}</select>` : ""}
      ${full() ? `
      <select id="ms" class="sel"><option value="">${t("النطاق")}: ${t("الكل")}</option>${opt(SCOPES.map(s => [s[0], t(s[1])]), scope0, x => x[1])}</select>` : ""}</div></div>
      <div class="pad"><a href="#/post?k=${k0}" class="btn primary wide">${icon("plus")}<span>${k0 === "offer" ? t("انشر عرض بيع") : t("انشر طلب شراء")}</span></a></div>
      <p class="muted pad" id="mcount"></p><div class="lgrid pad" id="mres"><div class="skel"></div></div>`, "market");
    const all = (await activeListings()).filter(l => l.kind === k0);
    const run = () => {
      const q = norm($("#mq").value), c = $("#mc").value, v = $("#mv").value, g = $("#mg")?.value || "", s = $("#ms")?.value || (full() ? "" : scope0);
      const l = all.filter(x => (!c || x.category === c) && (!v || x.variety === v) && (!g || x.gov === g) && (!s || x.scope === s)
        && (!q || norm(full() ? [x.variety, vName(x.variety), cName(x.category), x.gov, x.country, x.specs, x.notes].join(" ") : [x.variety, vName(x.variety), cName(x.category), showInfo() ? x.gov : ""].join(" ")).includes(q)));
      $("#mcount").textContent = `${num(l.length)} ${k0 === "offer" ? t("عروض") : t("طلبات")}`;
      $("#mres").innerHTML = l.map(listingCard).join("") || empty("barhi", k0 === "offer" ? t("لا توجد عروض بعد") : t("لا توجد طلبات بعد"), t("كن أول من ينشر"));
    };
    ["mq", "mc", "mv", "mg", "ms"].filter(id => $("#" + id)).forEach(id => $("#" + id).addEventListener(id === "mq" ? "input" : "change", run)); run();
  };
  R.trade = async () => {
    setView(`${back(t("الاستيراد والتصدير"))}
      <div class="card tradehero">${icon("globe", "xl")}<div><h3>${t("من أرض الرافدين إلى أسواق العالم")}</h3><p>${isEN() ? "Export offers, import requests and the importers & exporters registered on Rafdate." : "عروض التصدير وطلبات الاستيراد والمستوردون والمصدّرون المسجلون في رافديت."}</p></div></div>
      <div class="qact"><a href="#/post?k=offer&scope=export" class="btn big primary">${icon("globe")}<span>${isEN() ? "Export offer" : "عرض للتصدير"}</span></a><a href="#/post?k=request&scope=import" class="btn big blue">${icon("download")}<span>${isEN() ? "Import request" : "طلب استيراد"}</span></a></div>
      <section class="sec"><div class="sec-h"><h2>${t("تصدير")}</h2></div><div class="lgrid pad" id="tx"><div class="skel"></div></div></section>
      <section class="sec"><div class="sec-h"><h2>${t("استيراد")}</h2></div><div class="lgrid pad" id="tm"></div></section>
      ${full() ? `<section class="sec"><div class="sec-h"><h2>${tn(TYPES.exporter)}</h2><a href="#/members/traders?type=exporter">${t("المزيد")}</a></div><div class="pad" id="te"></div></section>` : ""}`, "market");
    const [ls, ms] = await Promise.all([activeListings(), full() ? activeMembers() : []]);
    $("#tx").innerHTML = ls.filter(l => l.scope === "export").map(listingCard).join("") || `<p class="muted">${t("لا توجد عروض بعد")}</p>`;
    $("#tm").innerHTML = ls.filter(l => l.scope === "import").map(listingCard).join("") || `<p class="muted">${t("لا توجد طلبات بعد")}</p>`;
    if ($("#te")) $("#te").innerHTML = ms.filter(m => m.type === "exporter").map(memberCard).join("") || `<p class="muted">${t("لا يوجد أعضاء بعد")}</p>`;
  };

  // ================= عرض أو طلب =================
  R.l = async id => {
    const l = await db.cGet("listings", id).catch(() => null);
    if (!l) return setView(back(t("سوق التمور")) + empty("barhi", isEN() ? "Not found" : "غير موجود"));
    const mine = l.uid === me(), kind = l.kind === "offer";
    if (!mine && !full()) {
      const who = kind ? (isEN() ? "seller" : "البائع") : (isEN() ? "buyer" : "صاحب الطلب");
      return setView(`${back(kind ? t("عرض بيع") : t("طلب شراء"), "#/market?k=" + l.kind)}
        <div class="ldetail card bare ${kind ? "offer" : "request"}"><div class="ld-img">${listingImg(l)}</div><h1>${esc(itemName(l))}</h1>
        ${showInfo() ? (() => { const row = (k, v) => v ? `<div class="kv"><span>${k}</span><b>${v}</b></div>` : ""; return `<div class="kvs">${row(t("الكمية"), `${num(l.qty)} ${t(l.unit || "طن")}`)}${row(t("السعر"), priceTxt(l))}${row(t("المحافظة"), esc(l.gov || ""))}${row(t("موعد التوفر / التسليم"), esc(l.when))}${row(t("التعبئة"), esc(l.packaging))}${row(t("المواصفات"), esc(l.specs))}</div>${l.notes ? `<p class="desc">${esc(l.notes)}</p>` : ""}`; })() : ""}</div>
        <div class="pad col gap">
          <button class="btn big primary" data-act="askSeller" data-w="phone" data-id="${esc(l.id)}">${icon("phone")}<span>${isEN() ? `Request the ${who}'s number` : `اطلب رقم ${who}`}</span></button>
          <button class="btn big blue" data-act="askSeller" data-w="address" data-id="${esc(l.id)}">${icon("map")}<span>${isEN() ? `Request the ${who}'s address` : `اطلب عنوان ${who}`}</span></button>
          <p class="hint">${icon("shield")} ${isEN() ? "Sellers' details are kept by Rafdate's management only. Send your request and our team will contact you." : "بيانات البائعين محفوظة لدى إدارة رافديت وحدها. أرسل طلبك ويتواصل معك فريقنا."}</p>
        </div>`, "market");
    }
    const owner = await db.cGet("members", l.uid).catch(() => null);
    const row = (k, v) => v ? `<div class="kv"><span>${k}</span><b>${v}</b></div>` : "";
    setView(`${back(kind ? t("عرض بيع") : t("طلب شراء"), "#/market?k=" + l.kind)}
      <div class="ldetail card ${kind ? "offer" : "request"}">
        <div class="ld-img">${listingImg(l)}<span class="lkind">${icon(kind ? "tag" : "search")}${kind ? t("عرض") : t("طلب")}</span></div>
        <h1>${esc(cName(l.category))}${l.variety ? " — " + esc(vName(l.variety)) : ""}</h1>
        ${l.status !== "active" ? `<p class="pill st-cancelled">${t(l.status === "closed" ? "مغلق" : "قيد المراجعة")}</p>` : ""}
        <div class="kvs">${row(t("الكمية"), `${num(l.qty)} ${t(l.unit || "طن")}`)}${row(t("السعر"), priceTxt(l))}${row(t("المحافظة"), esc([l.gov, l.country].filter(Boolean).join("، ")))}
        ${row(t("النطاق"), t(SCOPES.find(s => s[0] === l.scope)?.[1] || ""))}${row(t("نوع التعاقد"), t(CONTRACTS.find(s => s[0] === l.contract)?.[1] || ""))}
        ${row(t("موعد التوفر / التسليم"), esc(l.when))}${row(t("التعبئة"), esc(l.packaging))}${row(t("المواصفات"), esc(l.specs))}
        ${row(isEN() ? "Aimed at" : "موجّه إلى", (l.audience || []).map(a => tn({ ar: AUDIENCE.find(x => x[0] === a)?.[1], en: AUDIENCE.find(x => x[0] === a)?.[2] })).join("، "))}</div>
        ${l.notes ? `<p class="desc">${esc(l.notes)}</p>` : ""}
        <small class="muted">${fmtDate(l.createdAt)}</small>
      </div>
      ${owner ? `<div class="pad"><h3>${isEN() ? "Posted by" : "الناشر"}</h3>${memberCard(owner)}</div>` : ""}
      <div class="pad col gap">
        ${mine ? `<a href="#/post?id=${esc(l.id)}" class="btn big ghost">${icon("edit")}<span>${t("تعديل")}</span></a>
          ${l.status === "active" ? `<button class="btn big ghost" data-act="closeListing" data-id="${esc(l.id)}">${icon("x")}<span>${t("إغلاق")}</span></button>` : ""}
          <button class="btn big danger-o" data-act="delListing" data-id="${esc(l.id)}">${icon("trash")}<span>${t("حذف")}</span></button>`
        : `<button class="btn big primary" data-act="contactListing" data-id="${esc(l.id)}">${icon("chat")}<span>${t("تواصل عبر رافديت")}</span></button>
          <button class="btn big blue" data-act="quote" data-id="${esc(l.id)}">${icon("tag")}<span>${t("قدّم عرض سعر")}</span></button>`}
        <p class="hint">${icon("shield")} ${t("بيانات اتصالك محمية")}: ${t("لا تظهر أرقام الهواتف ولا البريد لأي طرف؛ يجري التواصل كله عبر رافديت ووكيلها.")}</p>
      </div>
      ${mine ? `<section class="sec"><div class="sec-h"><h2>${icon("tag")} ${isEN() ? "Price quotes received" : "عروض الأسعار الواردة"}</h2></div><div class="pad" id="lquotes"><div class="skel"></div></div></section>` : ""}
      <section class="sec"><div class="sec-h"><h2>${icon("bot")} ${t("مطابقات مقترحة من الوكيل")}</h2></div><div class="lgrid pad" id="lmatch"><div class="skel"></div></div></section>`, "market");
    if (mine) loadQuotes(l);
    const counter = (await activeListings()).filter(x => x.kind !== l.kind && x.uid !== l.uid)
      .map(x => ({ x, s: scoreMatch({ variety: l.variety, cat: l.category, qty: l.qty, unit: l.unit, gov: l.gov, scope: l.scope }, x) })).filter(o => o.s >= 35).sort((a, b) => b.s - a.s).slice(0, 6);
    $("#lmatch").innerHTML = counter.map(o => listingCard(o.x)).join("") || `<p class="muted">${t("لا توجد بيانات كافية بعد")}</p>`;
  };

  // مقارنة عروض الأسعار الواردة على منشور واحد
  async function loadQuotes(l) {
    const ths = (await db.cFind("threads", "participants", "array-contains", me()).catch(() => [])).filter(x => x.listingId === l.id);
    const qs = [];
    for (const th of ths) {
      const ms = await db.cFind(`threads/${th.id}/messages`).catch(() => []);
      ms.filter(m => m.quote && m.from !== me()).forEach(m => { const kg = m.quote.unit === "د.ع/كغم" ? m.quote.price : m.quote.unit === "د.ع/طن" ? m.quote.price / 1000 : 0; qs.push({ ...m.quote, kg, at: m.at, th, who: th.names?.[m.from] || "" }); });
    }
    const box = $("#lquotes"); if (!box) return;
    if (!qs.length) return (box.innerHTML = `<p class="muted">${isEN() ? "No quotes yet. The agent will notify you when one arrives." : "لا توجد عروض أسعار بعد، وسيُبلغك الوكيل حين يصل أحدها."}</p>`);
    const buyer = l.kind === "request"; // صاحب الطلب يبحث عن أقل سعر، وصاحب العرض عن أعلاه
    qs.sort((a, b) => (a.kg && b.kg ? (buyer ? a.kg - b.kg : b.kg - a.kg) : b.at - a.at));
    box.innerHTML = `<p class="hint">${icon("bot")} ${isEN() ? `Sorted by the agent: ${buyer ? "lowest" : "highest"} price first (IQD/kg).` : `رتّبها الوكيل: ${buyer ? "الأقل سعرًا" : "الأعلى سعرًا"} أولًا (بالدينار للكيلوغرام).`}</p>`
      + qs.map((q, i) => `<a href="#/t/${esc(q.th.id)}" class="qrow card ${i === 0 ? "best" : ""}"><span class="qrank">${num(i + 1)}</span><div><b>${num(q.price)} ${esc(q.unit)}</b>${q.qty ? `<small>${t("الكمية")}: ${num(q.qty)} ${t(q.uq || "طن")}</small>` : ""}<small>${esc(q.who)} • ${fmtDate(q.at)}</small></div>${i === 0 ? `<span class="pill st-delivered">${isEN() ? "Best" : "الأفضل"}</span>` : ""}</a>`).join("");
  }
  ACT.closeListing = async el => { await db.cPatch("listings", el.dataset.id, { status: "closed" }); toast(t("حُفظ")); R.l(el.dataset.id); };
  ACT.delListing = async el => { if (!(await ask(isEN() ? "Delete permanently?" : "حذف نهائيًّا؟", t("حذف")))) return; await db.cDel("listings", el.dataset.id); toast(t("حُفظ")); location.hash = "#/me/listings"; };

  // ---------- النشر ----------
  R.post = async params => {
    if (!(await needMember())) return;
    const id = params.get("id");
    const l = id ? (await db.cGet("listings", id)) || {} : {
      kind: params.get("k") || "offer", scope: params.get("scope") || "local", variety: params.get("variety") || "", qty: params.get("qty") || "", unit: params.get("unit") || "طن",
      category: params.get("cat") || "dates", gov: params.get("gov") || S.member.gov || "", country: S.member.country || "العراق", contract: "spot", audience: []
    };
    let image = l.image || "";
    setView(`${back(id ? t("تعديل") : (l.kind === "offer" ? t("انشر عرض بيع") : t("انشر طلب شراء")))}
      <div class="card form" id="pform">
        <div class="seg two" id="pk"><button data-v="offer" class="${l.kind === "offer" ? "on" : ""}">${icon("tag")} ${t("عرض بيع")}</button><button data-v="request" class="${l.kind === "request" ? "on" : ""}">${icon("search")} ${t("طلب شراء")}</button></div>
        <label class="fld"><span>${t("الفئة")}</span><select id="pc">${opt(CATS.map(c => [c.id, tn(c)]), l.category, x => x[1])}</select></label>
        <label class="fld"><span>${t("الصنف")}</span><select id="pv"><option value="">—</option>${opt(VARIETIES.map(v => [v.ar, tn(v)]), l.variety, x => x[1])}</select></label>
        <div class="row gap"><label class="fld"><span>${t("الكمية")}</span><input id="pq" type="number" inputmode="decimal" min="0" value="${esc(l.qty)}"></label>
          <label class="fld sm"><span>&nbsp;</span><select id="pu">${opt([["طن", t("طن")], ["كغم", t("كغم")]], l.unit, x => x[1])}</select></label></div>
        <div class="row gap"><label class="fld"><span>${t("السعر")} (${t("اختياري")})</span><input id="pp" type="number" inputmode="decimal" min="0" value="${esc(l.price || "")}"></label>
          <label class="fld sm"><span>&nbsp;</span><select id="ppu">${opt(["د.ع/كغم", "د.ع/طن", "$/طن"], l.priceUnit || "د.ع/كغم")}</select></label></div>
        <label class="fld"><span>${t("النطاق")}</span><select id="ps">${opt(SCOPES.map(s => [s[0], t(s[1])]), l.scope, x => x[1])}</select></label>
        <div class="row gap"><label class="fld"><span>${t("المحافظة")}</span><select id="pg"><option value="">—</option>${opt(GOVERNORATES, l.gov)}</select></label>
          <label class="fld"><span>${t("الدولة")}</span><input id="pco" value="${esc(l.country || "العراق")}"></label></div>
        <label class="fld"><span>${t("نوع التعاقد")}</span><select id="pct">${opt(CONTRACTS.map(s => [s[0], t(s[1])]), l.contract, x => x[1])}</select></label>
        <label class="fld"><span>${t("موعد التوفر / التسليم")}</span><input id="pw" value="${esc(l.when || "")}" placeholder="${isEN() ? "e.g. from September" : "مثال: من أيلول، أو خلال أسبوع"}"></label>
        <label class="fld"><span>${t("المواصفات")}</span><div class="withmic"><textarea id="psp" rows="2" placeholder="${isEN() ? "grade, moisture, size…" : "الدرجة، الرطوبة، الحجم، نسبة الفرز…"}">${esc(l.specs || "")}</textarea>${micBtn("psp")}</div></label>
        <label class="fld"><span>${t("التعبئة")}</span><input id="ppk" value="${esc(l.packaging || "")}" placeholder="${isEN() ? "bulk, 5kg boxes…" : "سائب، كراتين ٥ كغم، أكياس…"}"></label>
        <h4>${isEN() ? "Aimed at" : "موجّه إلى"}</h4>${checks("aud", AUDIENCE, l.audience, x => tn({ ar: x[1], en: x[2] }))}
        <label class="fld"><span>${t("ملاحظات")}</span><div class="withmic"><textarea id="pn" rows="3">${esc(l.notes || "")}</textarea>${micBtn("pn")}</div></label>
        <div class="imgpick"><div class="prev" id="pprev">${image ? `<img src="${image}">` : listingImg(l)}</div><label class="btn ghost">${icon("image")}<span>${t("رفع صورة")}</span><input type="file" accept="image/*" id="pimg" hidden></label></div>
        <button class="btn big primary" id="psave">${icon("check")}<span>${t("انشر")}${""}</span></button>
      </div>`, "market");
    $("#psave span").textContent = id ? t("حفظ") : (isEN() ? "Publish" : "انشر الآن");
    decorateMics($("#pform"));
    let kind = l.kind;
    $("#pk").onclick = e => { const b = e.target.closest("button"); if (!b) return; kind = b.dataset.v; $$("#pk button").forEach(x => x.classList.toggle("on", x === b)); };
    $("#pimg").onchange = async e => { const f = e.target.files[0]; if (!f) return; image = await compressImage(f, 900); $("#pprev").innerHTML = `<img src="${image}">`; };
    $("#psave").onclick = async () => {
      const qty = +$("#pq").value; if (!qty) { toast(isEN() ? "Enter the quantity" : "اكتب الكمية", "err"); return $("#pq").focus(); }
      const data = {
        kind, category: $("#pc").value, variety: $("#pv").value, qty, unit: $("#pu").value, price: +$("#pp").value || 0, priceUnit: $("#ppu").value,
        scope: $("#ps").value, gov: $("#pg").value, country: $("#pco").value.trim(), contract: $("#pct").value, when: $("#pw").value.trim(),
        specs: maskContacts($("#psp").value.trim()), packaging: $("#ppk").value.trim(), audience: getChecks("aud"), notes: maskContacts($("#pn").value.trim()), image,
        uid: me(), ownerName: "", ownerType: "", status: l.status || "active", updatedAt: Date.now()
      };
      if (kind === "offer" && !image) { toast(isEN() ? "Add a real photo of your goods" : "أضف صورة حقيقية للبضاعة، فهي نصف قرار الشراء", "err"); return $("#pimg").parentNode.scrollIntoView({ block: "center" }); }
      if (image.length > 900000) return toast(isEN() ? "Image too large" : "الصورة كبيرة جدًا", "err");
      const b = $("#psave"); b.disabled = true;
      try {
        let saved;
        if (id) { await db.cPatch("listings", id, data); saved = { ...l, ...data, id }; }
        else saved = await db.cAdd("listings", { ...data, createdAt: Date.now() });
        toast(t("تم النشر")); confetti();
        if (!id) autoMatch(saved);
        location.hash = "#/l/" + saved.id;
      } catch (e) { console.error(e); toast(isEN() ? "Could not save" : "تعذّر الحفظ", "err"); b.disabled = false; }
    };
  };

  // الوكيل: مطابقة تلقائية وإشعار الأطراف دون كشف بيانات الاتصال
  async function autoMatch(l) {
    if (settings().agentAutoMatch === false) return;
    try {
      const [ls, ms] = await Promise.all([activeListings(), activeMembers()]);
      const a = { variety: l.variety, cat: l.category, qty: l.qty, unit: l.unit, gov: l.gov, scope: l.scope };
      const hits = ls.filter(x => x.kind !== l.kind && x.uid !== l.uid).map(x => ({ x, s: scoreMatch(a, x) })).filter(o => o.s >= 50).sort((p, q) => q.s - p.s).slice(0, Math.min(8, +settings().agentMaxContacts || 10));
      const what = `${cName(l.category)}${l.variety ? " " + l.variety : ""} (${l.qty} ${l.unit})`;
      const targets = new Set();
      for (const h of hits) {
        if (targets.has(h.x.uid)) continue; targets.add(h.x.uid);
        await db.cAdd("notifs", { to: h.x.uid, from: me(), at: Date.now(), read: false, link: "#/l/" + l.id, icon: "bot",
          text: `وجد وكيل رافديت ${l.kind === "offer" ? "عرض بيع" : "طلب شراء"} يطابق ${h.x.kind === "offer" ? "عرضك" : "طلبك"}: ${what}` });
      }
      // أعضاء يناسبهم العرض أو الطلب حسب الأصناف المسجلة
      const wantKey = l.kind === "offer" ? "wanted" : "varieties";
      const fitTypes = l.kind === "offer" ? ["trader", "distributor", "exporter", "factory"] : ["producer", "company"];
      for (const m of ms.filter(m => m.id !== l.uid && fitTypes.includes(m.type) && l.variety && (m[wantKey] || []).includes(l.variety)).slice(0, 10)) {
        if (targets.has(m.id)) continue; targets.add(m.id);
        await db.cAdd("notifs", { to: m.id, from: me(), at: Date.now(), read: false, link: "#/l/" + l.id, icon: "bot", text: `فرصة من وكيل رافديت: ${l.kind === "offer" ? "عرض بيع" : "طلب شراء"} ${what}` });
      }
      if (targets.size) await db.cAdd("notifs", { to: me(), from: me(), at: Date.now(), read: false, link: "#/l/" + l.id, icon: "bot", text: `أبلغ وكيل رافديت ${targets.size} من الأطراف المناسبة بما نشرت، دون كشف بيانات اتصالك.` });
    } catch (e) { console.warn("automatch", e); }
  }

  // عرض البضاعة يشترط الدخول بحساب Gmail
  function needGoogle() {
    if (isGoogle()) return true;
    setView(back(t("سجّل في رافديت")) + `<div class="empty">${productArt("gift", false)}
      <h2>${isEN() ? "Sign in with Gmail to list your goods" : "سجّل الدخول بحساب Gmail لتعرض بضاعتك"}</h2>
      <p>${isEN() ? "Browsing is open to everyone. Listing goods needs a Google (Gmail) account and an Iraqi mobile number, kept private by Rafdate's management." : "التصفح متاح للجميع، أمّا عرض البضاعة فيحتاج إلى حساب غوغل (Gmail) ورقم موبايل عراقي، وتبقى بياناتك محفوظة لدى إدارة رافديت وحدها."}</p>
      <button class="btn big primary" data-act="google">${icon("user")}<span>${isEN() ? "Continue with Google" : "الدخول بحساب Gmail"}</span></button></div>`, "account");
    return false;
  }
  K.needGoogle = needGoogle;
  // طلب رقم البائع أو عنوانه: يصل إلى الإدارة، ولا يُكشف للزائر شيء
  ACT.askSeller = async el => {
    const l = await db.cGet("listings", el.dataset.id).catch(() => null); if (!l) return;
    const w0 = el.dataset.w, en = isEN(), p = S.profile || {};
    const w = sheet(`<h3 class="sheet-title">${w0 === "phone" ? (en ? "Request the number" : "طلب رقم البائع") : (en ? "Request the address" : "طلب عنوان البائع")}</h3>
      <p class="hint">${icon("shield")} ${en ? "Your request goes to Rafdate's management, who will contact you." : "يصل طلبك إلى إدارة رافديت، ويتواصل معك فريقنا."}</p>
      <p><b>${esc(itemName(l))}</b></p>
      <label class="fld"><span>${en ? "Your name" : "اسمك"}</span><input id="arn" value="${esc(p.name || "")}" autocomplete="name"></label>
      <label class="fld"><span>${t("رقم الموبايل")}</span><input id="arp" inputmode="tel" dir="ltr" placeholder="07XX XXX XXXX" value="${esc(p.phone || "")}"><small class="err" id="are"></small></label>
      <label class="fld"><span>${t("ملاحظات")} (${t("اختياري")})</span><textarea id="arx" rows="2" placeholder="${en ? "quantity you need…" : "الكمية التي تحتاجها…"}"></textarea></label>
      <button class="btn big primary" id="ars">${icon("send")}<span>${t("إرسال")}</span></button>`);
    $("#ars", w).onclick = async () => {
      const name = $("#arn", w).value.trim(); if (name.length < 2) return toast(en ? "Enter your name" : "اكتب اسمك", "err");
      const e = phoneError($("#arp", w).value); if (e) { $("#are", w).textContent = e; return; }
      const day = new Date().toISOString().slice(0, 10); let lim = {}; try { lim = JSON.parse(localStorage.getItem("rd_reqs") || "{}"); } catch {}
      if (lim.day !== day) lim = { day, n: 0, keys: [] };
      const key = l.id + ":" + w0;
      if (lim.keys.includes(key)) return toast(en ? "You already sent this request today" : "أرسلت هذا الطلب اليوم، وستتواصل معك الإدارة", "err");
      if (lim.n >= 6) return toast(en ? "Daily limit reached. Try tomorrow or contact support." : "بلغت الحد اليومي للطلبات، حاول غدًا أو راسل الدعم", "err");
      const b = $("#ars", w); b.disabled = true;
      try {
        await db.cAdd("contactRequests", { listingId: l.id, item: itemName(l), kind: l.kind, sellerUid: l.uid, what: w0, name: name.slice(0, 80), phone: normPhone($("#arp", w).value),
          note: $("#arx", w).value.trim().slice(0, 300), uid: me(), at: Date.now(), status: "new" });
        lim.n++; lim.keys.push(key); localStorage.setItem("rd_reqs", JSON.stringify(lim));
        if (l.uid && !String(l.uid).startsWith("adm_")) db.cAdd("notifs", { to: l.uid, from: me(), at: Date.now(), read: false, link: "#/l/" + l.id, icon: "bell",
          text: `مشترٍ مهتم بعرضك: ${itemName(l)}. ستتواصل معك إدارة رافديت قريبًا.` }).catch(() => {});
        vibrate(20);
        const wa = adminWA(), msg = `طلب جديد في رافديت: ${w0 === "address" ? "عنوان" : "رقم"} البائع لـ ${itemName(l)}\nالاسم: ${name}\nالموبايل: ${normPhone($("#arp", w).value)}`;
        closeSheet();
        const w2 = sheet(`<div class="center"><span class="okcircle">${icon("check")}</span><h3 class="sheet-title">${en ? "Request received" : "وصل طلبك"}</h3>
          <p>${en ? "Rafdate's team will contact you soon." : "سيتواصل معك فريق رافديت قريبًا."}</p>
          ${wa ? `<a class="btn big primary wide" target="_blank" rel="noopener" href="https://wa.me/${wa}?text=${encodeURIComponent(msg)}">${icon("whatsapp")}<span>${en ? "Speed it up on WhatsApp" : "عجّل الرد عبر واتساب"}</span></a>` : ""}
          <button class="btn ghost wide" data-act="closeSheet">${en ? "Close" : "إغلاق"}</button></div>`);
      } catch (err) { console.error(err); toast(en ? "Could not send, try again" : "تعذّر الإرسال، حاول مرة أخرى", "err"); b.disabled = false; }
    };
  };

  async function needMember() {
    if (!needGoogle()) return false;
    if (!S.member) await loadMember();
    if (!isMember()) { location.hash = "#/join?next=" + encodeURIComponent(location.hash.slice(1)); return false; }
    return true;
  }

  // ---------- التواصل عبر المنصة ----------
  async function openThread(otherUid, { listing = null, intro = "", agent = false } = {}) {
    if (!(await needMember())) return null;
    if (otherUid === me()) return null;
    const other = await db.cGet("members", otherUid).catch(() => null);
    const mineTh = await db.cFind("threads", "participants", "array-contains", me()).catch(() => []);
    let th = mineTh.find(x => x.participants.includes(otherUid) && (x.listingId || "") === (listing?.id || ""));
    if (!th) {
      th = await db.cAdd("threads", {
        participants: [me(), otherUid], names: { [me()]: S.member.name, [otherUid]: other?.name || "" }, types: { [me()]: S.member.type, [otherUid]: other?.type || "" },
        listingId: listing?.id || "", subject: listing ? `${cName(listing.category)} ${listing.variety || ""} — ${listing.qty} ${listing.unit}` : (isEN() ? "General inquiry" : "استفسار عام"),
        stage: "inquiry", agree: {}, unread: { [otherUid]: 0, [me()]: 0 }, lastAt: Date.now(), lastText: "", createdAt: Date.now()
      });
    }
    if (intro) await sendMsg(th, intro, { from: agent ? "agent" : me() });
    return th;
  }
  async function sendMsg(th, text, extra = {}) {
    const clean = maskContacts(text);
    const m = { from: me(), by: me(), text: clean, at: Date.now(), ...extra };
    await db.cAdd(`threads/${th.id}/messages`, m);
    const other = th.participants.find(p => p !== me());
    const unread = { ...(th.unread || {}) }; unread[other] = (unread[other] || 0) + 1;
    await db.cPatch("threads", th.id, { lastAt: m.at, lastText: clean.slice(0, 120), unread });
    th.unread = unread;
    await db.cAdd("notifs", { to: other, from: me(), at: Date.now(), read: false, link: "#/t/" + th.id, icon: "chat", text: `رسالة جديدة عبر رافديت: ${th.subject}` }).catch(() => {});
    return clean !== text;
  }
  ACT.contactListing = async el => {
    const l = await db.cGet("listings", el.dataset.id);
    const th = await openThread(l.uid, { listing: l, agent: true, intro: `مرحبًا، أنا وكيل رافديت. أحد أعضاء المنصة (${typeName(S.member?.type)}${S.member?.gov ? " — " + S.member.gov : ""}) مهتم بـ${l.kind === "offer" ? "عرضك" : "طلبك"}: ${cName(l.category)} ${l.variety || ""} (${l.qty} ${l.unit}). تبقى بيانات الاتصال محجوبة، ويجري التفاوض هنا.` });
    if (th) location.hash = "#/t/" + th.id;
  };
  ACT.contactMember = async el => { const th = await openThread(el.dataset.id); if (th) location.hash = "#/t/" + th.id; };
  ACT.quote = async el => {
    const l = el.dataset.id ? await db.cGet("listings", el.dataset.id) : null;
    if (!(await needMember())) return;
    const w = sheet(`<h3 class="sheet-title">${t("قدّم عرض سعر")}</h3>
      <div class="row gap"><label class="fld"><span>${t("السعر")}</span><input id="qp" type="number" inputmode="decimal"></label><label class="fld sm"><span>&nbsp;</span><select id="qu">${opt(["د.ع/كغم", "د.ع/طن", "$/طن"], l?.priceUnit || "د.ع/كغم")}</select></label></div>
      <label class="fld"><span>${t("الكمية")} (${t(l?.unit || "طن")})</span><input id="qq" type="number" inputmode="decimal" value="${esc(l?.qty || "")}"></label>
      <label class="fld"><span>${t("ملاحظات")}</span><textarea id="qn" rows="2"></textarea></label>
      <button class="btn big primary" id="qs">${icon("check")}<span>${t("إرسال")}</span></button>`);
    $("#qs", w).onclick = async () => {
      const price = +$("#qp", w).value; if (!price) return toast(isEN() ? "Enter a price" : "اكتب السعر", "err");
      closeSheet();
      const th = el.dataset.thread ? await db.cGet("threads", el.dataset.thread) : await openThread(l.uid, { listing: l });
      if (!th) return;
      await sendMsg(th, $("#qn", w).value.trim(), { quote: { price, unit: $("#qu", w).value, qty: +$("#qq", w).value || 0, uq: l?.unit || "طن" } });
      if (th.stage === "inquiry") await db.cPatch("threads", th.id, { stage: "negotiation" });
      toast(t("تم الإرسال")); location.hash = "#/t/" + th.id; if (el.dataset.thread) R.t(th.id);
    };
  };

  // ================= الأعضاء =================
  R.members = async (grp, params) => {
    if (!full()) return (location.hash = "#/market");
    const G = GROUPS[grp] || GROUPS.producers;
    const p = params || new URLSearchParams(location.hash.split("?")[1] || "");
    setView(`${back(tn(G))}
      <div class="sbox"><div class="sinput">${icon("search")}<input id="dq" type="search" placeholder="${t("بحث")}"></div>
      <div class="frow"><select id="dt" class="sel"><option value="">${t("كل الأنواع")}</option>${opt(G.types.map(x => [x, typeName(x)]), p.get("type") || "", x => x[1])}</select>
      <select id="dg" class="sel"><option value="">${t("كل المحافظات")}</option>${opt(GOVERNORATES, p.get("gov") || "")}</select>
      <select id="dv" class="sel"><option value="">${t("كل الأصناف")}</option>${opt(VARIETIES.map(v => [v.ar, tn(v)]), "", x => x[1])}</select></div></div>
      ${!isMember() ? `<div class="pad"><a href="#/join" class="btn primary wide">${icon("plus")}<span>${t("سجّل منشأتك")}</span></a></div>` : ""}
      <p class="muted pad" id="dc"></p><div class="pad" id="dres"><div class="skel"></div></div>`, "market");
    const all = (await activeMembers()).filter(m => G.types.includes(m.type));
    const run = () => {
      const q = norm($("#dq").value), ty = $("#dt").value, g = $("#dg").value, v = $("#dv").value;
      const l = all.filter(m => (!ty || m.type === ty) && (!g || m.gov === g) && (!v || (m.varieties || []).concat(m.wanted || []).includes(v)) && (!q || norm([m.name, m.gov, m.city, m.country, m.about, ...(m.varieties || []), ...(m.wanted || [])].join(" ")).includes(q)));
      $("#dc").textContent = `${num(l.length)} ${t("عضو")}`;
      $("#dres").innerHTML = l.map(memberCard).join("") || empty("barhi", t("لا يوجد أعضاء بعد"), "", `<a href="#/join" class="btn big primary">${t("سجّل منشأتك")}</a>`);
    };
    ["dq", "dt", "dg", "dv"].forEach(id => $("#" + id).addEventListener(id === "dq" ? "input" : "change", run)); run();
  };
  R.member = async id => {
    if (!full() && id !== me()) return (location.hash = "#/market");
    const m = await db.cGet("members", id).catch(() => null);
    if (!m) return setView(back(t("الأعضاء")) + empty("barhi", isEN() ? "Not found" : "غير موجود"));
    const ty = TYPES[m.type] || {};
    const row = (k, v) => v ? `<div class="kv"><span>${k}</span><b>${v}</b></div>` : "";
    const ls = (await activeListings()).filter(l => l.uid === id);
    setView(`${back(typeName(m.type), "#/members/" + (ty.group || "producers"))}
      <div class="mprof card" style="--c:${ty.color}">
        <span class="mav big">${m.photo ? `<img src="${esc(m.photo)}" alt="">` : icon(ty.icon)}</span>
        <h1>${esc(m.name)} ${verified(m)}</h1><p>${esc(typeName(m.type))} • ${esc([m.gov, m.city, m.country].filter(Boolean).join("، "))}</p>
        ${m.verified ? `<span class="pill st-delivered">${icon("check")} ${t("عضو موثّق")}</span>` : `<span class="pill">${t("قيد التوثيق")}</span>`}
      </div>
      <div class="card kvs">
        ${row(m.nahiya ? (isEN() ? "District" : "القضاء") : t("موقع البستان (القضاء/الناحية)"), esc(m.district))}${row(t("مساحة البستان (دونم)"), m.area && num(m.area))}${row(t("عدد أشجار النخيل"), m.palms && num(m.palms))}
        ${row(t("الإنتاج السنوي (طن)"), m.annualProduction && num(m.annualProduction))}${row(t("الكمية المتاحة للبيع (طن)"), m.availableQty && num(m.availableQty))}${row(t("موسم الحصاد والتجهيز"), esc(m.season))}
        ${row(t("طبيعة النشاط"), esc((m.activity || []).join("، ")))}${row(t("الاحتياج الموسمي (طن)"), m.seasonalNeed && num(m.seasonalNeed))}${row(t("الاحتياج السنوي (طن)"), m.annualNeed && num(m.annualNeed))}
        ${row(t("الأسواق التي تعمل فيها"), esc(m.markets))}${row(t("الاختصاص الصناعي"), esc((m.specialty || []).join("، ")))}${row(t("أنواع المنتجات"), esc(m.products))}
        ${row(t("القدرة الإنتاجية السنوية (طن)"), m.capacity && num(m.capacity))}${row(t("المواصفات والكميات المطلوبة"), esc(m.specs))}${row(t("يقبل التعاقد والتوريد المسبق"), m.forward ? "✓" : "")}
        ${row(isEN() ? "Subdistrict" : "الناحية", esc(m.nahiya))}
        ${m.varCounts ? row(isEN() ? "Palms by variety" : "النخيل حسب النوع", esc(Object.entries(m.varCounts).map(([k, c]) => `${vName(k)}${c ? ": " + num(c) : ""}`).join("، "))) : ""}${row(isEN() ? "Other varieties" : "أصناف أخرى", esc(m.otherVarieties))}
        ${row(isEN() ? "Fertilisers" : "الأسمدة", m.fertilizer ? ({ natural: "طبيعية", chemical: "كيمياوية", both: "طبيعية وكيمياوية", none: "لا يستخدم" })[m.fertilizer] : "")}
        ${m.answers ? [["pesticides", "المبيدات الحشرية"], ["nets", "شبكة لتغليف عثق التمر"], ["dibs", "تصنيع الدبس"], ["waste", "فضلات التمور"], ["feedLab", "معمل أعلاف التمور"], ["paste", "منتج لعجينة التمر"], ["kernels", "يبيع نوى التمر"]].map(([k, l]) => k in m.answers ? row(l, m.answers[k] ? "نعم" : "لا") : "").join("") : ""}
      </div>
      ${(m.varieties || []).length ? `<div class="card"><h3>${t("الأصناف المنتجة")}</h3><div class="tagrow">${chips(m.varieties)}</div></div>` : ""}
      ${(m.wanted || []).length ? `<div class="card"><h3>${t("الأصناف المطلوبة")}</h3><div class="tagrow">${chips(m.wanted)}</div></div>` : ""}
      ${m.about ? `<div class="card"><h3>${t("نبذة")}</h3><p>${esc(m.about)}</p></div>` : ""}
      ${(m.photos || []).length ? `<div class="gallery">${m.photos.map(p => `<img src="${esc(p)}" alt="" loading="lazy">`).join("")}</div>` : ""}
      <section class="sec card" id="mrates"></section>
      <section class="sec"><div class="sec-h"><h2>${t("عروضه وطلباته")}</h2></div><div class="lgrid pad">${ls.map(listingCard).join("") || `<p class="muted">—</p>`}</div></section>
      ${""}${id !== me() ? `<div class="pad"><button class="btn big primary" data-act="contactMember" data-id="${esc(id)}">${icon("chat")}<span>${t("تواصل عبر رافديت")}</span></button></div>` : `<div class="pad"><a href="#/join" class="btn big ghost">${icon("edit")}<span>${t("تعديل")}</span></a></div>`}`, "market");
    const rs = (await db.cFind("ratings", "to", "==", id).catch(() => [])).sort((x, y) => y.at - x.at);
    const box = $("#mrates"); if (!box) return;
    if (!rs.length) { box.innerHTML = `<h3>${icon("star")} ${isEN() ? "Ratings" : "التقييمات"}</h3><p class="muted">${isEN() ? "No ratings yet. Ratings come only from completed or agreed deals." : "لا توجد تقييمات بعد. تأتي التقييمات من الصفقات المتفق عليها أو المنجزة فقط."}</p>`; return; }
    const avg = rs.reduce((a, r) => a + r.stars, 0) / rs.length;
    box.innerHTML = `<div class="row between"><h3>${icon("star")} ${isEN() ? "Ratings" : "التقييمات"}</h3><b class="ravg">${num(avg.toFixed(1))} ★ <small>(${num(rs.length)})</small></b></div>`
      + rs.slice(0, 10).map(r => `<div class="rev"><div class="row between"><b>${esc(r.fromName || "")}</b><span class="rstars">${"★".repeat(r.stars)}${"☆".repeat(5 - r.stars)}</span></div>${r.text ? `<p>${esc(r.text)}</p>` : ""}<small class="muted">${fmtDate(r.at)}</small></div>`).join("");
  };

  // ================= التسجيل =================
  R.join = async params => {
    if (!needGoogle()) return;
    await loadMember();
    const m = S.member || {}, step0 = m.type ? 2 : 1;
    const priv = me() ? (await db.cGet("private", me()).catch(() => null)) || {} : {};
    const next = params.get("next");
    if (step0 === 1 && !params.get("type")) {
      return setView(`${back(t("سجّل في رافديت"))}
        <div class="pad"><h2>${t("اختر نوع نشاطك")}</h2><p class="muted">${isEN() ? "One registration for your whole business. You can update it anytime." : "تسجيل واحد لمنشأتك كلها، ويمكنك تحديثه متى شئت."}</p></div>
        <div class="typegrid">${Object.entries(TYPES).map(([k, ty], i) => `<a href="#/join?type=${k}${next ? "&next=" + encodeURIComponent(next) : ""}" class="typecard card" style="--c:${ty.color};--i:${i}"><span class="cic">${icon(ty.icon)}</span><b>${tn(ty)}</b></a>`).join("")}</div>
        <div class="pad"><a href="#/agent?q=${encodeURIComponent(isEN() ? "register me" : "سجلني")}" class="btn ghost wide">${icon("bot")}<span>${isEN() ? "Let the agent help me" : "دع الوكيل يساعدني في التسجيل"}</span></a></div>`, "account");
    }
    const type = params.get("type") || m.type;
    const grp = TYPES[type].group;
    const f = (id, label, val = "", attrs = "") => `<label class="fld"><span>${label}</span><input id="${id}" value="${esc(val ?? "")}" ${attrs}></label>`;
    const n = (id, label, val) => f(id, label, val || "", 'type="number" inputmode="decimal" min="0"');
    const varSel = (name, cur) => checks(name, VARIETIES.map(v => v.ar), cur || [], x => vName(x));
    let photo = m.photo || "", photos = m.photos || [];
    const prod = grp === "producers", vc = m.varCounts || {};
    const yn = (id, label, cur) => `<div class="ynrow"><span>${label}</span><div class="seg two yn" id="${id}"><button type="button" data-v="1" class="${cur === true ? "on" : ""}">${isEN() ? "Yes" : "نعم"}</button><button type="button" data-v="0" class="${cur === false ? "on" : ""}">${isEN() ? "No" : "لا"}</button></div></div>`;
    const QS = [["jq1", "pesticides", isEN() ? "Do you use insecticides?" : "هل تستخدم المبيدات الحشرية؟"], ["jq2", "nets", isEN() ? "Do you use nets to wrap date bunches?" : "هل تستخدم شبكة لتغليف عثق التمر؟"],
      ["jq3", "dibs", isEN() ? "Do you make date syrup (dibs)?" : "هل تقوم بتصنيع الدبس؟"], ["jq4", "waste", isEN() ? "Do you have date waste?" : "هل لديكم فضلات التمور؟"],
      ["jq5", "feedLab", isEN() ? "Do you have a date-feed plant?" : "هل لديكم معمل أعلاف التمور؟"], ["jq6", "paste", isEN() ? "Do you produce date paste?" : "هل أنت منتج لعجينة التمر؟"],
      ["jq7", "kernels", isEN() ? "Do you sell date kernels?" : "هل تبيع نوى التمر؟"]];
    const FERT = [["natural", isEN() ? "Natural" : "طبيعية"], ["chemical", isEN() ? "Chemical" : "كيمياوية"], ["both", isEN() ? "Both" : "الاثنتان"], ["none", isEN() ? "None" : "لا أستخدم"]];
    setView(`${back(t("سجّل في رافديت"), "#/join")}
      <div class="card form" id="jf">
        <div class="jtype" style="--c:${TYPES[type].color}">${icon(TYPES[type].icon)}<b>${typeName(type)}</b>${m.type ? "" : `<a href="#/join">${t("تعديل")}</a>`}</div>
        <div class="imgpick"><div class="prev round" id="jph">${photo ? `<img src="${esc(photo)}">` : icon(TYPES[type].icon)}</div><label class="btn ghost">${icon("image")}<span>${isEN() ? "Logo / photo" : "شعار أو صورة"}</span><input type="file" accept="image/*" id="jphi" hidden></label></div>
        ${f("jn", prod ? (isEN() ? "Full name" : "الاسم الكامل") : t(grp === "producers" ? "اسم المنتج أو المنشأة" : grp === "factories" ? (isEN() ? "Factory name" : "اسم المصنع") : (isEN() ? "Trader or company name" : "اسم التاجر أو الشركة")), m.name)}
        <div class="row gap">${f("jco", t("الدولة"), m.country || "العراق")}<label class="fld"><span>${t("المحافظة")}</span><select id="jg"><option value="">—</option>${opt(GOVERNORATES, m.gov)}</select></label></div>
        ${f("jc", t("المدينة"), m.city)}
        ${prod ? `<div class="row gap">${f("jd", isEN() ? "District (qadha)" : "القضاء", m.district)}${f("jnh", isEN() ? "Subdistrict (nahiya)" : "الناحية", m.nahiya)}</div>
          <div class="row gap">${n("jar", t("مساحة البستان (دونم)"), m.area)}${n("jpa", t("عدد أشجار النخيل"), m.palms)}</div>
          <h4>${isEN() ? "Date varieties and number of palms of each" : "أنواع التمر وعدد النخيل من كل نوع"}</h4>
          <div class="vcounts">${VARIETIES.filter(v => v.ar !== "أصناف مشكّلة").map(v => `<label class="vc"><input type="checkbox" name="jvar" value="${esc(v.ar)}" ${(m.varieties || []).includes(v.ar) ? "checked" : ""}><span>${esc(vName(v.ar))}</span><input type="number" inputmode="numeric" min="0" class="vcn" data-v="${esc(v.ar)}" placeholder="${isEN() ? "count" : "العدد"}" value="${esc(vc[v.ar] || "")}"></label>`).join("")}</div>
          ${f("jvo", isEN() ? "Other varieties (name and count)" : "أصناف أخرى (الاسم والعدد)", m.otherVarieties)}
          <h4>${isEN() ? "Fertilisers you use" : "هل تستخدم الأسمدة الطبيعية أم الكيمياوية؟"}</h4>
          <div class="seg four yn" id="jfert">${FERT.map(([k, l]) => `<button type="button" data-v="${k}" class="${m.fertilizer === k ? "on" : ""}">${l}</button>`).join("")}</div>
          ${QS.map(([id, k, l]) => yn(id, l, m.answers?.[k])).join("")}
          <div class="row gap">${n("jap", t("الإنتاج السنوي (طن)"), m.annualProduction)}${n("jaq", t("الكمية المتاحة للبيع (طن)"), m.availableQty)}</div>
          ${f("jse", t("موسم الحصاد والتجهيز"), m.season, `placeholder="${isEN() ? "e.g. Aug–Oct" : "مثال: آب – تشرين الأول"}"`)}` : ""}
        ${grp === "traders" ? `<h4>${t("طبيعة النشاط")}</h4>${checks("jact", TRADER_ACTS, m.activity || [])}
          <h4>${t("الأصناف المطلوبة")}</h4>${varSel("jwant", m.wanted)}
          <div class="row gap">${n("jsn", t("الاحتياج الموسمي (طن)"), m.seasonalNeed)}${n("jan", t("الاحتياج السنوي (طن)"), m.annualNeed)}</div>
          ${f("jmk", t("الأسواق التي تعمل فيها"), m.markets, `placeholder="${isEN() ? "local, Gulf, Europe…" : "محلي، الخليج، أوروبا…"}"`)}` : ""}
        ${grp === "factories" ? `<h4>${t("الاختصاص الصناعي")}</h4>${checks("jsp", FACTORY_SPECS, m.specialty || [])}
          ${f("jpr", t("أنواع المنتجات"), m.products)}
          <div class="row gap">${n("jcap", t("القدرة الإنتاجية السنوية (طن)"), m.capacity)}${n("jan", t("الاحتياج السنوي (طن)"), m.annualNeed)}</div>
          <h4>${t("الأصناف المطلوبة")}</h4>${varSel("jwant", m.wanted)}
          <label class="fld"><span>${t("المواصفات والكميات المطلوبة")}</span><div class="withmic"><textarea id="jspc" rows="2">${esc(m.specs || "")}</textarea>${micBtn("jspc")}</div></label>
          <label class="switch"><span>${t("يقبل التعاقد والتوريد المسبق")}</span><input type="checkbox" id="jfw" ${m.forward ? "checked" : ""}><i></i></label>` : ""}
        <label class="fld"><span>${t("نبذة")}</span><div class="withmic"><textarea id="jab" rows="3">${esc(m.about || "")}</textarea>${micBtn("jab")}</div></label>
        ${grp !== "traders" ? `<h4>${prod ? (isEN() ? "Photos of your goods" : "صور البضاعة") : t("الصور")}</h4><div class="gallery edit" id="jgal">${photos.map((p, i) => `<span><img src="${esc(p)}"><button data-rmph="${i}">×</button></span>`).join("")}</div>
          <label class="btn ghost">${icon("image")}<span>${t("صور المحصول أو البستان")}</span><input type="file" accept="image/*" id="jgi" hidden multiple></label>` : ""}
        <div class="privbox"><h3>${icon("lock")} ${t("بيانات الاتصال (خاصة ومحمية)")}</h3>
          ${grp !== "traders" ? `<button type="button" class="btn ghost wide" id="jloc">${icon("map")}<span>${priv.lat ? (isEN() ? "Location saved ✓ — update" : "حُفظ الموقع ✓ — تحديث") : (isEN() ? "Set my exact location (private)" : (grp === "factories" ? "حدّد موقع المصنع الدقيق (خاص)" : "حدّد موقع البستان الدقيق (خاص)"))}</span></button>
          <small class="muted">${isEN() ? "Stand at the orchard or factory and tap. Only the platform owner sees it." : "قف في البستان أو المصنع واضغط. لا يراه إلا صاحب المنصة."}</small>` : ""}
          ${prod ? "" : f("jcn", t("اسم المسؤول"), priv.contactName || S.profile?.name || "")}
          <label class="fld"><span>${t("رقم الموبايل")}</span><input id="jph2" inputmode="tel" dir="ltr" value="${esc(priv.phone || S.profile?.phone || "")}"><small class="err" id="jpe"></small></label>
          ${f("jem", t("البريد الإلكتروني (اختياري)"), priv.email || "", 'type="email" dir="ltr"')}
          <label class="ck big"><input type="checkbox" id="jok" ${m.consentAt ? "checked" : ""}><span>${t("أوافق على سياسة الخصوصية: تُحفظ بيانات اتصالي في قاعدة محمية لا يطّلع عليها إلا صاحب المنصة ومن يفوّضه، ويجري التواصل التجاري عبر رافديت ووكيلها.")}</span></label>
        </div>
        <button class="btn big primary" id="jsave">${icon("check")}<span>${t("حفظ")}</span></button>
      </div>`, "account");
    $("#jphi").onchange = async e => { const fl = e.target.files[0]; if (!fl) return; photo = await compressImage(fl, 400); $("#jph").innerHTML = `<img src="${photo}">`; };
    let loc = priv.lat ? { lat: priv.lat, lng: priv.lng } : null;
    $("#jloc") && ($("#jloc").onclick = () => {
      if (!navigator.geolocation) return toast(isEN() ? "Location not supported" : "الجهاز لا يدعم تحديد الموقع", "err");
      $("#jloc span").textContent = isEN() ? "Locating…" : "جارٍ تحديد الموقع…";
      navigator.geolocation.getCurrentPosition(pos => { loc = { lat: +pos.coords.latitude.toFixed(5), lng: +pos.coords.longitude.toFixed(5) }; $("#jloc span").textContent = isEN() ? "Location set ✓" : "تم تحديد الموقع ✓"; vibrate(20); },
        () => { $("#jloc span").textContent = isEN() ? "Could not get location" : "تعذّر تحديد الموقع، اسمح للمتصفح بالوصول إليه"; }, { enableHighAccuracy: true, timeout: 15000 });
    });
    decorateMics($("#jf"));
    $$("#jf .seg.yn").forEach(sg => sg.onclick = e => { const b = e.target.closest("button"); if (!b) return; $$("button", sg).forEach(x => x.classList.toggle("on", x === b)); });
    $$("#jf .vcn").forEach(inp => inp.oninput = () => { const ck = inp.parentNode.querySelector("input[type=checkbox]"); if (+inp.value > 0) ck.checked = true; });
    const segV = id => $(`#${id} .on`)?.dataset.v ?? null;
    const drawGal = () => { const g = $("#jgal"); if (g) g.innerHTML = photos.map((p, i) => `<span><img src="${esc(p)}"><button data-rmph="${i}">×</button></span>`).join(""); };
    $("#jgi") && ($("#jgi").onchange = async e => { for (const fl of [...e.target.files].slice(0, 4 - photos.length)) photos.push(await compressImage(fl, 700)); drawGal(); });
    $("#jgal") && ($("#jgal").onclick = e => { const b = e.target.closest("[data-rmph]"); if (!b) return; e.preventDefault(); photos.splice(+b.dataset.rmph, 1); drawGal(); });
    $("#jsave").onclick = async () => {
      const name = $("#jn").value.trim(); if (name.length < 2) { toast(isEN() ? "Enter the name" : "اكتب الاسم", "err"); return $("#jn").focus(); }
      const pe = phoneError($("#jph2").value); const intl = $("#jco").value.trim() && !/عراق|iraq/i.test($("#jco").value);
      if (pe && !(intl && $("#jph2").value.replace(/\D/g, "").length >= 8)) { $("#jpe").textContent = pe; return $("#jph2").focus(); }
      const v = id => $("#" + id)?.value?.trim() ?? "";
      const nv = id => +($("#" + id)?.value || 0) || 0;
      let extra = {};
      if (prod) {
        const en = isEN(), bad = (msg, el) => { toast(msg, "err"); el?.scrollIntoView({ block: "center" }); };
        if (!v("jg")) return bad(en ? "Choose the province" : "اختر المحافظة", $("#jg"));
        if (!v("jd") || !v("jnh")) return bad(en ? "Enter the district and subdistrict" : "اكتب القضاء والناحية", $("#jd"));
        const varCounts = {}; $$("#jf .vcn").forEach(i => { const c = +i.value || 0; if (c > 0 || i.parentNode.querySelector("input[type=checkbox]").checked) varCounts[i.dataset.v] = c; });
        if (!Object.keys(varCounts).length && !v("jvo")) return bad(en ? "Choose your date varieties" : "اختر أنواع التمر", $(".vcounts"));
        if (!nv("jar")) return bad(en ? "Enter the orchard area" : "اكتب مساحة البستان", $("#jar"));
        const sum = Object.values(varCounts).reduce((a, x) => a + x, 0);
        if (!nv("jpa") && !sum) return bad(en ? "Enter the number of palms" : "اكتب عدد النخيل", $("#jpa"));
        const fertilizer = segV("jfert"); if (!fertilizer) return bad(en ? "Answer the fertiliser question" : "أجب عن سؤال الأسمدة", $("#jfert"));
        const answers = {}; for (const [id, k] of QS) { const a = segV(id); if (a === null) return bad(en ? "Please answer all the questions" : "أجب عن كل الأسئلة بنعم أو لا", $("#" + id)); answers[k] = a === "1"; }
        if (!photos.length) return bad(en ? "Add at least one photo of your goods" : "أضف صورة واحدة للبضاعة على الأقل", $("#jgi")?.parentNode);
        extra = { varCounts, otherVarieties: v("jvo"), fertilizer, answers, nahiya: v("jnh"), palms: nv("jpa") || sum, varieties: Object.keys(varCounts) };
      }
      if (!$("#jok").checked) return toast(isEN() ? "Please accept the privacy policy" : "وافق على سياسة الخصوصية أولًا", "err");
      const data = {
        type, name, country: v("jco"), gov: v("jg"), city: v("jc"), about: maskContacts(v("jab")), photo, photos: grp !== "traders" ? photos : [],
        district: v("jd"), area: nv("jar"), palms: nv("jpa"), varieties: getChecks("jvar"), annualProduction: nv("jap"), availableQty: nv("jaq"), season: v("jse"),
        activity: getChecks("jact"), wanted: getChecks("jwant"), seasonalNeed: nv("jsn"), annualNeed: nv("jan"), markets: v("jmk"),
        specialty: getChecks("jsp"), products: v("jpr"), capacity: nv("jcap"), specs: maskContacts(v("jspc")), forward: !!$("#jfw")?.checked,
        updatedAt: Date.now(), lang: lang(), ...extra
      };
      const b = $("#jsave"); b.disabled = true;
      try {
        const isNew = !S.member;
        if (isNew) Object.assign(data, { status: "active", verified: false, createdAt: Date.now(), consentAt: Date.now() });
        await db.cSet("members", me(), data, true);
        const ph = normPhone($("#jph2").value);
        await db.cSet("private", me(), { contactName: prod ? name : v("jcn"), address: [v("jg"), v("jd"), v("jnh")].filter(Boolean).join(" / "), phone: /^07/.test(ph) ? ph : $("#jph2").value.trim(), email: v("jem"), ...(loc || {}), updatedAt: Date.now() }, true);
        // الإحصائية العامة: البساتين والنخيل وأنواع التمور
        const was = TYPES[m.type]?.group === "producers" ? m : null, now = prod ? data : null;
        const has = (x, k) => (x && (x.varieties || []).includes(k) ? 1 : 0);
        const ks = new Set([...(was?.varieties || []), ...(now?.varieties || [])]);
        const dv = Object.fromEntries([...ks].map(k => [k, has(now, k) - has(was, k)]).filter(([, d]) => d));
        db.cInc("stats", "public", { orchards: (now ? 1 : 0) - (was ? 1 : 0), palms: (now?.palms || 0) - (was?.palms || 0), ...(Object.keys(dv).length ? { vars: dv } : {}) }).catch(() => {});
        await loadMember();
        toast(isNew ? (isEN() ? "Welcome to Rafdate!" : "أهلًا بك في رافديت!") : t("حُفظ")); if (isNew) confetti();
        location.hash = next ? "#" + next : "#/member/" + me();
      } catch (e) { console.error(e); toast(isEN() ? "Could not save" : "تعذّر الحفظ", "err"); b.disabled = false; }
    };
  };

  R.me = async sub => {
    if (sub !== "listings") return R.account();
    if (!(await needMember())) return;
    const l = (await db.cFind("listings", "uid", "==", me()).catch(() => [])).sort((a, b) => b.createdAt - a.createdAt);
    setView(`${back(t("عروضي وطلباتي"), "#/account")}<div class="qact"><a href="#/post?k=offer" class="btn primary">${icon("plus")}<span>${t("عرض بيع")}</span></a><a href="#/post?k=request" class="btn blue">${icon("plus")}<span>${t("طلب شراء")}</span></a></div>
      <div class="lgrid pad">${l.map(listingCard).join("") || empty("barhi", t("لا توجد عروض بعد"))}</div>`, "account");
  };

  // ================= المراسلات =================
  R.inbox = async () => {
    setView(`${back(t("الرسائل"))}<div class="tabs2"><a href="#/inbox" class="on">${icon("chat")}${t("المحادثات")}</a><a href="#/notifs">${icon("bell")}${t("الإشعارات")}</a></div><div class="pad" id="ib"><div class="skel"></div></div>`, "inbox");
    if (!me()) return ($("#ib").innerHTML = empty("gift", t("لا توجد محادثات بعد")));
    const l = (await db.cFind("threads", "participants", "array-contains", me()).catch(() => [])).sort((a, b) => b.lastAt - a.lastAt);
    $("#ib").innerHTML = l.map(th => { const o = th.participants.find(p => p !== me()); const u = (th.unread || {})[me()] || 0;
      return `<a href="#/t/${esc(th.id)}" class="trow card ${u ? "unread" : ""}"><span class="mav" style="--c:${TYPES[th.types?.[o]]?.color || "#082E57"}">${icon(TYPES[th.types?.[o]]?.icon || "user")}</span>
        <div><b>${esc(th.names?.[o] || "")}</b><small>${esc(th.subject)}</small><p>${esc(th.lastText || "")}</p></div><div class="tside"><small>${fmtDate(th.lastAt).split("،")[0]}</small>${u ? `<i class="ub">${num(u)}</i>` : ""}<span class="stage s-${th.stage}">${stageName(th.stage)}</span></div></a>`; }).join("")
      || empty("gift", t("لا توجد محادثات بعد"), isEN() ? "Contact a member or post an offer to start." : "تواصل مع عضو أو انشر عرضًا لتبدأ.", `<a href="#/market" class="btn big primary">${t("سوق التمور")}</a>`);
  };
  const STAGES = [["inquiry", "استفسار"], ["negotiation", "تفاوض"], ["agreed", "اتفاق مبدئي"], ["closed", "مغلقة"]];
  const stageName = s => t(STAGES.find(x => x[0] === s)?.[1] || "استفسار");

  let threadTimer;
  R.t = async (id, adminView = false) => {
    clearInterval(threadTimer);
    const th = await db.cGet("threads", id).catch(() => null);
    if (!th) return setView(back(t("الرسائل"), "#/inbox") + empty("gift", isEN() ? "Not found" : "غير موجودة"));
    const other = th.participants.find(p => p !== me()) || th.participants[1];
    const msgs = (await db.cFind(`threads/${id}/messages`).catch(() => [])).sort((a, b) => a.at - b.at);
    if (!adminView && (th.unread || {})[me()]) { const u = { ...th.unread, [me()]: 0 }; db.cPatch("threads", id, { unread: u }).catch(() => {}); }
    const who = m => m.from === "agent" ? `<span class="mfrom agent">${icon("bot")} ${t("وكيل رافديت")}</span>` : m.from === "admin" ? `<span class="mfrom admin">${icon("shield")} ${isEN() ? "Rafdate team" : "إدارة رافديت"}</span>` : adminView ? `<span class="mfrom">${esc(th.names?.[m.from] || "")}</span>` : "";
    const bubble = m => `<div class="msg ${m.from === me() || (m.by === me() && m.from === "agent") ? "out" : "in"} ${m.from === "agent" ? "ag" : ""} ${m.from === "admin" ? "adm" : ""}">${who(m)}
      ${m.quote ? `<div class="qbox">${icon("tag")}<b>${num(m.quote.price)} ${esc(m.quote.unit)}</b>${m.quote.qty ? `<small>${t("الكمية")}: ${num(m.quote.qty)} ${t(m.quote.uq || "طن")}</small>` : ""}</div>` : ""}
      ${m.text ? `<p>${esc(m.text)}</p>` : ""}<small>${fmtDate(m.at)}</small></div>`;
    const sIdx = STAGES.findIndex(s => s[0] === th.stage);
    setView(`${adminView ? `<button class="btn ghost small" data-act="back" data-href="#/admin/threads">${icon("back")}<span>${t("رجوع")}</span></button>` : back(esc(adminView ? th.subject : (th.names?.[other] || "")), "#/inbox")}
      <div class="thead card"><small>${esc(th.subject)}</small>${th.listingId ? `<a href="#/l/${esc(th.listingId)}">${isEN() ? "View listing" : "عرض المنشور"}</a>` : ""}
        <div class="stagebar">${STAGES.map((s, i) => `<span class="${i <= sIdx ? "on" : ""}">${t(s[1])}</span>`).join("")}</div></div>
      <div class="chat" id="chat">${msgs.map(bubble).join("") || `<p class="muted center">${t("أرقام الهواتف والبريد تُحجب تلقائيًا حمايةً للطرفين")}</p>`}</div>
      ${!adminView && th.stage !== "closed" ? `<div class="pad row gap wrap dealbtns">
        <button class="btn small blue" data-act="quote" data-thread="${esc(id)}" data-id="${esc(th.listingId)}">${icon("tag")}<span>${t("قدّم عرض سعر")}</span></button>
        ${th.stage !== "agreed" ? `<button class="btn small ghost" data-act="agree" data-id="${esc(id)}">${icon("check")}<span>${t("أوافق مبدئيًا")}${(th.agree || {})[me()] ? " ✓" : ""}</span></button>` : ""}
        ${th.stage === "agreed" ? `<button class="btn small ghost" data-act="dealSummary" data-id="${esc(id)}">${icon("info")}<span>${isEN() ? "Agreement summary" : "ملخص الاتفاق"}</span></button><button class="btn small ghost" data-act="closeDeal" data-id="${esc(id)}">${icon("box")}<span>${isEN() ? "Close the deal" : "إغلاق الصفقة"}</span></button>` : ""}</div>` : ""}
      ${!adminView && ["agreed", "closed"].includes(th.stage) ? `<div class="pad"><button class="btn small primary wide" data-act="rateParty" data-id="${esc(id)}">${icon("star")}<span>${isEN() ? "Rate the other party" : "قيّم الطرف الآخر"}</span></button></div>` : ""}
      <p class="hint pad">${icon("info")} ${t("رافديت ووكيلها لا يبرمان الصفقة ولا يلتزمان ماليًا؛ القرار النهائي للطرفين.")}</p>
      <div class="composer"><textarea id="mt" rows="1" placeholder="${t("اكتب رسالتك…")}"></textarea>${micBtn("mt")}<button class="iconbtn send" id="msend" aria-label="${t("إرسال")}">${icon("send")}</button></div>`, adminView ? "" : "inbox", { noNav: adminView, admin: adminView });
    const c = $("#chat"); c.scrollTop = c.scrollHeight; window.scrollTo(0, document.body.scrollHeight);
    $("#msend").onclick = async () => {
      const txt = $("#mt").value.trim(); if (!txt) return;
      $("#msend").disabled = true;
      if (adminView) { await db.cAdd(`threads/${id}/messages`, { from: "admin", by: me(), text: maskContacts(txt), at: Date.now() }); for (const p of th.participants) db.cAdd("notifs", { to: p, from: me(), at: Date.now(), read: false, link: "#/t/" + id, icon: "shield", text: `رسالة من إدارة رافديت: ${th.subject}` }).catch(() => {}); }
      else { const masked = await sendMsg(th, txt); if (masked) toast(t("أرقام الهواتف والبريد تُحجب تلقائيًا حمايةً للطرفين"), "err"); }
      R.t(id, adminView);
    };
    threadTimer = setInterval(async () => {
      if (!document.body.contains(c)) return clearInterval(threadTimer);
      const n = await db.cFind(`threads/${id}/messages`).catch(() => null);
      if (n && n.length !== msgs.length) R.t(id, adminView);
    }, 8000);
  };
  ACT.agree = async el => {
    const th = await db.cGet("threads", el.dataset.id);
    const agree = { ...(th.agree || {}), [me()]: true };
    const both = th.participants.every(p => agree[p]);
    await db.cPatch("threads", th.id, { agree, stage: both ? "agreed" : (th.stage === "inquiry" ? "negotiation" : th.stage) });
    await sendMsg(th, both ? "اتفق الطرفان مبدئيًا. سيتواصل فريق رافديت مع الطرفين لاستكمال الإجراءات." : "أبدى أحد الطرفين موافقته المبدئية، بانتظار موافقة الطرف الآخر.", { from: "agent" });
    if (both) confetti();
    R.t(th.id);
  };

  ACT.closeDeal = async el => {
    if (!(await ask(isEN() ? "Mark this deal as closed?" : "هل تمت الصفقة وتريد إغلاقها؟", t("إغلاق")))) return;
    const th = await db.cGet("threads", el.dataset.id);
    await db.cPatch("threads", th.id, { stage: "closed" });
    await sendMsg(th, "أُغلقت الصفقة. شكرًا لتعاملكم عبر رافديت، ويمكنكم الآن تقييم الطرف الآخر.", { from: "agent" });
    R.t(th.id);
  };
  ACT.dealSummary = async el => {
    const th = await db.cGet("threads", el.dataset.id);
    const ms = (await db.cFind(`threads/${th.id}/messages`).catch(() => [])).sort((a, b) => b.at - a.at);
    const q = ms.find(m => m.quote)?.quote;
    const l = th.listingId ? await db.cGet("listings", th.listingId).catch(() => null) : null;
    const [a, b] = th.participants;
    const w = sheet(`<div class="agreement" id="agr"><img src="icons/logo-full.webp" alt="" width="120"><h3>${isEN() ? "Preliminary agreement summary" : "ملخص اتفاق مبدئي"}</h3>
      <div class="kv"><span>${isEN() ? "Party 1" : "الطرف الأول"}</span><b>${esc(th.names?.[a])} — ${esc(typeName(th.types?.[a]))}</b></div>
      <div class="kv"><span>${isEN() ? "Party 2" : "الطرف الثاني"}</span><b>${esc(th.names?.[b])} — ${esc(typeName(th.types?.[b]))}</b></div>
      <div class="kv"><span>${t("المنتج")}</span><b>${esc(th.subject)}</b></div>
      ${q ? `<div class="kv"><span>${isEN() ? "Last quoted price" : "آخر سعر معروض"}</span><b>${num(q.price)} ${esc(q.unit)}</b></div>${q.qty ? `<div class="kv"><span>${t("الكمية")}</span><b>${num(q.qty)} ${t(q.uq || "طن")}</b></div>` : ""}` : ""}
      ${l ? `<div class="kv"><span>${t("نوع التعاقد")}</span><b>${t(CONTRACTS.find(c => c[0] === l.contract)?.[1] || "")}</b></div><div class="kv"><span>${t("موعد التوفر / التسليم")}</span><b>${esc(l.when || "—")}</b></div><div class="kv"><span>${t("المواصفات")}</span><b>${esc(l.specs || "—")}</b></div>` : ""}
      <div class="kv"><span>${isEN() ? "Date" : "التاريخ"}</span><b>${fmtDate(Date.now())}</b></div>
      <p class="hint">${t("رافديت ووكيلها لا يبرمان الصفقة ولا يلتزمان ماليًا؛ القرار النهائي للطرفين.")} ${isEN() ? "Rafdate's team will contact both parties to complete the procedures." : "سيتواصل فريق رافديت مع الطرفين لاستكمال الإجراءات."}</p></div>
      <button class="btn big primary" id="agp">${icon("download")}<span>${isEN() ? "Print / save PDF" : "طباعة أو حفظ PDF"}</span></button>`);
    $("#agp", w).onclick = () => { document.body.classList.add("print-agr"); window.print(); setTimeout(() => document.body.classList.remove("print-agr"), 500); };
  };
  ACT.rateParty = async el => {
    const th = await db.cGet("threads", el.dataset.id);
    const other = th.participants.find(p => p !== me());
    const prev = await db.cGet("ratings", `${th.id}_${me()}`).catch(() => null);
    let st = prev?.stars || 5;
    const w = sheet(`<h3 class="sheet-title">${isEN() ? "Rate" : "قيّم"} ${esc(th.names?.[other] || "")}</h3>
      <div class="rate-pick" id="rp">${[1, 2, 3, 4, 5].map(i => `<button data-v="${i}" class="${i <= st ? "on" : ""}">★</button>`).join("")}</div>
      <label class="fld"><span>${isEN() ? "Comment (quality, commitment, delivery)" : "تعليقك (الجودة، الالتزام، التسليم)"}</span><textarea id="rt" rows="3" maxlength="300">${esc(prev?.text || "")}</textarea></label>
      <button class="btn big primary" id="rs">${t("حفظ")}</button>`);
    $("#rp", w).onclick = e => { const b = e.target.closest("button"); if (!b) return; st = +b.dataset.v; $$("#rp button", w).forEach(x => x.classList.toggle("on", +x.dataset.v <= st)); };
    $("#rs", w).onclick = async () => {
      try {
        await db.cSet("ratings", `${th.id}_${me()}`, { from: me(), to: other, threadId: th.id, stars: st, text: maskContacts($("#rt", w).value.trim()).slice(0, 300), fromName: S.member?.name || "", at: Date.now() }, false);
        closeSheet(); toast(isEN() ? "Thank you for your rating" : "شكرًا على تقييمك");
      } catch (e) { console.error(e); toast(isEN() ? "Could not save" : "تعذّر الحفظ", "err"); }
    };
  };

  R.notifs = async () => {
    setView(`${back(t("الإشعارات"))}<div class="tabs2"><a href="#/inbox">${icon("chat")}${t("المحادثات")}</a><a href="#/notifs" class="on">${icon("bell")}${t("الإشعارات")}</a></div><div class="pad" id="nl"><div class="skel"></div></div>`, "inbox");
    const l = me() ? (await db.cFind("notifs", "to", "==", me()).catch(() => [])).sort((a, b) => b.at - a.at) : [];
    $("#nl").innerHTML = l.map(n => `<a href="${esc(n.link || "#/")}" class="nrow card ${n.read ? "" : "unread"}" data-nid="${esc(n.id)}">${icon(n.icon || "bell")}<div><p>${esc(n.text)}</p><small>${fmtDate(n.at)}</small></div></a>`).join("") || empty("gift", t("لا توجد إشعارات"));
    for (const n of l.filter(n => !n.read)) db.cPatch("notifs", n.id, { read: true }).catch(() => {});
    setTimeout(refreshBadges, 800);
  };

  // ================= الوكيل =================
  S.agentLog ||= [];
  const say = (who, html, extra = {}) => { S.agentLog.push({ who, html, ...extra }); drawAgent(); };
  function drawAgent() {
    const box = $("#alog"); if (!box) return;
    box.innerHTML = S.agentLog.map((m, i) => `<div class="msg ${m.who === "me" ? "out" : "in ag"}">${m.who === "me" ? "" : `<span class="mfrom agent">${icon("bot")} ${t("وكيل رافديت")}</span>`}<div>${m.html}</div>${m.who !== "me" && "speechSynthesis" in window ? `<button class="speak" data-act="speak" data-i="${i}">${icon("volume")} ${t("استمع")}</button>` : ""}</div>`).join("");
    box.scrollTop = box.scrollHeight; window.scrollTo(0, document.body.scrollHeight);
  }
  ACT.speak = el => {
    const div = document.createElement("div"); div.innerHTML = S.agentLog[+el.dataset.i].html;
    const u = new SpeechSynthesisUtterance(div.textContent.replace(/\s+/g, " ")); u.lang = isEN() ? "en-US" : "ar-SA"; speechSynthesis.cancel(); speechSynthesis.speak(u);
  };
  R.agent = async params => {
    setView(`<div class="agent-head"><button class="iconbtn" data-act="back" aria-label="${t("رجوع")}">${icon(isEN() ? "next" : "back")}</button>
      <span class="ag-ic big">${icon("bot")}</span><div><b>${t("وكيل رافديت")}</b><small>${isEN() ? "Matching • Messaging • Market" : "مطابقة • مراسلة • سوق"}</small></div></div>
      <div class="chat agent" id="alog"></div>
      <div class="chips pad" id="asug">${(isEN() ? ["I want to sell 20 tons of Barhi", "We need 50 tons of Zahdi for dibs", "Barhi prices", "Register my factory"] : ["أريد بيع ٢٠ طن برحي", "نحتاج ٥٠ طن زهدي لمعمل دبس", "أسعار الخستاوي", "سجّلني كمصنع", "أريد تصدير تمر إلى الخليج"]).map(s => `<button class="chip">${s}</button>`).join("")}</div>
      <div class="composer"><textarea id="aq" rows="1" placeholder="${t("اكتب أو تكلّم: ماذا تبيع؟ ماذا تحتاج؟")}"></textarea>${micBtn("aq")}<button class="iconbtn send" id="asend">${icon("send")}</button></div>`, "agent", { noNav: false });
    if (!S.agentLog.length) say("agent", isEN()
      ? `Hello! I'm the Rafdate agent. Tell me what you sell or what you need — variety, quantity, province — and I'll find matching parties and contact them for you <b>without revealing anyone's phone number</b>.`
      : `أهلًا بك! أنا وكيل رافديت. أخبرني ماذا تبيع أو ماذا تحتاج — الصنف والكمية والمحافظة — فأبحث لك عن الأطراف المناسبة وأتواصل معهم نيابةً عنك <b>دون كشف رقم أي طرف</b>.`);
    else drawAgent();
    const send = async txt => {
      txt = (txt || "").trim(); if (!txt) return;
      $("#aq").value = ""; say("me", esc(txt)); say("agent", `<span class="typing"><i></i><i></i><i></i></span>`);
      const reply = await agentReply(txt);
      S.agentLog.pop(); say("agent", reply.html, { data: reply.data });
    };
    $("#asend").onclick = () => send($("#aq").value);
    $("#aq").addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send($("#aq").value); } });
    $("#asug").onclick = e => { const b = e.target.closest(".chip"); if (b) send(b.textContent); };
    const q = params.get("q"); if (q) send(q);
  };

  async function agentReply(txt) {
    const ep = settings().agentEndpoint;
    const p = parseIntent(txt);
    const [ls, ms] = await Promise.all([activeListings(), activeMembers()]);
    if (ep) {
      try {
        const r = await fetch(ep, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lang: lang(), text: txt, parsed: p, member: S.member ? { type: S.member.type, gov: S.member.gov } : null }) });
        if (r.ok) { const j = await r.json(); if (j.reply) return { html: esc(j.reply).replace(/\n/g, "<br>") + renderHits(p, ls, ms) }; }
      } catch (e) { console.warn("agent endpoint", e); }
    }
    const what = `${p.cat ? cName(p.cat) : t("تمر")}${p.variety ? " " + vName(p.variety) : ""}${p.qty ? ` (${num(p.qty)} ${t(p.unit)})` : ""}${p.gov ? ` — ${p.gov}` : ""}`;
    if (S.agentReg) return regStep(txt);
    if (p.intent === "register" && false) { S.agentReg = { step: "type", data: {} }; return { html: (isEN() ? "Gladly, I'll register you step by step. What is your business type? (producer, agri company, trader, distributor, importer/exporter, factory)" : "بكل سرور، سأسجّلك خطوة بخطوة، ويمكنك الإجابة بالكتابة أو بالصوت.<br>ما نوع نشاطك؟ (منتج أو صاحب بستان، شركة زراعية، تاجر، مركز توزيع، مستورد أو مصدّر، مصنع)") + typeChips() }; }
    if (p.intent === "register") return { html: (isEN() ? "Gladly! Choose your business type and fill in your details once. Your phone and email stay private." : "بكل سرور! اختر نوع نشاطك واملأ بياناتك مرة واحدة، ويبقى رقمك وبريدك محميَّين.") + `<div class="agbtns"><a href="#/join" class="btn small primary">${icon("users")}<span>${t("سجّل الآن")}</span></a></div>` };
    if (p.intent === "greet") return { html: isEN() ? "Welcome! What would you like to sell or buy today?" : "أهلًا وسهلًا! ماذا تحب أن تبيع أو تشتري اليوم؟" };
    if (p.intent === "map") return { html: `<a href="#/map" class="btn small primary">${icon("map")}<span>${t("الخارطة الجغرافية لمناطق الإنتاج")}</span></a>` };
    if (p.intent === "price") return { html: priceSummary(p.variety, ls) };
    if (p.intent === "sell" || p.intent === "buy") {
      const sell = p.intent === "sell";
      let html = isEN() ? `Understood: you want to <b>${sell ? "sell" : "buy"}</b> ${esc(what)}.` : `فهمت: تريد <b>${sell ? "بيع" : "شراء"}</b> ${esc(what)}.`;
      if (!p.qty) html += isEN() ? " How much quantity?" : " كم الكمية تقريبًا؟";
      html += renderHits(p, ls, ms);
      const qs = new URLSearchParams({ k: sell ? "offer" : "request", variety: p.variety, qty: p.qty || "", unit: p.unit, cat: p.cat || "dates", gov: p.gov, scope: p.scope || "local" }).toString();
      html += `<div class="agbtns"><a href="#/post?${qs}" class="btn small primary">${icon("tag")}<span>${t("انشر هذا في السوق")}</span></a></div>`;
      return { html };
    }
    return { html: (isEN() ? "I can help you: sell or buy dates and their products, find producers, traders and factories, check market indicators, or register your business. Try: \"I need 30 tons of Zahdi\"." : "أستطيع مساعدتك في: بيع التمور ومنتجاتها أو شرائها، وإيجاد المنتجين والتجار والمصانع، ومعرفة مؤشرات السوق، وتسجيل منشأتك. جرّب أن تكتب: «أحتاج ٣٠ طن زهدي».") };
  }
  const typeChips = () => `<div class="agbtns">${Object.entries(TYPES).map(([k, v]) => `<button class="chip" data-act="agentQuick" data-q="${esc(tn(v))}">${esc(tn(v))}</button>`).join("")}</div>`;
  ACT.agentQuick = el => { const q = $("#aq"); if (q) { q.value = el.dataset.q; $("#asend").click(); } };
  // التسجيل بالحوار مع الوكيل
  async function regStep(txt) {
    const R0 = S.agentReg, d = R0.data, n = norm(digits(txt)), en = isEN();
    const ask = (h, extra = "") => ({ html: h + extra });
    if (/^(الغاء|إلغاء|توقف|cancel|stop)/.test(n)) { S.agentReg = null; return ask(en ? "Registration cancelled." : "أُلغي التسجيل، يمكنك البدء من جديد متى شئت."); }
    switch (R0.step) {
      case "type": {
        const map = [["مصنع", "factory"], ["معمل", "factory"], ["factory", "factory"], ["توزيع", "distributor"], ["distribut", "distributor"], ["مصدر", "exporter"], ["مستورد", "exporter"], ["تصدير", "exporter"], ["استيراد", "exporter"], ["export", "exporter"], ["import", "exporter"], ["شركه", "company"], ["مستثمر", "company"], ["company", "company"], ["investor", "company"], ["تاجر", "trader"], ["trader", "trader"], ["منتج", "producer"], ["بستان", "producer"], ["مزارع", "producer"], ["فلاح", "producer"], ["producer", "producer"], ["orchard", "producer"]];
        const hit = map.find(([w]) => n.includes(norm(w)));
        if (!hit) return ask(en ? "Please choose one of these types:" : "اختر نوعًا من هذه الأنواع من فضلك:", typeChips());
        d.type = hit[1]; R0.step = "name";
        return ask(en ? `Great — ${tn(TYPES[d.type])}. What is the name of your business?` : `ممتاز — ${tn(TYPES[d.type])}. ما اسم ${TYPES[d.type].group === "producers" ? "البستان أو المنشأة" : TYPES[d.type].group === "factories" ? "المصنع" : "المحل أو الشركة"}؟`);
      }
      case "name":
        if (txt.trim().length < 2) return ask(en ? "Please write the name." : "اكتب الاسم من فضلك.");
        d.name = maskContacts(txt.trim()).slice(0, 80); R0.step = "gov";
        return ask(en ? "Which province (or country if outside Iraq)?" : "في أي محافظة؟ (أو اكتب الدولة إن كنت خارج العراق)");
      case "gov": {
        const g = GOVERNORATES.find(x => n.includes(norm(x)));
        if (g) { d.gov = g; d.country = "العراق"; } else { d.country = txt.trim().slice(0, 40); d.gov = ""; }
        R0.step = "vars";
        const grp = TYPES[d.type].group;
        return ask(en ? `Which varieties do you ${grp === "producers" ? "produce" : "need"}? (e.g. Barhi, Zahdi — or say "none")` : `ما الأصناف التي ${grp === "producers" ? "تنتجها" : "تحتاجها"}؟ (مثل: برحي، زهدي، خستاوي — أو قل «لا يوجد»)`);
      }
      case "vars": {
        const vs = VARIETIES.filter(v => [v.ar, v.en, ...v.alt].some(w => n.includes(norm(w)))).map(v => v.ar);
        if (TYPES[d.type].group === "producers") d.varieties = vs; else d.wanted = vs;
        R0.step = "qty";
        const grp = TYPES[d.type].group;
        return ask((vs.length ? (en ? `Noted: ${vs.map(vName).join(", ")}. ` : `سجّلتُ: ${vs.join("، ")}. `) : "") + (en ? (grp === "producers" ? "Roughly how many tons do you produce per year?" : grp === "factories" ? "What is your annual capacity in tons?" : "How many tons do you need per year?") : (grp === "producers" ? "كم طنًا تنتج في السنة تقريبًا؟" : grp === "factories" ? "كم القدرة الإنتاجية السنوية بالطن؟" : "كم طنًا تحتاج في السنة تقريبًا؟")) + (en ? " (or \"skip\")" : " (أو قل «تخطَّ»)"));
      }
      case "qty": {
        const m = n.match(/\d+(?:[.,]\d+)?/); const q = m ? parseFloat(m[0].replace(",", ".")) : 0;
        const grp = TYPES[d.type].group;
        if (q) { if (grp === "producers") d.annualProduction = q; else if (grp === "factories") d.capacity = q; else d.annualNeed = q; }
        R0.step = "phone";
        return ask(en ? "What is your mobile number? It stays private: only the platform owner sees it." : "ما رقم موبايلك؟ يبقى خاصًا ومحميًا، لا يراه إلا صاحب المنصة.");
      }
      case "phone": {
        const raw = txt.trim(), e = phoneError(raw), intl = d.country && d.country !== "العراق";
        if (e && !(intl && raw.replace(/\D/g, "").length >= 8)) return ask((en ? "That number doesn't look right: " : "الرقم غير صحيح: ") + e);
        d.phone = e ? raw : normPhone(raw); R0.step = "consent";
        return ask(t("أوافق على سياسة الخصوصية: تُحفظ بيانات اتصالي في قاعدة محمية لا يطّلع عليها إلا صاحب المنصة ومن يفوّضه، ويجري التواصل التجاري عبر رافديت ووكيلها.") + "<br>" + (en ? "Do you agree? (yes / no)" : "هل توافق؟ (نعم / لا)"), `<div class="agbtns"><button class="chip" data-act="agentQuick" data-q="${en ? "yes" : "نعم"}">${en ? "Yes" : "نعم، أوافق"}</button></div>`);
      }
      case "consent": {
        if (!/^(نعم|اي|ايه|موافق|اوافق|yes|ok|agree)/.test(n)) { S.agentReg = null; return ask(en ? "Registration cancelled; nothing was saved." : "أُلغي التسجيل ولم يُحفظ شيء."); }
        try {
          const now = Date.now();
          await db.cSet("members", me(), { type: d.type, name: d.name, gov: d.gov || "", country: d.country || "العراق", city: "", varieties: d.varieties || [], wanted: d.wanted || [],
            annualProduction: d.annualProduction || 0, capacity: d.capacity || 0, annualNeed: d.annualNeed || 0, status: "active", verified: false, createdAt: now, updatedAt: now, consentAt: now, via: "agent", lang: lang() }, true);
          await db.cSet("private", me(), { phone: d.phone, contactName: "", updatedAt: now }, true);
          S.agentReg = null; await loadMember(); confetti();
          return ask(en ? `Welcome to Rafdate, <b>${esc(d.name)}</b>! Your registration is complete. You can add photos and more details anytime.` : `أهلًا بك في رافديت يا <b>${esc(d.name)}</b>! اكتمل تسجيلك، ويمكنك إضافة الصور والتفاصيل متى شئت.`,
            `<div class="agbtns"><a href="#/member/${esc(me())}" class="btn small primary">${icon("user")}<span>${t("عضويتي التجارية")}</span></a><a href="#/join" class="btn small ghost">${icon("edit")}<span>${isEN() ? "Add details" : "إكمال التفاصيل"}</span></a></div>`);
        } catch (e) { console.error(e); S.agentReg = null; return ask(en ? "Could not save, please try the registration form." : "تعذّر الحفظ، جرّب نموذج التسجيل.", `<div class="agbtns"><a href="#/join" class="btn small primary">${t("سجّل الآن")}</a></div>`); }
      }
    }
    S.agentReg = null; return ask("…");
  }
  function renderHits(p, ls, ms) {
    if (!(p.intent === "sell" || p.intent === "buy")) return "";
    const sell = p.intent === "sell";
    const hits = ls.filter(x => x.kind === (sell ? "request" : "offer") && x.uid !== me()).map(x => ({ x, s: scoreMatch(p, x) })).filter(o => o.s >= 35).sort((a, b) => b.s - a.s).slice(0, 5);
    const fit = sell ? ["trader", "distributor", "exporter", "factory"] : ["producer", "company"];
    const key = sell ? "wanted" : "varieties";
    const mem = ms.filter(m => m.id !== me() && fit.includes(m.type) && (!p.variety || (m[key] || []).includes(p.variety)) && (!p.gov || !sell || true)).slice(0, 5);
    S.agentPending = { p, listings: hits.map(h => h.x), members: mem };
    let h = "";
    if (hits.length) h += `<p>${isEN() ? `I found <b>${hits.length}</b> matching ${sell ? "purchase requests" : "sale offers"}:` : `وجدت <b>${num(hits.length)}</b> ${sell ? "طلب شراء مطابق" : "عرض بيع مطابق"}:`}</p><div class="agcards">${hits.map(o => listingCard(o.x)).join("")}</div>`;
    if (mem.length) h += `<p>${isEN() ? `And <b>${mem.length}</b> registered ${sell ? "buyers" : "suppliers"} who deal in this variety.` : `و<b>${num(mem.length)}</b> من ${sell ? "المشترين" : "الموردين"} المسجلين يتعاملون بهذا الصنف.`}</p>`;
    if ((hits.length || mem.length) && settings().agentAllowSend !== false && full()) h += `<div class="agbtns"><button class="btn small blue" data-act="agentSend">${icon("send")}<span>${t("أرسل عبر الوكيل")}</span></button></div><small class="muted">${t("بيانات اتصالك محمية")}</small>`;
    else h += `<p class="muted">${isEN() ? "No direct matches yet. Post it to the market and I'll notify matching parties as they join." : "لا توجد مطابقات مباشرة الآن. انشره في السوق وسأُبلغ الأطراف المناسبة حين ينضمون."}</p>`;
    return h;
  }
  ACT.agentSend = async () => {
    if (!(await needMember())) return;
    const pend = S.agentPending; if (!pend) return;
    const p = pend.p, sell = p.intent === "sell";
    const what = `${cName(p.cat || "dates")}${p.variety ? " " + p.variety : ""}${p.qty ? ` (${p.qty} ${p.unit})` : ""}`;
    const targets = new Map();
    pend.listings.forEach(l => targets.set(l.uid, l)); pend.members.forEach(m => !targets.has(m.id) && targets.set(m.id, null));
    let n = 0; const max = +settings().agentMaxContacts || 10;
    for (const [uid, l] of [...targets].slice(0, max)) {
      await openThread(uid, { listing: l, agent: true, intro: `مرحبًا، أنا وكيل رافديت. لدى أحد الأعضاء (${typeName(S.member.type)}${S.member.gov ? " — " + S.member.gov : ""}) ${sell ? "عرض بيع" : "طلب شراء"}: ${what}. هل ترغبون بالتفاوض؟ تبقى بيانات الاتصال محجوبة.` });
      n++;
    }
    say("agent", isEN() ? `Done — I contacted <b>${n}</b> parties on your behalf. Replies will reach you in Messages.` : `تمّ، تواصلتُ مع <b>${num(n)}</b> من الأطراف نيابةً عنك. ستصلك الردود في «الرسائل».`);
    refreshBadges();
  };

  // ================= مؤشرات السوق =================
  function priceSummary(variety, ls) {
    const rows = statsByVariety(ls).filter(r => !variety || r.v === variety);
    const ref = (settings().marketRef || []).filter(r => !variety || r.variety === variety);
    if (!rows.length && !ref.length) return t("لا توجد بيانات كافية بعد");
    return ref.map(r => `<p>${icon("chart")} <b>${esc(vName(r.variety))}</b>: ${num(r.min)} – ${num(r.max)} ${esc(r.unit || "د.ع/كغم")} <small class="muted">(${t("أسعار استرشادية")})</small></p>`).join("")
      + rows.map(r => `<p><b>${esc(vName(r.v))}</b>: ${num(r.offers)} ${t("عروض")} / ${num(r.reqs)} ${t("طلبات")}${r.avgOffer ? ` — ${t("متوسط سعر العروض")} ${num(r.avgOffer)} د.ع/كغم` : ""}</p>`).join("") + `<a href="#/prices" class="btn small ghost">${t("مؤشرات السوق والأسعار")}</a>`;
  }
  function statsByVariety(ls) {
    const by = {};
    for (const l of ls) {
      const v = l.variety || (isEN() ? "Unspecified" : "غير محدد");
      const r = by[v] ||= { v, offers: 0, reqs: 0, qo: 0, qr: 0, po: [], pr: [] };
      const q = tons(l);
      if (l.kind === "offer") { r.offers++; r.qo += q; } else { r.reqs++; r.qr += q; }
      if (l.price) { const kg = l.priceUnit === "د.ع/كغم" ? l.price : l.priceUnit === "د.ع/طن" ? l.price / 1000 : 0; if (kg) (l.kind === "offer" ? r.po : r.pr).push(kg); }
    }
    const avg = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : 0;
    return Object.values(by).map(r => ({ ...r, avgOffer: avg(r.po), avgReq: avg(r.pr) })).sort((a, b) => (b.offers + b.reqs) - (a.offers + a.reqs));
  }
  R.prices = async () => {
    setView(`${back(t("مؤشرات السوق والأسعار"))}<p class="hint mx">${icon("info")} ${t("المؤشرات محسوبة من العروض والطلبات المنشورة في رافديت، وهي استرشادية لا أسعار رسمية.")}</p><div id="pi"><div class="skel"></div></div>`, "market");
    const ls = await activeListings(); const rows = statsByVariety(ls); const ref = settings().marketRef || [];
    const tot = { o: ls.filter(l => l.kind === "offer").reduce((a, l) => a + tons(l), 0), r: ls.filter(l => l.kind === "request").reduce((a, l) => a + tons(l), 0) };
    $("#pi").innerHTML = `
      <div class="kpis"><div class="kpi">${icon("tag")}<b>${num(Math.round(tot.o))}</b><small>${t("الكمية المعروضة")} (${t("طن")})</small></div><div class="kpi">${icon("search")}<b>${num(Math.round(tot.r))}</b><small>${t("الكمية المطلوبة")} (${t("طن")})</small></div></div>
      ${ref.length ? `<div class="card"><h3>${icon("chart")} ${t("أسعار استرشادية")}</h3>${ref.map(r => `<div class="kv"><span>${esc(vName(r.variety))}</span><b>${num(r.min)} – ${num(r.max)} <small>${esc(r.unit || "د.ع/كغم")}</small></b></div>`).join("")}${settings().marketRefDate ? `<small class="muted">${esc(settings().marketRefDate)}</small>` : ""}</div>` : ""}
      ${rows.map((r, i) => { const mx = Math.max(r.qo, r.qr, 1); return `<div class="card pcardx" style="--i:${i}"><div class="row between"><h3>${esc(vName(r.v))}</h3><small>${num(r.offers)} ${t("عروض")} • ${num(r.reqs)} ${t("طلبات")}</small></div>
        <div class="sdbar"><span>${t("الكمية المعروضة")}</span><i class="o" style="--w:${(r.qo / mx) * 100}%"></i><b>${num(Math.round(r.qo))} ${t("طن")}</b></div>
        <div class="sdbar"><span>${t("الكمية المطلوبة")}</span><i class="r" style="--w:${(r.qr / mx) * 100}%"></i><b>${num(Math.round(r.qr))} ${t("طن")}</b></div>
        ${r.avgOffer || r.avgReq ? `<div class="row between sm">${r.avgOffer ? `<span>${t("متوسط سعر العروض")}: <b>${num(r.avgOffer)}</b> د.ع/كغم</span>` : ""}${r.avgReq ? `<span>${t("متوسط سعر الطلبات")}: <b>${num(r.avgReq)}</b> د.ع/كغم</span>` : ""}</div>` : ""}</div>`; }).join("")
      || (ref.length ? "" : empty("barhi", t("لا توجد بيانات كافية بعد")))}`;
  };

  // ================= الخارطة =================
  function loadLeaflet() {
    if (window.L) return Promise.resolve(window.L);
    return new Promise((res, rej) => {
      const css = document.createElement("link"); css.rel = "stylesheet"; css.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"; document.head.appendChild(css);
      const s = document.createElement("script"); s.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"; s.onload = () => res(window.L); s.onerror = rej; document.head.appendChild(s);
    });
  }
  R.map = async () => {
    if (!full()) return (location.hash = "#/market");
    setView(`${back(t("الخارطة الجغرافية لمناطق الإنتاج"))}<div class="mapbox card"><div id="lmap"></div></div>
      <div class="legend pad"><span><i class="lg p"></i>${t("منتجون")}</span><span><i class="lg o"></i>${t("عروض بيع")}</span><span><i class="lg f"></i>${t("المصانع والصناعات التحويلية")}</span></div>
      <p class="hint mx">${icon("shield")} ${isEN() ? "The map shows province-level totals only; exact orchard locations stay private." : "تعرض الخارطة مجاميع على مستوى المحافظة فقط، وتبقى مواقع البساتين الدقيقة خاصة."}</p><div class="pad" id="glist"></div>`, "market");
    const [ls, ms] = await Promise.all([activeListings(), activeMembers()]);
    const by = Object.fromEntries(GOVERNORATES.map(g => [g, { p: 0, o: 0, f: 0, palms: 0, vars: {} }]));
    ms.forEach(m => { const b = by[m.gov]; if (!b) return; if (TYPES[m.type]?.group === "producers") { b.p++; b.palms += m.palms || 0; (m.varieties || []).forEach(v => b.vars[v] = (b.vars[v] || 0) + 1); } if (m.type === "factory") b.f++; });
    ls.forEach(l => { const b = by[l.gov]; if (b && l.kind === "offer") { b.o++; if (l.variety) b.vars[l.variety] = (b.vars[l.variety] || 0) + 1; } });
    const top = b => Object.entries(b.vars).sort((a, c) => c[1] - a[1]).slice(0, 3).map(x => vName(x[0])).join("، ");
    $("#glist").innerHTML = Object.entries(by).filter(([, b]) => b.p || b.o || b.f).sort((a, b) => (b[1].p + b[1].o) - (a[1].p + a[1].o))
      .map(([g, b]) => `<a href="#/members/producers?gov=${encodeURIComponent(g)}" class="grow card"><b>${g}</b><span>${icon("leaf")} ${num(b.p)}</span><span>${icon("tag")} ${num(b.o)}</span><span>${icon("factory")} ${num(b.f)}</span><small>${esc(top(b))}</small></a>`).join("")
      || `<p class="muted">${t("لا توجد بيانات كافية بعد")}</p>`;
    try {
      const L = await loadLeaflet(); const el = $("#lmap"); if (!el) return;
      const map = L.map(el, { zoomControl: true, attributionControl: true }).setView([33.2, 43.9], 5.6);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 12, attribution: "© OpenStreetMap" }).addTo(map);
      for (const [g, b] of Object.entries(by)) {
        const ll = GOV_LL[g]; if (!ll) continue;
        const n = b.p + b.o + b.f;
        L.circleMarker(ll, { radius: 7 + Math.min(22, n * 2.5), color: "#082E57", weight: 2, fillColor: n ? "#3E7D1A" : "#0D8BE8", fillOpacity: n ? .6 : .25 }).addTo(map)
          .bindPopup(`<div dir="rtl" style="font-family:Cairo,sans-serif"><b>${g}</b><br>${t("منتجون")}: ${num(b.p)}<br>${t("عروض بيع")}: ${num(b.o)}<br>${tn(GROUPS.factories)}: ${num(b.f)}${b.palms ? `<br>${t("عدد أشجار النخيل")}: ${num(b.palms)}` : ""}${top(b) ? `<br>${esc(top(b))}` : ""}<br><a href="#/members/producers?gov=${encodeURIComponent(g)}">${t("المزيد")}</a></div>`);
      }
      setTimeout(() => map.invalidateSize(), 300);
    } catch (e) { const el = $("#lmap"); if (el) el.innerHTML = `<p class="muted pad">${isEN() ? "Map needs an internet connection." : "تحتاج الخارطة إلى اتصال بالإنترنت."}</p>`; }
  };

  // ================= الإدارة =================
  const csv = (rows) => rows.map(r => r.map(x => `"${String(x ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
  const download = (name, text) => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + text], { type: "text/csv;charset=utf-8" })); a.download = name; a.click(); };

  const origAdmin = R.admin;
  R.admin = async () => {
    if (!S.user?.isAdmin) { if (S.staffTabs?.length) location.hash = "#/admin/" + S.staffTabs[0]; else location.hash = "#/"; return; }
    await origAdmin();
    const body = $(".adm-body"); if (!body) return;
    const [ms, ls, th, rq] = await Promise.all([db.cFind("members").catch(() => []), db.cFind("listings").catch(() => []), db.cFind("threads").catch(() => []), db.cFind("contactRequests").catch(() => [])]);
    const pr = ms.filter(m => m.status === "active" && TYPES[m.type]?.group === "producers"), vars = {};
    pr.forEach(m => (m.varieties || []).forEach(v => (vars[v] = (vars[v] || 0) + 1)));
    ls.filter(l => l.ownerName || l.ownerType).forEach(l => db.cPatch("listings", l.id, { ownerName: "", ownerType: "" }).catch(() => {}));
    db.cSet("stats", "public", { orchards: pr.length, palms: pr.reduce((a, m) => a + (+m.palms || 0), 0), vars, purchases: rq.filter(r => r.status === "done").length, updatedAt: Date.now() }, false).catch(e => console.warn("stats", e));
    const box = document.createElement("div");
    box.innerHTML = `<div class="card platform-k"><h3>${icon("globe")} المنصة التجارية</h3><div class="kpis in">
      <a href="#/admin/requests" class="kpi warn">${icon("phone")}<b>${ar(rq.filter(r => (r.status || "new") === "new").length)}</b><small>طلب زائر جديد (رقم أو عنوان بائع)</small></a>
      <a href="#/admin/requests?s=done" class="kpi">${icon("bag")}<b>${ar(rq.filter(r => r.status === "done").length)}</b><small>صفقة تمّ فيها البيع</small></a>
      <a href="#/admin/newseller" class="kpi">${icon("plus")}<b>+</b><small>نشر عرض نيابةً عن بائع</small></a>
      <a href="#/admin/members" class="kpi">${icon("users")}<b>${ar(ms.length)}</b><small>عضو مسجّل (${ar(ms.filter(m => !m.verified).length)} بانتظار التوثيق)</small></a>
      <a href="#/admin/listings" class="kpi">${icon("tag")}<b>${ar(ls.filter(l => l.kind === "offer" && l.status === "active").length)}</b><small>عرض بيع نشط</small></a>
      <a href="#/admin/listings" class="kpi">${icon("search")}<b>${ar(ls.filter(l => l.kind === "request" && l.status === "active").length)}</b><small>طلب شراء نشط</small></a>
      <a href="#/admin/threads" class="kpi warn">${icon("chat")}<b>${ar(th.filter(x => x.stage === "agreed").length)}</b><small>صفقة باتفاق مبدئي تنتظر المتابعة</small></a></div></div>`;
    body.prepend(box);
  };
  R["admin/members"] = async () => {
    if (!can("members")) return (location.hash = "#/");
    K.admShell("members", `<div class="skel"></div>`);
    const [ms, pv] = await Promise.all([db.cFind("members"), can("contacts") ? db.cFind("private").catch(() => []) : Promise.resolve([])]);
    const P = Object.fromEntries(pv.map(p => [p.id, p]));
    K.admShell("members", `<div class="row gap pad wrap">${can("contacts") ? "" : `<p class="hint">${icon("lock")} لا تشمل صلاحيتك بيانات الاتصال.</p>`}<button class="btn small ghost" data-act="csvMembers">${icon("download")}<span>تصدير الأعضاء وبيانات الاتصال (CSV)</span></button></div>
      <div class="sinput mt">${icon("search")}<input id="ams" placeholder="بحث بالاسم أو الرقم أو المحافظة"></div>
      <div class="chips pad">${[["", "الكل"], ...Object.entries(TYPES).map(([k, v]) => [k, v.ar])].map(([k, n]) => `<button class="chip ${k ? "" : "on"}" data-ty="${k}">${n}</button>`).join("")}</div>
      <div id="aml">${ms.sort((a, b) => b.createdAt - a.createdAt).map(m => { const p = P[m.id] || {}; return `<div class="arow card" data-n="${esc([m.name, m.gov, p.phone, p.contactName, p.email].join(" "))}" data-ty="${m.type}">
        <span class="aimg" style="color:${TYPES[m.type]?.color}">${m.photo ? `<img src="${esc(m.photo)}">` : icon(TYPES[m.type]?.icon || "user")}</span>
        <div><b>${esc(m.name)} ${verified(m)}</b><small>${esc(TYPES[m.type]?.ar)} • ${esc(m.gov || m.country || "")}${m.status === "suspended" ? " • <b class='err'>موقوف</b>" : ""}</small>
        ${can("contacts") ? `<small class="priv">${icon("lock")} ${esc(p.contactName || "")} — <span dir="ltr">${esc(p.phone || "")}</span> ${esc(p.email || "")}${p.lat ? ` — <a href="https://maps.google.com/?q=${p.lat},${p.lng}" target="_blank" rel="noopener">الموقع</a>` : ""}</small>` : ""}</div>
        <div class="col"><a class="iconbtn" href="#/member/${esc(m.id)}">${icon("user")}</a>${p.phone ? `<a class="iconbtn" href="tel:${esc(p.phone)}">${icon("phone")}</a>` : ""}
        <button class="iconbtn ${m.verified ? "ok" : ""}" data-act="verifyMember" data-id="${esc(m.id)}" data-v="${m.verified ? 0 : 1}" title="توثيق">${icon("check")}</button>
        <button class="iconbtn danger" data-act="suspendMember" data-id="${esc(m.id)}" data-s="${m.status === "suspended" ? "active" : "suspended"}" title="إيقاف">${icon("x")}</button></div></div>`; }).join("") || `<p class="muted pad">لا يوجد أعضاء بعد.</p>`}</div>`);
    let ty = "";
    const f = () => { const q = $("#ams").value.trim(); $$("#aml .arow").forEach(r => r.hidden = (ty && r.dataset.ty !== ty) || (q && !r.dataset.n.includes(q))); };
    $("#ams").oninput = f; $$(".chips [data-ty]").forEach(b => b.onclick = () => { ty = b.dataset.ty; $$(".chips [data-ty]").forEach(x => x.classList.toggle("on", x === b)); f(); });
    S._csvMembers = () => download("rafdate-members.csv", csv([["الاسم", "النوع", "الدولة", "المحافظة", "المدينة", "المسؤول", "الموبايل", "البريد", "موثق", "الأصناف", "المطلوب", "الإحداثيات", "تاريخ التسجيل"],
      ...ms.map(m => { const p = P[m.id] || {}; return [m.name, TYPES[m.type]?.ar, m.country, m.gov, m.city, p.contactName, p.phone, p.email, m.verified ? "نعم" : "لا", (m.varieties || []).join("، "), (m.wanted || []).join("، "), p.lat ? p.lat + "," + p.lng : "", new Date(m.createdAt).toLocaleDateString("ar-IQ")]; })]));
  };
  ACT.csvMembers = () => S._csvMembers && S._csvMembers();
  ACT.verifyMember = async el => { await db.cPatch("members", el.dataset.id, { verified: el.dataset.v === "1" }); if (el.dataset.v === "1") db.cAdd("notifs", { to: el.dataset.id, from: me(), at: Date.now(), read: false, link: "#/member/" + el.dataset.id, icon: "check", text: "وثّقت إدارة رافديت عضويتك. أهلًا بك عضوًا موثّقًا." }).catch(() => {}); toast("تم التحديث"); R["admin/members"](); };
  ACT.suspendMember = async el => { if (el.dataset.s === "suspended" && !(await ask("إيقاف هذا العضو؟ تختفي صفحته من المنصة.", "إيقاف"))) return; await db.cPatch("members", el.dataset.id, { status: el.dataset.s }); toast("تم التحديث"); R["admin/members"](); };

  R["admin/listings"] = async () => {
    if (!can("listings")) return (location.hash = "#/");
    const [ls0, ms] = await Promise.all([db.cFind("listings"), db.cFind("members").catch(() => [])]);
    const MN = Object.fromEntries(ms.map(m => [m.id, m.name]));
    const ls = ls0.map(l => ({ ...l, ownerName: MN[l.uid] || l.ownerName || "" })).sort((a, b) => b.createdAt - a.createdAt);
    K.admShell("listings", `<div class="row gap pad wrap"><button class="btn small ghost" data-act="csvListings">${icon("download")}<span>تصدير العروض والطلبات (CSV)</span></button></div>
      ${ls.map(l => `<div class="arow card"><span class="aimg">${listingImg(l)}</span><div><b>${l.kind === "offer" ? "عرض" : "طلب"}: ${esc(cName(l.category))} ${esc(l.variety || "")} — ${ar(l.qty)} ${esc(l.unit)}</b>
        <small>${esc(l.ownerName)} • ${esc(l.gov || l.country || "")} • ${fmtDate(l.createdAt)}</small><span class="pill ${l.status === "active" ? "st-delivered" : "st-cancelled"}">${l.status === "active" ? "نشط" : l.status === "closed" ? "مغلق" : "مخفي"}</span></div>
        <div class="col"><a class="iconbtn" href="#/l/${esc(l.id)}">${icon("info")}</a><button class="iconbtn" data-act="toggleListing" data-id="${esc(l.id)}" data-s="${l.status === "active" ? "hidden" : "active"}">${icon(l.status === "active" ? "x" : "check")}</button><button class="iconbtn danger" data-act="adminDelListing" data-id="${esc(l.id)}">${icon("trash")}</button></div></div>`).join("") || `<p class="muted pad">لا توجد عروض أو طلبات بعد.</p>`}`);
    S._csvListings = () => download("rafdate-listings.csv", csv([["النوع", "الفئة", "الصنف", "الكمية", "الوحدة", "السعر", "وحدة السعر", "النطاق", "التعاقد", "المحافظة", "الدولة", "الناشر", "الحالة", "التاريخ"],
      ...ls.map(l => [l.kind === "offer" ? "عرض بيع" : "طلب شراء", cName(l.category), l.variety, l.qty, l.unit, l.price, l.priceUnit, l.scope, l.contract, l.gov, l.country, l.ownerName, l.status, new Date(l.createdAt).toLocaleDateString("ar-IQ")])]));
  };
  ACT.csvListings = () => S._csvListings && S._csvListings();
  ACT.toggleListing = async el => { await db.cPatch("listings", el.dataset.id, { status: el.dataset.s }); toast("تم التحديث"); R["admin/listings"](); };
  ACT.adminDelListing = async el => { if (await ask("حذف هذا المنشور نهائيًّا؟", "حذف")) { await db.cDel("listings", el.dataset.id); R["admin/listings"](); } };

  // ================= طلبات الزوار ومسار الصفقة =================
  const DEAL = [["new", "جديد", "st-new"], ["contacted", "تم التواصل", "st-confirmed"], ["agreed", "اتفاق مبدئي", "st-shipped"], ["done", "تمّ البيع", "st-delivered"], ["lost", "لم يتم", "st-cancelled"]];
  const dealOf = k => DEAL.find(d => d[0] === k) || DEAL[0];
  async function syncPurchases() {
    const rq = await db.cFind("contactRequests").catch(() => null); if (!rq) return;
    await db.cSet("stats", "public", { purchases: rq.filter(r => r.status === "done").length, updatedAt: Date.now() }, true).catch(() => {});
  }
  R["admin/requests"] = async params => {
    if (!(S.user?.isAdmin || can("contacts"))) return (location.hash = "#/");
    K.admShell("requests", `<div class="skel"></div>`);
    const f = params?.get?.("s") || "open";
    const [rq, pv, ms] = await Promise.all([db.cFind("contactRequests").catch(() => []), db.cFind("private").catch(() => []), db.cFind("members").catch(() => [])]);
    const P = Object.fromEntries(pv.map(p => [p.id, p])), M = Object.fromEntries(ms.map(m => [m.id, m]));
    const wa = ph => "964" + String(ph || "").replace(/\D/g, "").replace(/^0/, "");
    const open = r => ["new", "contacted", "agreed"].includes(r.status || "new");
    const l = rq.filter(r => f === "all" || (f === "open" ? open(r) : r.status === f)).sort((a, b) => b.at - a.at);
    const done = rq.filter(r => r.status === "done"), sum = k => done.reduce((a, r) => a + (+r.deal?.[k] || 0), 0);
    const cnt = k => rq.filter(r => (r.status || "new") === k).length;
    K.admShell("requests", `<p class="hint mx">${icon("shield")} يطلب الزائر رقم البائع أو عنوانه، فتظهر لك بيانات الطرفين لتتواصل معهما وتتابع الصفقة حتى البيع. لا يرى الزائر أي بيانات عن البائع.</p>
      ${"Notification" in window && Notification.permission !== "granted" ? `<button class="btn big ghost wide" data-act="enableNotif">${icon("bell")}<span>فعّل التنبيه الفوري بالطلبات الجديدة على هذا الجهاز</span></button>` : ""}
      <div class="kpis"><div class="kpi">${icon("bag")}<b>${ar(done.length)}</b><small>صفقة تمّ فيها البيع</small></div><div class="kpi">${icon("box")}<b>${ar(+sum("tons").toFixed(2))}</b><small>طن مُباع</small></div>
        <div class="kpi">${icon("tag")}<b>${ar(sum("value"))}</b><small>قيمة المبيعات (د.ع)</small></div><div class="kpi warn">${icon("chart")}<b>${ar(sum("commission"))}</b><small>عمولة رافديت (د.ع)</small></div></div>
      <div class="chips">${[["open", "مفتوحة", rq.filter(open).length], ...DEAL.map(([k, n]) => [k, n, cnt(k)]), ["all", "الكل", rq.length]].map(([k, n, c]) => `<a href="#/admin/requests?s=${k}" class="chip ${f === k ? "on" : ""}">${n} <small>${ar(c)}</small></a>`).join("")}</div>
      ${l.map(r => { const p = P[r.sellerUid] || {}, m = M[r.sellerUid] || {}, d = dealOf(r.status), dl = r.deal || {}; return `<div class="card reqcard" data-id="${esc(r.id)}">
        <div class="row between"><b>${r.what === "address" ? "طلب عنوان" : "طلب رقم"}: ${esc(r.item || "")}</b><span class="pill ${d[2]}">${d[1]}</span></div>
        <small class="muted">${fmtDate(r.at)} • <a href="#/l/${esc(r.listingId)}">العرض</a></small>
        <div class="kv"><span>المشتري</span><b>${esc(r.name)} — <span dir="ltr">${esc(r.phone)}</span></b></div>
        ${r.note ? `<p class="desc">${esc(r.note)}</p>` : ""}
        <div class="row gap wrap"><a class="btn small ghost" href="tel:${esc(r.phone)}">${icon("phone")}<span>اتصال بالمشتري</span></a><a class="btn small ghost" target="_blank" rel="noopener" href="https://wa.me/${wa(r.phone)}">${icon("whatsapp")}<span>واتساب المشتري</span></a></div>
        <div class="kv"><span>البائع</span><b>${esc(p.contactName || m.name || "—")}${p.phone ? ` — <span dir="ltr">${esc(p.phone)}</span>` : ""}</b></div>
        <div class="kv"><span>العنوان</span><b>${esc(p.address || [m.gov, m.district, m.nahiya].filter(Boolean).join(" / ") || "—")}</b></div>
        <div class="row gap wrap">${p.phone ? `<a class="btn small ghost" href="tel:${esc(p.phone)}">${icon("phone")}<span>اتصال بالبائع</span></a><a class="btn small ghost" target="_blank" rel="noopener" href="https://wa.me/${wa(p.phone)}">${icon("whatsapp")}<span>واتساب البائع</span></a>` : ""}${p.lat ? `<a class="btn small ghost" target="_blank" rel="noopener" href="https://maps.google.com/?q=${p.lat},${p.lng}">${icon("map")}<span>موقع البستان</span></a>` : ""}<a class="btn small ghost" href="#/member/${esc(r.sellerUid)}">${icon("user")}<span>ملف البائع</span></a></div>
        <div class="dealbox"><b>مرحلة الصفقة</b><div class="chips">${DEAL.map(([k, n]) => `<button class="chip ${(r.status || "new") === k ? "on" : ""}" data-act="dealStage" data-id="${esc(r.id)}" data-s="${k}">${n}</button>`).join("")}</div>
          <div class="row gap"><label class="fld"><span>الكمية المباعة (طن)</span><input class="dq" type="number" inputmode="decimal" min="0" value="${esc(dl.tons || "")}"></label><label class="fld"><span>قيمة الصفقة (د.ع)</span><input class="dv" type="number" inputmode="numeric" min="0" value="${esc(dl.value || "")}"></label></div>
          <div class="row gap"><label class="fld"><span>عمولة رافديت (د.ع)</span><input class="dc" type="number" inputmode="numeric" min="0" value="${esc(dl.commission || "")}"></label><label class="fld"><span>ملاحظة الإدارة</span><input class="dn" value="${esc(dl.note || "")}"></label></div>
          <button class="btn small primary" data-act="dealSave" data-id="${esc(r.id)}">${icon("check")}<span>حفظ تفاصيل الصفقة</span></button></div></div>`; }).join("") || `<p class="muted pad">لا توجد طلبات هنا.</p>`}`);
  };
  const reqReload = () => R["admin/requests"](new URLSearchParams(location.hash.split("?")[1] || ""));
  ACT.dealStage = async el => {
    const patch = { status: el.dataset.s, [`at_${el.dataset.s}`]: Date.now(), by: me() };
    if (el.dataset.s === "done") { const c = el.closest(".reqcard"); if (!(+$(".dq", c).value)) { toast("اكتب الكمية المباعة وقيمة الصفقة ثم اضغط «تمّ البيع»", "err"); return $(".dq", c).focus(); } patch.deal = dealFrom(c); }
    await db.cPatch("contactRequests", el.dataset.id, patch); await syncPurchases(); toast("تم التحديث: " + dealOf(el.dataset.s)[1]); reqReload();
  };
  const dealFrom = c => ({ tons: +$(".dq", c).value || 0, value: +$(".dv", c).value || 0, commission: +$(".dc", c).value || 0, note: $(".dn", c).value.trim().slice(0, 200) });
  ACT.dealSave = async el => { await db.cPatch("contactRequests", el.dataset.id, { deal: dealFrom(el.closest(".reqcard")) }); toast("حُفظت تفاصيل الصفقة"); reqReload(); };

  R["admin/threads"] = async () => {
    if (!can("threads")) return (location.hash = "#/");
    const th = (await db.cFind("threads")).sort((a, b) => (b.stage === "agreed") - (a.stage === "agreed") || b.lastAt - a.lastAt);
    K.admShell("threads", `<p class="hint mx">${icon("shield")} تطّلع الإدارة على كل المراسلات، ويمكنها الكتابة باسم «إدارة رافديت».</p>
      ${th.map(x => `<a href="#/admin/thread/${esc(x.id)}" class="trow card"><span class="mav">${icon("chat")}</span><div><b>${esc(Object.values(x.names || {}).join(" ⇄ "))}</b><small>${esc(x.subject)}</small><p>${esc(x.lastText || "")}</p></div><div class="tside"><small>${fmtDate(x.lastAt).split("،")[0]}</small><span class="stage s-${x.stage}">${stageName(x.stage)}</span></div></a>`).join("") || `<p class="muted pad">لا توجد مراسلات بعد.</p>`}`);
  };
  R["admin/thread"] = id => (can("threads") ? R.t(id, true) : (location.hash = "#/"));

  R["admin/reports"] = async () => {
    if (!can("reports")) return (location.hash = "#/");
    const [ms, ls, th] = await Promise.all([db.cFind("members"), db.cFind("listings"), db.cFind("threads")]);
    const cnt = (arr, f) => arr.reduce((a, x) => { const k = f(x); if (k) a[k] = (a[k] || 0) + 1; return a; }, {});
    const bars = (obj, color = "var(--rblue)") => { const e = Object.entries(obj).sort((a, b) => b[1] - a[1]); const mx = Math.max(1, ...e.map(x => x[1])); return e.map(([k, v]) => `<div class="hbar"><span>${esc(k)}</span><i style="--w:${(v / mx) * 100}%;background:${color}"></i><b>${ar(v)}</b></div>`).join("") || `<p class="muted">لا توجد بيانات بعد.</p>`; };
    const active = ls.filter(l => l.status === "active");
    const rows = statsByVariety(active);
    K.admShell("reports", `
      <div class="card"><h3>${icon("users")} الأعضاء حسب النوع</h3>${bars(cnt(ms, m => TYPES[m.type]?.ar))}</div>
      <div class="card"><h3>${icon("map")} الأعضاء حسب المحافظة</h3>${bars(cnt(ms, m => m.gov), "var(--palm)")}</div>
      <div class="card"><h3>${icon("chart")} العرض والطلب حسب الصنف (طن)</h3>${rows.map(r => { const mx = Math.max(r.qo, r.qr, 1); return `<div class="sdbar"><span>${esc(r.v)}</span><i class="o" style="--w:${(r.qo / mx) * 100}%"></i><b>${ar(Math.round(r.qo))}</b></div><div class="sdbar"><span></span><i class="r" style="--w:${(r.qr / mx) * 100}%"></i><b>${ar(Math.round(r.qr))}</b></div>`; }).join("") || `<p class="muted">لا توجد بيانات بعد.</p>`}<small class="muted">الأخضر معروض، والأزرق مطلوب.</small></div>
      <div class="card"><h3>${icon("leaf")} حجم الإنتاج المسجّل</h3><div class="kv"><span>مجموع أشجار النخيل</span><b>${ar(ms.reduce((a, m) => a + (m.palms || 0), 0))}</b></div><div class="kv"><span>الإنتاج السنوي المعلن (طن)</span><b>${ar(ms.reduce((a, m) => a + (m.annualProduction || 0), 0))}</b></div><div class="kv"><span>احتياج المصانع والتجار السنوي (طن)</span><b>${ar(ms.reduce((a, m) => a + (m.annualNeed || 0), 0))}</b></div></div>
      <div class="card"><h3>${icon("chat")} المراسلات والصفقات</h3>${bars(cnt(th, x => stageName(x.stage)), "var(--date)")}</div>`);
  };

  R["admin/agent"] = async () => {
    if (!S.user?.isAdmin) return (location.hash = "#/");
    const s = await db.getSettings();
    K.admShell("agent", `<div class="card form"><h3>${icon("settings")} إعدادات العرض للزوار</h3>
      <label class="switch"><span>إظهار الكمية والسعر والمحافظة للزوار (هوية البائع ورقمه وعنوانه تبقى مخفية دائمًا)</span><input type="checkbox" id="gdet" ${s.showDetails !== false ? "checked" : ""}><i></i></label>
      <label class="switch"><span>إظهار متجر التجزئة (السلة والمنتجات) للزوار</span><input type="checkbox" id="gshop" ${s.shopEnabled === true ? "checked" : ""}><i></i></label>
      <p class="hint">${icon("info")} أبقِ المتجر مخفيًّا حتى تضع فيه منتجات حقيقية بصور وأسعار حقيقية. رقم واتساب الإدارة الذي تصل عليه تنبيهات الطلبات يُضبط من تبويب «الإعدادات».</p></div>
      <div class="card form"><h3>${icon("bot")} صلاحيات وكيل رافديت</h3>
      <label class="switch"><span>المطابقة التلقائية وإشعار الأطراف عند كل نشر</span><input type="checkbox" id="ga" ${s.agentAutoMatch !== false ? "checked" : ""}><i></i></label>
      <label class="switch"><span>السماح للوكيل بمراسلة الأطراف نيابةً عن العضو</span><input type="checkbox" id="gs" ${s.agentAllowSend !== false ? "checked" : ""}><i></i></label>
      <label class="switch"><span>السماح للوكيل بتسجيل الأعضاء بالحوار</span><input type="checkbox" id="gr2" ${s.agentAllowRegister !== false ? "checked" : ""}><i></i></label>
      <label class="fld"><span>أقصى عدد من الأطراف يراسلهم الوكيل أو يُشعرهم في المرة الواحدة</span><input id="gm" type="number" min="1" max="50" value="${s.agentMaxContacts || 10}"></label>
      <p class="hint">${icon("lock")} حجب أرقام الهواتف والبريد والروابط في الرسائل والمنشورات مفعّل دائمًا، والوكيل لا يبرم صفقة ولا يلتزم ماليًا.</p>
      <label class="fld"><span>رابط خادم الذكاء الاصطناعي (اختياري)</span><input id="ge" dir="ltr" value="${esc(s.agentEndpoint || "")}" placeholder="https://…"><small class="muted">حين يُضاف يجيب الوكيل بنموذج لغوي، وتبقى المطابقة والحماية كما هي.</small></label>
      <h3>${icon("chart")} الأسعار الاسترشادية</h3><p class="muted">سطر لكل صنف: الصنف | أدنى سعر | أعلى سعر | الوحدة</p>
      <textarea id="gr" rows="6" dir="rtl" placeholder="برحي | 1500 | 2500 | د.ع/كغم">${esc((s.marketRef || []).map(r => [r.variety, r.min, r.max, r.unit].join(" | ")).join("\n"))}</textarea>
      <label class="fld"><span>تاريخ أو مصدر الأسعار</span><input id="gd" value="${esc(s.marketRefDate || "")}"></label>
      <button class="btn big primary" id="gsave">${icon("check")}<span>حفظ</span></button></div>`);
    $("#gsave").onclick = async () => {
      const ref = $("#gr").value.split("\n").map(x => x.split("|").map(y => y.trim())).filter(x => x[0] && x[1]).map(([variety, min, max, unit]) => ({ variety, min: +min || 0, max: +max || +min || 0, unit: unit || "د.ع/كغم" }));
      Object.assign(s, { showDetails: $("#gdet").checked, shopEnabled: $("#gshop").checked, agentAllowSend: $("#gs").checked, agentAllowRegister: $("#gr2").checked, agentMaxContacts: Math.max(1, Math.min(50, +$("#gm").value || 10)), agentAutoMatch: $("#ga").checked, agentEndpoint: $("#ge").value.trim(), marketRef: ref, marketRefDate: $("#gd").value.trim() });
      await db.saveSettings(s); S.settings = s; toast("حُفظت الإعدادات");
    };
  };

  // ================= الموظفون وصلاحياتهم =================
  const ROLES = [["members", "الأعضاء: عرضهم وتوثيقهم وإيقافهم"], ["contacts", "بيانات الاتصال الخاصة والمواقع"], ["listings", "العروض والطلبات"], ["threads", "المراسلات والصفقات"], ["reports", "التقارير والإحصاءات"]];
  const ROLE_TAB = { members: "members", contacts: "members", listings: "listings", threads: "threads", reports: "reports" };
  async function loadStaff() {
    S.staff = (me() && !S.user?.isAdmin) ? await db.cGet("staff", me()).catch(() => null) : null;
    S.staffTabs = S.staff?.active ? [...new Set([...(S.staff.roles || []).includes("contacts") ? ["requests"] : [], ...(S.staff.roles || []).map(r => ROLE_TAB[r])])] : [];
    return S.staff;
  }
  K.loadStaff = loadStaff;
  R["admin/staff"] = async () => {
    if (!S.user?.isAdmin) return (location.hash = "#/");
    const l = (await db.cFind("staff").catch(() => [])).sort((a, b) => b.at - a.at);
    K.admShell("staff", `<div class="card form"><h3>${icon("users")} إضافة موظف</h3>
      <p class="hint">${icon("info")} يفتح الموظف المنصة على جهازه، ثم «حسابي» ← «أنا موظف في رافديت»، فيظهر له رمز يرسله إليك لتلصقه هنا.</p>
      <label class="fld"><span>رمز الموظف</span><input id="sc" dir="ltr" placeholder="رمز من ٢٠ حرفًا تقريبًا"></label>
      <label class="fld"><span>اسم الموظف</span><input id="sn"></label>
      <h4>الصلاحيات</h4>${checks("srole", ROLES, ["members", "listings"], x => x[1])}
      <button class="btn big primary" id="sadd">${icon("plus")}<span>إضافة</span></button></div>
      ${l.map(x => `<div class="arow card"><span class="aimg">${icon("user")}</span><div><b>${esc(x.name)}</b><small>${(x.roles || []).map(r => ROLES.find(y => y[0] === r)?.[1].split(":")[0]).join("، ")}</small><small dir="ltr">${esc(x.id.slice(0, 10))}…</small>${x.active ? "" : `<span class="pill st-cancelled">موقوف</span>`}</div>
        <div class="col"><button class="iconbtn ${x.active ? "" : "ok"}" data-act="staffToggle" data-id="${esc(x.id)}" data-v="${x.active ? 0 : 1}">${icon(x.active ? "x" : "check")}</button><button class="iconbtn danger" data-act="staffDel" data-id="${esc(x.id)}">${icon("trash")}</button></div></div>`).join("") || `<p class="muted pad">لا يوجد موظفون بعد.</p>`}`);
    $("#sadd").onclick = async () => {
      const id = $("#sc").value.trim(), name = $("#sn").value.trim(), roles = getChecks("srole");
      if (id.length < 10 || !name || !roles.length) return toast("اكتب الرمز والاسم واختر صلاحية واحدة على الأقل", "err");
      await db.cSet("staff", id, { name, roles, active: true, at: Date.now(), by: me() }, false);
      toast("أُضيف الموظف"); R["admin/staff"]();
    };
  };
  ACT.staffToggle = async el => { await db.cPatch("staff", el.dataset.id, { active: el.dataset.v === "1" }); R["admin/staff"](); };
  ACT.staffDel = async el => { if (await ask("حذف هذا الموظف وسحب صلاحياته؟", t("حذف"))) { await db.cDel("staff", el.dataset.id); R["admin/staff"](); } };
  ACT.staffCode = () => {
    const code = me();
    const w = sheet(`<h3 class="sheet-title">${isEN() ? "Staff code" : "رمز الموظف"}</h3>
      <p>${isEN() ? "Send this code to the platform owner. Once they grant you permissions, the staff panel will appear in your account." : "أرسل هذا الرمز إلى صاحب المنصة، وحين يمنحك الصلاحيات تظهر لك «لوحة الموظف» في حسابك."}</p>
      <div class="codebox" dir="ltr">${esc(code || "—")}</div>
      <p class="hint">${icon("info")} ${isEN() ? "Use the same browser on this device; clearing its data changes the code." : "استعمل المتصفح نفسه على هذا الجهاز، فمسح بياناته يغيّر الرمز."}</p>
      <button class="btn big primary" id="ccopy">${icon("download")}<span>${isEN() ? "Copy" : "نسخ الرمز"}</span></button>`);
    $("#ccopy", w).onclick = () => { navigator.clipboard?.writeText(code); toast(isEN() ? "Copied" : "نُسخ الرمز"); };
  };

  // ================= تنبيهات الجهاز =================
  let lastUnread = -1;
  const origBadges = refreshBadges;
  K.refreshBadges = async () => {
    if (!me()) return;
    const [th, nf] = await Promise.all([db.cFind("threads", "participants", "array-contains", me()).catch(() => []), db.cFind("notifs", "to", "==", me()).catch(() => [])]);
    const unreadN = nf.filter(x => !x.read).sort((a, b) => b.at - a.at);
    const total = th.reduce((a, x) => a + ((x.unread || {})[me()] || 0), 0) + unreadN.length;
    $$(".msg-badge").forEach(b => { b.textContent = num(total); b.hidden = !total; });
    if (lastUnread >= 0 && total > lastUnread && "Notification" in window && Notification.permission === "granted" && document.visibilityState !== "visible") {
      const body = unreadN[0]?.text || (isEN() ? "You have a new message on Rafdate" : "لديك رسالة جديدة في رافديت");
      try { const reg = await navigator.serviceWorker?.ready; reg ? reg.showNotification("رافديت RAFDATE", { body, icon: "icons/icon-192.png", badge: "icons/icon-192.png", dir: "rtl", lang: "ar", tag: "rafdate" }) : new Notification("رافديت RAFDATE", { body, icon: "icons/icon-192.png" }); } catch {}
    }
    lastUnread = total;
    if (S.user?.isAdmin || can("contacts")) {
      const n = (await db.cFind("contactRequests", "status", "==", "new").catch(() => [])).length;
      $$(".adm-tabs a[href='#/admin/requests'] span").forEach(sp => { sp.textContent = "طلبات الزوار والصفقات" + (n ? ` (${ar(n)})` : ""); });
      if (lastReq >= 0 && n > lastReq) {
        toast(`وصل ${ar(n - lastReq)} طلب زائر جديد`, "ok"); vibrate([60, 40, 60]);
        if ("Notification" in window && Notification.permission === "granted") {
          try { const reg = await navigator.serviceWorker?.ready; const o = { body: "طلب جديد لرقم بائع أو عنوانه، افتح «طلبات الزوار».", icon: "icons/icon-192.png", dir: "rtl", lang: "ar", tag: "rafdate-req" }; reg ? reg.showNotification("رافديت — طلب زائر جديد", o) : new Notification("رافديت — طلب زائر جديد", o); } catch {}
        }
      }
      lastReq = n;
    }
  };
  let lastReq = -1;
  ACT.enableNotif = async () => {
    if (!("Notification" in window)) return toast(isEN() ? "This browser doesn't support notifications" : "هذا المتصفح لا يدعم التنبيهات", "err");
    const r = await Notification.requestPermission();
    toast(r === "granted" ? (isEN() ? "Notifications enabled on this device" : "فُعّلت التنبيهات على هذا الجهاز") : (isEN() ? "Notifications were not allowed" : "لم يُسمح بالتنبيهات"), r === "granted" ? "ok" : "err");
    R.account();
  };

  ["shop", "cats", "cat", "p", "cart", "checkout", "search", "favs", "seller", "seller/new", "orders", "order", "success"].forEach(k => {
    const f = R[k]; if (f) R[k] = (...a) => (shopOn() ? f(...a) : (location.hash = "#/market"));
  });
  ACT.closeSheet = () => closeSheet();

  // ================= النشر نيابةً عن بائع (بالهاتف) =================
  R["admin/newseller"] = async () => {
    if (!S.user?.isAdmin) return (location.hash = "#/");
    K.admShell("newseller", `<div class="skel"></div>`);
    const ms = (await db.cFind("members").catch(() => [])).filter(m => m.status !== "suspended").sort((a, b) => (a.name || "").localeCompare(b.name || "", "ar"));
    let image = "";
    K.admShell("newseller", `<div class="card form" id="nf"><h3>${icon("plus")} نشر عرض نيابةً عن بائع</h3>
      <p class="hint">${icon("info")} لأصحاب البساتين الذين يتصلون بالهاتف ولا يستخدمون التطبيق. يُحفظ البائع في الأعضاء موثّقًا، وتبقى بياناته خاصة بالإدارة.</p>
      <label class="fld"><span>البائع</span><select id="ns"><option value="">+ بائع جديد</option>${ms.map(m => `<option value="${esc(m.id)}">${esc(m.name)} — ${esc(m.gov || "")}</option>`).join("")}</select></label>
      <div id="nnew">
        <label class="fld"><span>الاسم الكامل</span><input id="nn"></label>
        <label class="fld"><span>رقم الموبايل</span><input id="np" inputmode="tel" dir="ltr" placeholder="07XX XXX XXXX"><small class="err" id="npe"></small></label>
        <div class="row gap"><label class="fld"><span>المحافظة</span><select id="ng"><option value="">—</option>${opt(GOVERNORATES, "")}</select></label><label class="fld"><span>القضاء</span><input id="nd"></label></div>
        <div class="row gap"><label class="fld"><span>الناحية</span><input id="nh"></label><label class="fld"><span>عدد النخيل</span><input id="npa" type="number" inputmode="numeric" min="0"></label></div>
      </div>
      <h4>العرض</h4>
      <div class="row gap"><label class="fld"><span>${t("الفئة")}</span><select id="nc">${opt(CATS.map(c => [c.id, c.ar]), "dates", x => x[1])}</select></label><label class="fld"><span>${t("الصنف")}</span><select id="nv"><option value="">—</option>${opt(VARIETIES.map(v => v.ar), "")}</select></label></div>
      <div class="row gap"><label class="fld"><span>${t("الكمية")}</span><input id="nq" type="number" inputmode="decimal" min="0"></label><label class="fld sm"><span>&nbsp;</span><select id="nu">${opt(["طن", "كغم"], "طن")}</select></label></div>
      <div class="row gap"><label class="fld"><span>${t("السعر")} (${t("اختياري")})</span><input id="npr" type="number" inputmode="decimal" min="0"></label><label class="fld sm"><span>&nbsp;</span><select id="npu">${opt(["د.ع/كغم", "د.ع/طن", "$/طن"], "د.ع/كغم")}</select></label></div>
      <label class="fld"><span>${t("موعد التوفر / التسليم")}</span><input id="nw"></label>
      <label class="fld"><span>${t("ملاحظات")}</span><textarea id="nx" rows="2"></textarea></label>
      <div class="imgpick"><div class="prev" id="nprev">${productArt("barhi", false)}</div><label class="btn ghost">${icon("image")}<span>صورة البضاعة (إلزامية)</span><input type="file" accept="image/*" id="nimg" hidden></label></div>
      <button class="btn big primary" id="nsave">${icon("check")}<span>حفظ ونشر</span></button></div>`);
    $("#ns").onchange = () => { $("#nnew").hidden = !!$("#ns").value; };
    $("#nimg").onchange = async e => { const f = e.target.files[0]; if (!f) return; image = await compressImage(f, 900); $("#nprev").innerHTML = `<img src="${image}">`; };
    $("#nsave").onclick = async () => {
      const v = id => $("#" + id).value.trim(), sel = v("ns"), now = Date.now();
      let uid = sel, gov = ms.find(m => m.id === sel)?.gov || "";
      if (!sel) {
        if (v("nn").length < 3) return toast("اكتب اسم البائع", "err");
        const pe = phoneError(v("np")); if (pe) { $("#npe").textContent = pe; return; }
        if (!v("ng")) return toast("اختر المحافظة", "err");
        gov = v("ng");
      }
      if (!v("nv") && $("#nc").value === "dates") return toast("اختر الصنف", "err");
      if (!+v("nq")) return toast("اكتب الكمية", "err");
      if (!image) return toast("أضف صورة البضاعة", "err");
      const b = $("#nsave"); b.disabled = true;
      try {
        if (!sel) {
          uid = "adm_" + now.toString(36) + Math.random().toString(36).slice(2, 6);
          await db.cSet("members", uid, { type: "producer", name: v("nn"), gov, district: v("nd"), nahiya: v("nh"), country: "العراق", palms: +v("npa") || 0, varieties: v("nv") ? [v("nv")] : [],
            status: "active", verified: true, via: "admin", createdAt: now, updatedAt: now, consentAt: now }, false);
          await db.cSet("private", uid, { contactName: v("nn"), phone: normPhone(v("np")), address: [gov, v("nd"), v("nh")].filter(Boolean).join(" / "), updatedAt: now }, false);
        }
        const l = await db.cAdd("listings", { kind: "offer", category: $("#nc").value, variety: v("nv"), qty: +v("nq"), unit: v("nu"), price: +v("npr") || 0, priceUnit: v("npu"),
          scope: "local", gov, country: "العراق", contract: "spot", when: v("nw"), specs: "", packaging: "", audience: [], notes: maskContacts(v("nx")), image,
          uid, ownerName: "", ownerType: "", status: "active", via: "admin", createdAt: now, updatedAt: now });
        toast("نُشر العرض"); confetti(); location.hash = "#/l/" + l.id;
      } catch (e) { console.error(e); toast("تعذّر الحفظ. تأكد من نشر قواعد قاعدة البيانات الجديدة.", "err"); b.disabled = false; }
    };
  };

  // ================= عن رافديت =================
  R.about = () => {
    const en = isEN();
    const li = arr => `<ul class="alist">${arr.map(x => `<li>${icon("check")}<span>${x}</span></li>`).join("")}</ul>`;
    setView(`${back(en ? "About Rafdate" : "عن رافديت")}
      <section class="bhero small"><img class="bh-emb" src="icons/logo-full.webp" alt="RAFDATE رافديت" width="220"><p class="bh-s">${t("المنصة التجارية الذكية للتمور وصناعاتها")}</p><div class="bh-bg"><i class="w1"></i><i class="w2"></i><i class="w3"></i></div></section>
      <div class="card"><h2>${en ? "The idea and the name" : "الفكرة وفلسفة الاسم"}</h2><p>${en ? "Rafdate is a digital trade platform specialised in dates and every industry built on them, working through a website and a mobile app powered by artificial intelligence. The name RAFDATE joins «Rafidain» (Mesopotamia) with DATE, expressing an Iraqi identity with a global trade vision." : "رافديت منصة تجارية رقمية متخصصة في قطاع التمور وجميع الصناعات المرتبطة بها، تعمل عبر موقع إلكتروني وتطبيق للهواتف الذكية مدعومين بتقنيات الذكاء الاصطناعي. ويجمع اسم RAFDATE بين «الرافدين» وكلمة DATE التي تعني التمر، تعبيرًا عن الهوية العراقية برؤية تجارية عالمية."}</p></div>
      <div class="card"><h2>${en ? "Who is it for?" : "لمن رافديت؟"}</h2>${li(en ? ["Orchard owners and date producers", "Investors and agricultural companies", "Wholesale and retail traders", "Importers and exporters", "Distribution companies and centers", "Sorting, packing, packaging and canning factories", "Date syrup, paste and sugar factories", "Food factories and date-derived industries"] : ["أصحاب البساتين ومنتجو التمور", "المستثمرون والشركات الزراعية", "تجار الجملة والمفرد", "المستوردون والمصدّرون", "شركات ومراكز التوزيع", "مصانع فرز التمور وتعبئتها وتغليفها وتعليبها", "مصانع الدبس وعجينة التمر وسكر التمر", "مصانع المنتجات الغذائية والصناعات المرتبطة بالتمور ومشتقاتها"])}</div>
      <div class="card"><h2>${en ? "Trade routes" : "المسارات التجارية"}</h2>${li(en ? ["Producer to wholesaler, retailer, distribution centers and factories", "Factory to traders and distributors", "Local suppliers to international importers", "Seasonal and annual contracts and forward supply"] : ["من المنتج إلى تاجر الجملة وتاجر المفرد ومراكز التوزيع والمصانع", "من المصنع إلى التجار والموزعين", "من الموردين المحليين إلى المستوردين الدوليين", "التعاقدات الموسمية والسنوية والتوريد المسبق"])}</div>
      <div class="card"><h2>${icon("bot")} ${t("وكيل رافديت للذكاء الاصطناعي")}</h2><p>${en ? "The agent is the digital intermediary between producers, traders and factories: it receives offers and requests, understands needs, matches supply and demand, routes requests to suitable parties without revealing contact details, organises and compares price quotes, follows negotiations and sends alerts. It never concludes deals or makes financial commitments without the parties' consent." : "الوكيل هو الوسيط الرقمي بين المنتجين والتجار والمصانع: يستقبل العروض والطلبات، ويفهم الاحتياجات، ويطابق العرض والطلب، ويحوّل الطلبات إلى الأطراف المناسبة دون كشف بيانات الاتصال، وينظّم عروض الأسعار ويقارنها، ويتابع المفاوضات ويرسل التنبيهات. ولا يبرم صفقة ولا يلتزم ماليًا دون موافقة الأطراف."}</p></div>
      <div class="card privacy">${icon("shield", "xl")}<div><h3>${t("بيانات اتصالك محمية")}</h3><p>${en ? "Phone numbers, emails and direct contact details are kept in a private, protected database available only to the platform owner and those they officially authorise, and are never shown in profiles, offers, conversations or search results." : "تُحفظ أرقام الهواتف وعناوين البريد وبيانات الاتصال المباشر في قاعدة خاصة ومحمية، لا يطّلع عليها إلا صاحب المنصة ومن يفوّضه رسميًا، ولا تظهر في الملفات التعريفية ولا العروض ولا المحادثات ولا نتائج البحث."}</p></div></div>
      <div class="card"><h2>${en ? "Roadmap" : "مراحل التنفيذ"}</h2><ol class="road">
        <li class="on"><b>${en ? "Phase 1 — Market & database" : "المرحلة الأولى: بناء السوق وقاعدة البيانات"}</b><span>${en ? "Registering producers, traders and factories, organising offers and requests, and running the agent for matching and communication." : "استقطاب المنتجين والتجار والمصانع وتسجيلهم، وتنظيم العروض والطلبات، وتشغيل الوكيل للمطابقة وإدارة التواصل."}</span></li>
        <li class="on"><b>${en ? "Phase 2 — Organising trade" : "المرحلة الثانية: تنظيم العمليات التجارية"}</b><span>${en ? "Verification, ratings, negotiations, price quotes, agreements and market indicators." : "التحقق والتقييم والمفاوضات وعروض الأسعار والاتفاقات ومؤشرات السوق."}</span></li>
        <li><b>${en ? "Phase 3 — Expansion & revenue" : "المرحلة الثالثة: التوسع التجاري وتحقيق الإيرادات"}</b><span>${en ? "Subscriptions, commissions, logistics, inspection and quality, storage, export and e-contracts." : "الاشتراكات والعمولات والخدمات اللوجستية والفحص والجودة والتخزين والتصدير والعقود الإلكترونية."}</span></li></ol></div>
      <div class="card"><h2>${en ? "Investment model" : "النموذج الاستثماري"}</h2><p>${en ? "Rafdate's value lies in building a specialised trade network and a broad, renewable database, and in managing the flow of trade opportunities in the dates sector. Future revenue: business subscriptions, deal commissions, promoted offers and ads, economic reports and information, supply and export services, and supporting logistics." : "تكمن قيمة رافديت في بناء شبكة تجارية متخصصة وقاعدة بيانات واسعة ومتجددة، وإدارة تدفق الفرص والطلبات التجارية في قطاع التمور. ومن مصادر إيراداتها المستقبلية: الاشتراكات التجارية، وعمولات الصفقات، وترويج العروض والإعلانات، والتقارير والمعلومات الاقتصادية، وخدمات التوريد والتصدير، والخدمات اللوجستية والتجارية المساندة."}</p></div>
      <div class="card vision"><h2>${en ? "Our vision" : "رؤيتنا"}</h2><p>${en ? "To become a leading global trade platform and the specialised digital reference for dates and their industries: the smart link between production, markets and factories, developing trade, widening markets and creating new economic and investment opportunities." : "أن تصبح رافديت منصة تجارية عالمية رائدة ومرجعًا رقميًا متخصصًا في قطاع التمور وصناعاتها، وحلقة الربط الذكية بين مصادر الإنتاج والأسواق والمصانع، بما يسهم في تطوير التجارة وتوسيع الأسواق وخلق فرص اقتصادية واستثمارية جديدة."}</p>
      <p class="bh-m">${t("من أرض الرافدين إلى أسواق العالم")}</p><p class="lat center">From Mesopotamia to Global Markets</p></div>
      <div class="qact"><a href="#/join" class="btn big primary">${icon("users")}<span>${t("سجّل منشأتك")}</span></a><a href="#/agent" class="btn big blue">${icon("bot")}<span>${t("الوكيل")}</span></a></div>`, "home");
  };
}
