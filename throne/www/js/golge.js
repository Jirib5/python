// Gölge (1.63): şehzadenin geceleri. Karanlık sarayda mumla yürünür; her gece bir ipucu bulunur, kritik anlarda refleksle kurtulunur.
// Dört gece dört ipucu (el, ayak, boy, is). Beşinci gece kulede suçlanan kişinin maskesi düşer. Katil değil, casus: Süleyman'ın mührünü arar.
// Kayıt: S.w.golge = { n: gece, kim: suçlu, tohum, ip: [açılan ipuçları], yan: [yanlış suçlananlar], son: gün, kac: kaçıncı gölge, bitti: gün }
import { titre as telTitre } from "./titresim.js";
import { _t } from "./i18n.js";
import { S, R, hooks, journal, dayIndex, mod, addCounter, save } from "./state.js";
import { changeRel, fatherAway, growTrait, addFatigue } from "./sim.js";
import { earn } from "./shop.js";
import { sceneExtras } from "./scenes.js";
import { callout, calloutOpen } from "./callout.js";
import { esc } from "./util.js";
import { sound, sfx } from "./audio.js";
import { person, ME } from "./life.js";
import { drawTalker } from "./talker.js";
import { k01, azHareket, yumusak as yum, has as rnd } from "./canli.js";
import { golgeKapi, muhurArt } from "./geceart.js";
import { GECELER, isikKat, cikis, esya, ipucuResmi, golgeCiz, golgeBosalt, simsekCiz, sis } from "./golgeart.js";

const TAU = Math.PI * 2, H = 200, YER = 178, lerp = (a, b, k) => a + (b - a) * k;
// kişi: [ad, iş, bakış, solak mı, aksak mı, uzun mu, is kokar mı]
const ZANLI = [
  { ad: "Rüstem", is: () => _t("Seyis"), v: [1, 0, 1, 0], look: { full: true, plume: false, robe: "#7a5a2a", hat: "takke", beard: "#3a2414", beardLen: 0.5, age: 34, skin: "#c98f68", mustache: true } },
  { ad: "Behzad", is: () => _t("Kâtip"), v: [1, 1, 0, 0], look: { full: true, plume: false, robe: "#3a4a7a", hat: "sarik", beard: "#2a1a10", beardLen: 0.35, age: 27, skin: "#e0b48e", mustache: true } },
  { ad: "Musa", is: () => _t("Külhancı"), v: [0, 1, 1, 1], look: { full: true, plume: false, robe: "#4a3a34", hat: "takke", beard: "#1a120c", beardLen: 0.8, age: 45, skin: "#b87e58", mustache: true } },
  { ad: "Halim", is: () => _t("Aşçı yamağı"), v: [0, 0, 0, 1], look: { full: true, plume: false, robe: "#e2d8c0", hat: "takke", beard: "#6a4a2a", beardLen: 0, age: 21, skin: "#e2b590", mustache: true } },
  { ad: "Veli", is: () => _t("Mumcu"), v: [1, 0, 0, 1], look: { full: true, plume: false, robe: "#5a3a5a", hat: "sarik", beard: "#d8d0c4", beardLen: 0.9, age: 63, skin: "#d8a680", mustache: true } },
];
// ipucu: [açıkken söz, değilken söz, kısa etiket açık, kapalı]
const IPUCU = [
  { s: [() => _t("Tozda sağ el izi. Gölge sağ elini kullanıyor."), () => _t("Tozda sol el izi. Gölge solak.")], k: [() => _t("Sağlak"), () => _t("Solak")] },
  { s: [() => _t("İzler düzgün. Gölge rahat yürüyor."), () => _t("Bir ayak yerde sürünmüş. Gölge aksıyor.")], k: [() => _t("Düz yürür"), () => _t("Aksar")] },
  { s: [() => _t("Pelerin alçak dala takılmış. Gölge kısa boylu."), () => _t("Pelerin yüksek dala takılmış. Gölge uzun boylu.")], k: [() => _t("Kısa"), () => _t("Uzun")] },
  { s: [() => _t("Kumaş tertemiz. Gölge ateşin yanında çalışmıyor."), () => _t("Kumaş is kokuyor. Gölge ateşin yanında çalışıyor.")], k: [() => _t("Temiz"), () => _t("İs kokar")] },
];
const GECE = [
  { ad: () => _t("Sessiz koridor"), ses: "yel", an: ["nefes", "savus"], bas: () => _t("Koridorun sonunda bir mum söndü.") },
  { ad: () => _t("Hamamın külhanı"), ses: "ates", an: ["goz", "savus"], bas: () => _t("Külhanda biri ateşi karıştırıyor.") },
  { ad: () => _t("Sisli hazire"), ses: "yel", an: ["nefes", "goz", "savus"], bas: () => _t("Mezar taşlarının arasında biri yürüyor.") },
  { ad: () => _t("Mahzen"), ses: "tik", an: ["goz", "nefes", "savus"], bas: () => _t("Mahzenin kapısı içeriden kapandı.") },
  { ad: () => _t("Fırtınada kule"), ses: "gok", an: ["goz", "savus", "savus"], bas: () => _t("Kulede tek bir ışık yanıyor. Seni bekliyor.") },
];
const G = () => S && S.w.golge;
function kur() {
  const g = G(); if (g && !g.bitti) return g; const kac = g ? g.kac + 1 : 1, eski = g ? g.kim : -1; let kim = Math.floor(Math.random() * 5); if (kim === eski) kim = (kim + 1) % 5;
  return S.w.golge = { n: 0, kim, tohum: Math.floor(Math.random() * 9999), ip: [], yan: [], son: -1, kac };
}
// Bu gece gölge çıkar mı: ikinci günden sonra, gecede bir kez; bir gölge yakalanınca altı gün ara
export function golgeVar() {
  if (!S || S.w.taht || S.p.state !== "uyanik" || dayIndex() < 1) return false; const m = mod(); if (m >= 300 && m < 1200) return false;
  const g = G(), gece = m < 300 ? dayIndex() - 1 : dayIndex(); return !g || (g.bitti != null ? gece - g.bitti >= 6 : g.son !== gece);
}
export const golgeOn = () => !!cur;

// ============================================================ çizim yardımcıları
const kut = (c, r, x, y, w, h) => { c.fillStyle = r; c.fillRect(x, y, w, h); };
const oval = (c, r, x, y, a, b, q = 0) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), q, 0, TAU); c.fill(); };
const yol = (c, r, L) => { c.fillStyle = r; c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fill(); };
const cizgi = (c, r, w, L) => { c.strokeStyle = r; c.lineWidth = w; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); };
const grd = (c, y0, y1, ...L) => { const g = c.createLinearGradient(0, y0, 0, y1); L.forEach((r, i) => g.addColorStop(i / (L.length - 1), r)); return g; };
const yarasa = (c, x, y, s, t) => { const k = Math.sin(t * 22) * 0.6; c.fillStyle = "#0a0810"; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - s * 0.5, y - s * (0.5 + k), x - s, y - s * k); c.quadraticCurveTo(x - s * 0.6, y - s * 0.02, x - s * 0.45, y + s * 0.16); c.lineTo(x, y + s * 0.2); c.lineTo(x + s * 0.45, y + s * 0.16); c.quadraticCurveTo(x + s * 0.6, y - s * 0.02, x + s, y - s * k); c.quadraticCurveTo(x + s * 0.5, y - s * (0.5 + k), x, y); c.fill(); };
// ============================================================ oyun
const CSS = `
#gl{position:fixed;inset:0;z-index:2147480460;background:#05040a;color:#f0e6d0;font-family:var(--serif);overflow:hidden;-webkit-user-select:none;user-select:none;touch-action:none}
#gl canvas.gl-c{position:absolute;inset:0;width:100%;height:100%;cursor:pointer}
#gl .gl-u{position:absolute;left:max(12px,env(safe-area-inset-left));top:max(9px,env(safe-area-inset-top));display:flex;align-items:center;gap:12px;pointer-events:none}
#gl .gl-k{display:flex;gap:3px}#gl .gl-k svg{width:25px;height:25px;fill:#d8323c;stroke:#ffb0a0;stroke-width:1.2;filter:drop-shadow(0 0 6px rgba(255,60,50,.7));transition:.3s}#gl .gl-k svg.yok{fill:#1c1622;stroke:#5a5064;filter:none;transform:scale(.8)}
#gl .gl-n{font-size:19px;font-weight:600;color:#cfc6e6;text-shadow:0 1px 6px #000}@media (max-width:420px){#gl .gl-n{font-size:15.5px;max-width:112px;line-height:1.1}}
#gl .gl-m{width:80px;height:8px;border-radius:8px;background:rgba(255,255,255,.14);overflow:hidden}#gl .gl-m i{display:block;height:100%;background:linear-gradient(90deg,#d8702a,#ffe28a)}
#gl .gl-x{position:absolute;right:max(10px,env(safe-area-inset-right));top:max(8px,env(safe-area-inset-top));width:44px;height:44px;border-radius:50%;border:1px solid #6a628a;background:rgba(14,10,26,.8);color:#e0d8f0;font-size:18px;cursor:pointer}
#gl .gl-y{position:absolute;left:0;right:0;bottom:max(5%,env(safe-area-inset-bottom));margin:0 auto;max-width:28em;padding:0 20px;text-align:center;font-size:clamp(21px,2.2vw + 13px,32px);font-weight:600;line-height:1.15;text-shadow:0 2px 8px #000,0 0 26px #000;pointer-events:none;transition:opacity .3s;text-wrap:balance}#gl .gl-y:empty{opacity:0}
#gl .gl-v{position:absolute;left:50%;top:32%;transform:translate(-50%,-50%);font-size:clamp(46px,9vw,92px);font-weight:700;letter-spacing:.02em;color:#ffe9a8;text-shadow:0 0 30px rgba(255,170,40,.95),0 4px 0 #6a1a10;pointer-events:none;animation:glv .95s cubic-bezier(.2,1.5,.4,1) forwards;white-space:nowrap}#gl .gl-v.alt{top:72%}#gl .gl-v.kotu{color:#ff8a7a;text-shadow:0 0 30px rgba(255,20,20,.8),0 4px 0 #2a0408}
@keyframes glv{0%{transform:translate(-50%,-50%) scale(2.6) rotate(-7deg);opacity:0}22%{transform:translate(-50%,-50%) scale(1) rotate(-3deg);opacity:1}75%{opacity:1}100%{transform:translate(-50%,-62%) scale(1.04) rotate(-3deg);opacity:0}}
#gl .gl-p{position:absolute;inset:0;display:grid;place-items:center;align-content:safe center;background:rgba(5,3,12,.8);padding:12px 60px;overflow:auto;animation:gla .3s}@keyframes gla{from{opacity:0}}
#gl .gl-ka{width:min(460px,100%);background:linear-gradient(#f2e4c4,#dcc494);color:#2e1610;border-radius:14px;padding:12px;box-shadow:0 0 0 2px #8a6428,0 24px 60px #000;text-align:center;box-sizing:border-box}#gl .gl-ka canvas{width:100%;max-height:44vh;object-fit:cover;aspect-ratio:2/1;border-radius:8px;display:block}#gl .gl-ka p{margin:9px 4px;font-size:22px;line-height:1.15;font-weight:600}
#gl .b2{font:700 19px/1 inherit;font-family:inherit;min-height:48px;padding:8px 26px;border-radius:12px;border:1px solid #d9b25a;background:#7a1a28;color:#ffeecb;cursor:pointer}#gl .b2:hover{background:#932536}
#gl button:focus-visible{outline:2px solid #ffe2a0;outline-offset:2px}
#gl .gl-t{width:min(860px,100%);text-align:center}#gl .gl-t h2{margin:0 0 8px;font-size:clamp(23px,3vw,32px);color:#f0dca8}
#gl .gl-i{display:flex;justify-content:center;flex-wrap:wrap;gap:7px;margin-bottom:12px}#gl .gl-i span{padding:5px 14px;border-radius:16px;background:#ecd9ac;color:#3a1a10;font-weight:700;font-size:17px}#gl .gl-i span.yok{background:rgba(255,255,255,.08);color:#857c9a;border:1px dashed #5a5270}
#gl .gl-z{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:9px}#gl .gl-z button{font-family:inherit;border:1px solid #6a5a8a;border-radius:12px;background:#1c1530;color:#e8e0f4;padding:0 0 8px;overflow:hidden;cursor:pointer;display:flex;flex-direction:column;align-items:stretch;justify-content:flex-start;transition:transform .15s}#gl .gl-z button:hover:enabled{transform:translateY(-4px);border-color:#e8c27a}#gl .gl-z button:disabled{cursor:default}#gl .gl-z button.eski{opacity:.32}#gl .gl-z canvas{display:block;width:100%;aspect-ratio:1/1}#gl .gl-z b{display:block;font-size:20px;line-height:1.1;margin-top:5px}#gl .gl-z small{display:block;font-size:14.5px;line-height:1.2;color:#b9afd2}#gl .gl-z button span{display:grid;grid-template-columns:1fr 1fr;gap:3px;margin:6px 6px 0}#gl .gl-z i{font-style:normal;font-size:14px;line-height:1.1;padding:3px 2px;border-radius:7px;background:rgba(255,255,255,.1);color:#efe6ff}
@media (max-width:560px){#gl .gl-p{padding:58px 10px 14px}#gl .gl-z{grid-template-columns:repeat(3,minmax(0,1fr))}}@media (max-height:430px){#gl .gl-z canvas{aspect-ratio:1.35/1}#gl .gl-ka p{font-size:19px;margin:7px 4px}#gl .gl-i{margin-bottom:7px}#gl .b2{min-height:44px}}
`;
const KALP = `<svg viewBox="0 0 24 24"><path d="M12 21C5 15 2.5 11.5 2.5 8A5 5 0 0 1 12 6a5 5 0 0 1 9.500 2C21.500 11.500 19 15 12 21z"/></svg>`;
let cur = null;
export function golgeKapat() { if (!cur) return; const c = cur; cur = null; golgeBosalt(); clearInterval(c.ses); c.kok.remove(); removeEventListener("keydown", c.tus, true); removeEventListener("keyup", c.birak, true); }
// Bir gece. → { bitti: ipucu ya da maske, kritik, kalp } | null (bırakıldı)
export function golgeAc(sec) {
  golgeKapat(); const g = kur(), n = Math.min(4, g.n), N = GECE[n], az = azHareket(); if (!document.getElementById("gl-css")) { const s = document.createElement("style"); s.id = "gl-css"; s.textContent = CSS; document.head.appendChild(s); }
  const kok = document.createElement("div"); kok.id = "gl"; kok.setAttribute("role", "dialog"); kok.setAttribute("aria-modal", "true"); kok.setAttribute("aria-label", _t("Gölge"));
  kok.innerHTML = `<canvas class="gl-c" tabindex="0"></canvas><div class="gl-u"><div class="gl-k">${KALP.repeat(3)}</div><div class="gl-m"><i></i></div><span class="gl-n">${esc(N.ad())}</span></div><p class="gl-y" role="status"></p><button type="button" class="gl-x" aria-label="${esc(_t("Vazgeç"))}">✕</button>`;
  document.body.appendChild(kok); const cv = kok.querySelector(".gl-c"), yz = kok.querySelector(".gl-y"), kr = document.createElement("canvas"), rs = document.createElement("canvas"), son4 = n === 4;
  const tohum = g.tohum + n * 31 + g.kac * 7, sira = [0, 1, 2].sort((a, b) => rnd(tohum + a) - rnd(tohum + b)), uz = son4 ? 900 : 1180;
  const A = { x: 60, hiz: 0, hedef: null, dir: 1, kam: 0, mum: 1, kalp: 3, kritik: 0, mod: "yuru", an: null, sars: 0, flas: 0, don: 0, sim: 0, korku: null, adim: 0, ipucu: son4, son: 0, par: [], bas: performance.now(), gec: [],
    esya: son4 ? [] : sira.map((ic, i) => ({ x: (GECELER[n].yer ? GECELER[n].yer[i] : 250 + i * 330) + rnd(tohum + i + 9) * (GECELER[n].yer ? 10 : 50), tur: Math.floor(rnd(tohum + i * 5) * 3), ic: ["ip", "mum", "korku"][ic], k: 0, ac: 0 })) };
  const an = N.an.map((tur, i) => ({ tur, x: son4 ? 230 + i * 250 : [390, 730, 1060].slice(3 - N.an.length)[i], ok: false })); let ver, yt = 0;
  const me = cur = { kok, A, an, n, bitir: null, ses: setInterval(() => { if (!document.hidden) sound(N.ses === "tik" ? (Math.random() < 0.5 ? "tik" : "yel") : N.ses); }, son4 ? 5200 : 6800) }; window.__gl = me;
  const bit = v => { if (cur !== me) return; golgeKapat(); ver(v); }; me.bitir = bit;
  const de = (s, sn = 2.6) => { yz.textContent = s; clearTimeout(yt); if (sn) yt = setTimeout(() => { yz.textContent = ""; }, sn * 1000); };
  const vurgu = (s, kotu) => { kok.querySelectorAll(".gl-v").forEach(e => e.remove()); const d = document.createElement("div"); d.className = "gl-v" + (kotu ? " kotu" : "") + (A.maske ? " alt" : ""); d.textContent = s; kok.appendChild(d); setTimeout(() => d.remove(), 1000); };
  const kalpYaz = () => kok.querySelectorAll(".gl-k svg").forEach((e, i) => e.classList.toggle("yok", i >= A.kalp));
  const titre = v => { A.sars = az ? 0 : v; if (v > 0.5) telTitre(60); };
  const pencere = (ic, f) => { A.mod = "dur"; const p = document.createElement("div"); p.className = "gl-p"; p.innerHTML = ic; kok.appendChild(p); p.addEventListener("click", e => { const b = e.target.closest("button"); if (b && !b.disabled) f(b, p); }); const b = p.querySelector("button:enabled"); if (b) b.focus(); return p; };
  const yara = () => { A.kalp--; kalpYaz(); titre(1); A.kan = performance.now(); sound("hit"); if (A.kalp <= 0) { A.mod = "dur"; setTimeout(() => { if (cur === me) { vurgu(_t("Karanlık seni yuttu"), true); sound("toll"); setTimeout(() => bit({ dustu: true, kritik: A.kritik }), 1700); } }, 500); return true; } return false; };
  // ---------- eşya
  const ac = e => {
    if (e.ac) return; e.ac = performance.now(); A.hedef = null; sound(e.tur === 2 ? "stone" : "kapi");
    setTimeout(() => {
      if (cur !== me) return;
      if (e.ic === "mum") { A.mum = 1; sound("chime"); de(_t("Yeni bir mum! Işığın büyüdü.")); }
      else if (e.ic === "korku") { A.korku = { at: performance.now(), x: e.x }; titre(0.9); sound("nareke"); sound("kalp"); de(_t("Yarasalar!"), 1.4); }
      else { A.ipucu = true; const v = ZANLI[g.kim].v[n]; if (!g.ip.includes(n)) g.ip.push(n); sfx("yuksel"); const p = pencere(`<div class="gl-ka"><canvas width="900" height="450"></canvas><p>${esc(IPUCU[n].s[v]())}</p><button type="button" class="b2">${esc(_t("Aklımda"))}</button></div>`, (b, q) => { q.remove(); A.mod = "yuru"; de(_t("Şimdi çıkışa!")); cv.focus(); }), c2 = p.querySelector("canvas"), t0 = performance.now(), f = now => { if (!p.isConnected) return; requestAnimationFrame(f); const c = c2.getContext("2d"); c.setTransform(3, 0, 0, 3, 0, 0); ipucuResmi(c, n, v, (now - t0) / 1000); }; requestAnimationFrame(f); }
    }, 480);
  };
  // ---------- kritik anlar
  const basla = a => {
    A.mod = "an"; A.hedef = A.git = null; A.hiz = 0; const now = performance.now(); A.an = { ...a, ref: a, t0: now, tur: a.tur, r: 0, puan: [] }; sound("dron", 3); sound("kalp"); titre(0.4); const K = A.an;
    if (a.tur === "savus") { K.top = son4 ? 3 : 2 + (n > 1 ? 1 : 0); K.tur0 = now + 700; de(_t("Halka daralınca dokun!"), 2.2); }
    else if (a.tur === "goz") { K.top = 3; K.tur0 = now + 800; K.yer = gozYer(0); de(_t("Karanlıkta gözlerine dokun!"), 2.2); }
    else { K.gel = 1500; K.sur = 2300 + rnd(tohum + 77) * 1100; K.tut = 0; de(_t("Geliyor! Basılı tut, nefesini tut!"), 0); }
  };
  const gozYer = r => { const L = [[0.2, 0.36], [0.5, 0.26], [0.8, 0.36], [0.34, 0.6], [0.66, 0.6]]; return L[Math.floor(rnd(tohum + r * 13 + A.kalp * 3 + 4) * 5)]; };
  const sure = () => (son4 ? 760 : 1050 - n * 70);     // halkanın kapanma süresi
  const tur = p => {   // p: 0 kötü, 1 iyi, 2 kritik
    const K = A.an, now = performance.now(); if (!K) return; K.puan.push(p); K.vur = { at: now, p };
    if (p === 2) { A.kritik++; vurgu(_t("Kritik!")); A.flas = 1; A.don = now + (az ? 0 : 130); titre(0.7); sound("clang"); sfx("yuksel"); kivil(26); } else if (p === 1) { sound("clang"); titre(0.35); kivil(10); } else { vurgu(_t("Yaralandın"), true); if (yara()) { K.bit = true; return; } }
    K.r++; if (K.r >= K.top) { K.bit = now; setTimeout(anBit, 750); } else { K.tur0 = now + 520; if (K.tur === "goz") K.yer = gozYer(K.r); }
  };
  const kivil = k => { for (let i = 0; i < k; i++) A.par.push({ x: 0.5, y: 0.45, a: Math.random() * TAU, v: 0.4 + Math.random() * 1.1, t: 0 }); };
  const anBit = () => { if (cur !== me || !A.an) return; const K = A.an; K.ref.ok = true; A.an = null; A.mod = "yuru"; if (son4 && an.every(a => a.ok)) return final(); const iyi = K.puan.every(p => p === 2); de(iyi ? _t("Gölge geri çekildi. Kusursuz!") : _t("Gölge karanlığa karıştı.")); };
  const final = () => {
    A.mod = "dur"; const dogru = sec === g.kim, t0 = performance.now(); A.maske = { at: t0, dogru }; sound("dron", 4); sound("gok"); A.flas = 1;
    setTimeout(() => { if (cur !== me) return; if (dogru) { sfx("zafer"); titre(0.8); vurgu(ZANLI[g.kim].ad + "!"); } else { sound("nareke"); vurgu(_t("O değildi!"), true); } }, 1500);
    setTimeout(() => bit({ son: true, dogru, kritik: A.kritik, kalp: A.kalp }), 4300);
  };
  // ---------- girdiler
  const olcu = () => { const w = kok.clientWidth, h = kok.clientHeight, s = Math.min(h / H, w / 210); return { w, h, s, oy: (h - H * s) * 0.55, gen: w / s }; };
  const dok = (px, py) => {
    const now = performance.now(), m = olcu();
    if (A.mod === "an" && A.an && !A.an.bit) { const K = A.an;
      if (K.tur === "savus") { if (now < K.tur0) return; const r = 1 - (now - K.tur0) / sure(), f = Math.abs(r - 0.3); tur(f < 0.075 ? 2 : f < 0.19 ? 1 : 0); }
      else if (K.tur === "goz") { if (now < K.tur0) return; const [x, y] = K.yer, d = Math.hypot(px - x * m.w, py - y * m.h), R = Math.max(56, Math.min(m.w, m.h) * 0.17); tur(d < R ? (now - K.tur0 < 620 ? 2 : 1) : 0); }
      else if (!K.tut) { K.tut = now; sound("nefes"); de(_t("Bırakma..."), 0); }
      return;
    }
    if (A.mod !== "yuru") return; const x = A.kam + px / m.s; const e = A.esya.find(z => !z.ac && Math.abs(z.x - x) < 34); A.hedef = e ? e.x : x; A.git = e || null; if (e && Math.abs(A.x - e.x) < 40) ac(e);
  };
  const birak = () => { A.bas2 = false; const K = A.an; if (A.mod === "an" && K && K.tur === "nefes" && K.tut && !K.bit) { const u = performance.now() - K.t0 - K.gel; if (u < K.sur) { K.bit = 1; de(""); nefesBit(0); } else { K.bit = 1; de(""); nefesBit(u - K.sur < 650 ? 2 : 1); } } };
  const nefesBit = p => { const K = A.an, now = performance.now(); K.vur = { at: now, p }; if (p === 0) { sound("nareke"); vurgu(_t("Seni duydu!"), true); if (yara()) return; } else if (p === 2) { A.kritik++; vurgu(_t("Kritik!")); sfx("yuksel"); A.flas = 0.5; } else sound("nefes"); K.puan.push(p); setTimeout(anBit, 800); };
  cv.addEventListener("pointerdown", e => { A.bas2 = true; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* yok */ } dok(e.offsetX, e.offsetY); }); cv.addEventListener("pointermove", e => { if (A.bas2 && A.mod === "yuru" && !A.git) A.hedef = A.kam + e.offsetX / olcu().s; }); for (const k of ["pointerup", "pointercancel"]) cv.addEventListener(k, birak);
  kok.querySelector(".gl-x").onclick = () => bit(null);
  me.tus = e => { if (e.target.closest && e.target.closest(".gl-p, .gl-x") && e.key !== "Escape") return; if (e.key === "Escape") bit(null); else if (e.key === "ArrowRight" || e.key === "ArrowLeft") { A.git = null; if (A.mod === "yuru") A.hedef = A.x + (e.key === "ArrowRight" ? 160 : -160); } else if (e.key === " " || e.key === "Enter") { if (!e.repeat) { const m = olcu(), K = A.an, z = A.esya.find(q => !q.ac && Math.abs(q.x - A.x) < 60); if (K && K.tur === "goz") dok(K.yer[0] * m.w, K.yer[1] * m.h); else if (K) dok(m.w / 2, m.h / 2); else if (z) ac(z); } } else return; e.preventDefault(); e.stopPropagation(); };
  me.birak = e => { if (e.key === " " || e.key === "Enter") birak(); else if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && A.mod === "yuru") A.hedef = null; }; addEventListener("keydown", me.tus, true); addEventListener("keyup", me.birak, true);
  // ---------- akış
  const ilerle = (dt, now) => {
    for (const e of A.esya) if (e.ac) e.k = k01((now - e.ac) / 520); for (const p of A.par) p.t += dt; A.par = A.par.filter(p => p.t < 0.8); A.sars = Math.max(0, A.sars - dt * 2.2); A.flas = Math.max(0, A.flas - dt * 2.4); if ((A.sim -= dt) < 0) { A.sim = son4 ? 2.4 + Math.random() * 3 : 6 + Math.random() * 7; if (n !== 1 && n !== 3) { A.simsek = now; if (son4) sound("gok"); } }
    if (A.mod === "yuru") {
      if (A.hedef != null) { const f = A.hedef - A.x, d = Math.sign(f), hz = Math.abs(f) > 90 ? 150 : 84; if (Math.abs(f) < 5) { A.hedef = null; A.hiz = 0; if (A.git) ac(A.git); A.git = null; } else { A.dir = d; A.hiz = lerp(A.hiz, hz, k01(dt * 8)); A.x = Math.max(30, Math.min(uz - 20, A.x + d * A.hiz * dt)); A.adim += A.hiz * dt; if (A.adim > 44) { A.adim = 0; sound("step", n === 2 ? "bahce" : "tas"); } } } else A.hiz = 0;
      A.mum = Math.max(0, A.mum - dt / 70); if (A.mum <= 0) { de(_t("Mum bitti! Karanlık üstüne geldi.")); A.mum = 0.55; if (yara()) return; }
      const a = an.find(q => !q.ok && A.x >= q.x); if (a) basla(a);
      if (!son4 && A.x > uz - 60) { if (A.ipucu) { A.mod = "dur"; sound("kapi"); setTimeout(() => bit({ ipucu: n, kritik: A.kritik, kalp: A.kalp }), 700); A.cik = now; } else if (now - A.son > 3000) { A.son = now; de(_t("İpucu geride kaldı. Işıldayan eşyalara bak.")); } }
    } else if (A.mod === "an" && A.an && !A.an.bit) { const K = A.an;
      if (K.tur === "savus" && now > K.tur0 + sure() * 1.02) tur(0); else if (K.tur === "goz" && now > K.tur0 + 1500 - n * 90) tur(0);
      else if (K.tur === "nefes") { const u = now - K.t0; if (!K.tut && u > K.gel) { K.bit = 1; de(""); nefesBit(0); } else if (K.tut && u > K.gel + K.sur && !K.de) { K.de = 1; de(_t("Şimdi bırak!"), 0); } else if (K.tut && u > K.gel + K.sur + 1700) { K.bit = 1; de(""); nefesBit(1); } if (Math.floor(u / 560) !== K.kp) { K.kp = Math.floor(u / 560); sound("kalp"); } }
    }
    const m = olcu(), hd = Math.max(-10, Math.min(uz + 30 - m.gen, A.x - m.gen * (A.dir > 0 ? 0.38 : 0.62))); if (!A.maske && (!A.an || now - A.an.t0 < 520)) A.kam = lerp(A.kam, hd, k01(dt * (A.an ? 6 : 3.2))); kok.querySelector(".gl-m i").style.width = A.mum * 100 + "%";
  };
  const ciz = now => {
    const m = olcu(), q = Math.min(2, window.devicePixelRatio || 1), W = Math.round(m.w * q), HH = Math.round(m.h * q); if (cv.width !== W || cv.height !== HH) { cv.width = W; cv.height = HH; kr.width = Math.max(1, W >> 2); kr.height = Math.max(1, HH >> 2); golgeBosalt(); }
    const c = cv.getContext("2d"), t = now / 1000, K = A.an, L = [], ks = A.sars * 7, Y = GECELER[n], D = { m, q, kam: A.kam, t }, px = A.x - A.kam, zum = K ? 1 + 0.16 * yum((now - K.t0) / 500) : A.maske ? 1.16 : 1;
    const sm = A.simsek ? (now - A.simsek) / 1000 : 9, isk = sm < 0.5 ? (sm < 0.08 || (sm > 0.16 && sm < 0.3) ? 1 : 0.3) * (1 - sm) : 0, kor = K && K.tur === "goz", sonuk = K && K.tur === "nefes" && K.tut;   // kör karanlık · mum söndürülmüş
    const dunya = (c2 = c) => { c2.translate(0, m.oy); c2.scale(m.s, m.s); if (zum > 1) { c2.translate(px, 130); c2.scale(zum, zum); c2.translate(-px, -130); } c2.translate(-A.kam, 0); }, sx = x => (px + (x - A.kam - px) * zum) * m.s, sy = y => m.oy + (130 + (y - 130) * zum) * m.s;
    c.setTransform(q, 0, 0, q, 0, 0); c.save(); if (ks > 0) c.translate(Math.sin(now * 0.09) * ks, Math.cos(now * 0.11) * ks); dunya(); if (Y.gok) Y.gok(c, D, isk);
    // kritik anda kamera durur: durağan arka plan bir kez resmedilir, sonra olduğu gibi basılır
    const dur = zum > 1 ? [A.kam, zum, W, HH, A.ipucu].join("|") : "", arka = c2 => { Y.arka(c2, D); if (!son4) cikis(c2, D, uz - 24, A.ipucu, n); };
    if (dur && dur === A.dur0) { if (A.dur1 !== dur) { A.dur1 = dur; rs.width = W; rs.height = HH; const r = rs.getContext("2d"); r.setTransform(q, 0, 0, q, 0, 0); dunya(r); arka(r); } c.save(); c.setTransform(1, 0, 0, 1, ks > 0 ? Math.round(Math.sin(now * 0.09) * ks * q) : 0, ks > 0 ? Math.round(Math.cos(now * 0.11) * ks * q) : 0); c.drawImage(rs, 0, 0); c.restore(); } else arka(c); A.dur0 = dur; if (!dur && A.dur1) { A.dur1 = ""; rs.width = rs.height = 1; }
    Y.canli(c, D, L);
    for (const e of A.esya) if (e.x > A.kam - 60 && e.x < A.kam + m.gen + 60) esya(c, e, n);
    // uzakta geçen gölge: her an öncesinde bir belirti
    const sonraki = an.find(z => !z.ok); if (sonraki && !K && A.mod === "yuru") { const f = sonraki.x - A.x; if (f > 40 && f < 230) { const u = k01((230 - f) / 190); golgeCiz(c, sonraki.x + 120 + Math.sin(t) * 6, YER - 16, 84, { t, dir: -1, a: 0.85 * Math.sin(u * Math.PI), hancer: 0 }); } }
    const yuru = A.hiz > 10; oval(c, "rgba(6,3,8,.42)", A.x, YER + 0.5, 19, 3.4); person(c, A.x, YER, 88, { ...ME, t: yuru ? t * (A.hiz > 110 ? 1.5 : 1) : t, act: yuru ? "walk" : sonuk ? "bend" : "stand", run: A.hiz > 110, dir: A.dir, armTo: sonuk ? undefined : [0.2, -0.56] }); const mx = A.x + A.dir * 18, my = YER - 52;
    if (A.korku) { const u = (now - A.korku.at) / 1000; if (u > 2.4) A.korku = null; else for (let i = 0; i < 12; i++) yarasa(c, A.korku.x + (rnd(i) - 0.5) * 300 * u, 130 - u * (60 + rnd(i + 3) * 120) + Math.sin(u * 9 + i) * 8, 7 + rnd(i + 6) * 9 + u * 6, t + i); }
    c.restore();
    // ışık: gecenin rengi, ateşler ve mum tek haritada; resim onunla çarpılır
    const tit = az ? 1 : 0.95 + 0.05 * Math.sin(t * 11) * Math.sin(t * 5.3), mr = (58 + 62 * A.mum) * tit * (K ? (K.tur === "savus" ? 1.35 : 0.5) : 1) * (A.maske ? 1.6 : 1), ek = isk * 150, H2 = kor ? [] : L.map(([x, y, r, rgb, al, gk]) => [sx(x), sy(y), r * zum * m.s, rgb, al, gk]);
    if (!son4 && A.ipucu && !kor) H2.push([sx(uz - 24), sy(112), 74 * m.s, "255,206,130", 0.9]); if (!sonuk) H2.push([sx(mx), sy(my), mr * 1.12 * m.s, "255,214,156", 1], [sx(mx), sy(my), mr * 0.5 * m.s, "255,240,214", 0.5]);
    isikKat(c, kr, m, kor ? [7, 7, 15] : Y.isik.map(v => v + ek), H2, Y.ufuk == null || kor ? null : sy(Y.ufuk), zum);
    // ışıklı şeyler
    c.save(); dunya(); if (Y.son) { c.save(); if (kor) c.globalAlpha = 0.12; Y.son(c, D); c.restore(); }
    if (!sonuk) { const gx = c.createRadialGradient(mx, my - 6, 0, mx, my - 6, 44); gx.addColorStop(0, "rgba(255,190,90,.5)"); gx.addColorStop(1, "rgba(255,140,40,0)"); c.fillStyle = gx; c.fillRect(mx - 44, my - 50, 88, 88); kut(c, "#f2e6c8", mx - 2, my - 4, 4, 5 + 7 * A.mum); kut(c, "#c9973c", mx - 5, my + 3 + 7 * A.mum - 4, 10, 3); oval(c, "#ff9a30", mx - A.dir * A.hiz * 0.02, my - 9, 2.6, 5.4 + Math.sin(t * 13) * 0.7, -A.dir * A.hiz * 0.003); oval(c, "#fff0b0", mx, my - 7.4, 1.4, 3); }
    for (const e of A.esya) if (!e.ac) { const y = Math.abs(e.x - A.x) < 130 ? 1 : 0.4, p = (t * 0.7 + e.x) % 1; c.strokeStyle = `rgba(255,232,170,${0.8 * (1 - p) * y})`; c.lineWidth = 1.5; c.beginPath(); c.arc(e.x, YER - 34, 5 + p * 17, 0, TAU); c.stroke(); oval(c, `rgba(255,240,196,${y})`, e.x, YER - 34, 2.6, 2.6); }
    if (n === 2) sis(c, D);
    if (A.ipucu && !son4 && A.mod === "yuru") { const x = Math.min(uz - 24, A.kam + m.gen - 26), y = 60 + Math.sin(t * 4) * 3; yol(c, "rgba(255,226,140,.95)", [[x - 7, y - 8], [x + 8, y], [x - 7, y + 8]]); }
    c.restore();
    if (K) anCiz(c, m, K, now, t); if (A.maske) maskeCiz(c, m, now, t);
    for (const p of A.par) { const r = p.v * p.t * Math.min(m.w, m.h), X = m.w * p.x + Math.cos(p.a) * r, Y = m.h * p.y + Math.sin(p.a) * r + p.t * p.t * 160; cizgi(c, `rgba(255,220,120,${1 - p.t / 0.8})`, 3, [[X, Y], [X - Math.cos(p.a) * 16, Y - Math.sin(p.a) * 16]]); }
    if (A.kan && now - A.kan < 900) { const gx = c.createRadialGradient(m.w / 2, m.h / 2, Math.min(m.w, m.h) * 0.25, m.w / 2, m.h / 2, Math.max(m.w, m.h) * 0.62); gx.addColorStop(0, "rgba(160,0,10,0)"); gx.addColorStop(1, `rgba(170,0,14,${0.85 * (1 - (now - A.kan) / 900)})`); c.fillStyle = gx; c.fillRect(0, 0, m.w, m.h); }
    if (A.flas > 0 && !az) kut(c, `rgba(255,248,226,${A.flas * 0.55})`, 0, 0, m.w, m.h); if (isk > 0.2 && !az && son4) simsekCiz(c, m, isk, A.simsek);
    const kb = K || A.maske ? yum((now - (K ? K.t0 : A.maske.at)) / 300) * m.h * 0.075 : 0; if (kb) { kut(c, "#000", 0, 0, m.w, kb); kut(c, "#000", 0, m.h - kb, m.w, kb); }
    const gi = 1 - yum((now - A.bas) / 900), ck = A.cik ? yum((now - A.cik) / 650) : 0; if (gi > 0 || ck) kut(c, `rgba(0,0,0,${Math.max(gi, ck)})`, 0, 0, m.w, m.h);
  };
  const anCiz = (c, m, K, now, t) => {
    const u = now - K.t0, gir = yum(u / 420), z = Math.min(m.w, m.h), cx = m.w / 2, cy = m.h * 0.45, B = Math.min(m.h, m.w * 1.25), tb = f => m.h / 2 + B * (f - 0.5);
    if (K.tur === "savus") { const k = k01((now - K.tur0) / sure()), vr = K.vur && now - K.vur.at < 420 ? 1 - (now - K.vur.at) / 420 : 0; c.save(); c.globalAlpha = gir * (K.bit ? k01(1 - (now - K.bit) / 600) : 1); golgeCiz(c, m.w * (0.86 - 0.1 * gir) - k * z * 0.12 + vr * z * 0.2, tb(1.08), B * 0.98, { t, dir: -1, hamle: Math.max(0, k * 1.1 - vr) }); c.restore();
      if (!K.bit && now > K.tur0) { const R0 = z * 0.3, r = R0 * (0.12 + (1 - k)), hd = R0 * 0.42; c.lineWidth = z * 0.045; c.strokeStyle = "rgba(255,206,90,.3)"; c.beginPath(); c.arc(cx, cy, hd, 0, TAU); c.stroke(); c.lineWidth = 3; c.strokeStyle = "#ffd873"; c.beginPath(); c.arc(cx, cy, hd, 0, TAU); c.stroke(); c.lineWidth = 6; c.strokeStyle = Math.abs(r - hd) < R0 * 0.09 ? "#fffbe0" : "#e8424c"; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.stroke(); } }
    else if (K.tur === "goz") { if (!K.bit && now > K.tur0) { const [x, y] = K.yer, X = x * m.w, Y = y * m.h, k = yum((now - K.tur0) / 180), s = z * 0.05, kp = (now % 1900) < 90 ? 0.1 : 1; for (const d of [-1, 1]) { const gx = c.createRadialGradient(X + d * s * 1.3, Y, 0, X + d * s * 1.3, Y, s * 2); gx.addColorStop(0, `rgba(255,170,50,${0.75 * k})`); gx.addColorStop(1, "rgba(255,80,10,0)"); c.fillStyle = gx; c.fillRect(X + d * s * 1.3 - s * 2, Y - s * 2, s * 4, s * 4); oval(c, "#ffe48a", X + d * s * 1.3, Y, s * 0.62, s * 0.36 * k * kp, d * 0.25); oval(c, "#2a0804", X + d * s * 1.3, Y, s * 0.13, s * 0.33 * k * kp); } }
      if (K.vur && now - K.vur.at < 460) { const v = (now - K.vur.at) / 460; c.save(); c.globalAlpha = 1 - v; golgeCiz(c, m.w * (0.5 + v * 0.2), tb(1.06), B * (0.95 + v * 0.1), { t, dir: K.vur.p ? 1 : -1, hamle: K.vur.p ? 0 : 1 }); c.restore(); } }
    else { const g0 = (u - K.gel * 0.45) / (K.sur + K.gel * 0.55), x = lerp(1.25, -0.25, g0); golgeCiz(c, m.w * x, tb(1.06) + Math.sin(t * 5) * 4, B * 0.95, { t, dir: -1, hancer: 0, hamle: K.vur && K.vur.p === 0 ? 1 : 0 }); const f = K.tut ? k01((u - K.gel) / K.sur) : 0, R = z * 0.09, X = m.w * 0.5, Y = m.h * 0.68, nb = 1 + Math.sin(t * 11) * 0.05; if (!K.bit) { oval(c, "rgba(8,4,16,.75)", X, Y, R * 1.3, R * 1.3); c.lineWidth = 6; c.strokeStyle = "rgba(255,255,255,.18)"; c.beginPath(); c.arc(X, Y, R * 1.15, 0, TAU); c.stroke(); c.strokeStyle = f >= 1 ? "#8af0a0" : "#ffd873"; c.beginPath(); c.arc(X, Y, R * 1.15, -Math.PI / 2, -Math.PI / 2 + f * TAU); c.stroke(); oval(c, K.tut ? (f >= 1 ? "#5ac878" : "#d8323c") : "#6a2430", X, Y, R * 0.72 * nb, R * 0.72 * nb); if (!K.tut) { c.strokeStyle = `rgba(255,230,170,${1 - (t * 1.4 % 1)})`; c.lineWidth = 3; c.beginPath(); c.arc(X, Y, R * (0.8 + (t * 1.4 % 1) * 1.1), 0, TAU); c.stroke(); } } }
  };
  const maskeCiz = (c, m, now, t) => { const u = (now - A.maske.at) / 1000, d = A.maske.dogru, B = Math.min(m.h, m.w * 1.25), tb = f => m.h / 2 + B * (f - 0.5); c.save(); c.globalAlpha = yum(u / 0.5); kut(c, "rgba(6,4,16,.72)", 0, 0, m.w, m.h); if (d && u > 1.35) { const v = yum((u - 1.35) / 0.5); isikHale(c, m.w / 2, m.h * 0.5, m.h * 0.7, v); const dik = m.h > m.w * 1.3; drawTalker(c, m.w / 2, dik ? m.h * 0.95 : tb(1.04), B * (dik ? 1.24 : 1.02), "sen", { look: ZANLI[g.kim].look, expr: "saskin", t, seed: 3 }); } else golgeCiz(c, m.w / 2 + (d ? 0 : Math.max(0, u - 1.7) ** 2 * m.w * 0.5), tb(1.06), B * 0.98, { t, dus: d && u > 0.8 ? (u - 0.8) * 1.7 : 0, a: d ? 1 : k01(3.6 - u) }); c.restore(); };
  const isikHale = (c, x, y, r, al) => { const gx = c.createRadialGradient(x, y, 0, x, y, r); gx.addColorStop(0, `rgba(255,214,130,${0.55 * al})`); gx.addColorStop(1, "rgba(255,170,60,0)"); c.fillStyle = gx; c.fillRect(x - r, y - r, r * 2, r * 2); };
  let onc = performance.now(); const dongu = now => { if (cur !== me) return; requestAnimationFrame(dongu); if (now < A.don) return; const dt = Math.min(0.05, Math.max(0, (now - onc) / 1000)); onc = now; ilerle(dt, now); if (cur === me) ciz(now); };
  kalpYaz(); requestAnimationFrame(dongu); sound("toll"); setTimeout(() => { if (cur === me) de(N.bas(), 2.8); }, 500); cv.focus(); return new Promise(r => { ver = r; });
}
// ---------- zanlılar tahtası: seçilen kişi kuleye götürülür. → 0–4 | null
function tahta(g) {
  if (!document.getElementById("gl-css")) { const s = document.createElement("style"); s.id = "gl-css"; s.textContent = CSS; document.head.appendChild(s); }
  golgeKapat(); const kok = document.createElement("div"); kok.id = "gl"; kok.setAttribute("role", "dialog"); kok.setAttribute("aria-modal", "true"); kok.setAttribute("aria-label", _t("Gölge kim?"));
  kok.innerHTML = `<div class="gl-p"><div class="gl-t"><h2>${esc(_t("Gölge kim?"))}</h2><div class="gl-i">${IPUCU.map((I, i) => g.ip.includes(i) ? `<span>${esc(I.k[ZANLI[g.kim].v[i]]())}</span>` : `<span class="yok">?</span>`).join("")}</div><div class="gl-z">${ZANLI.map((z, i) => `<button type="button" data-i="${i}" class="${g.yan.includes(i) ? "eski" : ""}"${g.yan.includes(i) ? " disabled" : ""}><canvas width="260" height="260"></canvas><b>${esc(z.ad)}</b><small>${esc(z.is())}</small><span>${z.v.map((v, k) => `<i>${esc(IPUCU[k].k[v]())}</i>`).join("")}</span></button>`).join("")}</div></div></div><button type="button" class="gl-x" aria-label="${esc(_t("Vazgeç"))}">✕</button>`;
  document.body.appendChild(kok); sound("dron", 3);
  return new Promise(ver => {
    const me = cur = { kok, ses: 0, birak: () => {}, tus: e => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); bit(null); } } }, bit = v => { if (cur !== me) return; golgeKapat(); ver(v); }; window.__gl = me; me.bitir = bit; addEventListener("keydown", me.tus, true); addEventListener("keyup", me.birak, true);
    kok.onclick = e => { const b = e.target.closest("button"); if (!b || b.disabled) return; sound("click"); bit(b.dataset.i == null ? null : +b.dataset.i); };
    const L = [...kok.querySelectorAll(".gl-z canvas")], d = now => { if (cur !== me) return; requestAnimationFrame(d); L.forEach((cv, i) => { const c = cv.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); kut(c, grd(c, 0, 260, "#3a3058", "#140e24"), 0, 0, 260, 260); drawTalker(c, 130, 318, 330, "sen", { look: ZANLI[i].look, expr: "supheli", t: now / 1000, seed: i * 2.3 }); }); }; requestAnimationFrame(d);
  });
}
// ============================================================ hikâyeye bağ
// Geceyi oynatır ve sonucu işler. → anlatım metni | null
export async function golgeGece() {
  const g = kur(); let sec = -1; if (g.n >= 4) { sec = await tahta(g); if (sec == null) return null; }
  const r = await golgeAc(sec); if (!r) return null; const m = mod(); g.son = m < 300 ? dayIndex() - 1 : dayIndex(); addFatigue(2, 3); addCounter("golge_kritik", r.kritik); growTrait("cesaret", 0.4 + r.kritik * 0.25); let s;
  if (r.dustu) s = _t("Gözünü açtığında yatağındasın. Seni kim taşıdı?\n\nGölge hâlâ dışarıda. Yarın gece yine dene.");
  else if (r.ipucu != null) { g.n++; growTrait("gozlem", 0.8); journal(IPUCU[r.ipucu].s[ZANLI[g.kim].v[r.ipucu]](), "gozlem", ["sir", "gece"]); s = (r.kritik >= 3 ? _t("Gölge seni ilk kez ciddiye aldı.") : _t("Odana sessizce döndün.")) + "\n\n" + (g.n >= 4 ? _t("Dört ipucun var. Yarın gece onu kulede bekleyeceksin.") : _t`${4 - g.n} ipucu daha gerek.`); }
  else if (r.dogru) s = await yakala(g, r); else { g.yan.push(sec); s = _t`${ZANLI[sec].ad} bütün gece yatağındaymış. Gölge güldü ve karanlığa atladı.` + "\n\n" + _t("Yarın gece bir daha düşün."); }
  save(); return s;
}
function yakala(g, r) {
  const z = ZANLI[g.kim]; g.bitti = g.son; addCounter("golge_bitti"); growTrait("gozlem", 3); growTrait("cesaret", 3); journal(_t`Gölgenin maskesini düşürdün: ${z.ad}. Süleyman'ın kayıp mührünü arıyormuş.`, "dogrulanmis", ["sir", "gece"]);
  return new Promise(ver => callout({ key: "golge_son", kind: "gold", kicker: _t("Gölge yakalandı"), title: z.ad + ", " + z.is(), text: _t("Duvarda dedenin kayıp mührünü buldun. Ne yapacaksın?"), art: muhurArt, buttons: [
    { text: fatherAway() ? _t("Annene ver") : _t("Babana ver"), main: true, fn: () => { const k = fatherAway() ? "anne" : "baba"; changeRel(k, "guven", 10); changeRel(k, "saygi", 6); ver(_t("Mühür avucunda soğuktu. Uzattığında bir an kimse konuşmadı.\n\nArtık sana başka türlü bakıyorlar.")); } },
    { text: _t("Kendine sakla"), fn: () => { growTrait("siyasi", 4); addCounter("muhur"); ver(_t("Mührü kaftanının içine diktin.\n\nBir gün lazım olacak.")); } },
    { text: _t("Bekçilere ödül yap"), fn: () => { growTrait("sosyal", 4); earn(200, _t("Gölgenin kesesi")); ver(_t("Gölgenin kesesini bekçilerle paylaştın.\n\nGeceleri artık senin adını söylüyorlar.")); } },
  ] }));
}
// Yatağa giderken: tıkırtı. → true: gece oynandı ya da uyumayı seçti; false: gölge yok
export function golgeYatak() {
  if (!golgeVar() || calloutOpen()) return Promise.resolve(); const g = G(), n = g && !g.bitti ? Math.min(4, g.n) : 0;
  return new Promise(ver => callout({ key: "golge", kind: "call", kicker: _t("Gece"), title: n === 4 ? _t("Kulede ışık var") : _t("Kapının dışında biri var"), art: (c, w, h, t) => golgeKapi(c, w, h, t, golgeCiz), sound: false, buttons: [
    { text: _t("Mumunu al, çık"), main: true, fn: async () => { const s = await golgeGece(); if (s) { hooks.toast(s.replace(/\n+/g, " "), 6500, "note"); } ver(); } }, { text: _t("Uyu"), fn: () => ver() }] }));
}
sceneExtras.push((sc, yer) => {
  if (yer !== "oda" || !golgeVar()) return null; const g = G(), n = g && !g.bitti ? Math.min(4, g.n) : 0;
  return { text: "★ " + (n === 4 ? _t("Kuleye çık, gölgeyle yüzleş") : _t("Karanlıkta biri var: peşine düş")), fn: async () => { const s = await golgeGece(); if (!s) return sc.menu(); const r = await sc.run({ title: _t("Gece"), minutes: 30, kind: "sakin", mental: 0, physical: 0, traits: {} }); sc.after(s, r); } };
});
hooks.golgeAc = golgeGece; hooks.golgeYatak = golgeYatak;
export const GOLGE_TEST = { ZANLI, IPUCU, tahta, kur };
