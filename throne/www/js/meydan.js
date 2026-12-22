// Kareli meydan (1.42): 8x5 kare, sıra tabanlı kısa çarpışma. Oyuncunun kara savaşı bu ekranda oynanabilir;
// istenmezse sonuç eskisi gibi paşanın hesabıyla kalır. Kayıplar gerçek orduya yazılır (realm.js savasYaz).
import { _t } from "./i18n.js";
import { COUNTRIES, PROV } from "./world.js";
import { fmtN, tech } from "./realm.js";
import { esc } from "./util.js";
import { sound, sfx } from "./audio.js";
import { banner, galley } from "./worldmap.js";
import { askerR } from "./istanbul.js";
import { horse, cannon } from "./battle.js";
import { azHareket, k01, yumusak, cik } from "./canli.js";

const W = 8, H = 5, TUR = 8, TAU = Math.PI * 2;
const TIP = {
  yen: { ad: _t("Yeniçeri"), sinif: "tufek", guc: 32, men: 2, hiz: 2, hp: 100 },
  sip: { ad: _t("Sipahi"), sinif: "at", guc: 37, men: 1, hiz: 3, hp: 90 },
  aki: { ad: _t("Akıncı"), sinif: "at", guc: 27, men: 1, hiz: 4, hp: 72 },
  top: { ad: _t("Topçu"), sinif: "top", guc: 38, men: 4, hiz: 1, hp: 60 },
  aza: { ad: _t("Azap"), sinif: "mizrak", guc: 25, men: 1, hiz: 2, hp: 100 },
  miz: { ad: _t("Mızraklı"), sinif: "mizrak", guc: 28, men: 1, hiz: 2, hp: 112 },
  tuf: { ad: _t("Tüfekçi"), sinif: "tufek", guc: 27, men: 2, hiz: 2, hp: 88 },
  suv: { ad: _t("Süvari"), sinif: "at", guc: 32, men: 1, hiz: 3, hp: 88 },
  okc: { ad: _t("Okçu"), sinif: "ok", guc: 23, men: 3, hiz: 2, hp: 80 },
};
// deniz (1.45): kadırga hızlıyı mahmuzlar, kalyata ağır yelkenliye sokulur, yelkenli toplarıyla kadırgayı uzaktan döver
Object.assign(TIP, {
  bas: { ad: _t("Baştarda"), sinif: "kurek", guc: 35, men: 1, hiz: 3, hp: 116 },
  kad: { ad: _t("Kadırga"), sinif: "kurek", guc: 31, men: 1, hiz: 3, hp: 95 },
  kal: { ad: _t("Kalyata"), sinif: "hafif", guc: 30, men: 1, hiz: 4, hp: 82 },
  mav: { ad: _t("Mavna"), sinif: "yelken", guc: 30, men: 3, hiz: 2, hp: 98 },
  kly: { ad: _t("Kalyon"), sinif: "yelken", guc: 26, men: 3, hiz: 2, hp: 94 },
});
const FILO = { osm: ["mav", "kad", "bas", "kal", "kad"], fas: ["kly", "kad", "bas", "kal", "kal"], eu: ["kly", "kad", "bas", "kad", "kad"] };
const YON = [[1, 0], [0, 1], [-1, 0], [0, -1]], OK = ["→", "↓", "←", "↑"];
const DIZI = { osm: ["top", "yen", "yen", "sip", "aki"], saf: ["suv", "okc", "miz", "suv", "okc"], eu: ["miz", "tuf", "miz", "suv", "top"], rus: ["miz", "okc", "miz", "suv", "top"], tatar: ["suv", "okc", "suv", "okc", "suv"], reb: ["miz", "suv", "okc", "miz", "suv"], fas: ["suv", "okc", "tuf", "suv", "miz"] };
// kim kimi ezer: at topçuyu ve tüfeği, mızrak atı, tüfek mızrağı
const USTUN = { at: { top: 1.45, tufek: 1.25, ok: 1.3 }, mizrak: { at: 1.45 }, tufek: { mizrak: 1.25, at: 1 }, top: { mizrak: 1.2, tufek: 1.15 }, ok: { mizrak: 1.1 }, kurek: { hafif: 1.3 }, hafif: { yelken: 1.45 }, yelken: { kurek: 1.2 } };
const mes = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
const rs = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

// Osmanlı safı ordunun gerçek karışımından kurulur: yeniçeri, sipahi, azap ve topçu payı kadar
function osmDizi(mix) {
  if (!mix || !(mix.yen || mix.sip || mix.aza)) return DIZI.osm;
  const L = [], top = (mix.top || 0) >= 0.03, n = top ? 4 : 5, P = ["yen", "sip", "aza"].map(k => [k, mix[k] || 0]); let kal = Object.fromEntries(P);
  for (let i = 0; i < n; i++) { const k = Object.keys(kal).sort((a, b) => kal[b] - kal[a])[0]; L.push(k); kal[k] -= P.reduce((t, x) => t + x[1], 0) / n; }
  const at = L.filter(x => x === "sip").map((x, i) => i % 2 ? "aki" : x);
  return [...(top ? ["top"] : []), ...L.filter(x => x === "yen"), ...L.filter(x => x === "aza"), ...at];
}
export function meydanKur(o) {   // o: { p, ben:{o,n}, dus:{o,n}, oran, top, yagmur, kis }
  const cb = (COUNTRIES[o.ben.o] || {}).cult || "osm", cd = (COUNTRIES[o.dus.o] || {}).cult || "eu", r = Math.max(0.72, Math.min(1.38, Math.sqrt(o.oran || 1)));
  const M = { ...o, tur: 1, sira: 0, bitti: null, ter: [], B: [], fx: [], sec: null, son: 0 };
  for (let y = 0; y < H; y++) M.ter.push(Array(W).fill(""));
  const koy = (t, n) => { for (let i = 0, g = 0; i < n && g < 60; g++) { const x = 2 + Math.floor(Math.random() * 4), y = Math.floor(Math.random() * H); if (!M.ter[y][x]) { M.ter[y][x] = t; i++; } } };
  if (o.deniz) { koy("ada", 3); koy("sig", 3); M.ruz = Math.floor(Math.random() * 4); }
  else { koy("tepe", 2); koy("orman", 3); }
  if (!o.deniz && Math.random() < 0.55) { const x = 3 + Math.floor(Math.random() * 2), g = Math.floor(Math.random() * H), g2 = (g + 2 + Math.floor(Math.random() * 2)) % H; for (let y = 0; y < H; y++) M.ter[y][x] = y === g || y === g2 ? "gecit" : "su"; }
  const ekle = (s, cult, gx) => (o.deniz ? FILO[cult] || FILO.eu : !s && cult === "osm" ? osmDizi(o.mix) : DIZI[cult] || DIZI.eu).forEach((tip, i) => { const T = TIP[tip]; M.B.push({ s, tip, ...T, cult, max: T.hp, guc: T.guc * (s ? Math.pow(r, -0.5) : r) * (!s && tip === "top" ? 1 + 0.06 * (o.top || 0) : 1) * (o.deniz && !s ? 1.06 + 0.03 * (o.top || 0) : 1), x: gx + (tip === "top" || tip === "okc" ? (s ? 1 : -1) : 0), y: i, kom: i === 2, oldu: false, yaptı: false, ph: i * 1.7 + s }); });
  ekle(0, cb, 1); ekle(1, cd, W - 2);
  return M;
}
// rüzgâr: pupadan kolay, pruvadan zor; vuruşta rüzgârüstü olan kazançlı
const ruzgar = (M, dx, dy) => { if (M.ruz == null) return 0; const [a, b] = YON[M.ruz]; return Math.sign(dx * a + dy * b); };
const canli = (M, s) => M.B.filter(b => !b.oldu && (s == null || b.s === s));
const burada = (M, x, y) => M.B.find(b => !b.oldu && b.x === x && b.y === y);
export function erisim(M, u) {
  const E = new Map([[u.y * W + u.x, 0]]), q = [[u.x, u.y, 0]];
  while (q.length) {
    q.sort((a, b) => a[2] - b[2]); const [x, y, c] = q.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H || M.ter[Y][X] === "su" || M.ter[Y][X] === "ada") continue;
      const b = burada(M, X, Y); if (b && b.s !== u.s) continue;
      const n = c + (M.ter[Y][X] === "orman" || M.ter[Y][X] === "gecit" || M.ter[Y][X] === "sig" ? 2 : 1) - 0.34 * ruzgar(M, dx, dy), k = Y * W + X; if (n > Math.max(u.hiz, 1) && !(u.hiz === 1 && c === 0) || (E.has(k) && E.get(k) <= n)) continue;
      E.set(k, n); q.push([X, Y, n]);
    }
  }
  for (const k of [...E.keys()]) { const b = burada(M, k % W, Math.floor(k / W)); if (b && b !== u) E.delete(k); }
  return E;
}
const menzil = (M, u, x, y) => u.men + (u.men > 1 && M.ter[y][x] === "tepe" ? 1 : 0);
export function hasar(M, a, x, y, d) {
  let v = a.guc * (0.35 + 0.65 * a.hp / a.max) * ((USTUN[a.sinif] || {})[d.sinif] || 1);
  const t = M.ter[d.y][d.x]; if (t === "orman" || t === "tepe") v *= 0.76;
  v *= 1 + 0.2 * ruzgar(M, d.x - x, d.y - y);
  if (M.yagmur && (a.sinif === "tufek" || a.sinif === "top")) v *= 0.72;
  if (M.B.some(b => !b.oldu && b.s === a.s && b !== a && mes(b, d) === 1)) v *= 1.25;   // kuşatılan birlik
  if (!M.B.some(b => b.s === a.s && b.kom && !b.oldu)) v *= 0.8;   // tuğ düştüyse moral bozuk
  return Math.max(4, v);
}
// hedefe vurulabilecek en iyi kare
function vurKare(M, u, d, E = erisim(M, u)) {
  let en = null, ep = -1e9;
  for (const [k, c] of E) { const x = k % W, y = Math.floor(k / W), m = Math.abs(x - d.x) + Math.abs(y - d.y); if (m < 1 || m > menzil(M, u, x, y)) continue; const p = (u.men > 1 ? m * 3 : 0) - c * 0.5 + (M.ter[y][x] === "tepe" ? 3 : M.ter[y][x] === "orman" ? 2 : 0); if (p > ep) { ep = p; en = [x, y]; } }
  return en;
}
export function yzHamle(M, u) {
  const E = erisim(M, u); let en = null, ep = -1e9;
  for (const d of canli(M, 1 - u.s)) { const k = vurKare(M, u, d, E); if (!k) continue; const v = hasar(M, u, k[0], k[1], d), p = Math.min(v, d.hp) + (v >= d.hp ? 25 : 0) + (d.kom ? 6 : 0); if (p > ep) { ep = p; en = { d, k }; } }
  if (en) return en;
  if (u.s && u.men > 2 && M.tur < 3) return { k: null };
  let by = null, bm = 1e9; for (const [k, c] of E) { const x = k % W, y = Math.floor(k / W), m = Math.min(...canli(M, 1 - u.s).map(d => Math.abs(d.x - x) + Math.abs(d.y - y))) + c * 0.01; if (m < bm) { bm = m; by = [x, y]; } }
  return { k: by };
}
const don = M => { if (M.ruz != null && M.tur % 3 === 1) { M.ruz = (M.ruz + (Math.random() < 0.5 ? 1 : 3)) % 4; return true; } return false; };   // üç turda bir rüzgâr döner
const kalan = (M, s) => M.B.filter(b => b.s === s).reduce((t, b) => t + (b.oldu ? (b.kacti ? b.hp * 0.7 : 0) : b.hp), 0) / M.B.filter(b => b.s === s).reduce((t, b) => t + b.max, 0);
function bitisBak(M, zaman) {
  const a = canli(M, 0).length, b = canli(M, 1).length; if (a && b && !zaman) return null;
  const ka = kalan(M, 0), kb = kalan(M, 1), kaz = !b || (a && ka >= kb);
  return M.bitti = { kaz, benK: kaz ? 0.04 + (1 - ka) * 0.24 : 0.18 + (1 - ka) * 0.32, dusK: kaz ? 0.22 + (1 - kb) * 0.38 : 0.04 + (1 - kb) * 0.24 };
}
// vuruşun sayısal sonucu; çizimden bağımsız, deneme de bunu kullanır
export function vur(M, a, d) {
  const uz = mes(a, d) > 1, v = Math.round(hasar(M, a, a.x, a.y, d) * (0.92 + Math.random() * 0.16)), R = { v, geri: 0 };
  const dus = (b, n) => { b.hp = Math.max(0, b.hp - n); if (b.hp <= 0) b.oldu = true; else if (b.hp < b.max * 0.2) { b.oldu = true; b.kacti = true; } };
  dus(d, v); if (!uz && !d.oldu) { R.geri = Math.round(hasar(M, d, d.x, d.y, a) * 0.5); dus(a, R.geri); }
  a.yaptı = true; return R;
}
export function denemeOyna(o) { const M = meydanKur(o); while (!M.bitti) { for (const s of [0, 1]) { for (const u of canli(M, s)) { if (u.oldu) continue; const h = yzHamle(M, u); if (h.k) [u.x, u.y] = h.k; if (h.d) vur(M, u, h.d); if (bitisBak(M)) return M; } } if (++M.tur > TUR) bitisBak(M, true); don(M); } return M; }

// ============================================================ ekran
const CSS = `
#my{position:fixed;inset:0;z-index:2147481000;background:#1a0a06;color:#F4E7CC;overflow:hidden;-webkit-user-select:none;user-select:none;touch-action:manipulation;font-family:"Cormorant Garamond",Georgia,serif}
#my canvas{position:absolute;inset:0;width:100%;height:100%}
#my .my-u{position:absolute;top:max(6px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);display:flex;gap:12px;align-items:center;padding:4px 16px;border-radius:12px;background:rgba(24,6,8,.82);font-size:18px;font-weight:600;white-space:nowrap}
#my .my-u b{color:#E8C27A}
#my .my-a{position:absolute;right:max(10px,env(safe-area-inset-right));bottom:max(10px,env(safe-area-inset-bottom));display:flex;gap:8px}
#my button{font:inherit;font-size:17px;font-weight:600;color:#F4E7CC;background:rgba(58,12,20,.94);border:1px solid #b8923a;border-radius:12px;min-height:46px;padding:6px 16px;cursor:pointer}
#my button.m{background:#8c2430;border-color:#E8C27A}
#my button:focus-visible{outline:2px solid #ffe2a0;outline-offset:2px}
#my .my-b{position:absolute;left:max(10px,env(safe-area-inset-left));bottom:max(10px,env(safe-area-inset-bottom));font-size:16px;line-height:1.2;padding:6px 12px;border-radius:10px;background:rgba(24,6,8,.78);max-width:46%}
#my .my-b:empty{display:none}
#my .my-k{position:absolute;inset:0;display:grid;place-items:center;background:rgba(16,4,4,.5)}
#my .my-k>div{text-align:center;padding:18px 26px;border-radius:18px;background:rgba(30,8,10,.94);box-shadow:0 0 0 1px #b8923a,0 18px 50px rgba(0,0,0,.6);max-width:min(88vw,460px)}
#my .my-k h2{margin:0 0 6px;font-size:28px;color:#E8C27A}
#my .my-k p{margin:0 0 14px;font-size:19px;line-height:1.3}
#my .my-k .s{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
@media (orientation:portrait){#my .my-b{bottom:calc(max(10px,env(safe-area-inset-bottom)) + 58px);max-width:92%}}
#my [hidden]{display:none!important}
`;
let cur = null;
export const meydanOn = () => !!cur;
export function meydanKapat() { if (!cur) return; const c = cur; cur = null; c.kok.remove(); }
// Sonuç: null (paşa yönetsin) ya da { kaz, benK, dusK }
export function meydanAc(o) {
  meydanKapat();
  if (!document.getElementById("my-css")) { const s = document.createElement("style"); s.id = "my-css"; s.textContent = CSS; document.head.appendChild(s); }
  const M = meydanKur(o), kok = document.createElement("div"); kok.id = "my"; kok.setAttribute("role", "dialog"); kok.setAttribute("aria-modal", "true"); kok.setAttribute("aria-label", _t("Savaş meydanı"));
  const dA = COUNTRIES[o.dus.o].short;
  kok.innerHTML = `<canvas aria-label="${_t("Savaş meydanı")}"></canvas><div class="my-u" hidden></div><div class="my-b" aria-live="polite"></div><div class="my-a" hidden><button type="button" data-m="cekil">🚩 ${_t("Geri çekil")}</button><button type="button" class="m" data-m="bitir">${_t("Turu bitir")}</button></div>
  <div class="my-k"><div><h2>${esc(PROV[o.p].name)}</h2><p>${o.deniz ? _t("Donanman") : _t("Ordun")} <b>${fmtN(o.ben.n)}</b> ⚔ ${esc(dA)} <b>${fmtN(o.dus.n)}</b>${o.deniz ? "<br>💨 " + _t("Rüzgârı arkana al") : ""}${M.yagmur ? "<br>🌧 " + _t("Barut ıslak") : ""}</p><div class="s"><button type="button" class="m" data-m="basla">⚔ ${o.deniz ? _t("Denize açıl") : _t("Meydana in")}</button><button type="button" data-m="pasa">${_t("Paşaya bırak")}</button></div></div></div>`;
  document.body.appendChild(kok); sfx("kos");
  const cv = kok.querySelector("canvas"), ust = kok.querySelector(".my-u"), bil = kok.querySelector(".my-b"), alt = kok.querySelector(".my-a"), kart = kok.querySelector(".my-k");
  return new Promise(ver => {
    const me = cur = { kok, M, mesgul: true }; let L = { x: 0, y: 0, cw: 1, ch: 1 };
    const kapan = r => { meydanKapat(); ver(r); };
    const bek = ms => new Promise(r => setTimeout(r, azHareket() ? ms * 0.4 : ms));
    const orta = u => [L.x + (u.x + 0.5) * L.cw, L.y + (u.y + 0.86) * L.ch];
    const yaz = () => {
      ust.innerHTML = `<span>${_t("Tur")} <b>${Math.min(M.tur, TUR)}/${TUR}</b></span>${M.ruz != null ? `<span>💨 <b>${OK[M.ruz]}</b></span>` : ""}<span>${M.sira ? esc(dA) : _t("Sıra sende")}</span>`;
      const u = M.sec; bil.innerHTML = M.sira ? "" : u ? `<b>${esc(u.ad)}</b> · ${_t("Düşmana ya da ışıklı kareye dokun")}` : _t("Bir birliğine dokun");
    };
    const sec = u => { M.sec = u; M.E = u ? erisim(M, u) : null; M.hed = u ? canli(M, 1).filter(d => vurKare(M, u, d, M.E)) : []; yaz(); };
    const sonraki = () => sec(canli(M, 0).find(b => !b.yaptı) || null);
    async function yuru(u, k) { if (!k || (k[0] === u.x && k[1] === u.y)) return; u.gx = u.x; u.gy = u.y; u.x = k[0]; u.y = k[1]; u.t0 = performance.now(); u.sure = 380; sound(M.deniz ? "water" : u.sinif === "at" ? "nal" : "step"); await bek(390); u.t0 = 0; }
    async function vurus(a, d) {
      const uz = mes(a, d) > 1; a.vt = performance.now(); a.vh = d; sound(a.sinif === "top" || a.sinif === "yelken" ? "gok" : a.sinif === "tufek" ? "hit" : a.sinif === "ok" ? "bow" : "clang");
      if (uz) { M.fx.push({ t: "mermi", tip: a.sinif === "yelken" ? "top" : a.sinif, a: orta(a), b: orta(d), t0: performance.now(), len: 300 }); await bek(300); } else await bek(160);
      const R = vur(M, a, d); d.st = performance.now(); if (d.oldu) d.ot = performance.now(); if (a.oldu) a.ot = performance.now();
      const p = orta(d); M.fx.push({ t: "yazi", s: "−" + R.v, p, t0: performance.now(), len: 900 }, { t: "toz", p, t0: performance.now(), len: 600 });
      if (R.geri) M.fx.push({ t: "yazi", s: "−" + R.geri, p: orta(a), t0: performance.now(), len: 900 });
      if (d.kom && d.oldu) { M.fx.push({ t: "duyuru", s: M.deniz ? (d.s ? _t("Düşman sancak gemisi battı!") : _t("Baştarda battı!")) : d.s ? _t("Düşman sancağı düştü!") : _t("Tuğ düştü!"), t0: performance.now(), len: 1300 }); sfx(d.s ? "yuksel" : "dus"); }
      await bek(360);
    }
    async function hamle(u, k, d) { me.mesgul = true; sec(null); await yuru(u, k); if (cur !== me) return; if (d) await vurus(u, d); if (cur !== me) return; u.yaptı = true; if (son()) return; me.mesgul = false; sonraki(); if (!M.sec) await dusmanTuru(); }
    async function dusmanTuru() {
      if (me.mesgul) return; me.mesgul = true; sec(null); M.sira = 1; alt.hidden = true; yaz(); await bek(350);
      for (const u of canli(M, 1)) { if (cur !== me) return; if (u.oldu) continue; const h = yzHamle(M, u); await yuru(u, h.k); if (h.d) await vurus(u, h.d); if (cur !== me) return; if (son()) return; }
      M.tur++; if (M.tur > TUR && son(true)) return; if (don(M)) M.fx.push({ t: "duyuru", s: _t("Rüzgâr döndü") + " " + OK[M.ruz], t0: performance.now(), len: 1300 });
      M.sira = 0; for (const b of M.B) b.yaptı = false; alt.hidden = false; me.mesgul = false; sonraki();
    }
    function son(zaman) {
      const r = M.bitti || bitisBak(M, zaman); if (!r) return false;
      me.mesgul = true; alt.hidden = true; bil.innerHTML = ""; ust.hidden = true;
      setTimeout(() => { if (cur !== me) return; sfx(r.kaz ? "zafer" : "bozgun"); kart.innerHTML = `<div><h2>${r.kaz ? "🏆 " + _t("Zafer!") : _t("Bozgun")}</h2><p>${_t("Kaybın")} <b>${fmtN(o.ben.n * r.benK)}</b> · ${esc(dA)} <b>${fmtN(o.dus.n * r.dusK)}</b></p><div class="s"><button type="button" class="m" data-m="son">${_t("Devam")}</button></div></div>`; kart.hidden = false; kart.querySelector("button").focus(); }, 700);
      return true;
    }
    kok.addEventListener("click", e => {
      const m = e.target.closest("[data-m]");
      if (m) {
        const k = m.dataset.m;
        if (k === "pasa") return kapan(null);
        if (k === "basla") { kart.hidden = true; ust.hidden = false; alt.hidden = false; me.mesgul = false; sonraki(); return; }
        if (k === "son") return kapan(M.bitti);
        if (me.mesgul) return;
        if (k === "cekil") { M.bitti = { kaz: false, benK: 0.12 + (1 - kalan(M, 0)) * 0.2, dusK: (1 - kalan(M, 1)) * 0.2 }; son(); return; }
        if (k === "bitir") dusmanTuru();
        return;
      }
      if (me.mesgul || M.bitti || !kart.hidden) return;
      const r = cv.getBoundingClientRect(), x = Math.floor((e.clientX - r.left - L.x) / L.cw), y = Math.floor((e.clientY - r.top - L.y) / L.ch); if (x < 0 || y < 0 || x >= W || y >= H) return;
      const b = burada(M, x, y), u = M.sec;
      if (b && !b.s) { if (!b.yaptı) { sec(b); sound("click"); } return; }
      if (!u) return;
      if (b) { const k = vurKare(M, u, b, M.E); if (k) hamle(u, k, b); else M.fx.push({ t: "yazi", s: _t("Uzak"), p: orta(b), t0: performance.now(), len: 700 }); return; }
      if (M.E.has(y * W + x)) hamle(u, [x, y], null);
    });
    const dongu = now => { if (cur !== me) return; requestAnimationFrame(dongu); const q = Math.min(2, devicePixelRatio || 1), w = kok.clientWidth, h = kok.clientHeight; if (cv.width !== Math.round(w * q) || cv.height !== Math.round(h * q)) { cv.width = Math.round(w * q); cv.height = Math.round(h * q); M.zemin = null; } const c = cv.getContext("2d"); c.setTransform(q, 0, 0, q, 0, 0); L = duzen(w, h); if (!M.zemin) M.zemin = zemin(M, w, h, q, L); c.drawImage(M.zemin, 0, 0, w, h); ciz(c, M, w, h, now, L, o); };
    // deneme kancası: bilgisayarın önerdiği hamlenin ekrandaki yeri (yalnız test sayfasında kullanılır)
    if (window.THRONE) window.__my = () => { if (cur !== me || me.mesgul || M.bitti || !M.sec) return null; const h = yzHamle(M, M.sec), k = h.d ? [h.d.x, h.d.y] : h.k; return k && !(k[0] === M.sec.x && k[1] === M.sec.y) ? [L.x + (k[0] + 0.5) * L.cw, L.y + (k[1] + 0.5) * L.ch] : "dur"; };
    requestAnimationFrame(dongu); yaz(); kart.querySelector("button").focus();
  });
}
function duzen(w, h) { const dik = h > w, ch0 = dik ? w / W * 1.45 : (h - 104) / H, cw = Math.min((w - (dik ? 8 : 40)) / W, ch0 * 1.75), ch = Math.min(ch0, cw * 1.45); return { cw, ch, x: (w - cw * W) / 2, y: dik ? (h - ch * H) / 2 : 46 }; }
function zemin(M, w, h, q, L) {
  if (M.deniz) return deniz(M, w, h, q, L);
  const z = document.createElement("canvas"); z.width = Math.round(w * q); z.height = Math.round(h * q); const c = z.getContext("2d"); c.setTransform(q, 0, 0, q, 0, 0);
  const g = c.createLinearGradient(0, 0, 0, h), A = M.kis ? ["#b9c4cc", "#dfe5e6", "#aab4b4"] : M.yagmur ? ["#5f6e6a", "#7f8f5e", "#56663f"] : ["#d9a566", "#a9b063", "#6f8444"]; g.addColorStop(0, A[0]); g.addColorStop(Math.max(0.02, (L.y - 20) / h), M.kis ? "#e4e6e2" : M.yagmur ? "#8a968e" : "#f0d59a"); g.addColorStop(Math.min(0.9, L.y / h), A[1]); g.addColorStop(1, A[2]); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = M.kis ? "#9aa8b2" : "#7d6a52"; c.beginPath(); c.moveTo(0, L.y - 4); for (let i = 0; i <= 30; i++) c.lineTo(i / 30 * w, L.y - 14 - Math.abs(Math.sin(i * 0.7) + Math.sin(i * 1.7)) * 13); c.lineTo(w, L.y - 4); c.fill();
  for (let i = 0; i < w * h / 900; i++) { c.fillStyle = i % 3 ? "rgba(40,60,20,.13)" : "rgba(255,240,180,.12)"; const x = rs(i) * w, y = L.y + rs(i + 999) * (h - L.y); c.fillRect(x, y, 2 + rs(i + 5) * 5, 1.6); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = L.x + x * L.cw, Y = L.y + y * L.ch, t = M.ter[y][x], cx = X + L.cw / 2, cy = Y + L.ch / 2;
    if ((x + y) % 2) { c.fillStyle = "rgba(50,40,10,.075)"; c.fillRect(X, Y, L.cw, L.ch); }
    if (t === "su" || t === "gecit") { const s = c.createLinearGradient(X, 0, X + L.cw, 0); s.addColorStop(0, "#4f8c9c"); s.addColorStop(0.5, "#2f6a80"); s.addColorStop(1, "#4f8c9c"); c.fillStyle = s; c.fillRect(X + L.cw * 0.08, Y - 0.5, L.cw * 0.84, L.ch + 1); }
    if (t === "gecit") { c.fillStyle = "#8a6238"; for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? "#94693c" : "#7d5630"; c.fillRect(X - L.cw * 0.02 + i * L.cw * 0.116, Y + L.ch * 0.2, L.cw * 0.108, L.ch * 0.6); } c.fillStyle = "#5a3a1c"; c.fillRect(X - 2, Y + L.ch * 0.17, L.cw + 4, 4); c.fillRect(X - 2, Y + L.ch * 0.79, L.cw + 4, 4); }
    if (t === "tepe") { for (const [r, k] of [[0.5, "#8b8a4a"], [0.37, "#a19d58"], [0.22, "#b8b16c"]]) { c.fillStyle = M.kis ? ["#b2bcc0", "#ccd5d7", "#e8eded"][r === 0.5 ? 0 : r === 0.37 ? 1 : 2] : k; c.beginPath(); c.ellipse(cx, cy + L.ch * (0.2 - (0.5 - r) * 0.5), L.cw * r, L.ch * r * 0.72, 0, 0, TAU); c.fill(); } }
    if (t === "orman") for (let i = 0; i < 6; i++) { const ax = X + L.cw * (0.14 + 0.145 * i), ay = Y + L.ch * (i % 2 ? 0.52 : 0.3), s = Math.min(L.cw, L.ch) * 0.36; c.fillStyle = "#5a3c22"; c.fillRect(ax - 1.5, ay, 3, s * 0.35); c.fillStyle = M.kis ? "#dfe8e6" : i % 2 ? "#3c5a30" : "#4c6d3a"; c.beginPath(); c.moveTo(ax, ay - s * 0.7); c.lineTo(ax + s * 0.36, ay + s * 0.12); c.lineTo(ax - s * 0.36, ay + s * 0.12); c.fill(); }
  }
  c.strokeStyle = "rgba(60,40,16,.26)"; c.lineWidth = 1; c.beginPath(); for (let x = 0; x <= W; x++) { c.moveTo(L.x + x * L.cw, L.y); c.lineTo(L.x + x * L.cw, L.y + H * L.ch); } for (let y = 0; y <= H; y++) { c.moveTo(L.x, L.y + y * L.ch); c.lineTo(L.x + W * L.cw, L.y + y * L.ch); } c.stroke();
  return z;
}
function silahCiz(c, s, tur, vk) {
  c.lineCap = "round";
  if (tur === "ok") { const g = vk < 1 ? 0.02 : 0.1; c.strokeStyle = "#6a3f1c"; c.lineWidth = Math.max(1.4, s * 0.035); c.beginPath(); c.arc(s * 0.12, -s * 0.5, s * 0.26, -1.15, 1.15); c.stroke(); c.strokeStyle = "rgba(245,235,210,.9)"; c.lineWidth = 1; c.beginPath(); c.moveTo(s * 0.226, -s * 0.737); c.lineTo(s * (0.226 - g), -s * 0.5); c.lineTo(s * 0.226, -s * 0.263); c.stroke(); return; }
  const kalk = vk < 1 ? 0.12 : 0; c.strokeStyle = "#5e3a1c"; c.lineWidth = Math.max(2, s * 0.06); c.beginPath(); c.moveTo(s * 0.02, -s * 0.4); c.lineTo(s * 0.3, -s * (0.5 + kalk * 0.3)); c.stroke(); c.strokeStyle = "#3a3d42"; c.lineWidth = Math.max(1.4, s * 0.035); c.beginPath(); c.moveTo(s * 0.26, -s * (0.49 + kalk * 0.3)); c.lineTo(s * 0.72, -s * (0.65 - kalk * 0.6)); c.stroke();
}
// açık deniz zemini: kareler hafif, adalar ve sığlıklar belirgin
function deniz(M, w, h, q, L) {
  const z = document.createElement("canvas"); z.width = Math.round(w * q); z.height = Math.round(h * q); const c = z.getContext("2d"); c.setTransform(q, 0, 0, q, 0, 0);
  const A = M.yagmur || M.kis ? ["#7d8d98", "#a9b7ba", "#4b7482", "#1d4152"] : ["#e9a868", "#f8dba4", "#3f93a4", "#16506c"], g = c.createLinearGradient(0, 0, 0, h), u = Math.max(0.05, (L.y - 6) / h); g.addColorStop(0, A[0]); g.addColorStop(u - 0.01, A[1]); g.addColorStop(u, A[2]); g.addColorStop(1, A[3]); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = "rgba(60,70,90,.45)"; c.beginPath(); c.moveTo(0, L.y - 6); for (let i = 0; i <= 30; i++) c.lineTo(i / 30 * w, L.y - 8 - Math.max(0, Math.sin(i * 0.55) + Math.sin(i * 1.3)) * 9); c.lineTo(w, L.y - 6); c.fill();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = L.x + x * L.cw, Y = L.y + y * L.ch, t = M.ter[y][x], cx = X + L.cw / 2, cy = Y + L.ch / 2; if ((x + y) % 2) { c.fillStyle = "rgba(255,255,255,.045)"; c.fillRect(X, Y, L.cw, L.ch); }
    if (t === "sig") for (const [r, k] of [[0.48, "rgba(150,214,200,.3)"], [0.36, "rgba(196,232,200,.34)"], [0.2, "rgba(236,226,176,.42)"]]) { c.fillStyle = k; c.beginPath(); c.ellipse(cx, cy, L.cw * r, L.ch * r * 0.8, 0.1, 0, TAU); c.fill(); }
    if (t === "ada") { for (const [r, k, o] of [[0.5, "rgba(210,240,230,.45)", 0.06], [0.44, "#e2cd94", 0.03], [0.35, "#8f9a58", 0], [0.24, "#a8ad6a", -0.07]]) { c.fillStyle = k; c.beginPath(); c.ellipse(cx, cy + L.ch * (o + 0.06), L.cw * r, L.ch * r * 0.74, 0, 0, TAU); c.fill(); } for (let i = 0; i < 5; i++) { const ax = cx + (i - 2) * L.cw * 0.13, ay = cy + L.ch * ((i % 2) * 0.1), s = Math.min(L.cw, L.ch) * 0.34; c.fillStyle = "#33502c"; c.beginPath(); c.moveTo(ax, ay - s); c.quadraticCurveTo(ax + s * 0.26, ay - s * 0.3, ax + s * 0.1, ay); c.lineTo(ax - s * 0.1, ay); c.quadraticCurveTo(ax - s * 0.26, ay - s * 0.3, ax, ay - s); c.fill(); } }
  }
  c.strokeStyle = "rgba(230,250,250,.17)"; c.lineWidth = 1; c.beginPath(); for (let x = 0; x <= W; x++) { c.moveTo(L.x + x * L.cw, L.y); c.lineTo(L.x + x * L.cw, L.y + H * L.ch); } for (let y = 0; y <= H; y++) { c.moveTo(L.x, L.y + y * L.ch); c.lineTo(L.x + W * L.cw, L.y + y * L.ch); } c.stroke();
  return z;
}
function gemi(c, u, x, y, L, t, renk, now) {
  const yon = u.s ? -1 : 1, vk = u.vt ? k01((now - u.vt) / 330) : 1, s = Math.min(L.cw * 0.56, L.ch * 0.66) * (u.tip === "bas" ? 1.12 : u.tip === "kal" ? 0.8 : 1), atil = u.men === 1 && vk < 1 ? Math.sin(vk * Math.PI) * L.cw * 0.34 : 0, tit = u.st && now - u.st < 260 ? Math.sin(now / 16) * 3 : 0, bat = u.oldu && !u.kacti && u.ot ? k01((now - u.ot) / 700) : 0;
  c.save(); c.translate(x + atil * yon + tit, y - L.ch * 0.16 + bat * L.ch * 0.25);
  if (u.sinif === "yelken") kalyon(c, s, renk, t + u.ph, yon, u.cult, bat); else galley(c, 0, 0, s, renk, t + u.ph, yon, { tempo: u.t0 ? 2.2 : 0.7, sink: bat, alpha: c.globalAlpha, fire: u.hp / u.max < 0.45 });
  if (u.kom) banner(c, -yon * s * 0.5, -s * 0.3, s * 0.62, renk, t, u.cult);
  if (u.hp / u.max < 0.45 && !bat) for (let i = 0; i < 4; i++) { const v = (t * 0.5 + i / 4) % 1; c.fillStyle = `rgba(40,34,34,${0.45 * (1 - v)})`; c.beginPath(); c.arc(-yon * s * 0.1 + Math.sin(i * 3 + t) * 3, -s * (0.3 + v * 0.9), s * (0.08 + v * 0.16), 0, TAU); c.fill(); }
  if (vk < 1 && u.sinif === "yelken") for (let i = 0; i < 4; i++) { c.fillStyle = `rgba(245,240,225,${0.85 * (1 - vk)})`; c.beginPath(); c.arc(yon * s * (-0.3 + i * 0.22), s * (0.02 - vk * 0.12), s * (0.08 + vk * 0.16), 0, TAU); c.fill(); }
  c.restore();
}
// yüksek bordalı yelkenli: iki kat top lumbarı, üç direk, kare yelkenler
function kalyon(c, s, renk, t, yon, cult, bat) {
  c.save(); c.scale(yon, 1); c.rotate(Math.sin(t * 1.2) * 0.03 + bat * 0.5); c.strokeStyle = `rgba(255,255,255,.5)`; c.lineWidth = s * 0.03; c.beginPath(); c.moveTo(-s * 0.7, s * 0.14); c.quadraticCurveTo(0, s * 0.22, s * 0.72, s * 0.12); c.stroke();
  c.strokeStyle = "#3a2614"; c.lineWidth = s * 0.035; for (const [m, k] of [[-0.36, 0.72], [0.02, 1], [0.38, 0.78]]) { c.beginPath(); c.moveTo(m * s, 0); c.lineTo(m * s, -s * k); c.stroke(); }
  const d = 0.06 + 0.02 * Math.sin(t * 1.7); for (const [m, a, b, g] of [[-0.36, 0.64, 0.34, 0.15], [0.02, 0.9, 0.6, 0.17], [0.02, 0.56, 0.24, 0.2], [0.38, 0.7, 0.36, 0.16]]) { c.fillStyle = "#f1e6cc"; c.strokeStyle = "rgba(90,64,30,.6)"; c.lineWidth = s * 0.014; c.beginPath(); c.moveTo((m - g) * s, -a * s); c.lineTo((m + g) * s, -a * s); c.quadraticCurveTo((m + g + d) * s, -(a + b) / 2 * s, (m + g) * s, -b * s); c.lineTo((m - g) * s, -b * s); c.quadraticCurveTo((m - g + d) * s, -(a + b) / 2 * s, (m - g) * s, -a * s); c.fill(); c.stroke(); }
  c.fillStyle = renk; c.beginPath(); c.moveTo(s * 0.02, -s); for (let i = 1; i <= 4; i++) c.lineTo(s * (0.02 - i * 0.07), -s + Math.sin(t * 6 - i) * s * 0.02 + i * s * 0.01); c.lineTo(s * 0.02, -s * 0.9); c.fill();
  c.fillStyle = "#6a4426"; c.strokeStyle = "#2e180a"; c.lineWidth = s * 0.016; c.beginPath(); c.moveTo(-s * 0.66, -s * 0.32); c.lineTo(-s * 0.36, -s * 0.26); c.lineTo(-s * 0.32, -s * 0.13); c.lineTo(s * 0.36, -s * 0.13); c.lineTo(s * 0.42, -s * 0.22); c.lineTo(s * 0.78, -s * 0.28); c.quadraticCurveTo(s * 0.62, s * 0.14, s * 0.42, s * 0.15); c.lineTo(-s * 0.5, s * 0.15); c.quadraticCurveTo(-s * 0.64, 0, -s * 0.66, -s * 0.32); c.fill(); c.stroke();
  c.strokeStyle = renk; c.lineWidth = s * 0.045; c.beginPath(); c.moveTo(-s * 0.62, -s * 0.1); c.lineTo(s * 0.58, -s * 0.08); c.stroke(); c.fillStyle = "#1a0e08"; for (let i = 0; i < 6; i++) c.fillRect(-s * 0.44 + i * s * 0.16, 0, s * 0.055, s * 0.055); c.fillStyle = "#e3b84c"; c.beginPath(); c.arc(-s * 0.66, -s * 0.38, s * 0.04, 0, TAU); c.fill(); c.restore();
}
function birlik(c, u, x, y, L, t, renk, now) {
  if (u.sinif === "kurek" || u.sinif === "hafif" || u.sinif === "yelken") return gemi(c, u, x, y, L, t, renk, now);
  const s = Math.min(L.ch * 0.78, L.cw * 0.8), kos = u.t0 ? 1 : 0, yon = u.s ? -1 : 1, n = Math.max(1, Math.ceil(u.hp / u.max * (u.sinif === "at" ? 3 : u.sinif === "top" ? 2 : 5)));
  const vk = u.vt ? k01((now - u.vt) / 330) : 1, atil = u.men === 1 && vk < 1 ? Math.sin(vk * Math.PI) * L.cw * 0.28 : 0, tit = u.st && now - u.st < 260 ? Math.sin(now / 16) * 3 : 0;
  c.save(); c.translate(x + atil * yon + tit, y);
  c.fillStyle = u.s ? "rgba(40,20,20,.42)" : "rgba(250,220,130,.42)"; c.beginPath(); c.ellipse(0, 0, L.cw * 0.42, L.ch * 0.14, 0, 0, TAU); c.fill();
  c.scale(yon, 1);
  if (u.kom) banner(c, -L.cw * 0.3, 0, s * 0.72, renk, t, u.cult);
  if (u.sinif === "top") { askerR(c, s * 0.8, renk, { cult: u.cult, t, walk: kos, silah: "yok" }); cannon(c, L.cw * 0.12, 0, s * 0.95, 1, vk < 1 ? 1 - vk : 0); }
  else if (u.sinif === "at") for (let i = 0; i < n; i++) horse(c, (i - (n - 1) / 2) * L.cw * 0.25, -(i % 2) * L.ch * 0.15, s * 0.78, renk, u.cult, t + u.ph + i, kos || atil ? 1 : 0, 1);
  else for (let i = 0; i < n; i++) { c.save(); c.translate((i % 3 - 1) * L.cw * 0.22 + (i > 2 ? L.cw * 0.11 : 0), i > 2 ? 0 : -L.ch * 0.15); askerR(c, s * 0.82, renk, { cult: u.cult, t: t + u.ph + i, walk: kos || atil ? 1 : 0, silah: u.sinif === "mizrak" ? "mizrak" : "yok" }); if (u.sinif !== "mizrak") silahCiz(c, s * 0.82, u.sinif, vk); c.restore(); }
  if (vk < 1 && u.sinif === "tufek") { c.fillStyle = `rgba(245,240,225,${0.8 * (1 - vk)})`; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(L.cw * (0.3 + vk * 0.2), -s * (0.4 + i * 0.14), s * (0.08 + vk * 0.14), 0, TAU); c.fill(); } }
  c.restore();
}
function ciz(c, M, w, h, now, L, o) {
  const t = now / 1000, u0 = M.sec, nab = 0.5 + 0.5 * Math.sin(t * 4);
  if (M.deniz) {   // dalgalar ve rüzgâr çizgileri: esiş yönü ekrandan okunur
    const [rx, ry] = YON[M.ruz]; c.strokeStyle = "rgba(235,250,250,.22)"; c.lineWidth = 1.4; c.beginPath(); for (let i = 0; i < 46; i++) { const x = rs(i) * w + Math.sin(t * 0.8 + i) * 6, y = L.y + rs(i + 50) * (h - L.y), g = 7 + rs(i + 9) * 9; c.moveTo(x - g, y); c.quadraticCurveTo(x, y - 4 - Math.sin(t * 1.6 + i) * 2, x + g, y); } c.stroke();
    c.lineCap = "round"; for (let i = 0; i < 16; i++) { const u = (t * 0.32 + rs(i + 3)) % 1, U = rx ? w : h - L.y, p = (u * 1.3 - 0.15) * U, yan = rs(i + 21) * (rx ? h - L.y : w), z = U * 0.09, dal = Math.sin(u * 9 + i) * 5, X = v => rx ? (rx > 0 ? p + v : U - p - v) : yan + dal, Y = v => ry ? L.y + (ry > 0 ? p + v : U - p - v) : L.y + yan + dal; c.strokeStyle = `rgba(255,255,255,${0.5 * Math.sin(Math.PI * u)})`; c.lineWidth = 2; c.beginPath(); c.moveTo(X(0), Y(0)); c.lineTo(X(z), Y(z)); c.stroke(); }
  }
  if (u0 && M.E) for (const k of M.E.keys()) { const x = L.x + (k % W) * L.cw, y = L.y + Math.floor(k / W) * L.ch; c.fillStyle = `rgba(255,232,150,${0.24 + nab * 0.1})`; c.fillRect(x + 2, y + 2, L.cw - 4, L.ch - 4); }
  if (u0) { c.strokeStyle = "#ffe9a8"; c.lineWidth = 3; c.strokeRect(L.x + u0.x * L.cw + 2, L.y + u0.y * L.ch + 2, L.cw - 4, L.ch - 4); }
  for (const d of (u0 && M.hed) || []) { c.fillStyle = `rgba(190,30,30,${0.2 + nab * 0.16})`; c.strokeStyle = "#e0453a"; c.lineWidth = 2.5; c.fillRect(L.x + d.x * L.cw + 2, L.y + d.y * L.ch + 2, L.cw - 4, L.ch - 4); c.strokeRect(L.x + d.x * L.cw + 3, L.y + d.y * L.ch + 3, L.cw - 6, L.ch - 6); }
  for (const u of M.B.slice().sort((a, b) => a.y - b.y)) {
    const ok = u.ot ? (now - u.ot) / 700 : 0; if (u.oldu && (!u.ot || ok > 1)) continue;
    const k = u.t0 ? yumusak(k01((now - u.t0) / u.sure)) : 1, X = u.t0 ? u.gx + (u.x - u.gx) * k : u.x, Y = u.t0 ? u.gy + (u.y - u.gy) * k : u.y, x = L.x + (X + 0.5) * L.cw + (u.kacti ? ok * L.cw * (u.s ? 1.4 : -1.4) : 0), y = L.y + (Y + 0.86) * L.ch;
    c.globalAlpha = u.oldu ? 1 - ok : !u.s && u.yaptı && !M.sira ? 0.62 : 1; birlik(c, u, x, y, L, t, COUNTRIES[u.s ? o.dus.o : o.ben.o].col, now); 
    if (!u.oldu) { const bw = L.cw * 0.62, bx = x - bw / 2, by = y + L.ch * 0.045, f = u.hp / u.max; c.fillStyle = "rgba(20,8,4,.75)"; c.fillRect(bx - 1, by - 1, bw + 2, 6); c.fillStyle = f > 0.55 ? "#7fc05a" : f > 0.3 ? "#e8b840" : "#d8443a"; c.fillRect(bx, by, bw * f, 4);
      if (u0 && M.hed && M.hed.includes(u)) { const v = Math.min(u.hp, hasar(M, u0, 0, 0, u)) / u.max; c.fillStyle = `rgba(255,255,255,${0.35 + nab * 0.5})`; c.fillRect(bx + bw * (f - v), by, bw * v, 4); } }
    c.globalAlpha = 1;
  }
  M.fx = M.fx.filter(f => now - f.t0 < f.len);
  for (const f of M.fx) {
    const k = k01((now - f.t0) / f.len);
    if (f.t === "mermi") { const x = f.a[0] + (f.b[0] - f.a[0]) * k, y = f.a[1] - L.ch * 0.4 + (f.b[1] - f.a[1]) * k - Math.sin(k * Math.PI) * L.ch * (f.tip === "tufek" ? 0.05 : 0.8); c.fillStyle = "#2a1a10"; if (f.tip === "top") { c.beginPath(); c.arc(x, y, L.ch * 0.08, 0, TAU); c.fill(); } else for (let i = 0; i < 4; i++) c.fillRect(x + i * 7 - 10, y + (i % 2) * 7 - 4, f.tip === "ok" ? 13 : 5, 2.5); }
    if (f.t === "toz") for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r = L.ch * 0.42 * cik(k); c.fillStyle = `rgba(226,204,160,${0.75 * (1 - k)})`; c.beginPath(); c.arc(f.p[0] + Math.cos(a) * r, f.p[1] - L.ch * 0.2 + Math.sin(a) * r * 0.5, L.ch * (0.07 + 0.07 * k), 0, TAU); c.fill(); }
    if (f.t === "yazi" || f.t === "duyuru") { const D = f.t === "duyuru", fs = D ? Math.min(40, w * 0.07) : Math.max(18, L.ch * 0.34); c.font = `700 ${fs}px "Cormorant Garamond", Georgia, serif`; c.textAlign = "center"; c.globalAlpha = Math.min(1, (1 - k) * 2); c.lineWidth = fs * 0.2; c.strokeStyle = "rgba(30,6,4,.85)"; c.fillStyle = D ? "#ffe2a0" : "#ffd9c4"; const x = D ? w / 2 : f.p[0], y = D ? h * 0.45 : f.p[1] - L.ch * (0.6 + k * 0.4); c.strokeText(f.s, x, y); c.fillText(f.s, x, y); c.globalAlpha = 1; }
  }
  if (M.yagmur) { c.strokeStyle = M.kis ? "rgba(255,255,255,.7)" : "rgba(210,225,240,.35)"; c.lineWidth = M.kis ? 2.2 : 1.2; c.beginPath(); for (let i = 0; i < 90; i++) { const v = M.kis ? 0.12 : 1.3, y = ((rs(i) + t * v * (0.8 + rs(i + 4) * 0.4)) % 1) * h, x = ((rs(i + 90) + (M.kis ? Math.sin(t + i) * 0.01 : 0)) % 1) * w; c.moveTo(x, y); c.lineTo(x - (M.kis ? 1 : 4), y + (M.kis ? 2 : 14)); } c.stroke(); }
}

// ============================================================ saltanata bağ
const ARA = 4;   // iki meydan arası en az ay
export function meydanUygun(g, res, ay) {
  const pl = g.player, C = g.court; if (!C || !C.sehzade || g.over || ay - (C.meydan || -99) < ARA) return null;
  const D = res.battles.find(b => b.kind === "naval" && b.geri && (b.A.o === pl || b.B.o === pl) && b.A.n0 >= 10 && b.B.n0 >= 10 && b.geri.oran > 0.3 && b.geri.oran < 3.3 && res.battles.filter(x => x.kind === "naval" && x.geri && [x.geri.A, x.geri.B].some(f => f === b.geri.A || f === b.geri.B)).length === 1);
  return D || res.battles.find(b => b.kind === "land" && b.geri && (b.A.o === pl || b.B.o === pl) && b.A.n0 >= 5000 && b.B.n0 >= 5000 && b.geri.oran > 0.3 && b.geri.oran < 3.3 && !res.conquests.some(c => c.p === b.p) && res.battles.filter(x => x.p === b.p).length === 1) || null;
}
export function meydanBilgi(g, b) {
  const s = b.A.o === g.player ? "A" : "B", d = s === "A" ? "B" : "A", kis = g.m === 11 || g.m <= 1;
  if (b.kind === "naval") return { s, p: b.p, deniz: true, ben: { o: b[s].o, n: b[s].n0 }, dus: { o: b[d].o, n: b[d].n0 }, oran: s === "A" ? b.geri.oran : 1 / b.geri.oran, top: tech(g, g.player, "tersane"), kis, yagmur: Math.random() < 0.18 };
  return { s, p: b.p, ben: { o: b[s].o, n: b[s].n0 }, dus: { o: b[d].o, n: b[d].n0 }, oran: s === "A" ? b.geri.oran : 1 / b.geri.oran, top: tech(g, g.player, "top"), mix: (b.geri[s].slice().sort((x, y) => y.n - x.n).find(a => a.o === g.player) || {}).mix, kis, yagmur: Math.random() < (kis ? 0.6 : 0.22) };
}
