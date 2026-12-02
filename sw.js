// خدمة العمل دون اتصال لرافديت
const V = "rafdates-v5";
const CORE = ["./", "index.html", "css/style.css", "js/app.js", "js/db.js", "js/data.js", "js/art.js", "js/config.js", "js/i18n.js", "js/b2b.js", "icons/emblem.webp", "icons/logo-full.webp", "icons/icon-192.png", "manifest.webmanifest"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || /googleapis\.com\/(identitytoolkit|google\.firestore)|firestore\.googleapis|securetoken|\/__\/auth/.test(e.request.url)) return;
  if (u.origin === location.origin) {
    // الشبكة أولًا للملفات المحلية حتى تصل التحديثات فورًا
    e.respondWith(fetch(e.request, { cache: "no-cache" }).then(r => { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match("index.html"))));
  } else if (/fonts\.(googleapis|gstatic)\.com|gstatic\.com\/firebasejs/.test(u.host + u.pathname)) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(n => { const c = n.clone(); caches.open(V).then(x => x.put(e.request, c)); return n; })));
  }
});
