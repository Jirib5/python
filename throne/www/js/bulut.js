// Bulut kaydı (0.87): ilerleme hesaba bağlanır, başka cihazda kaldığın yerden devam edilir.
//  İki yol var:
//   1) claude.ai'daki oyun sayfası: oyuncunun Claude hesabına otomatik kaydedilir (db + user yetkisi).
//   2) Web ve PWA sürümü: "Google ile giriş yap" (Firebase Authentication + Firestore). Ayarlar bulut-ayar.js'te.
//  Kaydedilen: localStorage'daki "throne" ile başlayan bütün anahtarlar (kayıt yerleri, saltanat, ayarlar, nişanlar).
//  Her anahtar gzip ile sıkıştırılır ve parçalara bölünür; "meta" belgesi hangi anahtarın kaç parça olduğunu ve zamanı tutar.
import { _t, DATE_LOC } from "./i18n.js";
import { FIREBASE } from "./bulut-ayar.js";

const META = "throne_cloud_meta";          // yalnız bu cihazda: son yerel değişikliğin zamanı
const PART = 180000;                         // bir belgeye en çok bu kadar karakter
const FB = "10.12.2";                        // Firebase web SDK sürümü
const raw = { set: Storage.prototype.setItem, rm: Storage.prototype.removeItem };
const st = { kind: null, label: "", busy: false, last: 0, err: "", user: "", ready: false, listeners: [] };
let be = null, timer = 0, sent = {};

const ours = k => k && k.startsWith("throne") && k !== META;
const lmeta = () => { try { return JSON.parse(localStorage.getItem(META)) || { t: 0 }; } catch (e) { return { t: 0 }; } };
const wmeta = o => { try { raw.set.call(localStorage, META, JSON.stringify({ ...lmeta(), ...o })); } catch (e) {} };
const emit = () => st.listeners.forEach(f => { try { f(st); } catch (e) {} });
export const cloudState = () => st;
export const onCloud = f => { st.listeners.push(f); };
export const googleReady = () => !!(FIREBASE.apiKey && FIREBASE.projectId && FIREBASE.appId);
const isSave = k => /save|realm/.test(k);
const hasSaves = () => Object.keys(localStorage).some(k => ours(k) && isSave(k));

// ------------------------------------------------------------ sıkıştırma
async function pack(s) {
  if (typeof CompressionStream === "undefined") return "u" + s;
  const buf = await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer();
  let b = ""; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 0x8000) b += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return "z" + btoa(b);
}
async function unpack(s) {
  if (s[0] === "u") return s.slice(1);
  const bin = atob(s.slice(1)), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
}
const docName = (k, i) => "p_" + k.replace(/[^\w-]/g, "_") + "_" + i;

// ------------------------------------------------------------ yükle ve indir
async function push(force) {
  if (!be || st.busy) return;
  st.busy = true; st.err = ""; emit();
  try {
    const keys = Object.keys(localStorage).filter(ours), n = {};
    for (const k of keys) {
      const v = localStorage.getItem(k) || "";
      const p = await pack(v), parts = Math.max(1, Math.ceil(p.length / PART)); n[k] = parts;
      if (!force && sent[k] === p) continue;
      for (let i = 0; i < parts; i++) await be.set(docName(k, i), { d: p.slice(i * PART, (i + 1) * PART) });
      sent[k] = p;
    }
    const t = lmeta().t || Date.now();
    await be.set("meta", { t, keys, n, at: Date.now() });
    wmeta({ t, up: Date.now() }); st.last = Date.now();
  } catch (e) { st.err = String((e && e.message) || e).slice(0, 140); }
  st.busy = false; emit();
}
async function pull(M) {
  st.busy = true; emit();
  const out = {};
  for (const k of M.keys || []) {
    let s = ""; for (let i = 0; i < (M.n[k] || 1); i++) { const d = await be.get(docName(k, i)); if (!d) throw new Error(_t("Buluttaki kayıt eksik.")); s += d.d; }
    out[k] = await unpack(s); sent[k] = s;
  }
  for (const k of Object.keys(localStorage)) if (ours(k) && !(k in out)) raw.rm.call(localStorage, k);
  for (const k in out) raw.set.call(localStorage, k, out[k]);
  wmeta({ t: M.t, up: Date.now() });
  location.reload();
}
// bağlanınca: hangisi yeni?
async function reconcile(ask) {
  let M = null;
  try { M = await be.get("meta"); } catch (e) { st.err = String((e && e.message) || e).slice(0, 140); emit(); return; }
  const L = lmeta();
  if (!M || !M.keys) { if (!L.t) wmeta({ t: Date.now() }); return push(true); }
  if (!hasSaves()) return pull(M);
  if ((M.t || 0) > (L.t || 0) + 1000) {
    const when = new Date(M.at || M.t).toLocaleString(DATE_LOC, { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
    const ok = await ask(_t`Hesabındaki kayıt bu cihazdakinden daha yeni (${when}). Hesabındakini yükleyeyim mi? Bu cihazdaki ilerlemenin yerini alır.`);
    if (ok === true) return pull(M);
    if (ok === false) { wmeta({ t: Date.now() }); return push(true); }
    return;
  }
  return push(false);
}

// her yerel kayıt değişikliği bulutu 20 saniye sonra günceller
function watch() {
  Storage.prototype.setItem = function (k, v) { raw.set.call(this, k, v); if (this === localStorage && ours(k)) dirty(k); };
  Storage.prototype.removeItem = function (k) { raw.rm.call(this, k); if (this === localStorage && ours(k)) dirty(k); };
  document.addEventListener("visibilitychange", () => { if (document.hidden && timer) { clearTimeout(timer); timer = 0; push(false); } });
}
function dirty(k) { if (isSave(k)) wmeta({ t: Date.now() }); if (!be) return; clearTimeout(timer); timer = setTimeout(() => { timer = 0; push(false); }, 20000); }
export const cloudSaveNow = () => { clearTimeout(timer); timer = 0; return push(false); };

// ------------------------------------------------------------ 1) Claude hesabı
async function claudeBackend() {
  const C = window.claude; if (!C || typeof C.use !== "function") return null;
  const tmo = new Promise(r => setTimeout(() => r(null), 25000));
  const [db, user] = await Promise.race([Promise.all([C.use("db"), C.use("user")]), tmo.then(() => [null, null])]);
  if (!db || !user) return null;
  const id = await user.id(); if (!id) return null;
  const ref = n => db.doc("data/users/" + id + "/" + n);
  return { kind: "claude", label: _t("Claude hesabı"), get: async n => { const s = await ref(n).get(); return s.exists ? s.data() : null; }, set: (n, o) => ref(n).set(o) };
}
// ------------------------------------------------------------ 2) Google (Firebase)
let fb = null;
async function firebase() {
  if (fb) return fb;
  const u = m => `https://www.gstatic.com/firebasejs/${FB}/firebase-${m}.js`;
  const [A, Au, F] = await Promise.all([import(u("app")), import(u("auth")), import(u("firestore"))]);
  const app = A.initializeApp(FIREBASE), auth = Au.getAuth(app), fs = F.getFirestore(app);
  fb = { Au, F, auth, fs };
  return fb;
}
function googleBackend(uid) {
  const { F, fs } = fb, ref = n => F.doc(fs, "empeira", uid, "kayit", n);
  return { kind: "google", label: "Google", get: async n => { const s = await F.getDoc(ref(n)); return s.exists() ? s.data() : null; }, set: (n, o) => F.setDoc(ref(n), o) };
}
export async function googleSignIn() {
  if (!googleReady()) return { err: "setup" };
  try {
    const { Au, auth } = await firebase(), P = new Au.GoogleAuthProvider();
    try { await Au.signInWithPopup(auth, P); } catch (e) { if (/popup/.test(String(e && e.code))) await Au.signInWithRedirect(auth, P); else throw e; }
    return { ok: 1 };
  } catch (e) { return { err: String((e && (e.code || e.message)) || e) }; }
}
export async function googleSignOut() {
  if (!fb) return; await fb.Au.signOut(fb.auth);
}

// açılışta bir kez: hangi yol varsa bağlan. ask(text) → true (buluttakini yükle) / false (bu cihazdakini yaz) / null (vazgeç)
export async function initCloud(ask) {
  if (st.ready) return; st.ready = true;
  watch();
  const cb = await claudeBackend().catch(() => null);
  if (cb) { be = cb; st.kind = cb.kind; st.label = cb.label; emit(); return reconcile(ask); }
  if (!googleReady()) { emit(); return; }
  try {
    const { Au, auth } = await firebase();
    Au.onAuthStateChanged(auth, u => {
      if (u) { be = googleBackend(u.uid); st.kind = "google"; st.label = "Google"; st.user = u.displayName || u.email || ""; emit(); reconcile(ask); }
      else { be = null; st.kind = null; st.user = ""; emit(); }
    });
  } catch (e) { st.err = String((e && e.message) || e).slice(0, 140); emit(); }
}
export const CLOUD_TEST = { pack, unpack, push, pull, reconcile, lmeta, setBackend: b => { be = b; st.kind = b && b.kind; } };
