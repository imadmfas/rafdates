// طبقة البيانات: Firebase عند توفر الإعدادات، وإلا وضع تجريبي محلي
import { FIREBASE_CONFIG, ADMINS, MAX_ADMIN_DEVICES, DEMO_ADMIN_HASHES } from "./config.js?v=6";
import { SEED_PRODUCTS, SEED_COUPONS, DEFAULT_SETTINGS } from "./data.js?v=6";

export const DEMO = !FIREBASE_CONFIG.apiKey;
const V = "10.12.2";
const deviceId = (() => {
  let d = localStorage.getItem("rd_device");
  if (!d) { d = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now()); localStorage.setItem("rd_device", d); }
  return d;
})();
export const DEVICE_ID = deviceId;

const adminByEmail = e => ADMINS.find(a => a.email === (e || "").toLowerCase());
export const adminEmail = key => (ADMINS.find(a => a.key === key.trim().toLowerCase()) || {}).email || key.trim().toLowerCase();

async function sha256(t) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
}

let impl;

// ---------------- الوضع التجريبي ----------------
function demoImpl() {
  const K = "rd_demo_";
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(K + k)) ?? d; } catch { return d; } };
  const set = (k, v) => localStorage.setItem(K + k, JSON.stringify(v));
  if (!get("seeded")) {
    set("products", SEED_PRODUCTS.map(p => ({ ...p, createdAt: Date.now() })));
    set("coupons", SEED_COUPONS); set("settings", DEFAULT_SETTINGS); set("orders", []); set("users", {}); set("reviews", {}); set("seeded", 1);
  }
  let listeners = [];
  const emit = () => listeners.forEach(f => f(get("session", null)));
  return {
    onAuth(cb) { listeners.push(cb); setTimeout(() => cb(get("session", null)), 0); },
    async googleLogin(name) {
      const uid = "demo_" + (name || "user").replace(/\s+/g, "_");
      const s = { uid, name: name || "زبون رافديت", email: uid + "@gmail.com", photo: "", isAdmin: false };
      set("session", s); emit(); return s;
    },
    async adminLogin(key, pass) {
      const k = key.trim().toLowerCase().split("@")[0];
      if (!DEMO_ADMIN_HASHES[k] || (await sha256(pass)) !== DEMO_ADMIN_HASHES[k]) throw new Error("بيانات الدخول غير صحيحة");
      const devs = get("adev_" + k, []);
      if (!devs.includes(deviceId)) {
        if (devs.length >= MAX_ADMIN_DEVICES) throw new Error("هذا الحساب مفعّل على جهازين مسبقًا");
        devs.push(deviceId); set("adev_" + k, devs);
      }
      const a = ADMINS.find(x => x.key === k);
      const s = { uid: "admin_" + k, name: a.name, email: a.email, isAdmin: true };
      set("session", s); emit(); return s;
    },
    async logout() { set("session", null); emit(); },
    async guestLogin() {
      let id = get("guest_id", null); if (!id) { id = "guest_" + Date.now().toString(36); set("guest_id", id); }
      const s = { uid: id, name: "زائر", email: "", photo: "", isAdmin: false, isGuest: true };
      set("session", s); emit(); return s;
    },
    async deleteAccount(uid) {
      const u = get("users", {}); delete u[uid]; set("users", u);
      set("orders", get("orders", []).filter(o => o.uid !== uid));
      set("session", null); emit();
    },
    async getUser(uid) { return get("users", {})[uid] || null; },
    async saveUser(uid, data) { const u = get("users", {}); u[uid] = { ...(u[uid] || {}), ...data, uid }; set("users", u); return u[uid]; },
    async listUsers() { return Object.values(get("users", {})); },
    async listProducts({ all = false, sellerId = null } = {}) {
      let p = get("products", []);
      if (sellerId) return p.filter(x => x.sellerId === sellerId);
      return all ? p : p.filter(x => x.status === "active");
    },
    async getProduct(id) { return get("products", []).find(x => x.id === id) || null; },
    async saveProduct(prod) {
      const p = get("products", []); if (!prod.id) prod.id = "p" + Date.now().toString(36);
      const i = p.findIndex(x => x.id === prod.id); i >= 0 ? (p[i] = { ...p[i], ...prod }) : p.unshift({ createdAt: Date.now(), ...prod });
      set("products", p); return prod;
    },
    async patchProduct(id, data) { const p = get("products", []); const i = p.findIndex(x => x.id === id); if (i >= 0) { p[i] = { ...p[i], ...data }; set("products", p); } },
    async deleteProduct(id) { set("products", get("products", []).filter(x => x.id !== id)); },
    async listReviews(pid) { return (get("reviews", {})[pid] || []).sort((a, b) => b.at - a.at); },
    async saveReview(pid, uid, r) { const all = get("reviews", {}); const l = (all[pid] || []).filter(x => x.uid !== uid); l.push({ ...r, uid }); all[pid] = l; set("reviews", all); return l; },
    async createOrder(o) { const l = get("orders", []); o.id = "o" + Date.now().toString(36); l.unshift(o); set("orders", l); return o; },
    async getOrder(id) { return get("orders", []).find(x => x.id === id) || null; },
    async listMyOrders(uid) { return get("orders", []).filter(x => x.uid === uid); },
    async listSellerOrders(uid) { return get("orders", []).filter(x => (x.sellerIds || []).includes(uid)); },
    async listAllOrders() { return get("orders", []); },
    async updateOrder(id, data) { const l = get("orders", []); const i = l.findIndex(x => x.id === id); if (i >= 0) { l[i] = { ...l[i], ...data }; set("orders", l); } },
    async getCoupon(code) { return get("coupons", []).find(c => c.code === code) || null; },
    async listCoupons() { return get("coupons", []); },
    async saveCoupon(c) { const l = get("coupons", []).filter(x => x.code !== c.code); l.push(c); set("coupons", l); },
    async deleteCoupon(code) { set("coupons", get("coupons", []).filter(x => x.code !== code)); },
    async getSettings() { return { ...DEFAULT_SETTINGS, ...get("settings", {}) }; },
    async saveSettings(s) { set("settings", s); },
    async listAdminDevices() { return ADMINS.map(a => ({ uid: "admin_" + a.key, email: a.email, name: a.name, devices: get("adev_" + a.key, []) })); },
    async resetAdminDevices(uid) { set("adev_" + uid.replace("admin_", ""), []); },
    // ---- واجهة عامة للمنصة التجارية ----
    async cGet(col, id) { return (get("c_" + col, {}))[id] || null; },
    async cSet(col, id, data, merge = true) { const c = get("c_" + col, {}); c[id] = { ...(merge ? c[id] || {} : {}), ...data, id }; set("c_" + col, c); return c[id]; },
    async cAdd(col, data) { const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); return this.cSet(col, id, data, false); },
    async cPatch(col, id, data) { return this.cSet(col, id, data, true); },
    async cDel(col, id) { const c = get("c_" + col, {}); delete c[id]; set("c_" + col, c); },
    async cInc(col, id, obj) {
      const c = get("c_" + col, {}); const add = (t, o) => { for (const [k, v] of Object.entries(o)) { if (typeof v === "number") t[k] = (t[k] || 0) + v; else add(t[k] ||= {}, v); } return t; };
      c[id] = add(c[id] || { id }, obj); set("c_" + col, c);
    },
    async cFind(col, field, op, val) {
      const l = Object.values(get("c_" + col, {}));
      if (!field) return l;
      return l.filter(x => op === "array-contains" ? (x[field] || []).includes(val) : x[field] === val);
    },
    async seed() { set("seeded", 0); location.reload(); }
  };
}

// ---------------- Firebase ----------------
async function fbImpl() {
  const base = `https://www.gstatic.com/firebasejs/${V}/`;
  const [{ initializeApp }, A, F] = await Promise.all([
    import(base + "firebase-app.js"), import(base + "firebase-auth.js"), import(base + "firebase-firestore.js")
  ]);
  const app = initializeApp(FIREBASE_CONFIG);
  const auth = A.getAuth(app);
  const db = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) });
  const { doc, getDoc, setDoc, updateDoc, deleteDoc, collection, getDocs, query, where, addDoc, arrayUnion } = F;
  const list = async q => (await getDocs(q)).docs.map(d => ({ id: d.id, ...d.data() }));
  const one = async ref => { const s = await getDoc(ref); return s.exists() ? { id: s.id, ...s.data() } : null; };
  try { await A.getRedirectResult(auth); } catch (e) { console.warn(e); }

  async function checkAdminDevice(user) {
    const ref = doc(db, "admins", user.uid);
    const d = await one(ref);
    const devs = d?.devices || [];
    if (devs.includes(deviceId)) return true;
    if (devs.length >= MAX_ADMIN_DEVICES) return false;
    if (!d) await setDoc(ref, { email: user.email, devices: [deviceId] });
    else await updateDoc(ref, { devices: arrayUnion(deviceId) });
    return true;
  }

  return {
    onAuth(cb) {
      A.onAuthStateChanged(auth, async u => {
        if (!u) return cb(null);
        if (u.isAnonymous) return cb({ uid: u.uid, name: "زائر", email: "", photo: "", isAdmin: false, isGuest: true });
        const adm = adminByEmail(u.email) && u.providerData.some(p => p.providerId === "password");
        if (adm) {
          const ok = await checkAdminDevice(u).catch(() => false);
          if (!ok) { await A.signOut(auth); sessionStorage.setItem("rd_admin_err", "هذا الحساب مفعّل على جهازين مسبقًا. اطلب من المدير الآخر تصفير أجهزتك."); return cb(null); }
        }
        cb({ uid: u.uid, name: adm ? adminByEmail(u.email).name : (u.displayName || "زبون رافديت"), email: u.email, photo: u.photoURL || "", isAdmin: !!adm });
      });
    },
    async googleLogin() {
      const p = new A.GoogleAuthProvider(); p.setCustomParameters({ prompt: "select_account" });
      try { await A.signInWithPopup(auth, p); }
      catch (e) {
        if (["auth/popup-blocked", "auth/operation-not-supported-in-this-environment", "auth/cancelled-popup-request"].includes(e.code)) return A.signInWithRedirect(auth, p);
        throw e;
      }
    },
    async adminLogin(key, pass) {
      try { await A.signInWithEmailAndPassword(auth, adminEmail(key), pass); }
      catch { throw new Error("بيانات الدخول غير صحيحة"); }
      const ok = await checkAdminDevice(auth.currentUser).catch(() => false);
      if (!ok) { await A.signOut(auth); throw new Error("هذا الحساب مفعّل على جهازين مسبقًا. اطلب من المدير الآخر تصفير أجهزتك."); }
    },
    logout: () => A.signOut(auth),
    guestLogin: () => A.signInAnonymously(auth),
    async deleteAccount(uid) {
      const u = auth.currentUser;
      if (!u) return;
      // تأكيد الهوية بجوجل قبل الحذف (شرط Firebase لحذف الحساب)
      await A.reauthenticateWithPopup(u, new A.GoogleAuthProvider());
      const mine = await list(query(collection(db, "orders"), where("uid", "==", uid)));
      for (const o of mine) await deleteDoc(doc(db, "orders", o.id));
      await deleteDoc(doc(db, "users", uid)).catch(() => {});
      await A.deleteUser(u);
    },
    getUser: uid => one(doc(db, "users", uid)),
    async saveUser(uid, data) { await setDoc(doc(db, "users", uid), { ...data, uid }, { merge: true }); return one(doc(db, "users", uid)); },
    listUsers: () => list(collection(db, "users")),
    listProducts({ all = false, sellerId = null } = {}) {
      if (sellerId) return list(query(collection(db, "products"), where("sellerId", "==", sellerId)));
      return list(all ? collection(db, "products") : query(collection(db, "products"), where("status", "==", "active")));
    },
    getProduct: id => one(doc(db, "products", id)),
    async saveProduct(p) {
      if (!p.id) { const r = await addDoc(collection(db, "products"), { ...p, createdAt: Date.now() }); p.id = r.id; await updateDoc(r, { id: r.id }); return p; }
      await setDoc(doc(db, "products", p.id), p, { merge: true }); return p;
    },
    patchProduct: (id, data) => updateDoc(doc(db, "products", id), data),
    deleteProduct: id => deleteDoc(doc(db, "products", id)),
    async listReviews(pid) { return (await list(collection(db, "products", pid, "reviews"))).sort((a, b) => b.at - a.at); },
    async saveReview(pid, uid, r) { await setDoc(doc(db, "products", pid, "reviews", uid), { ...r, uid }); return this.listReviews(pid); },
    async createOrder(o) { const r = await addDoc(collection(db, "orders"), o); return { ...o, id: r.id }; },
    getOrder: id => one(doc(db, "orders", id)),
    listMyOrders: uid => list(query(collection(db, "orders"), where("uid", "==", uid))),
    listSellerOrders: uid => list(query(collection(db, "orders"), where("sellerIds", "array-contains", uid))),
    listAllOrders: () => list(collection(db, "orders")),
    updateOrder: (id, data) => updateDoc(doc(db, "orders", id), data),
    getCoupon: code => one(doc(db, "coupons", code)),
    listCoupons: () => list(collection(db, "coupons")),
    saveCoupon: c => setDoc(doc(db, "coupons", c.code), c),
    deleteCoupon: code => deleteDoc(doc(db, "coupons", code)),
    async getSettings() { return { ...DEFAULT_SETTINGS, ...((await one(doc(db, "settings", "store"))) || {}) }; },
    saveSettings: s => setDoc(doc(db, "settings", "store"), s),
    async listAdminDevices() {
      const l = await list(collection(db, "admins"));
      return ADMINS.map(a => { const d = l.find(x => x.email === a.email); return { uid: d?.id, email: a.email, name: a.name, devices: d?.devices || [] }; });
    },
    resetAdminDevices: uid => updateDoc(doc(db, "admins", uid), { devices: [] }),
    // ---- واجهة عامة للمنصة التجارية ----
    cGet: (col, id) => one(doc(db, col, id)),
    async cSet(col, id, data, merge = true) { await setDoc(doc(db, col, id), { ...data, id }, { merge }); return { ...data, id }; },
    async cAdd(col, data) { const r = doc(collection(db, col)); await setDoc(r, { ...data, id: r.id }); return { ...data, id: r.id }; },
    cPatch: (col, id, data) => updateDoc(doc(db, col, id), data),
    cDel: (col, id) => deleteDoc(doc(db, col, id)),
    cInc(col, id, obj) {
      const conv = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === "number" ? F.increment(v) : conv(v)]));
      return setDoc(doc(db, col, id), conv(obj), { merge: true });
    },
    cFind: (col, field, op, val) => list(field ? query(collection(db, col), where(field, op, val)) : collection(db, col)),
    async seed() {
      for (const p of SEED_PRODUCTS) await setDoc(doc(db, "products", p.id), { ...p, createdAt: Date.now() });
      for (const c of SEED_COUPONS) await setDoc(doc(db, "coupons", c.code), c);
      await setDoc(doc(db, "settings", "store"), DEFAULT_SETTINGS, { merge: true });
    }
  };
}

export async function initDB() { impl = DEMO ? demoImpl() : await fbImpl(); return impl; }
export const db = new Proxy({}, { get: (_, k) => (...a) => impl[k](...a) });
