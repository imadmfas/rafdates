import { initDB, db, DEMO, DEVICE_ID } from "./db.js?v=7";
import { STORE, ADMINS, GUEST_MODE } from "./config.js?v=7";
import { CATEGORIES, GOVERNORATES, ORDER_STATUSES, CANCELLED } from "./data.js?v=7";
import { icon, logo, productArt, desertScene } from "./art.js?v=7";
import { t, setLang, isEN } from "./i18n.js?v=7";
import { installB2B } from "./b2b.js?v=7";

// ================= أدوات عامة =================
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ar = n => Number(n || 0).toLocaleString("ar-IQ");
const money = n => `${ar(Math.round(n))} <small>${STORE.currency}</small>`;
const moneyTxt = n => `${ar(Math.round(n))} ${STORE.currency}`;
const round250 = n => Math.round(n / 250) * 250;
const unitPrice = (p, i = 0) => { const o = p.options?.[i] || p.options?.[0] || { price: 0 }; return round250(o.price * (1 - (p.offerPct || 0) / 100)); };
const vibrate = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch {} };
const fmtDate = t => new Date(t).toLocaleString("ar-IQ", { dateStyle: "medium", timeStyle: "short" });
const ls = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set: (k, v) => localStorage.setItem(k, JSON.stringify(v)) };
const catName = id => CATEGORIES.find(c => c.id === id)?.name || "";
const statusOf = id => ORDER_STATUSES.find(s => s.id === id) || CANCELLED;

export function normPhone(s) {
  s = String(s || "").replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[^\d+]/g, "");
  if (s.startsWith("+964")) s = "0" + s.slice(4); else if (s.startsWith("00964")) s = "0" + s.slice(5); else if (s.startsWith("964")) s = "0" + s.slice(3);
  return s;
}
export function phoneError(raw) {
  const p = normPhone(raw);
  if (!p) return "اكتب رقم الموبايل";
  if (!p.startsWith("07")) return "الرقم العراقي يبدأ بـ 07";
  if (p.length !== 11) return `الرقم يجب أن يكون ١١ رقمًا (كتبت ${ar(p.length)})`;
  if (!/^07[3-9]\d{8}$/.test(p)) return "بادئة الشبكة غير صحيحة (مثل 077 أو 078 أو 075)";
  const t = p.slice(3);
  if (/^(\d)\1+$/.test(t) || "0123456789".includes(t) || "9876543210".includes(t)) return "يبدو هذا رقمًا غير حقيقي";
  return "";
}

// ================= الحالة =================
const S = {
  user: null, profile: null, products: [], settings: null,
  cart: ls.get("rd_cart", []), favs: ls.get("rd_favs", []),
  prefs: ls.get("rd_prefs", { fs: 1, dark: false }), coupon: null, installEvt: null
};
const saveCart = () => { ls.set("rd_cart", S.cart); updateBadge(); };
const prodById = id => S.products.find(p => p.id === id);

function applyPrefs() {
  document.documentElement.dataset.fs = S.prefs.fs;
  document.documentElement.dataset.theme = S.prefs.dark ? "dark" : "light";
  setLang(S.prefs.lang || "ar");
  $('meta[name="theme-color"]').content = S.prefs.dark ? "#06182e" : "#082E57";
}

// ================= واجهات مساعدة =================
function toast(msg, type = "ok") {
  const t = document.createElement("div");
  t.className = "toast " + type;
  t.innerHTML = `${icon(type === "err" ? "info" : "check")}<span>${msg}</span>`;
  $("#toasts").appendChild(t);
  setTimeout(() => t.classList.add("out"), 2600);
  setTimeout(() => t.remove(), 3100);
}

function sheet(html, cls = "") {
  closeSheet();
  const w = document.createElement("div");
  w.className = "sheet-wrap";
  w.innerHTML = `<div class="sheet ${cls}" role="dialog"><div class="grab"></div>${html}</div>`;
  w.addEventListener("click", e => { if (e.target === w) closeSheet(); });
  document.body.appendChild(w);
  requestAnimationFrame(() => w.classList.add("open"));
  return w;
}
function closeSheet() { $$(".sheet-wrap").forEach(w => { w.classList.remove("open"); setTimeout(() => w.remove(), 300); }); }

function ask(msg, okTxt = "نعم") {
  return new Promise(res => {
    const w = sheet(`<h3 class="sheet-title">${msg}</h3><div class="row gap"><button class="btn big primary" id="yes">${okTxt}</button><button class="btn big ghost" id="no">تراجع</button></div>`);
    $("#yes", w).onclick = () => { closeSheet(); res(true); };
    $("#no", w).onclick = () => { closeSheet(); res(false); };
  });
}

function updateBadge() {
  const n = S.cart.reduce((a, c) => a + c.qty, 0);
  $$(".cart-badge").forEach(b => { b.textContent = ar(n); b.hidden = !n; b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); });
}

function flyToCart(fromEl) {
  const target = $(".nav .cart-btn") || $(".top .cart-btn");
  if (!fromEl || !target || !fromEl.animate) return;
  const a = fromEl.getBoundingClientRect(), b = target.getBoundingClientRect();
  const c = document.createElement("div");
  c.className = "fly"; c.innerHTML = icon("date");
  c.style.cssText = `left:${a.left + a.width / 2 - 22}px;top:${a.top + a.height / 2 - 22}px`;
  document.body.appendChild(c);
  c.animate([{ transform: "translate(0,0) scale(1)", opacity: 1 },
    { transform: `translate(${(b.left - a.left - a.width / 2 + b.width / 2) * .5}px,${(b.top - a.top) * .5 - 80}px) scale(1.3)`, opacity: 1 },
    { transform: `translate(${b.left - a.left - a.width / 2 + b.width / 2}px,${b.top - a.top - a.height / 2 + b.height / 2}px) scale(.3)`, opacity: .2 }],
    { duration: 750, easing: "cubic-bezier(.5,0,.3,1)" }).onfinish = () => c.remove();
}

function confetti() {
  const box = document.createElement("div"); box.className = "confetti";
  for (let i = 0; i < 36; i++) {
    const s = document.createElement("i");
    s.style.left = Math.random() * 100 + "%"; s.style.animationDelay = Math.random() * .8 + "s";
    s.style.animationDuration = 1.8 + Math.random() * 1.4 + "s"; s.style.setProperty("--r", (Math.random() * 720 - 360) + "deg");
    s.style.background = ["#8a4b1a", "#c8862a", "#2f6b3a", "#e3ad45", "#5e3010"][i % 5];
    box.appendChild(s);
  }
  document.body.appendChild(box); setTimeout(() => box.remove(), 4000);
}

const stars = (r, n) => n ? `<span class="stars" aria-label="التقييم ${r}">${icon("star", "fill")}<b>${ar(Number(r).toFixed(1))}</b><small>(${ar(n)})</small></span>` : `<span class="new-tag">جديد</span>`;
const pimg = p => p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy">` : productArt(p.art);

function productCard(p, i = 0) {
  const fav = S.favs.includes(p.id);
  const old = p.offerPct ? `<s>${ar(p.options[0].price)}</s>` : "";
  return `<article class="card pcard" style="--i:${i}">
    <a href="#/p/${esc(p.id)}" class="pimg">${pimg(p)}${p.offerPct ? `<span class="badge off">-${ar(p.offerPct)}٪</span>` : ""}${p.inStock === false ? `<span class="badge out">نفد</span>` : ""}</a>
    <button class="heart ${fav ? "on" : ""}" data-act="fav" data-id="${esc(p.id)}" aria-label="المفضلة">${icon("heart")}</button>
    <a href="#/p/${esc(p.id)}" class="pbody">
      <h3>${esc(p.name)}</h3>
      <div class="meta">${icon("map")}<span>${esc(p.origin || "")}</span></div>
      ${stars(p.rating, p.ratingCount)}
      <div class="price">${old}<b>${money(unitPrice(p))}</b><small class="per">/ ${esc(p.options[0].label)}</small></div>
    </a>
    <button class="btn add" data-act="quickAdd" data-id="${esc(p.id)}" ${p.inStock === false ? "disabled" : ""}>${icon("cart")}<span>أضف للسلة</span></button>
  </article>`;
}

const empty = (ic, t, sub = "", btn = "") => `<div class="empty">${productArt(ic === "cart" ? "zahdi" : ic, false)}<h2>${t}</h2><p>${sub}</p>${btn}</div>`;
const back = (title, href = "") => `<div class="pagehead"><button class="iconbtn" data-act="back" data-href="${href}" aria-label="رجوع">${icon("back")}</button><h1>${title}</h1></div>`;

// ================= الإطار =================
function shell() {
  $("#app").innerHTML = `
  <header class="top">
    <a href="#/" class="brand">${logo(46)}<span><b class="arw">رافـديت</b><small class="lat">RAFDATE</small></span></a>
    <button class="iconbtn langbtn" data-act="lang" aria-label="Language">${isEN() ? "ع" : "EN"}</button>
    <a href="#/notifs" class="iconbtn" aria-label="${t("الإشعارات")}">${icon("bell")}<span class="cart-badge msg-badge" hidden></span></a>
    ${K.shopOn?.() ? `<a href="#/cart" class="iconbtn cart-btn" aria-label="السلة">${icon("cart")}<span class="cart-badge" hidden></span></a>` : ""}
  </header>
  ${DEMO ? `<div class="demo-bar">${icon("info")} وضع تجريبي: البيانات محفوظة في هذا الجهاز فقط حتى ربط Firebase</div>` : ""}
  <main id="view"></main>
  <nav class="nav">
    <a href="#/" data-tab="home">${icon("home")}<span>${t("الرئيسية")}</span></a>
    <a href="#/market" data-tab="market">${icon("grid")}<span>${t("السوق")}</span></a>
    <a href="#/agent" data-tab="agent" class="nav-agent"><span class="nag">${icon("bot")}</span><span>${t("الوكيل")}</span></a>
    <a href="#/inbox" data-tab="inbox">${icon("chat")}<span>${t("الرسائل")}</span><span class="cart-badge msg-badge" hidden></span></a>
    <a href="#/account" data-tab="account">${icon("user")}<span>${t("حسابي")}</span></a>
  </nav>`;
  updateBadge();
}

function setView(html, tab = "", opts = {}) {
  const v = $("#view");
  document.body.classList.toggle("no-nav", !!opts.noNav);
  document.body.classList.toggle("admin-mode", !!opts.admin);
  v.classList.remove("page-in"); v.innerHTML = html; void v.offsetWidth; v.classList.add("page-in");
  $$(".nav a").forEach(a => a.classList.toggle("on", a.dataset.tab === tab));
  if (!opts.keepScroll) window.scrollTo(0, 0);
}

// ================= الدخول =================
function welcome() {
  document.body.classList.add("no-nav");
  const err = sessionStorage.getItem("rd_admin_err"); sessionStorage.removeItem("rd_admin_err");
  $("#app").innerHTML = `
  <section class="welcome">
    <div class="wscene">${desertScene()}</div>
    <div class="wcard">
      <div class="wlogo">${logo(96)}</div>
      <h1>${STORE.name}</h1>
      <p class="lead">${STORE.tagline}<br><small>تمور العراق من البستان إلى بيتك</small></p>
      <button class="btn big google" data-act="google">${icon("google")}<span>الدخول بحساب غوغل</span></button>
      <ul class="perks">
        <li>${icon("truck")}<span>توصيل لكل المحافظات</span></li>
        <li>${icon("bag")}<span>الدفع عند الاستلام</span></li>
        <li>${icon("leaf")}<span>تمور طازجة منتقاة</span></li>
      </ul>
      <p class="fine">بالدخول توافق على <a href="#" data-act="terms">شروط الاستخدام والخصوصية</a></p>
    </div>
    <button class="admin-key" data-act="adminLogin" aria-label="دخول المدير">${icon("shield")}<span>المدير</span></button>
  </section>`;
  if (err) toast(err, "err");
}

function adminLoginSheet() {
  const w = sheet(`
    <div class="sheet-head">${icon("shield", "xl")}<h3 class="sheet-title">دخول الإدارة</h3></div>
    <label class="fld"><span>اسم الحساب</span><select id="ak">${ADMINS.map(a => `<option value="${a.key}">${a.name} (${a.key})</option>`).join("")}</select></label>
    <label class="fld"><span>كلمة المرور</span><input id="ap" type="password" autocomplete="current-password" dir="ltr"></label>
    <p class="hint">${icon("info")} كل حساب إدارة يعمل على جهازين فقط.</p>
    <button class="btn big primary" id="ago">دخول</button>`);
  $("#ago", w).onclick = async () => {
    const b = $("#ago", w); b.disabled = true; b.textContent = "جارٍ التحقق…";
    try { await db.adminLogin($("#ak", w).value, $("#ap", w).value); closeSheet(); location.hash = "#/admin"; }
    catch (e) { toast(e.message, "err"); b.disabled = false; b.textContent = "دخول"; }
  };
}

function phoneGate() {
  document.body.classList.add("no-nav");
  const p = S.profile || {};
  $("#app").innerHTML = `
  <section class="gate">
    <div class="gate-top">${logo(70)}<h1>أهلًا بك في ${STORE.name}</h1><p>خطوة أخيرة: رقم موبايلك ليتواصل معك فريق رافديت. يبقى رقمك محفوظًا لدى الإدارة وحدها.</p></div>
    <div class="card form">
      <label class="fld"><span>الاسم الكامل</span><input id="gn" value="${esc(p.name || S.user.name)}" autocomplete="name"></label>
      <label class="fld"><span>رقم الموبايل العراقي</span>
        <div class="phone-in"><input id="gp" inputmode="tel" dir="ltr" placeholder="07XX XXX XXXX" value="${esc(p.phone || "")}" maxlength="16" autocomplete="tel"><span class="pi-ic">${icon("phone")}</span></div>
        <small class="err" id="gerr"></small></label>
      <label class="fld"><span>المحافظة</span><select id="gg">${GOVERNORATES.map(g => `<option ${p.gov === g ? "selected" : ""}>${g}</option>`).join("")}</select></label>
      <button class="btn big primary" id="gsave">${icon("check")}<span>حفظ ومتابعة</span></button>
      <button class="btn ghost" data-act="logout">الخروج من الحساب</button>
    </div>
  </section>`;
  const inp = $("#gp");
  inp.addEventListener("input", () => { const e = phoneError(inp.value); $("#gerr").textContent = inp.value.length > 3 ? e : ""; inp.classList.toggle("ok", !e); });
  $("#gsave").onclick = async () => {
    const e = phoneError(inp.value); if (e) { $("#gerr").textContent = e; inp.focus(); vibrate([40, 40, 40]); return; }
    const name = $("#gn").value.trim(); if (name.length < 3) return toast("اكتب اسمك الكامل", "err");
    S.profile = await db.saveUser(S.user.uid, { name, phone: normPhone(inp.value), gov: $("#gg").value, email: S.user.email, photo: S.user.photo || "", createdAt: p.createdAt || Date.now(), sellerStatus: p.sellerStatus || "none", favs: S.favs });
    toast("تم الحفظ، أهلًا بك"); shell(); route();
  };
}

// ================= الصفحات =================
const R = {};

R.shop = () => {
  const st = S.settings, P = S.products.filter(p => p.inStock !== false);
  const featured = P.filter(p => p.featured), offers = P.filter(p => p.offerPct > 0);
  const top = [...P].sort((a, b) => (b.sold || 0) - (a.sold || 0)).slice(0, 8);
  const newest = [...P].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 8);
  const hour = new Date().getHours();
  const greet = hour < 12 ? "صباح الخير" : hour < 18 ? "مساء النور" : "مساء الخير";
  setView(`
  ${back(t("منتجات التمور ومشتقاتها"), "#/")}
  <div class="announce"><div class="marq">${esc(st.announcement)} ✦ ${esc(st.announcement)} ✦</div></div>
  <section class="hello"><h2>${greet}${S.user.isGuest && !S.profile?.name ? "، أهلًا بك" : "، " + esc((S.profile?.name || S.user.name || "").split(" ")[0])}</h2><p>شنو تحب تطلب اليوم؟</p></section>
  <a href="#/search" class="searchbar">${icon("search")}<span>ابحث: برحي، خستاوي، دبس…</span>${icon("mic")}</a>
  <section class="hero">
    <div class="slides" id="slides">${st.banners.map((b, i) => `
      <a href="${esc(b.link)}" class="slide s${i}">
        <div class="stxt"><h3>${esc(b.title)}</h3><p>${esc(b.sub)}</p><span class="btn small light">${esc(b.cta)}</span></div>
        <div class="sart">${productArt(b.art, false)}</div>
      </a>`).join("")}</div>
    <div class="dots">${st.banners.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("")}</div>
  </section>
  <section class="sec"><div class="sec-h"><h2>الأقسام</h2><a href="#/cats">الكل</a></div>
    <div class="cats">${CATEGORIES.map((c, i) => `<a href="#/cat/${c.id}" class="cat" style="--c:${c.color};--i:${i}"><span class="cic">${icon(c.icon)}</span><b>${c.name}</b></a>`).join("")}</div></section>
  ${offers.length ? `<section class="sec flash"><div class="sec-h"><h2>${icon("fire")} عروض اليوم</h2><span class="count" data-countdown></span></div>
    <div class="hscroll">${offers.map(productCard).join("")}</div></section>` : ""}
  <section class="sec"><div class="sec-h"><h2>مختارات رافديت</h2><a href="#/search?f=featured">المزيد</a></div><div class="grid">${featured.slice(0, 6).map(productCard).join("")}</div></section>
  <section class="trust">
    <div>${icon("truck", "xl")}<b>توصيل سريع</b><small>لكل محافظات العراق</small></div>
    <div>${icon("bag", "xl")}<b>ادفع عند الاستلام</b><small>افحص طلبك أولًا</small></div>
    <div>${icon("shield", "xl")}<b>جودة مضمونة</b><small>استبدال إن لم يعجبك</small></div>
  </section>
  <section class="sec"><div class="sec-h"><h2>الأكثر طلبًا</h2></div><div class="hscroll">${top.map(productCard).join("")}</div></section>
  <section class="sec"><div class="sec-h"><h2>وصل حديثًا</h2></div><div class="grid">${newest.slice(0, 4).map(productCard).join("")}</div></section>
  <section class="sell-cta card"><div>${icon("store", "xl")}</div><div><h3>عندك بستان أو معمل تمور؟</h3><p>اعرض منتجاتك في رافديت وبِع لكل العراق</p></div><a href="#/seller" class="btn primary">ابدأ البيع</a></section>
  <footer class="foot">${logo(48)}<p>${STORE.name} — ${STORE.tagline}</p><a href="#" data-act="terms">الشروط والخصوصية والاسترجاع</a></footer>
  `, "shop");
  startSlides();
};

let slideTimer;
function startSlides() {
  clearInterval(slideTimer);
  const el = $("#slides"); if (!el) return;
  const dots = $$(".dots i"); let i = 0;
  const sync = () => { const w = el.clientWidth; i = Math.round(Math.abs(el.scrollLeft) / w); dots.forEach((d, k) => d.classList.toggle("on", k === i)); };
  el.addEventListener("scroll", () => requestAnimationFrame(sync), { passive: true });
  slideTimer = setInterval(() => { if (!document.body.contains(el)) return clearInterval(slideTimer); i = (i + 1) % dots.length; el.scrollTo({ left: -i * el.clientWidth, behavior: "smooth" }); }, 4500);
}

R.cats = () => setView(`${back("الأقسام")}<div class="catlist">${CATEGORIES.map((c, i) => {
  const n = S.products.filter(p => p.category === c.id).length;
  return `<a href="#/cat/${c.id}" class="catrow card" style="--c:${c.color};--i:${i}"><span class="cic">${icon(c.icon)}</span><div><b>${c.name}</b><small>${ar(n)} منتج</small></div>${icon("next")}</a>`;
}).join("")}</div>`, "cats");

R.cat = id => {
  const c = CATEGORIES.find(x => x.id === id); if (!c) return R.home();
  const list = S.products.filter(p => p.category === id);
  setView(`${back(c.name, "#/cats")}<div class="grid pad">${list.map(productCard).join("") || empty("zahdi", "لا توجد منتجات بعد")}</div>`, "cats");
};

R.search = params => {
  const q0 = params.get("q") || "", f = params.get("f") || "";
  setView(`${back("البحث")}
  <div class="sbox"><div class="sinput">${icon("search")}<input id="q" type="search" placeholder="اكتب اسم التمر أو المحافظة" value="${esc(q0)}" enterkeyhint="search">${"webkitSpeechRecognition" in window || "SpeechRecognition" in window ? `<button class="iconbtn mic" data-act="voice" aria-label="بحث صوتي">${icon("mic")}</button>` : ""}</div>
    <div class="chips" id="fcat"><button class="chip on" data-c="">الكل</button>${CATEGORIES.map(c => `<button class="chip" data-c="${c.id}">${c.name}</button>`).join("")}</div>
    <div class="row gap wrap"><label class="toggle"><input type="checkbox" id="fo" ${f === "offers" ? "checked" : ""}><span>العروض فقط</span></label><label class="toggle"><input type="checkbox" id="ff" ${f === "featured" ? "checked" : ""}><span>المختارات</span></label>
      <select id="sort" class="sel"><option value="">الترتيب: الأنسب</option><option value="low">الأقل سعرًا</option><option value="high">الأعلى سعرًا</option><option value="rate">الأعلى تقييمًا</option><option value="new">الأحدث</option></select></div>
  </div>
  <p class="muted pad" id="rc"></p><div class="grid pad" id="res"></div>`, "");
  let cat = "";
  const run = () => {
    const q = $("#q").value.trim().replace(/[أإآ]/g, "ا").replace(/ة/g, "ه");
    const norm = s => String(s).replace(/[أإآ]/g, "ا").replace(/ة/g, "ه");
    let l = S.products.filter(p => (!cat || p.category === cat) && (!$("#fo").checked || p.offerPct > 0) && (!$("#ff").checked || p.featured)
      && (!q || norm(p.name + " " + p.origin + " " + catName(p.category) + " " + (p.desc || "")).includes(q)));
    const s = $("#sort").value;
    if (s === "low") l.sort((a, b) => unitPrice(a) - unitPrice(b));
    if (s === "high") l.sort((a, b) => unitPrice(b) - unitPrice(a));
    if (s === "rate") l.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    if (s === "new") l.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    $("#rc").textContent = `${ar(l.length)} نتيجة`;
    $("#res").innerHTML = l.map(productCard).join("") || empty("zahdi", "لم نجد ما تبحث عنه", "جرّب كلمة أخرى");
  };
  let t; $("#q").addEventListener("input", () => { clearTimeout(t); t = setTimeout(run, 200); });
  $("#fcat").addEventListener("click", e => { const b = e.target.closest(".chip"); if (!b) return; cat = b.dataset.c; $$("#fcat .chip").forEach(x => x.classList.toggle("on", x === b)); run(); });
  ["fo", "ff", "sort"].forEach(id => $("#" + id).addEventListener("change", run));
  run(); if (!q0) setTimeout(() => $("#q")?.focus(), 350);
};

R.p = async id => {
  const p = prodById(id) || await db.getProduct(id);
  if (!p) return setView(back("المنتج") + empty("zahdi", "المنتج غير موجود"));
  let opt = 0, qty = 1;
  const rel = S.products.filter(x => x.category === p.category && x.id !== p.id).slice(0, 6);
  const fav = S.favs.includes(p.id);
  setView(`
  <div class="pd">
    <div class="pd-img">${pimg(p)}
      <button class="iconbtn float back-f" data-act="back" aria-label="رجوع">${icon("back")}</button>
      <div class="float-r"><button class="iconbtn heart ${fav ? "on" : ""}" data-act="fav" data-id="${esc(p.id)}">${icon("heart")}</button><button class="iconbtn" data-act="share" data-id="${esc(p.id)}">${icon("share")}</button></div>
      ${p.offerPct ? `<span class="badge off big">خصم ${ar(p.offerPct)}٪</span>` : ""}
    </div>
    <div class="pd-body card">
      <div class="crumbs"><a href="#/cat/${p.category}">${catName(p.category)}</a></div>
      <h1>${esc(p.name)}</h1>
      <div class="row gap wrap meta2"><span>${icon("map")} ${esc(p.origin)}</span>${stars(p.rating, p.ratingCount)}<span>${icon("store")} ${esc(p.sellerName || STORE.name)}</span></div>
      <div class="pd-price" id="pp"></div>
      <h4>اختر الكمية</h4>
      <div class="opts" id="opts">${p.options.map((o, i) => `<button class="opt ${i ? "" : "on"}" data-i="${i}"><b>${esc(o.label)}</b><small>${moneyTxt(unitPrice(p, i))}</small></button>`).join("")}</div>
      <div class="qtyrow"><span>العدد</span><div class="stepper"><button data-s="1" aria-label="زيادة">${icon("plus")}</button><b id="qv">${ar(1)}</b><button data-s="-1" aria-label="نقصان">${icon("minus")}</button></div></div>
      <h4>عن المنتج</h4><p class="desc">${esc(p.desc)}</p>
      <ul class="feat"><li>${icon("leaf")} منتقى ونظيف</li><li>${icon("box")} تعبئة صحية محكمة</li><li>${icon("truck")} يصل خلال ١–٣ أيام</li></ul>
      <a class="btn ghost wa" target="_blank" rel="noopener" href="https://wa.me/${S.settings.whatsapp || STORE.whatsapp}?text=${encodeURIComponent("استفسار عن: " + p.name)}">${icon("whatsapp")}<span>اسأل عن المنتج عبر واتساب</span></a>
    </div>
    <section class="sec card"><div class="sec-h"><h2>آراء الزبائن</h2><button class="btn small" data-act="review" data-id="${esc(p.id)}">${icon("edit")}<span>أضف رأيك</span></button></div><div id="revs"><div class="skel"></div></div></section>
    ${rel.length ? `<section class="sec"><div class="sec-h"><h2>قد يعجبك أيضًا</h2></div><div class="hscroll">${rel.map(productCard).join("")}</div></section>` : ""}
  </div>
  <div class="buybar"><div><small>المجموع</small><b id="tot"></b></div><button class="btn big primary" id="addc" ${p.inStock === false ? "disabled" : ""}>${icon("cart")}<span>${p.inStock === false ? "نفدت الكمية" : "أضف إلى السلة"}</span></button></div>`, "", { noNav: true });
  const upd = () => {
    const u = unitPrice(p, opt), o = p.options[opt];
    $("#pp").innerHTML = `${p.offerPct ? `<s>${moneyTxt(o.price)}</s>` : ""}<b>${money(u)}</b><small>/ ${esc(o.label)}</small>`;
    $("#qv").textContent = ar(qty); $("#tot").innerHTML = money(u * qty);
  };
  $("#opts").onclick = e => { const b = e.target.closest(".opt"); if (!b) return; opt = +b.dataset.i; $$("#opts .opt").forEach(x => x.classList.toggle("on", x === b)); vibrate(10); upd(); };
  $(".stepper").onclick = e => { const b = e.target.closest("button"); if (!b) return; qty = Math.max(1, Math.min(50, qty + +b.dataset.s)); vibrate(10); upd(); };
  $("#addc").onclick = e => { addToCart(p, opt, qty); flyToCart($(".pd-img")); };
  upd(); loadReviews(p);
};

async function loadReviews(p) {
  const l = await db.listReviews(p.id).catch(() => []);
  const box = $("#revs"); if (!box) return;
  box.innerHTML = l.length ? l.map(r => `<div class="rev"><div class="row between"><b>${esc(r.name)}</b><span class="rstars">${"★".repeat(r.stars)}${"☆".repeat(5 - r.stars)}</span></div><p>${esc(r.text)}</p><small class="muted">${fmtDate(r.at)}</small></div>`).join("")
    : `<p class="muted">لا توجد آراء بعد، كن أول من يقيّم.</p>`;
}

function reviewSheet(id) {
  if (!S.user.uid) return toast("إضافة الآراء متاحة قريبًا", "err");
  const p = prodById(id); let st = 5;
  const w = sheet(`<h3 class="sheet-title">رأيك في ${esc(p.name)}</h3>
    <div class="rate-pick" id="rp">${[1, 2, 3, 4, 5].map(i => `<button data-v="${i}" class="on" aria-label="${i}">★</button>`).join("")}</div>
    <label class="fld"><span>تعليقك</span><textarea id="rt" rows="3" maxlength="400" placeholder="كيف كان الطعم والتغليف؟"></textarea></label>
    <button class="btn big primary" id="rs">نشر الرأي</button>`);
  $("#rp", w).onclick = e => { const b = e.target.closest("button"); if (!b) return; st = +b.dataset.v; $$("#rp button", w).forEach(x => x.classList.toggle("on", +x.dataset.v <= st)); vibrate(10); };
  $("#rs", w).onclick = async () => {
    const text = $("#rt", w).value.trim(); if (text.length < 3) return toast("اكتب تعليقًا قصيرًا", "err");
    const l = await db.saveReview(p.id, S.user.uid, { stars: st, text, name: (S.profile?.name || S.user.name).split(" ").slice(0, 2).join(" "), at: Date.now() });
    const avg = l.reduce((a, r) => a + r.stars, 0) / l.length;
    await db.patchProduct(p.id, { rating: Math.round(avg * 10) / 10, ratingCount: l.length }).catch(() => {});
    p.rating = Math.round(avg * 10) / 10; p.ratingCount = l.length;
    closeSheet(); toast("شكرًا على رأيك"); loadReviews(p);
  };
}

function addToCart(p, opt = 0, qty = 1) {
  if (p.inStock === false) return;
  const ex = S.cart.find(c => c.pid === p.id && c.opt === opt);
  ex ? ex.qty = Math.min(50, ex.qty + qty) : S.cart.push({ pid: p.id, opt, qty });
  saveCart(); vibrate(25); toast(`أُضيف ${p.name} إلى السلة`);
}

function cartLines() {
  return S.cart.map(c => { const p = prodById(c.pid); if (!p) return null; const o = p.options[c.opt] || p.options[0]; return { ...c, p, o, price: unitPrice(p, c.opt), total: unitPrice(p, c.opt) * c.qty }; }).filter(Boolean);
}
function totals(gov) {
  const lines = cartLines(), sub = lines.reduce((a, l) => a + l.total, 0);
  const st = S.settings; let disc = 0;
  if (S.coupon && sub >= (S.coupon.minTotal || 0)) disc = round250(sub * S.coupon.pct / 100);
  const fee = !lines.length ? 0 : sub - disc >= st.freeOver ? 0 : (gov || S.profile?.gov) === "بغداد" ? st.deliveryBaghdad : st.deliveryOther;
  return { lines, sub, disc, fee, total: sub - disc + fee };
}

R.cart = () => {
  const t = totals();
  if (!t.lines.length) return setView(back("سلة المشتريات") + empty("cart", "سلتك فارغة", "أضف ما يعجبك من التمور الطيبة", `<a href="#/shop" class="btn big primary">تسوّق الآن</a>`), "cart");
  const left = S.settings.freeOver - (t.sub - t.disc);
  setView(`${back("سلة المشتريات")}
  ${left > 0 ? `<div class="freebar card"><p>${icon("truck")} أضف <b>${money(left)}</b> للحصول على توصيل مجاني</p><div class="pbar"><i style="width:${Math.min(100, (t.sub / S.settings.freeOver) * 100)}%"></i></div></div>` : `<div class="freebar card ok">${icon("check")} مبروك! توصيلك مجاني</div>`}
  <div class="clist">${t.lines.map((l, i) => `
    <div class="citem card" style="--i:${i}">
      <a href="#/p/${l.p.id}" class="cimg">${pimg(l.p)}</a>
      <div class="cinfo"><b>${esc(l.p.name)}</b><small>${esc(l.o.label)}</small><span class="cp">${money(l.total)}</span></div>
      <div class="cact"><div class="stepper sm" data-i="${i}"><button data-s="1">${icon("plus")}</button><b>${ar(l.qty)}</b><button data-s="-1">${icon("minus")}</button></div>
      <button class="iconbtn danger" data-act="rmCart" data-i="${i}" aria-label="حذف">${icon("trash")}</button></div>
    </div>`).join("")}</div>
  <div class="card coupon"><div class="sinput">${icon("tag")}<input id="cc" placeholder="كود الخصم" value="${esc(S.coupon?.code || "")}" dir="ltr" autocapitalize="characters"><button class="btn small" data-act="coupon">تطبيق</button></div></div>
  <div class="card sum">
    <div class="row between"><span>المجموع</span><b>${money(t.sub)}</b></div>
    ${t.disc ? `<div class="row between green"><span>الخصم (${esc(S.coupon.code)})</span><b>- ${money(t.disc)}</b></div>` : ""}
    <div class="row between"><span>التوصيل (${esc(S.profile?.gov || "")})</span><b>${t.fee ? money(t.fee) : "مجاني"}</b></div>
    <div class="row between total"><span>الإجمالي</span><b>${money(t.total)}</b></div>
  </div>
  <div class="buybar"><div><small>الإجمالي</small><b>${money(t.total)}</b></div><a href="#/checkout" class="btn big primary">${icon("check")}<span>إتمام الطلب</span></a></div>`, "cart", { keepScroll: true });
  $$(".clist .stepper").forEach(s => s.onclick = e => {
    const b = e.target.closest("button"); if (!b) return; const c = S.cart[+s.dataset.i];
    c.qty = Math.max(1, Math.min(50, c.qty + +b.dataset.s)); saveCart(); vibrate(10); R.cart();
  });
};

R.checkout = () => {
  const pr = S.profile || {}, t0 = totals();
  if (!t0.lines.length) return (location.hash = "#/cart");
  const last = pr.address || {};
  setView(`${back("إتمام الطلب", "#/cart")}
  <div class="steps"><span class="on">١ السلة</span><span class="on">٢ العنوان</span><span>٣ التأكيد</span></div>
  <div class="card form">
    <h3>${icon("map")} عنوان التوصيل</h3>
    <label class="fld"><span>الاسم</span><input id="cn" value="${esc(pr.name || "")}"></label>
    <label class="fld"><span>رقم الموبايل</span><input id="cph" inputmode="tel" dir="ltr" value="${esc(pr.phone || "")}"><small class="err" id="cpe"></small></label>
    <label class="fld"><span>المحافظة</span><select id="cg">${GOVERNORATES.map(g => `<option ${(last.gov || pr.gov) === g ? "selected" : ""}>${g}</option>`).join("")}</select></label>
    <label class="fld"><span>القضاء / المنطقة / الحي</span><input id="ca" value="${esc(last.area || "")}" placeholder="مثال: الكرادة، شارع ٦٢"></label>
    <label class="fld"><span>أقرب نقطة دالة</span><input id="cl" value="${esc(last.landmark || "")}" placeholder="مثال: قرب جامع … أو مدرسة …"></label>
    <label class="fld"><span>وقت التوصيل المفضل</span><select id="ct"><option>أي وقت</option><option>صباحًا</option><option>عصرًا</option><option>مساءً</option></select></label>
    <label class="fld"><span>ملاحظات (اختياري)</span><textarea id="cno" rows="2" placeholder="مثال: الاتصال قبل الوصول"></textarea></label>
    <label class="toggle"><input type="checkbox" id="cgift"><span>هذا الطلب هدية (بدون فاتورة سعر)</span></label>
  </div>
  <div class="card form">
    <h3>${icon("bag")} طريقة الدفع</h3>
    <label class="pay on"><input type="radio" name="pay" value="cod" checked><span>${icon("bag")}</span><div><b>الدفع نقدًا عند الاستلام</b><small>ادفع للمندوب بعد فحص الطلب</small></div></label>
    <label class="pay dis"><input type="radio" name="pay" disabled><span>${icon("phone")}</span><div><b>زين كاش / كي كارد / فاست باي</b><small>قريبًا</small></div></label>
  </div>
  <div class="card sum" id="csum"></div>
  <div class="buybar"><div><small>الإجمالي</small><b id="ctot"></b></div><button class="btn big primary" id="place">${icon("check")}<span>تأكيد الطلب</span></button></div>`, "", { noNav: true });
  const sum = () => {
    const t = totals($("#cg").value);
    $("#csum").innerHTML = `<h3>ملخص الطلب</h3>${t.lines.map(l => `<div class="row between sm"><span>${esc(l.p.name)} • ${esc(l.o.label)} × ${ar(l.qty)}</span><b>${moneyTxt(l.total)}</b></div>`).join("")}
      <hr>${t.disc ? `<div class="row between green"><span>الخصم</span><b>- ${money(t.disc)}</b></div>` : ""}<div class="row between"><span>التوصيل إلى ${esc($("#cg").value)}</span><b>${t.fee ? money(t.fee) : "مجاني"}</b></div><div class="row between total"><span>الإجمالي</span><b>${money(t.total)}</b></div>`;
    $("#ctot").innerHTML = money(t.total);
  };
  $("#cg").onchange = sum; sum();
  $("#place").onclick = async () => {
    const ph = $("#cph").value, e = phoneError(ph); $("#cpe").textContent = e;
    if (e) return $("#cph").focus();
    if ($("#ca").value.trim().length < 3) { toast("اكتب المنطقة أو الحي", "err"); return $("#ca").focus(); }
    if ($("#cn").value.trim().length < 3) return toast("اكتب الاسم", "err");
    const btn = $("#place"); btn.disabled = true; btn.innerHTML = `<span class="spin"></span><span>جارٍ الإرسال…</span>`;
    const t = totals($("#cg").value);
    const address = { gov: $("#cg").value, area: $("#ca").value.trim(), landmark: $("#cl").value.trim() };
    const now = Date.now();
    const order = {
      number: "RD-" + new Date().toISOString().slice(2, 10).replace(/-/g, "") + "-" + String(now).slice(-4),
      uid: S.user.uid, name: $("#cn").value.trim(), phone: normPhone(ph), email: S.user.email || "", address,
      time: $("#ct").value, notes: $("#cno").value.trim(), gift: $("#cgift").checked, pay: "cod",
      items: t.lines.map(l => ({ pid: l.p.id, name: l.p.name, opt: l.o.label, qty: l.qty, price: l.price, art: l.p.art || "", sellerId: l.p.sellerId || "" })),
      sellerIds: [...new Set(t.lines.map(l => l.p.sellerId).filter(Boolean))],
      subtotal: t.sub, discount: t.disc, coupon: S.coupon?.code || "", delivery: t.fee, total: t.total,
      status: "new", history: [{ s: "new", at: now }], createdAt: now
    };
    if (!S.user.uid) return orderViaWhatsApp(order);
    try {
      const o = await db.createOrder(order);
      for (const l of t.lines) db.patchProduct(l.p.id, { sold: (l.p.sold || 0) + l.qty }).catch(() => {});
      S.profile = await db.saveUser(S.user.uid, { address, name: order.name, phone: order.phone });
      S.cart = []; S.coupon = null; saveCart();
      location.hash = "#/success/" + o.id;
    } catch (err) {
      console.error(err);
      if (S.user.isGuest && navigator.onLine) return orderViaWhatsApp(order);
      toast("تعذّر إرسال الطلب، تحقق من الإنترنت", "err"); btn.disabled = false; btn.innerHTML = `${icon("check")}<span>تأكيد الطلب</span>`; }
  };
};

// طريق احتياطي للزائر: إرسال الطلب كاملًا برسالة واتساب إلى المتجر
function orderViaWhatsApp(o) {
  const lines = o.items.map(i => `• ${i.name} (${i.opt}) × ${i.qty} = ${moneyTxt(i.price * i.qty)}`).join("\n");
  const msg = `طلب جديد من ${STORE.name} — ${o.number}\n${lines}\n${o.discount ? `الخصم: ${moneyTxt(o.discount)}\n` : ""}التوصيل: ${o.delivery ? moneyTxt(o.delivery) : "مجاني"}\nالإجمالي: ${moneyTxt(o.total)}\n\nالاسم: ${o.name}\nالموبايل: ${o.phone}\nالعنوان: ${o.address.gov}، ${o.address.area}${o.address.landmark ? "، قرب " + o.address.landmark : ""}\nالوقت المفضل: ${o.time}${o.notes ? "\nملاحظات: " + o.notes : ""}\nالدفع: عند الاستلام`;
  window.open(`https://wa.me/${S.settings.whatsapp || STORE.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank");
  S.cart = []; S.coupon = null; saveCart();
  setView(`<div class="success"><div class="ok-ring">${icon("whatsapp")}</div><h1>أكمل طلبك في واتساب</h1>
    <p>فتحنا لك رسالة فيها تفاصيل طلبك كاملة، اضغط «إرسال» في واتساب ليصلنا.</p><div class="onum">${esc(o.number)}</div>
    <a class="btn big primary" target="_blank" rel="noopener" href="https://wa.me/${S.settings.whatsapp || STORE.whatsapp}?text=${encodeURIComponent(msg)}">${icon("whatsapp")}<span>فتح واتساب مرة أخرى</span></a>
    <a href="#/" class="btn ghost">العودة للرئيسية</a></div>`, "", { noNav: true });
  confetti();
}

R.success = async id => {
  const o = await db.getOrder(id);
  setView(`<div class="success">
    <div class="ok-ring">${icon("check")}</div>
    <h1>تم استلام طلبك!</h1>
    <p>رقم الطلب</p><div class="onum">${esc(o?.number || "")}</div>
    <p class="muted">سيتصل بك فريق رافديت على <b dir="ltr">${esc(o?.phone || "")}</b> لتأكيد الطلب.</p>
    <div class="card sum"><div class="row between total"><span>المبلغ عند الاستلام</span><b>${money(o?.total || 0)}</b></div></div>
    <a href="#/order/${esc(id)}" class="btn big primary">${icon("truck")}<span>تتبّع الطلب</span></a>
    <a class="btn big ghost" target="_blank" rel="noopener" href="https://wa.me/${S.settings.whatsapp || STORE.whatsapp}?text=${encodeURIComponent("مرحبًا، أرسلت طلبًا رقم " + (o?.number || ""))}">${icon("whatsapp")}<span>راسلنا على واتساب</span></a>
    <a href="#/" class="btn ghost">العودة للرئيسية</a></div>`, "", { noNav: true });
  confetti(); vibrate([30, 60, 30]);
};

const orderCard = (o, admin = false) => {
  const s = statusOf(o.status);
  return `<a href="${admin ? "#/admin/order/" : "#/order/"}${esc(o.id)}" class="ocard card st-${o.status}">
    <div class="row between"><b>${esc(o.number)}</b><span class="pill st-${o.status}">${icon(s.icon)} ${s.name}</span></div>
    <div class="oarts">${o.items.slice(0, 4).map(i => `<span>${productArt(i.art || "zahdi")}</span>`).join("")}${o.items.length > 4 ? `<span class="more">+${ar(o.items.length - 4)}</span>` : ""}</div>
    ${admin ? `<div class="muted">${esc(o.name)} • ${esc(o.address?.gov)} • <span dir="ltr">${esc(o.phone)}</span></div>` : ""}
    <div class="row between"><small class="muted">${fmtDate(o.createdAt)}</small><b>${money(o.total)}</b></div></a>`;
};

R.orders = async () => {
  setView(`${back("طلباتي")}<div class="pad" id="ol"><div class="skel"></div><div class="skel"></div></div>`, "orders");
  const l = (S.user.uid ? await db.listMyOrders(S.user.uid).catch(() => []) : []).sort((a, b) => b.createdAt - a.createdAt);
  checkStatusChanges(l);
  $("#ol").innerHTML = l.map(o => orderCard(o)).join("") || empty("gift", "لا توجد طلبات بعد", "طلباتك ستظهر هنا مع حالتها", `<a href="#/shop" class="btn big primary">ابدأ التسوق</a>`);
};

function timeline(o) {
  if (o.status === "cancelled") return `<div class="tl"><div class="tli done cancel">${icon("x")}<div><b>تم إلغاء الطلب</b><small>${fmtDate(o.history?.at(-1)?.at || o.createdAt)}</small></div></div></div>`;
  const idx = ORDER_STATUSES.findIndex(s => s.id === o.status);
  return `<div class="tl">${ORDER_STATUSES.map((s, i) => { const h = (o.history || []).find(x => x.s === s.id);
    return `<div class="tli ${i <= idx ? "done" : ""} ${i === idx ? "cur" : ""}">${icon(s.icon)}<div><b>${s.name}</b><small>${h ? fmtDate(h.at) : ""}</small></div></div>`; }).join("")}</div>`;
}

R.order = async id => {
  const o = await db.getOrder(id);
  if (!o) return setView(back("الطلب", "#/orders") + empty("zahdi", "الطلب غير موجود"));
  setView(`${back("طلب " + esc(o.number), "#/orders")}
  <div class="card">${timeline(o)}</div>
  <div class="card sum"><h3>المنتجات</h3>${o.items.map(i => `<div class="row between sm"><span>${esc(i.name)} • ${esc(i.opt)} × ${ar(i.qty)}</span><b>${moneyTxt(i.price * i.qty)}</b></div>`).join("")}<hr>
    ${o.discount ? `<div class="row between green"><span>الخصم</span><b>- ${money(o.discount)}</b></div>` : ""}<div class="row between"><span>التوصيل</span><b>${o.delivery ? money(o.delivery) : "مجاني"}</b></div><div class="row between total"><span>الإجمالي</span><b>${money(o.total)}</b></div></div>
  <div class="card"><h3>${icon("map")} التوصيل إلى</h3><p>${esc(o.name)} — <span dir="ltr">${esc(o.phone)}</span><br>${esc(o.address.gov)}، ${esc(o.address.area)}${o.address.landmark ? "، قرب " + esc(o.address.landmark) : ""}</p></div>
  <div class="pad col gap">
    <button class="btn big primary" data-act="reorder" data-id="${esc(o.id)}">${icon("cart")}<span>اطلب نفس الطلب مرة أخرى</span></button>
    ${o.status === "new" ? `<button class="btn big danger-o" data-act="cancelOrder" data-id="${esc(o.id)}">${icon("x")}<span>إلغاء الطلب</span></button>` : ""}
  </div>`, "orders");
};

function checkStatusChanges(list) {
  const seen = ls.get("rd_seen", {}); let changed = 0;
  list.forEach(o => { if (seen[o.id] && seen[o.id] !== o.status) changed++; seen[o.id] = o.status; });
  ls.set("rd_seen", seen);
  if (changed) toast(`تحدّثت حالة ${ar(changed)} من طلباتك`);
}

R.account = () => {
  const p = S.profile || {}, u = S.user;
  setView(`
  <div class="prof card">
    <div class="avatar">${u.photo ? `<img src="${esc(u.photo)}" alt="" referrerpolicy="no-referrer">` : icon("user")}</div>
    <div><h2>${esc(p.name || (u.isGuest ? "أهلًا بك زائرًا" : u.name))}</h2><p class="muted" dir="ltr">${esc(p.phone || "")}</p><small class="muted">${u.isGuest ? "تتسوّق الآن دون تسجيل" : esc(u.email || "")}</small></div>
    ${u.uid ? `<button class="iconbtn" data-act="editProfile" aria-label="تعديل">${icon("edit")}</button>` : ""}
  </div>
  <div class="card memcard" id="memcard">${S.member ? `<div class="row gap"><span class="mav">${icon("users")}</span><div><b>${esc(S.member.name)}</b><small>${t("عضويتي التجارية")}${S.member.verified ? " • " + t("موثّق") : " • " + t("قيد التوثيق")}</small></div></div>
    <div class="qact in"><a href="#/member/${esc(S.user.uid)}" class="btn small ghost">${icon("user")}<span>${t("عضويتي التجارية")}</span></a><a href="#/me/listings" class="btn small ghost">${icon("tag")}<span>${t("عروضي وطلباتي")}</span></a><a href="#/inbox" class="btn small ghost">${icon("chat")}<span>${t("الرسائل")}</span></a></div>`
    : `<a href="#/join" class="joinbar">${icon("users")}<span>${t("سجّل منشأتك")}</span>${icon("next")}</a>`}</div>
  <div class="tiles">
    ${K.shopOn?.() ? `<a href="#/orders" class="tile">${icon("bag")}<b>طلباتي</b></a>
    <a href="#/favs" class="tile">${icon("heart")}<b>المفضلة</b></a>
    <a href="#/seller" class="tile">${icon("store")}<b>${p.sellerStatus === "approved" ? "متجري" : "بِع معنا"}</b></a>` : `<a href="#/post?k=offer" class="tile">${icon("tag")}<b>اعرض بضاعتك</b></a><a href="#/market" class="tile">${icon("grid")}<b>السوق</b></a>`}
    <a target="_blank" rel="noopener" href="https://wa.me/${S.settings.whatsapp || STORE.whatsapp}" class="tile">${icon("whatsapp")}<b>الدعم</b></a>
  </div>
  <div class="card list">
    <h3>${icon("globe")} ${t("اللغة")}</h3>
    <div class="seg two" id="lg"><button data-v="ar" class="${isEN() ? "" : "on"}">العربية</button><button data-v="en" class="${isEN() ? "on" : ""}">English</button></div>
    <h3>${icon("text")} حجم الخط</h3>
    <div class="seg" id="fs">${[["1", "عادي"], ["2", "كبير"], ["3", "كبير جدًا"]].map(([v, t]) => `<button data-v="${v}" class="${String(S.prefs.fs) === v ? "on" : ""}" style="font-size:${.8 + v * .15}em">${t}</button>`).join("")}</div>
    ${"Notification" in window && Notification.permission !== "granted" && u.uid ? `<button class="btn big ghost" data-act="enableNotif">${icon("bell")}<span>${isEN() ? "Enable notifications on this device" : "تفعيل التنبيهات على هذا الجهاز"}</span></button>` : ""}
    <label class="switch"><span>${icon("moon")} الوضع الليلي</span><input type="checkbox" id="dk" ${S.prefs.dark ? "checked" : ""}><i></i></label>
    ${S.installEvt ? `<button class="btn big ghost" data-act="install">${icon("download")}<span>تثبيت التطبيق على الشاشة</span></button>` :
      /iphone|ipad/i.test(navigator.userAgent) && !navigator.standalone ? `<p class="hint">${icon("download")} لتثبيت التطبيق على آيفون: اضغط زر المشاركة ثم «إضافة إلى الشاشة الرئيسية».</p>` : ""}
    <a href="#" class="lrow" data-act="terms">${icon("info")}<span>الشروط والخصوصية والاسترجاع</span>${icon("next")}</a>
    ${u.isGuest ? "" : `<button class="lrow" data-act="logout">${icon("logout")}<span>تسجيل الخروج</span>${icon("next")}</button>`}
    ${S.user && !S.user.isAdmin && !u.isGuest ? `<button class="lrow danger" data-act="deleteAccount">${icon("info")}<span>حذف حسابي نهائيًّا</span>${icon("next")}</button>` : ""}
  </div>
  ${S.staffTabs?.length ? `<a href="#/admin/${S.staffTabs[0]}" class="btn big blue wide mx">${icon("shield")}<span>لوحة الموظف</span></a>` : ""}
  <div class="row gap center-row"><button class="admin-key inline" data-act="adminLogin">${icon("shield")}<span>دخول المدير</span></button>${u.uid && !S.staffTabs?.length ? `<button class="admin-key inline" data-act="staffCode">${icon("users")}<span>${isEN() ? "I'm Rafdate staff" : "أنا موظف في رافديت"}</span></button>` : ""}</div>
  <p class="ver muted">${STORE.name} • الإصدار ١٫٠</p>`, "account");
  $("#fs").onclick = e => { const b = e.target.closest("button"); if (!b) return; S.prefs.fs = +b.dataset.v; ls.set("rd_prefs", S.prefs); applyPrefs(); $$("#fs button").forEach(x => x.classList.toggle("on", x === b)); };
  $("#dk").onchange = e => { S.prefs.dark = e.target.checked; ls.set("rd_prefs", S.prefs); applyPrefs(); };
  $("#lg").onclick = e => { const b = e.target.closest("button"); if (b) switchLang(b.dataset.v); };
};
function switchLang(l) { S.prefs.lang = l; ls.set("rd_prefs", S.prefs); applyPrefs(); shell(); route(); }

function editProfile() {
  const p = S.profile || {};
  const w = sheet(`<h3 class="sheet-title">تعديل بياناتي</h3>
    <label class="fld"><span>الاسم</span><input id="en" value="${esc(p.name || "")}"></label>
    <label class="fld"><span>رقم الموبايل</span><input id="ep" inputmode="tel" dir="ltr" value="${esc(p.phone || "")}"><small class="err" id="ee"></small></label>
    <label class="fld"><span>المحافظة</span><select id="eg">${GOVERNORATES.map(g => `<option ${p.gov === g ? "selected" : ""}>${g}</option>`).join("")}</select></label>
    <button class="btn big primary" id="es">حفظ</button>`);
  $("#es", w).onclick = async () => {
    const e = phoneError($("#ep", w).value); $("#ee", w).textContent = e; if (e) return;
    S.profile = await db.saveUser(S.user.uid, { name: $("#en", w).value.trim(), phone: normPhone($("#ep", w).value), gov: $("#eg", w).value });
    closeSheet(); toast("تم الحفظ"); R.account();
  };
}

R.favs = () => {
  const l = S.products.filter(p => S.favs.includes(p.id));
  setView(`${back("المفضلة", "#/account")}<div class="grid pad">${l.map(productCard).join("") || empty("gift", "لا توجد منتجات مفضلة", "اضغط على القلب لحفظ ما يعجبك")}</div>`, "account");
};

// ================= البائع =================
R.seller = async () => {
  const p = S.profile || {};
  if (S.user.isGuest && !S.user.uid) return setView(`${back("بِع معنا", "#/account")}<div class="empty">${productArt("gift", false)}<h2>البيع في رافديت قريبًا</h2><p>تواصل معنا على واتساب لعرض منتجاتك.</p><a class="btn big primary" target="_blank" rel="noopener" href="https://wa.me/${S.settings.whatsapp || STORE.whatsapp}?text=${encodeURIComponent("أرغب بالبيع في رافديت")}">${icon("whatsapp")}<span>راسلنا</span></a></div>`, "account");
  if (p.sellerStatus === "approved") {
    setView(`${back("متجري", "#/account")}<div class="pad"><a href="#/seller/new" class="btn big primary">${icon("plus")}<span>إضافة منتج جديد</span></a></div><div class="pad" id="sl"><div class="skel"></div></div>`, "account");
    const [prods, orders] = await Promise.all([db.listProducts({ sellerId: S.user.uid }), db.listSellerOrders(S.user.uid).catch(() => [])]);
    $("#sl").innerHTML = `<h3>منتجاتي (${ar(prods.length)})</h3>${prods.map(x => `<div class="arow card"><span class="aimg">${pimg(x)}</span><div><b>${esc(x.name)}</b><small class="pill st-${x.status === "active" ? "delivered" : "new"}">${x.status === "active" ? "منشور" : x.status === "pending" ? "بانتظار موافقة الإدارة" : "مخفي"}</small></div><a href="#/seller/new?id=${esc(x.id)}" class="iconbtn">${icon("edit")}</a></div>`).join("") || `<p class="muted">لم تضف منتجات بعد.</p>`}
      <h3>طلبات تحوي منتجاتي (${ar(orders.length)})</h3>${orders.sort((a, b) => b.createdAt - a.createdAt).map(o => `<div class="card"><div class="row between"><b>${esc(o.number)}</b><span class="pill st-${o.status}">${statusOf(o.status).name}</span></div>${o.items.filter(i => i.sellerId === S.user.uid).map(i => `<div class="sm">${esc(i.name)} • ${esc(i.opt)} × ${ar(i.qty)}</div>`).join("")}<small class="muted">${esc(o.address?.gov)} • ${fmtDate(o.createdAt)}</small></div>`).join("") || `<p class="muted">لا توجد طلبات بعد.</p>`}`;
    return;
  }
  if (p.sellerStatus === "pending") return setView(`${back("بِع معنا", "#/account")}<div class="empty">${productArt("gift", false)}<h2>طلبك قيد المراجعة</h2><p>ستراجع الإدارة طلبك قريبًا وتتواصل معك على رقمك.</p></div>`, "account");
  setView(`${back("بِع معنا", "#/account")}
  <div class="card form"><div class="sell-hero">${icon("store", "xl")}<h2>افتح متجرك في رافديت</h2><p>صاحب بستان أو معمل تمور أو حلويات؟ اعرض منتجك لزبائن كل العراق. الإدارة تراجع كل منتج قبل نشره.</p></div>
    ${p.sellerStatus === "rejected" ? `<p class="err">لم يُقبل طلبك السابق، يمكنك التقديم مرة أخرى.</p>` : ""}
    <label class="fld"><span>اسم المتجر أو البستان</span><input id="sn" value="${esc(p.shopName || "")}"></label>
    <label class="fld"><span>المحافظة</span><select id="sg">${GOVERNORATES.map(g => `<option ${p.gov === g ? "selected" : ""}>${g}</option>`).join("")}</select></label>
    <label class="fld"><span>نبذة عن منتجاتك</span><textarea id="sd" rows="3"></textarea></label>
    <button class="btn big primary" id="sgo">إرسال طلب البيع</button></div>`, "account");
  $("#sgo").onclick = async () => {
    const shopName = $("#sn").value.trim(); if (shopName.length < 3) return toast("اكتب اسم المتجر", "err");
    S.profile = await db.saveUser(S.user.uid, { shopName, shopGov: $("#sg").value, shopAbout: $("#sd").value.trim(), sellerStatus: "pending", sellerAt: Date.now() });
    toast("أُرسل طلبك للإدارة"); R.seller();
  };
};

function productForm(p, { admin }) {
  const opts = p.options?.length ? p.options : [{ label: "١ كغم", kg: 1, price: 0 }];
  const arts = ["barhi", "khastawi", "zahdi", "sayer", "halawi", "khadrawi", "breem", "ashrasi", "deri", "maktoum", "rutab", "dibs", "dibs2", "kleicha", "maamoul", "paste", "gift", "tray", "stuffed", "choco"];
  return `<div class="card form" id="pf">
    <div class="imgpick"><div class="prev" id="prev">${pimg(p)}</div>
      <label class="btn ghost">${icon("image")}<span>رفع صورة</span><input type="file" accept="image/*" id="pimg" hidden></label>
      ${p.image ? `<button class="btn ghost" id="pimgx">إزالة الصورة</button>` : ""}</div>
    <label class="fld"><span>رسمة بديلة (عند عدم وجود صورة)</span><select id="part">${arts.map(a => `<option ${p.art === a ? "selected" : ""}>${a}</option>`).join("")}</select></label>
    <label class="fld"><span>اسم المنتج</span><input id="pn" value="${esc(p.name || "")}"></label>
    <label class="fld"><span>القسم</span><select id="pc">${CATEGORIES.map(c => `<option value="${c.id}" ${p.category === c.id ? "selected" : ""}>${c.name}</option>`).join("")}</select></label>
    <label class="fld"><span>المنشأ (المحافظة)</span><input id="po" value="${esc(p.origin || "")}"></label>
    <label class="fld"><span>الوصف</span><textarea id="pd" rows="3">${esc(p.desc || "")}</textarea></label>
    <h4>الأوزان والأسعار (بالدينار)</h4>
    <div id="popts">${opts.map(o => `<div class="optrow"><input placeholder="الوصف مثل ١ كغم" value="${esc(o.label)}"><input type="number" inputmode="decimal" placeholder="كغم" value="${o.kg}"><input type="number" inputmode="numeric" placeholder="السعر" value="${o.price}"><button class="iconbtn danger" data-rm>${icon("trash")}</button></div>`).join("")}</div>
    <button class="btn small ghost" id="paddopt">${icon("plus")}<span>إضافة وزن</span></button>
    ${admin ? `<label class="fld"><span>نسبة الخصم ٪</span><input id="poff" type="number" min="0" max="90" value="${p.offerPct || 0}"></label>
    <label class="switch"><span>منتج مختار في الرئيسية</span><input type="checkbox" id="pfeat" ${p.featured ? "checked" : ""}><i></i></label>
    <label class="fld"><span>الحالة</span><select id="pst"><option value="active" ${p.status === "active" ? "selected" : ""}>منشور</option><option value="pending" ${p.status === "pending" ? "selected" : ""}>بانتظار الموافقة</option><option value="hidden" ${p.status === "hidden" ? "selected" : ""}>مخفي</option></select></label>` : ""}
    <label class="switch"><span>متوفر في المخزن</span><input type="checkbox" id="pin" ${p.inStock !== false ? "checked" : ""}><i></i></label>
    <button class="btn big primary" id="psave">${icon("check")}<span>حفظ المنتج</span></button>
    ${p.id ? `<button class="btn big danger-o" id="pdel">${icon("trash")}<span>حذف المنتج</span></button>` : ""}
  </div>`;
}

function compressImage(file, max = 720) {
  return new Promise((res, rej) => {
    const img = new Image(); img.onerror = rej;
    img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement("canvas"); c.width = img.width * k; c.height = img.height * k; c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); res(c.toDataURL("image/jpeg", .78)); URL.revokeObjectURL(img.src); };
    img.src = URL.createObjectURL(file);
  });
}

function bindProductForm(p, { admin, done }) {
  let image = p.image || "";
  $("#pimg").onchange = async e => { const f = e.target.files[0]; if (!f) return; image = await compressImage(f); $("#prev").innerHTML = `<img src="${image}" alt="">`; };
  $("#pimgx") && ($("#pimgx").onclick = () => { image = ""; $("#prev").innerHTML = productArt($("#part").value); });
  $("#part").onchange = () => { if (!image) $("#prev").innerHTML = productArt($("#part").value); };
  $("#paddopt").onclick = () => { const d = document.createElement("div"); d.className = "optrow"; d.innerHTML = `<input placeholder="الوصف مثل ٢ كغم"><input type="number" placeholder="كغم"><input type="number" placeholder="السعر"><button class="iconbtn danger" data-rm>${icon("trash")}</button>`; $("#popts").appendChild(d); };
  $("#popts").onclick = e => { if (e.target.closest("[data-rm]") && $$("#popts .optrow").length > 1) e.target.closest(".optrow").remove(); };
  $("#psave").onclick = async () => {
    const options = $$("#popts .optrow").map(r => { const [a, b, c] = $$("input", r); return { label: a.value.trim(), kg: +b.value || 1, price: Math.round(+c.value || 0) }; }).filter(o => o.label && o.price > 0);
    const name = $("#pn").value.trim();
    if (name.length < 2 || !options.length) return toast("اكتب الاسم وسعرًا واحدًا على الأقل", "err");
    const data = { ...p, name, category: $("#pc").value, origin: $("#po").value.trim(), desc: $("#pd").value.trim(), options, art: $("#part").value, image, inStock: $("#pin").checked };
    if (image.length > 900000) return toast("الصورة كبيرة جدًا، اختر صورة أصغر", "err");
    if (admin) Object.assign(data, { offerPct: Math.max(0, Math.min(90, +$("#poff").value || 0)), featured: $("#pfeat").checked, status: $("#pst").value, sellerName: p.sellerName || STORE.name, sellerId: p.sellerId || "" });
    else Object.assign(data, { status: "pending", sellerId: S.user.uid, sellerName: S.profile.shopName || S.profile.name, offerPct: p.offerPct || 0, featured: false });
    data.rating ??= 0; data.ratingCount ??= 0; data.sold ??= 0;
    const b = $("#psave"); b.disabled = true;
    try { await db.saveProduct(data); await refreshProducts(admin); toast(admin ? "تم حفظ المنتج" : "أُرسل المنتج للمراجعة"); done(); }
    catch (err) { console.error(err); toast("تعذّر الحفظ", "err"); b.disabled = false; }
  };
  $("#pdel") && ($("#pdel").onclick = async () => { if (!(await ask("حذف هذا المنتج نهائيًا؟", "حذف"))) return; await db.deleteProduct(p.id); await refreshProducts(admin); toast("حُذف المنتج"); done(); });
}

R["seller/new"] = async params => {
  if (S.profile?.sellerStatus !== "approved") return (location.hash = "#/seller");
  const id = params.get("id"); const p = id ? (await db.getProduct(id)) || {} : { art: "zahdi", category: "daily", origin: S.profile.shopGov || "" };
  setView(back(id ? "تعديل منتج" : "منتج جديد", "#/seller") + productForm(p, { admin: false }), "account");
  bindProductForm(p, { admin: false, done: () => (location.hash = "#/seller") });
};

// ================= لوحة الإدارة =================
const ADM_TABS = [["", "chart", "الرئيسية"], ["requests", "phone", "طلبات الزوار والصفقات"], ["newseller", "plus", "نشر نيابةً عن بائع"], ["members", "users", "الأعضاء"], ["listings", "tag", "العروض والطلبات"], ["threads", "chat", "المراسلات"], ["reports", "chart", "التقارير"], ["agent", "bot", "الوكيل"], ["staff", "shield", "الموظفون"], ["orders", "bag", "طلبات المتجر"], ["products", "box", "المنتجات"], ["sellers", "store", "البائعون"], ["users", "users", "الزبائن"], ["coupons", "tag", "الكوبونات"], ["settings", "settings", "الإعدادات"], ["devices", "shield", "الأجهزة"]];
const admShell = (cur, body) => setView(`
  <div class="adm-head"><div class="row gap">${logo(40)}<div><b>${S.user.isAdmin ? "لوحة إدارة رافديت" : "لوحة الموظف — رافديت"}</b><small>${esc(S.user.isAdmin ? S.user.name : (S.staff?.name || ""))}</small></div></div>${S.user.isAdmin ? `<button class="iconbtn" data-act="logout" aria-label="خروج">${icon("logout")}</button>` : `<a class="iconbtn" href="#/" aria-label="المنصة">${icon("home")}</a>`}</div>
  <div class="adm-tabs">${(S.user.isAdmin ? ADM_TABS : ADM_TABS.filter(([k]) => (S.staffTabs || []).includes(k))).map(([k, ic, t]) => `<a href="#/admin${k ? "/" + k : ""}" class="${cur === k ? "on" : ""}">${icon(ic)}<span>${t}</span></a>`).join("")}</div>
  <div class="adm-body">${body}</div>`, "", { noNav: true, admin: true });

const needAdmin = () => { if (!S.user?.isAdmin) { location.hash = "#/"; return false; } return true; };

R.admin = async () => {
  if (!needAdmin()) return;
  admShell("", `<div class="skel"></div><div class="skel"></div>`);
  const [orders, users, prods] = await Promise.all([db.listAllOrders(), db.listUsers().catch(() => []), db.listProducts({ all: true })]);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const valid = orders.filter(o => o.status !== "cancelled");
  const tOrders = valid.filter(o => o.createdAt >= +today);
  const days = [...Array(7)].map((_, i) => { const d = new Date(today); d.setDate(d.getDate() - (6 - i)); const e = +d + 864e5; return { d, v: valid.filter(o => o.createdAt >= +d && o.createdAt < e).reduce((a, o) => a + o.total, 0) }; });
  const mx = Math.max(1, ...days.map(x => x.v));
  const pend = orders.filter(o => o.status === "new").length;
  const pendSel = users.filter(u => u.sellerStatus === "pending").length, pendProd = prods.filter(p => p.status === "pending").length;
  admShell("", `
  ${!prods.length ? `<div class="card warn"><b>المتجر فارغ</b><p>أضف المنتجات الأولية بضغطة واحدة، ثم عدّل أسعارها.</p><button class="btn primary" data-act="seed">تعبئة المنتجات الأولية</button></div>` : ""}
  <div class="kpis">
    <div class="kpi" style="--i:0">${icon("bag")}<b>${ar(tOrders.length)}</b><small>طلبات اليوم</small></div>
    <div class="kpi" style="--i:1">${icon("chart")}<b>${ar(tOrders.reduce((a, o) => a + o.total, 0))}</b><small>مبيعات اليوم (د.ع)</small></div>
    <div class="kpi warn" style="--i:2">${icon("clock")}<b>${ar(pend)}</b><small>طلبات تنتظر المراجعة</small></div>
    <div class="kpi" style="--i:3">${icon("users")}<b>${ar(users.length)}</b><small>الزبائن المسجلون</small></div>
    <div class="kpi" style="--i:4">${icon("box")}<b>${ar(prods.length)}</b><small>المنتجات</small></div>
    <div class="kpi" style="--i:5">${icon("chart")}<b>${ar(valid.reduce((a, o) => a + o.total, 0))}</b><small>إجمالي المبيعات (د.ع)</small></div>
  </div>
  ${pendSel || pendProd ? `<div class="card warn">${pendSel ? `<a href="#/admin/sellers">${icon("store")} ${ar(pendSel)} طلب بائع جديد</a>` : ""} ${pendProd ? `<a href="#/admin/products">${icon("box")} ${ar(pendProd)} منتج بانتظار الموافقة</a>` : ""}</div>` : ""}
  <div class="card"><h3>مبيعات آخر ٧ أيام</h3><div class="bars">${days.map((x, i) => `<div class="bar" style="--h:${(x.v / mx) * 100}%;--i:${i}"><i></i><small>${x.d.toLocaleDateString("ar-IQ", { weekday: "short" })}</small></div>`).join("")}</div></div>
  <div class="card"><div class="sec-h"><h3>أحدث الطلبات</h3><a href="#/admin/orders">الكل</a></div>${orders.sort((a, b) => b.createdAt - a.createdAt).slice(0, 5).map(o => orderCard(o, true)).join("") || `<p class="muted">لا توجد طلبات بعد.</p>`}</div>`);
};

R["admin/orders"] = async params => {
  if (!needAdmin()) return;
  const f = params.get("s") || "new";
  admShell("orders", `<div class="skel"></div>`);
  const all = (await db.listAllOrders()).sort((a, b) => b.createdAt - a.createdAt);
  const st = [...ORDER_STATUSES, CANCELLED];
  admShell("orders", `<div class="chips">${[{ id: "all", name: "الكل" }, ...st].map(s => `<a href="#/admin/orders?s=${s.id}" class="chip ${f === s.id ? "on" : ""}">${s.name} <small>${ar(s.id === "all" ? all.length : all.filter(o => o.status === s.id).length)}</small></a>`).join("")}</div>
    ${all.filter(o => f === "all" || o.status === f).map(o => orderCard(o, true)).join("") || `<p class="muted pad">لا توجد طلبات هنا.</p>`}`);
};

R["admin/order"] = async id => {
  if (!needAdmin()) return;
  const o = await db.getOrder(id); if (!o) return (location.hash = "#/admin/orders");
  const wa = "964" + o.phone.slice(1);
  admShell("orders", `<button class="btn ghost small" data-act="back" data-href="#/admin/orders">${icon("back")}<span>رجوع</span></button>
  <div class="card"><div class="row between"><h2>${esc(o.number)}</h2><span class="pill st-${o.status}">${statusOf(o.status).name}</span></div><small class="muted">${fmtDate(o.createdAt)}</small>${timeline(o)}</div>
  <div class="card"><h3>تغيير الحالة</h3><div class="stbtns">${[...ORDER_STATUSES, CANCELLED].map(s => `<button class="btn ${o.status === s.id ? "primary" : "ghost"}" data-act="setStatus" data-id="${esc(o.id)}" data-s="${s.id}">${icon(s.icon)}<span>${s.name}</span></button>`).join("")}</div></div>
  <div class="card"><h3>${icon("user")} الزبون</h3><p><b>${esc(o.name)}</b><br><span dir="ltr">${esc(o.phone)}</span><br>${esc(o.address.gov)}، ${esc(o.address.area)}${o.address.landmark ? "، قرب " + esc(o.address.landmark) : ""}<br>الوقت المفضل: ${esc(o.time)}${o.notes ? `<br>ملاحظات: ${esc(o.notes)}` : ""}${o.gift ? "<br><b>طلب هدية: لا تُرفق فاتورة سعر</b>" : ""}</p>
    <div class="row gap"><a class="btn primary" href="tel:${esc(o.phone)}">${icon("phone")}<span>اتصال</span></a><a class="btn ghost" target="_blank" rel="noopener" href="https://wa.me/${wa}?text=${encodeURIComponent(`مرحبًا ${o.name}، معك رافديت بخصوص طلبك ${o.number}`)}">${icon("whatsapp")}<span>واتساب</span></a></div></div>
  <div class="card sum"><h3>المنتجات</h3>${o.items.map(i => `<div class="row between sm"><span>${esc(i.name)} • ${esc(i.opt)} × ${ar(i.qty)}</span><b>${moneyTxt(i.price * i.qty)}</b></div>`).join("")}<hr>
    <div class="row between"><span>المجموع</span><b>${money(o.subtotal)}</b></div>${o.discount ? `<div class="row between green"><span>خصم ${esc(o.coupon)}</span><b>- ${money(o.discount)}</b></div>` : ""}<div class="row between"><span>التوصيل</span><b>${money(o.delivery)}</b></div><div class="row between total"><span>يُستحصل من الزبون</span><b>${money(o.total)}</b></div></div>
  <button class="btn big ghost" onclick="window.print()">${icon("download")}<span>طباعة الطلب</span></button>`);
};

R["admin/products"] = async () => {
  if (!needAdmin()) return;
  const l = (await db.listProducts({ all: true })).sort((a, b) => (a.status === "pending" ? -1 : 0) - (b.status === "pending" ? -1 : 0));
  admShell("products", `<a href="#/admin/product" class="btn big primary">${icon("plus")}<span>إضافة منتج</span></a>
    <div class="sinput mt">${icon("search")}<input id="aps" placeholder="بحث في المنتجات"></div>
    <div id="apl">${l.map(p => `<div class="arow card" data-n="${esc(p.name)}"><span class="aimg">${pimg(p)}</span><div><b>${esc(p.name)}</b><small>${moneyTxt(unitPrice(p))} • ${esc(p.sellerName || STORE.name)}</small>
      <span class="pill st-${p.status === "active" ? "delivered" : p.status === "pending" ? "new" : "cancelled"}">${p.status === "active" ? "منشور" : p.status === "pending" ? "بانتظار الموافقة" : "مخفي"}</span>${p.inStock === false ? ` <span class="pill st-cancelled">نفد</span>` : ""}</div>
      <div class="col">${p.status === "pending" ? `<button class="iconbtn ok" data-act="approveProd" data-id="${esc(p.id)}" aria-label="موافقة">${icon("check")}</button>` : ""}<a href="#/admin/product?id=${esc(p.id)}" class="iconbtn">${icon("edit")}</a></div></div>`).join("")}</div>`);
  $("#aps").oninput = e => $$("#apl .arow").forEach(r => r.hidden = !r.dataset.n.includes(e.target.value.trim()));
};

R["admin/product"] = async params => {
  if (!needAdmin()) return;
  const id = params.get("id"); const p = id ? (await db.getProduct(id)) || {} : { art: "zahdi", category: "daily", status: "active" };
  admShell("products", `<button class="btn ghost small" data-act="back" data-href="#/admin/products">${icon("back")}<span>رجوع</span></button>` + productForm(p, { admin: true }));
  bindProductForm(p, { admin: true, done: () => (location.hash = "#/admin/products") });
};

R["admin/sellers"] = async () => {
  if (!needAdmin()) return;
  const u = (await db.listUsers()).filter(x => x.sellerStatus && x.sellerStatus !== "none");
  const lab = { pending: "جديد", approved: "مقبول", rejected: "مرفوض" };
  admShell("sellers", u.map(x => `<div class="card"><div class="row between"><b>${esc(x.shopName)}</b><span class="pill st-${x.sellerStatus === "approved" ? "delivered" : x.sellerStatus === "pending" ? "new" : "cancelled"}">${lab[x.sellerStatus]}</span></div>
    <p>${esc(x.name)} • <span dir="ltr">${esc(x.phone)}</span> • ${esc(x.shopGov || "")}</p>${x.shopAbout ? `<p class="muted">${esc(x.shopAbout)}</p>` : ""}
    <div class="row gap">${x.sellerStatus !== "approved" ? `<button class="btn primary" data-act="sellerSet" data-id="${esc(x.uid)}" data-s="approved">${icon("check")}<span>قبول</span></button>` : ""}${x.sellerStatus !== "rejected" ? `<button class="btn danger-o" data-act="sellerSet" data-id="${esc(x.uid)}" data-s="rejected">${icon("x")}<span>${x.sellerStatus === "approved" ? "إيقاف" : "رفض"}</span></button>` : ""}<a class="btn ghost" href="tel:${esc(x.phone)}">${icon("phone")}</a></div></div>`).join("") || `<p class="muted pad">لا توجد طلبات بائعين بعد.</p>`);
};

R["admin/users"] = async () => {
  if (!needAdmin()) return;
  const [u, orders] = await Promise.all([db.listUsers(), db.listAllOrders()]);
  const cnt = id => orders.filter(o => o.uid === id && o.status !== "cancelled");
  admShell("users", `<div class="kpis"><div class="kpi">${icon("users")}<b>${ar(u.length)}</b><small>زبون مسجل</small></div><div class="kpi">${icon("bag")}<b>${ar(new Set(orders.map(o => o.uid)).size)}</b><small>اشترى مرة على الأقل</small></div></div>
    <div class="sinput mt">${icon("search")}<input id="aus" placeholder="بحث بالاسم أو الرقم"></div>
    <div id="aul">${u.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).map(x => { const c = cnt(x.uid); return `<div class="arow card" data-n="${esc(x.name + " " + x.phone)}"><span class="aimg av">${x.photo ? `<img src="${esc(x.photo)}" alt="" referrerpolicy="no-referrer">` : icon("user")}</span><div><b>${esc(x.name)}</b><small dir="ltr">${esc(x.phone || "")}</small><small>${esc(x.gov || "")} • ${ar(c.length)} طلب • ${ar(c.reduce((a, o) => a + o.total, 0))} د.ع</small></div><a class="iconbtn" href="tel:${esc(x.phone)}">${icon("phone")}</a></div>`; }).join("")}</div>`);
  $("#aus").oninput = e => $$("#aul .arow").forEach(r => r.hidden = !r.dataset.n.includes(normPhone(e.target.value) || e.target.value.trim()) && !r.dataset.n.includes(e.target.value.trim()));
};

R["admin/coupons"] = async () => {
  if (!needAdmin()) return;
  const l = await db.listCoupons();
  admShell("coupons", `<div class="card form"><h3>كوبون جديد</h3>
    <div class="row gap"><label class="fld"><span>الكود</span><input id="kc" dir="ltr" placeholder="EID20"></label><label class="fld"><span>الخصم ٪</span><input id="kp" type="number" value="10"></label></div>
    <label class="fld"><span>أقل مبلغ للطلب (د.ع)</span><input id="km" type="number" value="20000"></label>
    <button class="btn primary" data-act="addCoupon">${icon("plus")}<span>إضافة</span></button></div>
    ${l.map(c => `<div class="arow card"><span class="aimg tagc">${icon("tag")}</span><div><b dir="ltr">${esc(c.code)}</b><small>خصم ${ar(c.pct)}٪ • للطلبات فوق ${ar(c.minTotal)} د.ع</small></div>
      <div class="col"><label class="switch mini"><input type="checkbox" data-act="toggleCoupon" data-id="${esc(c.code)}" ${c.active ? "checked" : ""}><i></i></label><button class="iconbtn danger" data-act="delCoupon" data-id="${esc(c.code)}">${icon("trash")}</button></div></div>`).join("")}`);
};

R["admin/settings"] = async () => {
  if (!needAdmin()) return;
  const s = await db.getSettings();
  admShell("settings", `<div class="card form"><h3>${icon("truck")} التوصيل</h3>
    <label class="fld"><span>أجور التوصيل داخل بغداد</span><input id="sb" type="number" value="${s.deliveryBaghdad}"></label>
    <label class="fld"><span>أجور التوصيل للمحافظات</span><input id="so" type="number" value="${s.deliveryOther}"></label>
    <label class="fld"><span>توصيل مجاني للطلبات فوق</span><input id="sf" type="number" value="${s.freeOver}"></label>
    <h3>${icon("whatsapp")} التواصل</h3>
    <label class="fld"><span>رقم واتساب المتجر (مثال 9647701234567)</span><input id="sw" dir="ltr" value="${esc(s.whatsapp)}"></label>
    <label class="fld"><span>الشريط الإعلاني</span><input id="sa" value="${esc(s.announcement)}"></label>
    <h3>${icon("image")} اللافتات المتحركة</h3>
    ${s.banners.map((b, i) => `<div class="bnr" data-i="${i}"><input value="${esc(b.title)}" placeholder="العنوان"><input value="${esc(b.sub)}" placeholder="الوصف"><input value="${esc(b.cta)}" placeholder="نص الزر"><input value="${esc(b.link)}" dir="ltr" placeholder="#/p/barhi"></div>`).join("")}
    <button class="btn big primary" data-act="saveSettings">${icon("check")}<span>حفظ الإعدادات</span></button></div>`);
};

R["admin/devices"] = async () => {
  if (!needAdmin()) return;
  const l = await db.listAdminDevices();
  admShell("devices", `<div class="card"><p>${icon("shield")} كل حساب إدارة يعمل على جهازين كحد أقصى. لتغيير جهاز، يصفّر المدير الآخر أجهزتك ثم تدخل من الجهاز الجديد.</p><small class="muted">رمز هذا الجهاز: <span dir="ltr">${DEVICE_ID.slice(0, 8)}</span></small></div>
    ${l.map(a => `<div class="card"><div class="row between"><b>${a.name}</b><span class="pill ${a.devices.length >= 2 ? "st-cancelled" : "st-delivered"}">${ar(a.devices.length)} / ٢ جهاز</span></div><small class="muted" dir="ltr">${esc(a.email)}</small>
      <ul class="devs">${a.devices.map(d => `<li>${icon("phone")} <span dir="ltr">${esc(d.slice(0, 8))}</span>${d === DEVICE_ID ? " (هذا الجهاز)" : ""}</li>`).join("")}</ul>
      ${a.email !== S.user.email && a.uid && a.devices.length ? `<button class="btn danger-o" data-act="resetDevs" data-id="${esc(a.uid)}">تصفير أجهزة ${a.name}</button>` : ""}</div>`).join("")}`);
};

// ================= الأفعال =================
const ACT = {
  async google() {
    if (DEMO) {
      const w = sheet(`<h3 class="sheet-title">دخول تجريبي</h3><p class="hint">${icon("info")} الدخول الحقيقي بغوغل يعمل بعد ربط Firebase.</p><label class="fld"><span>اسمك</span><input id="dn" value="زبون رافديت"></label><button class="btn big primary" id="dgo">دخول</button>`);
      $("#dgo", w).onclick = () => { closeSheet(); db.googleLogin($("#dn", w).value.trim()); };
      return;
    }
    try { await db.googleLogin(); } catch (e) { console.error(e); toast("تعذّر الدخول بغوغل، حاول مرة أخرى", "err"); }
  },
  adminLogin: adminLoginSheet,
  async logout() { if (await ask("هل تريد تسجيل الخروج؟", "خروج")) { await db.logout(); location.hash = "#/"; } },
  async deleteAccount() {
    if (!(await ask("سيُحذف حسابك وبياناتك وطلباتك نهائيًّا ولا يمكن التراجع. هل تريد المتابعة؟", "احذف نهائيًّا"))) return;
    try { await db.deleteAccount(S.user.uid); toast("حُذف حسابك وبياناتك نهائيًّا"); location.hash = "#/"; }
    catch (e) { console.error(e); toast("تعذّر حذف الحساب، حاول مرة أخرى", "err"); }
  },
  back(el) { if (el.dataset.href) location.hash = el.dataset.href; else if (history.length > 1) history.back(); else location.hash = "#/"; },
  async fav(el) {
    const id = el.dataset.id, i = S.favs.indexOf(id);
    i >= 0 ? S.favs.splice(i, 1) : S.favs.push(id);
    ls.set("rd_favs", S.favs); vibrate(15);
    $$(`[data-act="fav"][data-id="${CSS.escape(id)}"]`).forEach(b => { b.classList.toggle("on", i < 0); b.classList.remove("beat"); void b.offsetWidth; b.classList.add("beat"); });
    if (i < 0) toast("أُضيف إلى المفضلة");
    if (S.user && !S.user.isAdmin) db.saveUser(S.user.uid, { favs: S.favs }).catch(() => {});
  },
  quickAdd(el) {
    const p = prodById(el.dataset.id); if (!p) return;
    if (p.options.length > 1) { addToCart(p, 0, 1); } else addToCart(p, 0, 1);
    flyToCart(el.closest(".pcard")?.querySelector(".pimg") || el);
    el.classList.add("done"); setTimeout(() => el.classList.remove("done"), 900);
  },
  share(el) {
    const p = prodById(el.dataset.id); const url = location.href.split("#")[0] + "#/p/" + p.id;
    if (navigator.share) navigator.share({ title: p.name, text: `${p.name} من ${STORE.name}`, url }).catch(() => {});
    else { navigator.clipboard?.writeText(url); toast("نُسخ الرابط"); }
  },
  review(el) { reviewSheet(el.dataset.id); },
  rmCart(el) { S.cart.splice(+el.dataset.i, 1); saveCart(); vibrate(15); R.cart(); },
  async coupon() {
    const code = $("#cc").value.trim().toUpperCase(); if (!code) { S.coupon = null; return R.cart(); }
    const c = await db.getCoupon(code).catch(() => null);
    if (!c || !c.active) { S.coupon = null; toast("الكود غير صحيح أو منتهي", "err"); return; }
    const sub = totals().sub;
    if (sub < (c.minTotal || 0)) return toast(`هذا الكود للطلبات فوق ${moneyTxt(c.minTotal)}`, "err");
    S.coupon = c; toast(`تم تطبيق خصم ${ar(c.pct)}٪`); confetti(); R.cart();
  },
  async reorder(el) {
    const o = await db.getOrder(el.dataset.id); let n = 0;
    o.items.forEach(i => { const p = prodById(i.pid); if (!p || p.inStock === false) return; const k = Math.max(0, p.options.findIndex(x => x.label === i.opt)); const ex = S.cart.find(c => c.pid === p.id && c.opt === k); ex ? ex.qty += i.qty : S.cart.push({ pid: p.id, opt: k, qty: i.qty }); n++; });
    saveCart(); toast(n ? "أُضيفت المنتجات إلى السلة" : "المنتجات غير متوفرة حاليًا", n ? "ok" : "err"); if (n) location.hash = "#/cart";
  },
  async cancelOrder(el) {
    if (!(await ask("هل تريد إلغاء الطلب؟", "إلغاء الطلب"))) return;
    const o = await db.getOrder(el.dataset.id);
    await db.updateOrder(o.id, { status: "cancelled", history: [...(o.history || []), { s: "cancelled", at: Date.now() }] });
    toast("أُلغي الطلب"); R.order(o.id);
  },
  editProfile,
  terms() {
    sheet(`<h3 class="sheet-title">الشروط والخصوصية والاسترجاع</h3><div class="terms">
      <h4>الخصوصية</h4><p>نستعمل اسمك وبريدك من غوغل ورقم موبايلك وعنوانك لتوصيل طلباتك والتواصل معك فقط، ولا نبيع بياناتك لأي جهة.</p>
      <h4>الطلب والدفع</h4><p>الدفع نقدًا عند الاستلام. يتصل بك فريقنا لتأكيد الطلب قبل تجهيزه، والأسعار المعروضة بالدينار العراقي.</p>
      <h4>الاسترجاع والاستبدال</h4><p>افحص طلبك عند الاستلام. إن وجدت عيبًا في المنتج أو اختلافًا عن الطلب فلك حق رفضه أو استبداله خلال ٢٤ ساعة من الاستلام بالتواصل معنا.</p>
      <h4>البائعون</h4><p>تراجع الإدارة كل بائع وكل منتج قبل نشره، والبائع مسؤول عن جودة منتجه.</p></div>
      <button class="btn big primary" onclick="document.querySelector('.sheet-wrap').click()">فهمت</button>`);
  },
  async install() { if (!S.installEvt) return; S.installEvt.prompt(); await S.installEvt.userChoice; S.installEvt = null; R.account(); },
  voice() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition; const r = new SR();
    r.lang = "ar-IQ"; r.interimResults = false; const b = $(".mic"); b.classList.add("rec"); toast("تكلّم الآن…");
    r.onresult = e => { $("#q").value = e.results[0][0].transcript; $("#q").dispatchEvent(new Event("input")); };
    r.onend = () => b.classList.remove("rec"); r.onerror = () => toast("لم أسمع جيدًا، حاول مجددًا", "err");
    r.start();
  },
  // إدارة
  async seed() { await db.seed(); await refreshProducts(true); toast("تمت تعبئة المنتجات"); R.admin(); },
  async setStatus(el) {
    const o = await db.getOrder(el.dataset.id), s = el.dataset.s; if (o.status === s) return;
    if (s === "cancelled" && !(await ask("إلغاء هذا الطلب؟", "إلغاء"))) return;
    await db.updateOrder(o.id, { status: s, history: [...(o.history || []), { s, at: Date.now() }] });
    toast("تم تحديث الحالة: " + statusOf(s).name); R["admin/order"](o.id);
  },
  async approveProd(el) { await db.patchProduct(el.dataset.id, { status: "active" }); await refreshProducts(true); toast("نُشر المنتج"); R["admin/products"](); },
  async sellerSet(el) { await db.saveUser(el.dataset.id, { sellerStatus: el.dataset.s }); toast(el.dataset.s === "approved" ? "قُبل البائع" : "تم التحديث"); R["admin/sellers"](); },
  async addCoupon() {
    const code = $("#kc").value.trim().toUpperCase().replace(/[^A-Z0-9]/g, ""); if (code.length < 3) return toast("الكود ٣ أحرف إنجليزية أو أرقام على الأقل", "err");
    await db.saveCoupon({ code, pct: Math.max(1, Math.min(90, +$("#kp").value || 10)), minTotal: +$("#km").value || 0, active: true }); toast("أُضيف الكوبون"); R["admin/coupons"]();
  },
  async toggleCoupon(el) { const c = (await db.listCoupons()).find(x => x.code === el.dataset.id); await db.saveCoupon({ ...c, active: el.checked }); toast(el.checked ? "فُعّل الكوبون" : "أُوقف الكوبون"); },
  async delCoupon(el) { if (await ask("حذف الكوبون " + el.dataset.id + "؟", "حذف")) { await db.deleteCoupon(el.dataset.id); R["admin/coupons"](); } },
  async saveSettings() {
    const s = await db.getSettings();
    Object.assign(s, { deliveryBaghdad: +$("#sb").value || 0, deliveryOther: +$("#so").value || 0, freeOver: +$("#sf").value || 0, whatsapp: $("#sw").value.replace(/\D/g, ""), announcement: $("#sa").value.trim() });
    s.banners = $$(".bnr").map((r, i) => { const [a, b, c, d] = $$("input", r); return { ...s.banners[i], title: a.value, sub: b.value, cta: c.value, link: d.value }; });
    await db.saveSettings(s); S.settings = s; toast("حُفظت الإعدادات");
  },
  async resetDevs(el) { if (await ask("تصفير أجهزة هذا المدير؟ سيحتاج للدخول من جديد.", "تصفير")) { await db.resetAdminDevices(el.dataset.id); toast("تم التصفير"); R["admin/devices"](); } }
};

document.addEventListener("click", e => {
  const el = e.target.closest("[data-act]"); if (!el || el.tagName === "INPUT") return;
  const f = ACT[el.dataset.act]; if (!f) return;
  e.preventDefault(); e.stopPropagation(); f(el, e);
});
document.addEventListener("change", e => { const el = e.target.closest('input[data-act]'); if (el && ACT[el.dataset.act]) ACT[el.dataset.act](el, e); });

// ================= العد التنازلي =================
setInterval(() => {
  const els = $$("[data-countdown]"); if (!els.length) return;
  const end = new Date(); end.setHours(24, 0, 0, 0); let s = Math.max(0, (end - Date.now()) / 1000 | 0);
  const t = [s / 3600 | 0, (s % 3600) / 60 | 0, s % 60].map(x => String(x).padStart(2, "0"));
  els.forEach(e => e.innerHTML = `${icon("clock")} ينتهي خلال <b dir="ltr">${t.map(x => ar(+x).padStart(2, "٠")).join(":")}</b>`);
}, 1000);

// ================= التوجيه =================
async function refreshProducts(all = false) { S.products = await db.listProducts({ all: false }).catch(() => S.products); }

function route() {
  if (!S.user) return welcome();
  if (!S.user.isAdmin && !S.user.isGuest && !S.profile?.phone) return phoneGate();
  if (!$("#view")) shell();
  closeSheet();
  const [path, qs] = (location.hash.slice(2) || "").split("?");
  const params = new URLSearchParams(qs || "");
  const parts = path.split("/").filter(Boolean);
  if (S.user.isAdmin && !parts[0]) return R.admin();
  if (!parts.length) return R.home();
  const two = parts[0] + "/" + parts[1];
  if (R[two] && parts.length === 2 && !["admin/order", "admin/product"].includes(two)) return R[two](params);
  if (parts[0] === "admin" && parts.length === 3) return R["admin/" + parts[1]](decodeURIComponent(parts[2]));
  if (R[two]) return R[two](params);
  const f = R[parts[0]];
  if (!f) return R.home();
  return parts[1] ? f(decodeURIComponent(parts[1])) : f(params);
}

// ================= الإقلاع =================
async function boot() {
  applyPrefs();
  try { await initDB(); } catch (e) { console.error(e); $("#app").innerHTML = `<div class="empty"><h2>تعذّر الاتصال</h2><p>تحقق من الإنترنت ثم أعد المحاولة.</p><button class="btn big primary" onclick="location.reload()">إعادة المحاولة</button></div>`; return; }
  [S.settings, S.products] = await Promise.all([db.getSettings().catch(() => null), db.listProducts().catch(() => [])]);
  S.settings ||= (await import("./data.js?v=7")).DEFAULT_SETTINGS;
  let first = true;
  db.onAuth(async u => {
    if (!u && GUEST_MODE) {
      try { await db.guestLogin(); return; } // سيُستدعى onAuth مجددًا بالزائر
      catch (e) { console.warn("guest auth", e); u = { uid: "", name: "زائر", email: "", photo: "", isAdmin: false, isGuest: true }; }
    }
    S.user = u;
    if (u && !u.isAdmin && u.uid) {
      S.profile = await db.getUser(u.uid).catch(() => null);
      if (S.profile?.favs?.length) { S.favs = [...new Set([...S.favs, ...S.profile.favs])]; ls.set("rd_favs", S.favs); }
    } else S.profile = null;
    if (u?.isAdmin) S.products = await db.listProducts().catch(() => S.products);
    if (u && !u.isAdmin) { await K.loadMember().catch(() => null); await K.loadStaff().catch(() => null); } else { S.member = null; S.staff = null; S.staffTabs = []; }
    $("#app").innerHTML = ""; route(); K.refreshBadges().catch(() => {});
    if (first) { first = false; $("#splash")?.classList.add("hide"); setTimeout(() => $("#splash")?.remove(), 800); }
  });
}
const K = { R, ACT, S, $, $$, esc, ar, setView, sheet, closeSheet, toast, ask, back, empty, compressImage, vibrate, fmtDate, confetti, phoneError, normPhone, productArt, STORE, admShell };
ACT.lang = () => switchLang(isEN() ? "ar" : "en");
installB2B(K);
setInterval(() => S.user && (document.visibilityState === "visible" || S.user.isAdmin || S.staffTabs?.includes("requests")) && K.refreshBadges().catch(() => {}), 45000);
window.addEventListener("hashchange", () => S.user !== undefined && route());
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); S.installEvt = e; });
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
boot();
