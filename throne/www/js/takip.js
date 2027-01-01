// Gece takibi (1.68): dış avludan çıkan kukuletalı adamın peşine düşülür. Basılı tut: yürü, bırak: dur.
// Adam durup arkasına bakar; o an kapı aralığında ya da ağaç dibinde olmalısın. Işıkta durmak tehlikeli, su birikintisi ses çıkarır.
// Üç gece, üç iz. Üçüncü gece senin de arkanda biri vardır. Kayıt: S.w.takip = { n: biten gece, son: oynanan gün, bitti }
import { _t } from "./i18n.js";
import { S, R, hooks, journal, dayIndex, mod, addCounter, save } from "./state.js";
import { changeRel, growTrait, addFatigue, cagriDinle, fatherAway } from "./sim.js";
import { earn, playerLook } from "./shop.js";
import { sceneExtras } from "./scenes.js";
import { callout, calloutOpen, sahneBos } from "./callout.js";
import { sound, sfx } from "./audio.js";
import { ME } from "./life.js";
import { sokakCiz, ustPerde, takipBosalt, buyuk, YER, ONYOL, cagriArt, sonArt } from "./takipart.js";
import { k01, azHareket, yumusak as yum } from "./canli.js";

const TAU = Math.PI * 2, lerp = (a, b, k) => a + (b - a) * k;
const oval = (c, r, x, y, a, b, q = 0) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), q, 0, TAU); c.fill(); };

const GECE = [
  { ad: () => _t("Ay ışığı"), boy: 640, hiz: 25, gok: ["#0b1030", "#27356a", "#5a5f8e"], sis: 0.12, son: () => _t("Boş hana girdi. Çuvalında ne var?") },
  { ad: () => _t("Yağmur"), boy: 720, hiz: 26, gok: ["#080c1c", "#1a2740", "#3a4a60"], yagmur: 1, sis: 0.16, son: () => _t("Çuvaldan ekmek döküldü. Kapıyı bir çocuk açtı.") },
  { ad: () => _t("Sis"), boy: 780, hiz: 26, gok: ["#10101e", "#2c2c44", "#5c5a70"], sis: 0.34, arka: 1, son: () => _t("Arkandaki gölge kukuletasını indirdi: Ferhad Ağa!") },
];
const T = () => S && S.w.takip, bugun = () => mod() < 300 ? dayIndex() - 1 : dayIndex();
export function takipVar() {
  if (!S || S.w.taht || S.p.state !== "uyanik" || dayIndex() < 2) return false; const m = mod(); if (m >= 180 && m < 1230) return false;
  const k = T(); return !k || k.bitti == null && k.son !== bugun();
}
let cur = null;
export const takipOn = () => !!cur;
export function takipKapat() { if (!cur) return; const c = cur; cur = null; cancelAnimationFrame(c.raf); c.kok.remove(); takipBosalt(); removeEventListener("keydown", c.kd, true); removeEventListener("keyup", c.ku, true); }

// sokak: sığınak (kapı, ağaç, araba), kandil, su, köpek
export function sokak(n, r = Math.random) {
  const L = [], B = GECE[n].boy; let x = 34; L.push({ t: "kapi", x: 14, r: 15 });
  while (x < B + 60) { const u = r(), a = 52 + r() * 26; x += a; const s = ["kapi", "agac", "araba"][Math.floor(r() * 3)]; L.push({ t: s, x, r: s === "agac" ? 13 : 15 }); if (u < 0.72) L.push({ t: "fener", x: x - a * 0.5, r: 24 }); else if (n > 0) L.push({ t: "su", x: x - a * 0.5, r: 12 }); if (n > 0 && L.length % 5 === 0) L.push({ t: "su", x: x + a * 0.36, r: 10 }); }
  for (let i = L.length; i--;) if (L[i].t !== "su" && L[i].x > B - 44) L.splice(i, 1);   // hanın önü açıklık
  const k = L.filter(q => q.t === "fener"); if (k.length > 3) L.push({ t: "kopek", x: k[Math.floor(k.length / 2)].x + 16, r: 0 }); return L;
}
const CSS = `#tk{position:fixed;inset:0;z-index:2147480450;background:#07060f;color:#f0e6d0;font-family:var(--serif);overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
#tk canvas{position:absolute;inset:0;width:100%;height:100%}
#tk .tk-x{position:absolute;right:max(10px,env(safe-area-inset-right));top:max(8px,env(safe-area-inset-top));width:44px;height:44px;border-radius:50%;border:1px solid #6a628a;background:rgba(14,10,26,.8);color:#e0d8f0;font-size:18px}
#tk .tk-s{position:absolute;left:0;right:0;bottom:max(16px,env(safe-area-inset-bottom));text-align:center;animation:tka .5s}#tk .tk-s p{margin:0 20px 10px;font-size:clamp(22px,2.4vw + 12px,32px);font-weight:600;line-height:1.15;text-shadow:0 2px 8px #000,0 0 22px #000;text-wrap:balance}#tk .tk-s button{font:700 19px inherit;font-family:inherit;min-height:48px;padding:6px 26px;margin:0 5px;border-radius:24px;border:1px solid #d9b25a;background:#7a1a28;color:#ffeecb}#tk .tk-s button+button{background:rgba(20,12,30,.85)}@keyframes tka{from{opacity:0;transform:translateY(16px)}}
#tk button:focus-visible{outline:2px solid #ffe2a0;outline-offset:2px}#tk .tk-o{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}`;

export function takipAc(n) {
  takipKapat(); const N = GECE[n], az = azHareket(), kok = document.createElement("div"), me = cur = { kok }; kok.id = "tk"; kok.setAttribute("role", "dialog"); kok.setAttribute("aria-modal", "true"); kok.setAttribute("aria-label", _t("Gece takibi")); kok.innerHTML = `<style>${CSS}</style><canvas></canvas><p class="tk-o" role="status"></p><button type="button" class="tk-x" aria-label="${_t("Vazgeç")}">✕</button>`; document.body.appendChild(kok);
  const cv = kok.querySelector("canvas"), c = cv.getContext("2d"), okur = kok.querySelector(".tk-o"), look = { ...ME, ...(playerLook ? playerLook() : {}) }; let ver;
  const O = me.O = {}; const kurul = () => Object.assign(O, { L: sokak(n), x: 14, ax: 104, hal: "yuru", ht: 0, sure: 2.6, bak: 0, sup: 0, tut: 0, uz: 0, ark: -110, evre: "gir", et: 0, t: 0, adim: 0, akt: 0, soz: null, kop: 0, gor: 0, yur: 0, kn: 0, sak: 0, kal: 0, cam: null, plan: null, faz: 0, afaz: 0, rfaz: 0, gx: null, gax: null, gark: null, kacis: null, arkSoz: 0 }); kurul();
  const soz = (t, s = 2.2) => { O.soz = { t, s, a: O.t }; okur.textContent = t; };
  const bitir = (ok, neden, kacan) => { if (O.evre === "son") return; O.evre = "son"; O.et = 0; O.ok = ok; O.tut = 0; O.neden = neden; O.kacis = kacan || null; if (ok) { sound("kapi"); setTimeout(() => cur === me && sfx("tamam"), 500); } else { sound("toll"); sound("kalp"); }
    setTimeout(() => { if (cur !== me) return; const d = document.createElement("div"); d.className = "tk-s"; const p = document.createElement("p"); p.textContent = ok ? N.son() : neden; d.appendChild(p); const b = (t, f) => { const e = document.createElement("button"); e.type = "button"; e.textContent = t; e.onclick = f; d.appendChild(e); return e; };
      if (ok) b(_t("Devam"), () => { takipKapat(); ver({ ok: 1, temiz: O.gor === 0 }); }); else { b(_t("Tekrar dene"), () => { d.remove(); kurul(); }); b(_t("Saraya dön"), () => { takipKapat(); ver({ ok: 0 }); }); } kok.appendChild(d); d.querySelector("button").focus({ preventScroll: true }); }, ok ? 2400 : 1500); };
  const sigin = x => O.L.find(q => (q.t === "kapi" || q.t === "agac" || q.t === "araba") && Math.abs(q.x - x) < q.r), isikta = x => O.L.some(q => q.t === "fener" && Math.abs(q.x - x) < q.r);
  function adim(dt) {
    O.t += dt; O.et += dt; if (O.evre === "gir") { O.adimT = 1; if (O.et > 1.5) { O.evre = "oyun"; O.et = 0; soz(_t("Basılı tut: yürü. \"!\" çıkınca saklan!"), 4.5); } return; }
    if (O.evre !== "oyun") return;
    const yur = !!O.tut, si = sigin(O.x), is = isikta(O.x); O.sak = lerp(O.sak || 0, si && !yur ? 1 : 0, Math.min(1, dt * 9)); O.yur = lerp(O.yur, yur ? 1 : 0, Math.min(1, dt * 12));
    if (yur) { O.x = Math.min(O.ax - 14, O.x + 43 * dt); O.adim += dt; if (O.adim > 0.36) { O.adim = 0; sound("step"); const su = O.L.find(q => q.t === "su" && Math.abs(q.x - O.x) < q.r); if (su) { sound("pour"); O.sup += 13; su.sic = O.t; if (O.hal === "yuru") O.sure = Math.min(O.sure, O.ht + 0.35); } } }
    // adam: yürür → durur (işaret) → bakar → yürür
    O.ht += dt; if (O.hal === "yuru") { O.ax += N.hiz * dt; O.akt += dt; if (O.akt > 0.42) { O.akt = 0; } const kp = O.L.find(q => q.t === "kopek" && !q.hav && O.ax > q.x + 12); if (kp) { kp.hav = O.t; sound("nefes"); sound("hit"); O.sure = O.ht + 0.3; } if (O.ax >= N.boy) { O.ax = N.boy; bitir(true); } else if (O.ht > O.sure && O.ax < N.boy - 40) { O.hal = "dur"; O.ht = 0; sound("tik"); } }
    else if (O.hal === "dur") { if (O.ht > (O.kn < 2 ? 1.05 : 0.8)) { O.hal = "bak"; O.ht = 0; O.sure = 1.3 + Math.random() * 0.9; O.kn++; sound("yel"); } }
    else if (O.hal === "bak") { if (O.ht > O.sure) { O.hal = "yuru"; O.ht = 0; O.sure = 2.4 + Math.random() * 2.2; } }
    O.bak = lerp(O.bak, O.hal === "bak" ? 1 : 0, Math.min(1, dt * 10));
    // şüphe
    const ara = O.ax - O.x; let a = -9; if (O.hal === "bak") a = yur ? 150 : si ? -14 : is ? 50 : 24; else if (ara < 30) a = 46; if (a > 0 && O.hal === "bak") O.gor = Math.max(O.gor, O.sup > 45 ? 1 : 0); O.sup = Math.max(0, O.sup + a * dt); if (O.sup > 55 && O.t - (O.kal || 0) > 0.75) { O.kal = O.t; sound("kalp"); }
    if (O.sup >= 100) return bitir(false, _t("Seni gördü ve karanlığa karıştı."), "adam");
    if (ara > 172) { O.uz += dt; if (O.uz > 0.4 && (!O.soz || O.t - O.soz.a > 2)) soz(_t("İzini kaybediyorsun!"), 1.2); if (O.uz > 4) return bitir(false, _t("İzini kaybettin. Sokak bomboş.")); } else O.uz = Math.max(0, O.uz - dt);
    // üçüncü gece: arkandaki
    if (N.arka) { if (O.ax > 250) { if (O.ark < O.x - 150) O.ark = O.x - 150; if (!O.arkSoz) { O.arkSoz = 1; soz(_t("Arkanda da biri var. Bekleme!"), 2.6); sound("gok"); } O.ark += (si && !yur ? 3 : 17) * dt; if (O.x - O.ark < 14) return bitir(false, _t("Omzuna bir el dokundu. Kaçtın."), "sen"); } }
  }
  function ciz(w, h, dt) {
    const z = Math.min(h / 228, w / (w < h ? 222 : 270)), V = w / z, vh = h / z, alt = vh - YER - (vh > 270 ? vh * 0.24 : 32); let hedef = O.x - V * 0.3; if (O.evre === "gir") hedef = lerp(O.ax - V * 0.5, hedef, yum(k01((O.et - 0.6) / 0.9))); if (O.evre === "son" && O.ok) hedef = N.arka ? Math.min(O.ax - V * 0.45, O.x - V * 0.38) : O.ax - V * 0.45; O.cam = O.cam == null || O.evre === "gir" ? hedef : lerp(O.cam, hedef, Math.min(1, dt * 4)); const cam = O.cam, t = O.t + (O.evre === "son" ? O.et : 0), k0 = cv.width / w;
    c.setTransform(k0 * z, 0, 0, k0 * z, 0, 0); c.translate(0, alt); sokakCiz(c, { V, vh, alt, cam, O, N, n, t, look, az });
    if (O.evre === "oyun" && O.hal === "dur") { const q = 1 + 0.25 * Math.sin(O.ht * 22); c.save(); c.translate(O.ax - cam, ONYOL - buyuk(ONYOL) * 1.04); c.scale(q, q); c.font = '700 38px "Cormorant Garamond",serif'; c.textAlign = "center"; c.lineWidth = 7; c.strokeStyle = "#5a0c10"; c.strokeText("!", 0, 0); c.fillStyle = "#ffd25a"; c.fillText("!", 0, 0); c.restore(); }
    // ---- ekran üstü
    c.setTransform(k0, 0, 0, k0, 0, 0); ustPerde(c, w, h, O.sup);
    if (O.evre === "oyun") {
      // göz: şüphe arttıkça açılır · altta yol
      const x = 38 + (w > h ? 6 : 0), y = 32, k = k01(O.sup / 100), ac = 3 + k * 11; c.fillStyle = "rgba(8,5,16,.6)"; c.beginPath(); c.roundRect(x - 28, y - 20, Math.min(230, w * 0.5), 40, 20); c.fill(); c.fillStyle = k > 0.6 ? "#ffd9c8" : "#e8e0d0"; c.beginPath(); c.moveTo(x - 19, y); c.quadraticCurveTo(x, y - ac * 1.7, x + 19, y); c.quadraticCurveTo(x, y + ac * 1.7, x - 19, y); c.fill(); c.save(); c.clip(); oval(c, k > 0.6 ? "#c8281c" : "#6a4a9a", x, y, 8, 8); oval(c, "#0a0408", x, y, 3.6, 3.6); c.restore();
      const bx = x + 32, bw = Math.min(230, w * 0.5) - 74; c.fillStyle = "rgba(255,255,255,.16)"; c.beginPath(); c.roundRect(bx, y - 4, bw, 8, 4); c.fill(); if (k > 0.01) { c.fillStyle = k > 0.6 ? "#ff4a34" : k > 0.3 ? "#ffb04a" : "#b8a0e0"; c.beginPath(); c.roundRect(bx, y - 4, Math.max(8, bw * k), 8, 4); c.fill(); }
      const px = w * 0.3, pw = w * 0.4, py = h - 15; c.fillStyle = "rgba(255,255,255,.18)"; c.beginPath(); c.roundRect(px, py - 2, pw, 4, 2); c.fill(); oval(c, "#ffb850", px + pw, py, 6, 6); oval(c, "#c8a078", px + pw * k01(O.ax / N.boy), py, 5, 5); oval(c, "#5ad0a0", px + pw * k01(O.x / N.boy), py, 5, 5); if (N.arka && O.arkSoz) oval(c, "#e84a3a", px + pw * k01(O.ark / N.boy), py, 5, 5);
      if (O.sak > 0.5 && O.hal === "bak") yaz(c, w / 2, h * 0.24, _t("Saklandın"), "#a8dcff", Math.min(h * 0.09, w * 0.075), 1);
      else if (O.soz) { const u = O.t - O.soz.a; if (u < O.soz.s) yaz(c, w / 2, h * (w > h ? 0.24 : 0.2), O.soz.t, "#ffe9b0", Math.min(h * 0.085, w * 0.07), Math.min(1, u * 5, (O.soz.s - u) * 3)); }
    } else if (O.evre === "gir") yaz(c, w / 2, h * 0.3, N.ad(), "#ffe9b0", Math.min(h * 0.16, w * 0.13), Math.min(1, O.et * 3, (1.5 - O.et) * 4));
    if (O.evre === "son" && !O.ok) { c.fillStyle = `rgba(4,2,8,${0.55 * k01(O.et)})`; c.fillRect(0, 0, w, h); }
  }
  function yaz(c, x, y, s, r, b, o) { c.save(); c.globalAlpha = Math.max(0, o); c.font = `700 ${b}px "Cormorant Garamond",Georgia,serif`; c.textAlign = "center"; c.textBaseline = "middle"; const w = c.measureText(s).width, m = cv.clientWidth * 0.92; c.translate(x, y); if (w > m) c.scale(m / w, m / w); c.lineWidth = b * 0.18; c.lineJoin = "round"; c.strokeStyle = "rgba(10,4,12,.9)"; c.strokeText(s, 0, 0); c.fillStyle = r; c.fillText(s, 0, 0); c.restore(); }
  let on = performance.now(); const don = z => { if (cur !== me) return; me.raf = requestAnimationFrame(don); let dt = Math.min(0.1, Math.max(0, (z - on) / 1000)); on = z; const D = dt; if (O.evre !== "son") while (dt > 0) { const k = Math.min(dt, 1 / 60); adim(k); dt -= k; } else O.et += dt; const q = Math.min(2, devicePixelRatio || 1), w = kok.clientWidth, h = kok.clientHeight; if (cv.width !== Math.round(w * q) || cv.height !== Math.round(h * q)) { cv.width = Math.round(w * q); cv.height = Math.round(h * q); } ciz(w, h, D); }; me.raf = requestAnimationFrame(don);
  const bas = e => { if (e.target.closest && e.target.closest("button")) return; e.preventDefault(); O.tut = 1; }, birak = () => { O.tut = 0; }; kok.addEventListener("pointerdown", bas); kok.addEventListener("pointerup", birak); kok.addEventListener("pointercancel", birak); kok.addEventListener("pointerleave", birak); kok.addEventListener("contextmenu", e => e.preventDefault());
  me.kd = e => { if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); kok.querySelector(".tk-x").click(); } else if ([" ", "ArrowRight", "d"].includes(e.key) && O.evre !== "son") { e.preventDefault(); e.stopImmediatePropagation(); O.tut = 1; } }; me.ku = e => { if ([" ", "ArrowRight", "d"].includes(e.key)) O.tut = 0; }; addEventListener("keydown", me.kd, true); addEventListener("keyup", me.ku, true);
  window.__tk = { O, adim, bitir, sigin, isikta }; sound("yel"); sound("davul");
  return new Promise(r => { ver = r; kok.querySelector(".tk-x").onclick = () => { takipKapat(); r(null); }; });
}

// ---- hikâye
async function takipGece() {
  const k = S.w.takip || (S.w.takip = { n: 0, son: -1 }), n = Math.min(2, k.n), r = await takipAc(n); if (!r) return null;
  k.son = bugun(); addFatigue(1, 3); if (!r.ok) { save(); return _t("Saraya eli boş döndün. Yarın gece yine çıkacak."); }
  k.n = n + 1; growTrait("gozlem", r.temiz ? 1.6 : 1); growTrait("cesaret", 0.8); if (r.temiz) addCounter("takip_temiz"); let s;
  if (n === 0) { journal(_t("Kukuletalı adam her gece boş hana koca bir çuval taşıyor."), "gozlem", ["sir", "gece"]); s = _t("Kapı kapandı. İçeriden fısıltılar geliyordu.\n\nYarın gece yine çıkacak."); }
  else if (n === 1) { journal(_t("Çuvalın içinde ekmek var. Handa çocuklar yaşıyor."), "gozlem", ["sir", "gece"]); s = _t("Yerde bir pide kalmış, hâlâ sıcak. Bu, saray mutfağının pidesi.\n\nBir gece daha gerek."); }
  else s = await sonu(k);
  save(); return s;
}
function sonu(k) {
  k.bitti = bugun(); addCounter("takip_bitti"); growTrait("gozlem", 2); changeRel("ferhad", "guven", 3); journal(_t("Kukuletalı adam Aşçıbaşı Hüseyin Usta'ymış. Her gece yetimlere ekmek taşıyor."), "dogrulanmis", ["sir", "gece"]);
  return new Promise(ver => callout({ key: "takip_son", kind: "gold", kicker: _t("Sır çözüldü"), title: _t("Hüseyin Usta!"), text: _t("Aşçıbaşı her gece yetimlere saraydan ekmek taşıyormuş. Ferhad Ağa seni korumak için peşindeymiş."), art: sonArt, buttons: [
    { text: _t("Ona yardım et"), main: true, fn: () => { changeRel("huseyin", "sevgi", 10); changeRel("huseyin", "guven", 8); growTrait("sosyal", 3); addCounter("yetim"); ver(_t("Ertesi gece çuvalın bir ucundan sen tuttun.\n\nÇocuklar artık adını biliyor.")); } },
    { text: _t("Sırrını sakla"), fn: () => { changeRel("huseyin", "guven", 12); changeRel("ferhad", "saygi", 4); growTrait("siyasi", 3); ver(_t("Başını eğip karanlığa çekildin. Usta seni gördü, gözleri doldu.\n\nBu mutfakta artık sana hayır diyen çıkmaz.")); } },
    { text: fatherAway() ? _t("Annene anlat") : _t("Babana anlat"), fn: () => { const b = fatherAway() ? "anne" : "baba"; changeRel(b, "saygi", 8); changeRel("huseyin", "guven", -4); earn(60, _t("Yetimlere bakan şehzade")); ver(_t("Sabah hanın kapısına iki araba erzak yanaştı.\n\nHüseyin Usta artık gizlenmiyor.")); } },
  ] }));
}
async function oyna(sc) { const s = await takipGece(); if (!s) return sc.menu(); const r = await sc.run({ title: _t("Gece"), minutes: 40, kind: "sakin", mental: 0, physical: 0, traits: {} }); sc.after(s, r); }
sceneExtras.push((sc, yer) => { if (yer === "avlu" && R.takip) { R.takip = 0; if (takipVar()) sahneBos(sc, () => !takipOn() && oyna(sc)); } return null; });
sceneExtras.push((sc, yer) => yer !== "avlu" || !takipVar() ? null : { sir: ["takip", T() && T().n], text: "★ " + (T() && T().n ? _t("Kukuletalı adam yine çıktı: izle") : _t("Kukuletalı adamın peşine düş")), fn: () => oyna(sc) });
let soylendi = -1;
cagriDinle(m => {   // akşam bir kez haber ver
  if (m < 1230 || m > 1380 || !takipVar() || soylendi === dayIndex() || R.scene || S.p.state !== "uyanik" || hooks.mesgul && hooks.mesgul() || calloutOpen()) return; soylendi = dayIndex();
  callout({ key: "takip", kind: "call", kicker: _t("Gece"), title: T() && T().n ? _t("Kukuletalı adam yine çıktı") : _t("Avludan biri süzüldü"), art: cagriArt, buttons: [{ text: _t("Peşine düş"), main: true, fn: () => { R.takip = 1; hooks.goPlace && hooks.goPlace("avlu"); } }, { text: _t("Bırak gitsin"), fn: () => {} }] });
});
export const TAKIP_TEST = { GECE, takipGece, cagriArt, sonArt };
