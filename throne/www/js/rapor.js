// Yıl raporu ve gizli baskılar (1.43): her ocakta tek ekran. Dört gücün bir yıllık değişimi, haritada
// kazanılan ve kaybedilen yerler, tutumu değişen paşalar, büyüyen tehlike. Baskılar sayı olarak gösterilmez, sezdirilir.
import { _t } from "./i18n.js";
import { PROV, PIDS, WW, WH } from "./world.js";
import { incomeBase, monthIdx } from "./realm.js";
import { reignMonths, alivePashas, whoName, PASHA_LOOK } from "./court.js";
import { terrFor } from "./worldmap.js";
import { drawTalker } from "./talker.js";
import { clamp, esc } from "./util.js";
import { sound } from "./audio.js";
import { azHareket, k01, cik } from "./canli.js";

const TAU = Math.PI * 2;
const cag = g => clamp((g.y - 1574) / 45, 0, 1);
// ============================================================ yedi gizli baskı (0-100)
export const BASKI = {
  hazine: ["🪙", () => _t("Sandığın dibi görünüyor."), g => { const i = Math.max(1, incomeBase(g, "osm")); return 52 - g.c.osm.gold / i * 5 + (g.court.debt || 0) / i * 14; }],
  akce: ["⚖", () => _t("Çarşı akçeyi dişiyle yokluyor."), g => (g.court.flags && g.court.flags.tagsis ? 85 : 12) + cag(g) * 18],
  timar: ["🌾", () => _t("Sipahi toprağını bırakıyor."), g => 14 + cag(g) * 34 + (g.court.pol && g.court.pol.timar === "iltizam" ? 34 : 0) - (g.court.pol && g.court.pol.timar === "kul" ? 8 : 0)],
  ocak: ["🛡", () => _t("Ocakta kazanlar homurdanıyor."), g => 100 - (g.court.disiplin || 55)],
  celali: ["🔥", () => _t("Anadolu yollarında ateşler yanıyor."), g => Math.max(g.court.cel ? g.court.cel.g || 0 : 0, (g.c.osm.unrest || 0) * 160)],
  saray: ["🕯", () => _t("Sarayda kapılar gece açılıyor."), g => (g.court.plot || 0) * 0.9 + (g.court.harem && !g.court.harem.veliaht && reignMonths(g) > 60 ? 22 : 6)],
  cephe: ["⚔", () => _t("İki sınırdan aynı anda haber geliyor."), g => { const n = g.c.osm.wars.filter(x => x !== "reb").length; return n ? 12 + n * 26 : 0; }],
};
export function baskiMonth(g) {
  const C = g.court; if (!C || !C.sehzade || C.collapsed) return;
  const B = C.baski || (C.baski = {}); let agir = 0, hafif = true;
  for (const k in BASKI) { const h = clamp(BASKI[k][2](g), 0, 100); B[k] = B[k] == null ? Math.min(h, 45) : clamp(B[k] + clamp((h - B[k]) * 0.08, -1.5, 1.5), 0, 100); if (B[k] >= 88) agir++; if (B[k] >= 36) hafif = false; }
  if (agir >= 3) C.nizam = clamp(C.nizam - 1.2, 0, 100);   // üç baskı birden taşarsa nizam çözülür, çöküş eski yoldan gelir
  // "Devleti kurtaran" sonu tek bir aya bakmaz: yıllar boyunca hiçbir baskı büyümemişse kazanılır, sonra bir taşma onu geri almaz ama eritir
  C.ferah = clamp((C.ferah || 0) + (hafif ? 1 : agir ? -1 : -0.2), 0, 120);
  C.kurtar = C.ferah >= 80 && reignMonths(g) >= 180 && !agir ? 1 : 0;
}
// neyin çare olacağı: çöküş ekranında
const CARE = { hazine: () => _t("Masrafı gelirin altında tut."), akce: () => _t("Akçenin ayarıyla oynama."), timar: () => _t("Toprağı sipahide bırak."), ocak: () => _t("Ulufeyi vaktinde öde."), celali: () => _t("Vergiyi hafiflet, yolları tut."), saray: () => _t("Veliahtı erken seç."), cephe: () => _t("İki cephede birden savaşma.") };
const SEBEP = { hazine: () => _t("Hazine boşaldı"), akce: () => _t("Akçe değerini yitirdi"), timar: () => _t("Tımar düzeni çözüldü"), ocak: () => _t("Ocak baş kaldırdı"), celali: () => _t("Anadolu isyana kalktı"), saray: () => _t("Saray içten çürüdü"), cephe: () => _t("Çok cephede savaşıldı") };
export const cokusSebep = g => { const B = (g.court && g.court.baski) || {}; return Object.keys(BASKI).map(k => [k, Math.max(B[k] || 0, clamp(BASKI[k][2](g), 0, 100))]).sort((a, b) => b[1] - a[1]).slice(0, 3); };
// ---------- karar izi: devlete en çok zarar veren kararlar akılda kalır, çöküşte adıyla söylenir
export const izOlc = g => { const C = g.court, i = Math.max(1, incomeBase(g, "osm")); return C ? { nizam: C.nizam || 0, ocak: (C.disiplin || 0) * 0.5, celali: -(g.c.osm.unrest || 0) * 80, saray: -(C.plot || 0) * 0.5, hazine: (g.c.osm.gold - (C.debt || 0)) / i * 2 } : null; };
const IZ_I = { nizam: "⚖", ocak: "🛡", celali: "🔥", saray: "🕯", hazine: "🪙" };
export function izYaz(g, s, c, once, vezir) {
  const son = once && izOlc(g); if (!son || !s || !c || !s.t || !c.t) return;
  let v = 0, k = "nizam", d = 0; for (const x in son) { const f = son[x] - once[x]; v += f; if (f < d) { d = f; k = x; } }
  if (v > -3) return;
  const L = g.court.izler || (g.court.izler = []); L.push({ y: g.y, t: s.t, c: c.t, v: Math.round(v * 10) / 10, k, ...(vezir ? { z: 1 } : {}) });
  if (L.length > 16) { const now = g.y; L.sort((a, b) => (a.v * Math.pow(0.9, now - a.y)) - (b.v * Math.pow(0.9, now - b.y))); L.length = 12; }
}
export function izler(g) {
  const gor = new Set(); return ((g.court && g.court.izler) || []).filter(x => g.y - x.y <= 12).sort((a, b) => a.v - b.v).filter(x => !gor.has(x.t) && gor.add(x.t)).slice(0, 3).sort((a, b) => a.y - b.y);
}
const izSade = t => { const s = String(t).replace(/^(\p{Extended_Pictographic}[\uFE0F\u200D\p{Extended_Pictographic}]*)\s*/u, ""), i = s.indexOf(": "); return i > 6 ? s.slice(0, i) : s; };
const izHtml = g => { const L = izler(g); return L.length ? `<div class="yr-z"><b>${esc(_t("Bunu hızlandıran kararlar"))}</b>${L.map(x => `<p><time>${x.y}</time><i>${IZ_I[x.k]}</i><span>${esc(x.t)}<em>${esc(izSade(x.c))}${x.z ? " · " + esc(_t("sadrazam verdi")) : ""}</em></span></p>`).join("")}</div>` : ""; };
export const enAgir = g => { const B = g.court.baski || {}; const k = Object.keys(B).sort((a, b) => B[b] - B[a])[0]; return k && B[k] >= 42 ? k : null; };

// ============================================================ yıllık ölçüm
const GUC = { ulema: ["📜", _t("Ulema")], ordu: ["⚔", _t("Ordu")], halk: ["🌷", _t("Halk")], hazine: ["🪙", _t("Hazine")] };
function guc(g) {
  const C = g.court, A = C.adl; return { ulema: Math.round(A && A.k ? A.k.ulema : 55), ordu: Math.round(C.disiplin || 55), halk: Math.round(clamp(100 - (g.c.osm.unrest || 0) * 160, 0, 100)), hazine: Math.round(clamp(20 + g.c.osm.gold / Math.max(1, incomeBase(g, "osm")) * 5 - (C.debt || 0) * 0.05, 0, 100)) };
}
const olcum = g => ({ y: g.y, g: guc(g), own: PIDS.filter(p => g.owner[p] === "osm").join(","), sad: Object.fromEntries(alivePashas(g).map(id => [id, Math.round(g.court.p[id].sad)])) });
// Ocak gelince çağrılır: rapor varsa verisini döndürür, sayacı yeni yıla kurar
export function yilHazir(g) {
  const C = g.court; if (!C || !C.sehzade || g.over || C.collapsed) return null;
  if (!C.yil) { C.yil = olcum(g); return null; }
  if (g.m !== 0 || C.yil.y >= g.y) return null;
  const a = C.yil, b = C.yil = olcum(g); if (reignMonths(g) < 6) return null;
  const A = new Set(a.own.split(",")), B = new Set(b.own.split(","));
  const kis = Object.keys(b.sad).filter(id => a.sad[id] != null && Math.abs(b.sad[id] - a.sad[id]) >= 6).sort((x, y) => Math.abs(b.sad[y] - a.sad[y]) - Math.abs(b.sad[x] - a.sad[x])).slice(0, 2).map(id => ({ id, v: b.sad[id] - a.sad[id] }));
  return { y: g.y - 1, a: a.g, b: b.g, kaz: [...B].filter(p => p && !A.has(p)), kay: [...A].filter(p => p && !B.has(p)), kis, teh: enAgir(g) };
}

// ============================================================ ekran
const CSS = `
#yr{position:fixed;inset:0;z-index:2147480000;display:grid;grid-template-columns:1.25fr 1fr;background:#1a0609;color:#F4E7CC;font-family:var(--serif);animation:yrg .35s}
@keyframes yrg{from{opacity:0}}
#yr .yr-h{position:relative;overflow:hidden;min-height:0}
#yr canvas{display:block;width:100%;height:100%}
#yr .yr-t{position:absolute;left:max(14px,env(safe-area-inset-left));top:max(10px,env(safe-area-inset-top));font-size:34px;font-weight:700;color:#ffe6ae;text-shadow:0 2px 8px #000,0 0 22px #000;line-height:1}
#yr .yr-n{position:absolute;left:max(14px,env(safe-area-inset-left));right:10px;bottom:10px;display:flex;gap:6px;flex-wrap:wrap}
#yr .yr-n span{padding:3px 11px;border-radius:99px;font-size:16px;font-weight:600;background:#1f5a3a;color:#eafbe6}#yr .yr-n span.k{background:#7a1c20;color:#ffe6e0}
#yr .yr-s{display:flex;flex-direction:column;gap:10px;justify-content:center;min-height:0;padding:12px max(16px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) 16px;overflow:auto}
#yr .yr-g{height:min(40vh,150px);flex:none}
#yr .yr-k{display:flex;gap:10px}
#yr .yr-k>div{display:flex;align-items:center;gap:8px;font-size:17px;line-height:1.15;font-weight:600}
#yr .yr-k canvas{width:56px;height:56px;border-radius:50%;background:#3a1218;box-shadow:0 0 0 2px #6fae5a}#yr .yr-k .k canvas{box-shadow:0 0 0 2px #c8483a}
#yr .yr-k small{display:block;font-size:14px;font-weight:500;color:#CDB894}
#yr .yr-w{margin:0;font-size:19px;font-style:italic;line-height:1.25;color:#f2d6a0}
#yr button{font:inherit;font-size:18px;font-weight:700;color:#F4E7CC;background:#8c2430;border:1px solid #E8C27A;border-radius:12px;min-height:46px;cursor:pointer;flex:none}
#yr button:focus-visible{outline:2px solid #ffe2a0;outline-offset:2px}
#yr.cok{display:flex;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 110%,#7a2414,#2a0c10 55%,#120508)}
#yr .yr-c{width:min(94vw,820px);max-height:100%;overflow:auto;padding:14px 4px;text-align:center}
#yr .yr-c h2{margin:0 0 12px;font-size:32px;color:#ffdba0}
#yr .yr-q{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:16px}
#yr .yr-q>div{display:flex;flex-direction:column;align-items:center;gap:7px;padding:14px 10px;border-radius:14px;background:#2c0f12;box-shadow:inset 0 0 0 1px #a4532e;animation:yrs .5s var(--g) both}
#yr .yr-q i{font-size:44px;line-height:1;font-style:normal}#yr .yr-q b{font-size:20px;line-height:1.1}
#yr .yr-q u{width:100%;height:9px;border-radius:9px;background:#120508;overflow:hidden;text-decoration:none}#yr .yr-q s{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#e0913a,#e0402a)}
#yr .yr-q small{font-size:16px;line-height:1.2;color:#e8d2a4}
#yr .yr-z{display:grid;grid-template-columns:repeat(3,1fr);gap:4px 12px;margin:0 0 14px;text-align:left;animation:yrs .5s 1.5s both}
#yr .yr-z>b{grid-column:1/-1;font-size:18px;color:#ffdba0;text-align:center}
#yr .yr-z p{margin:0;display:flex;gap:7px;align-items:baseline;font-size:16px;line-height:1.2}#yr .yr-z time{color:#e0a060;font-weight:700}#yr .yr-z i{font-style:normal}#yr .yr-z em{display:block;color:#e8d2a4;font-size:15px}
#yr .yr-c button{width:min(100%,340px)}
@keyframes yrs{from{opacity:0;transform:translateY(14px)}}
@media (max-height:380px) and (orientation:landscape){#yr .yr-c{padding:4px}#yr .yr-c h2{margin:0 0 4px;font-size:25px}#yr .yr-q{margin-bottom:6px}#yr .yr-q>div{padding:7px 8px;gap:4px}#yr .yr-q i{font-size:28px}#yr .yr-q b{font-size:17px}#yr .yr-q small{font-size:14.5px}#yr .yr-z{margin-bottom:7px;gap:2px 12px}#yr .yr-z>b{font-size:16px}#yr .yr-z p{font-size:14.5px;line-height:1.1}#yr .yr-z em{font-size:13.5px}}
@media (prefers-reduced-motion:reduce){#yr,#yr .yr-q>div,#yr .yr-z{animation:none}}
@media (orientation:portrait){#yr .yr-q,#yr .yr-z{grid-template-columns:1fr}#yr .yr-g{height:150px}#yr{grid-template-columns:1fr;grid-template-rows:44% 1fr}#yr .yr-s{gap:18px;padding-left:max(16px,env(safe-area-inset-left))}}
`;
let cur = null;
export const raporOn = () => !!cur;
export function raporKapat() { if (!cur) return; const c = cur; cur = null; c.kok.remove(); removeEventListener("keydown", c.key, true); if (c.bitti) c.bitti(); }
// saltanat çökünce: üç asıl sebep ve bir dahaki sefere çaresi
export function cokusAc(g) {
  if (cur) raporKapat(); stil();
  const L = cokusSebep(g), kok = document.createElement("div"); kok.id = "yr"; kok.className = "cok"; kok.setAttribute("role", "dialog"); kok.setAttribute("aria-modal", "true"); kok.setAttribute("aria-label", _t("Neden çöktü?"));
  kok.innerHTML = `<div class="yr-c"><h2>${_t("Neden çöktü?")}</h2><div class="yr-q">${L.map(([k, v], i) => `<div style="--g:${0.3 + i * 0.35}s"><i>${BASKI[k][0]}</i><b>${esc(SEBEP[k]())}</b><u><s style="width:${Math.max(8, Math.round(v))}%"></s></u><small>${esc(CARE[k]())}</small></div>`).join("")}</div>${izHtml(g)}<button type="button">${_t("Devam")}</button></div>`;
  document.body.appendChild(kok); sound("story");
  return new Promise(bitti => { const key = e => { if (e.key === "Escape" || e.key === "Enter") { e.preventDefault(); e.stopPropagation(); raporKapat(); } }; cur = { kok, bitti, key }; addEventListener("keydown", key, true); const b = kok.querySelector("button"); b.onclick = () => { sound("click"); raporKapat(); }; b.focus({ preventScroll: true }); });
}
const stil = () => { if (document.getElementById("yr-css")) return; const s = document.createElement("style"); s.id = "yr-css"; s.textContent = CSS; document.head.appendChild(s); };
export function raporAc(g, r) {
  if (cur) raporKapat();
  stil();
  const kok = document.createElement("div"); kok.id = "yr"; kok.setAttribute("role", "dialog"); kok.setAttribute("aria-modal", "true"); kok.setAttribute("aria-label", _t`${r.y} yılı`);
  kok.innerHTML = `<div class="yr-h"><canvas aria-hidden="true"></canvas><div class="yr-t">${r.y}</div><div class="yr-n">${r.kaz.slice(0, 5).map(p => `<span>+ ${esc(PROV[p].name)}</span>`).join("")}${r.kay.slice(0, 5).map(p => `<span class="k">− ${esc(PROV[p].name)}</span>`).join("")}</div></div>
  <div class="yr-s"><canvas class="yr-g" role="img" aria-label="${esc(Object.keys(GUC).map(k => GUC[k][1] + " " + r.a[k] + " → " + r.b[k]).join(", "))}"></canvas>${r.kis.length ? `<div class="yr-k">${r.kis.map(k => `<div class="${k.v < 0 ? "k" : ""}"><canvas width="112" height="112" aria-hidden="true"></canvas><span>${esc(whoName(g, k.id))}<small>${k.v < 0 ? _t("kırgın") : _t("minnettar")}</small></span></div>`).join("")}</div>` : ""}${r.teh ? `<p class="yr-w">${BASKI[r.teh][0]} ${esc(BASKI[r.teh][1]())}</p>` : ""}<button type="button">${_t("Yeni yıla geç")}</button></div>`;
  document.body.appendChild(kok); sound("page");
  kok.querySelectorAll(".yr-k canvas").forEach((cv, i) => { const k = r.kis[i], c = cv.getContext("2d"); try { drawTalker(c, 56, 118, 112, "sen", { t: 1, look: PASHA_LOOK(k.id), expr: k.v < 0 ? "ofkeli" : "mutlu" }); } catch (e) {} });
  const [hc, gc] = kok.querySelectorAll(".yr-h canvas, .yr-g"), t0 = performance.now(), terr = terrFor(g, "osm"), kap = kutu(g, r);
  return new Promise(bitti => {
    const key = e => { if (e.key === "Escape" || e.key === "Enter") { e.preventDefault(); e.stopPropagation(); raporKapat(); } };
    const me = cur = { kok, bitti, key }; addEventListener("keydown", key, true); const b = kok.querySelector("button"); b.onclick = () => { sound("click"); raporKapat(); }; b.focus({ preventScroll: true });
    const sig = cv => { const q = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== Math.round(w * q) || cv.height !== Math.round(h * q)) { cv.width = Math.round(w * q); cv.height = Math.round(h * q); } const c = cv.getContext("2d"); c.setTransform(q, 0, 0, q, 0, 0); c.clearRect(0, 0, w, h); return [c, w, h]; };
    const dongu = now => { if (cur !== me) return; const t = (now - t0) / 1000; harita(...sig(hc), t, terr, kap, r); gucler(...sig(gc), azHareket() ? 9 : t, r); requestAnimationFrame(dongu); };
    requestAnimationFrame(dongu);
  });
}
function kutu(g, r) { const L = PIDS.filter(p => g.owner[p] === "osm" || r.kay.includes(p)).map(p => PROV[p]), x = L.map(p => p.x), y = L.map(p => p.y); return [Math.min(...x) - 60, Math.min(...y) - 70, Math.max(...x) + 60, Math.max(...y) + 60]; }
function harita(c, w, h, t, terr, K, r) {
  const s = Math.max(w / WW, h / WH, Math.min(w / (K[2] - K[0]), h / (K[3] - K[1]))) * (1.12 - 0.12 * cik(k01(t / 1.6))), ox = clamp(w / 2 - (K[0] + K[2]) / 2 * s, w - WW * s, 0), oy = clamp(h / 2 - (K[1] + K[3]) / 2 * s, h - WH * s, 0);
  c.drawImage(terr, ox, oy, WW * s, WH * s);
  const im = (p, i, iyi) => {
    const u = t - 0.7 - i * 0.22; if (u < 0) return; const x = ox + PROV[p].x * s, y = oy + PROV[p].y * s, k = cik(k01(u / 0.5)), H = Math.max(26, h * 0.09) * k;
    const d = (u * 0.6) % 1; c.strokeStyle = iyi ? `rgba(90,200,110,${1 - d})` : `rgba(230,60,50,${1 - d})`; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 6 + d * H * 0.9, 0, TAU); c.stroke();
    if (iyi) { c.strokeStyle = "#3a2414"; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - H); c.stroke(); c.fillStyle = "#c8202c"; c.beginPath(); c.moveTo(x, y - H); for (let q = 0; q <= 6; q++) c.lineTo(x + q / 6 * H * 0.75, y - H + Math.sin(t * 5 + q) * 2); for (let q = 6; q >= 0; q--) c.lineTo(x + q / 6 * H * 0.75, y - H * 0.55 + Math.sin(t * 5 + q) * 2); c.fill(); }
    else for (let q = 0; q < 5; q++) { const v = (t * 0.35 + q / 5) % 1; c.fillStyle = `rgba(50,30,26,${0.6 * (1 - v)})`; c.beginPath(); c.arc(x + Math.sin(q * 2 + t) * 5, y - v * H, H * (0.12 + v * 0.2), 0, TAU); c.fill(); }
  };
  r.kaz.forEach((p, i) => im(p, i, true)); r.kay.forEach((p, i) => im(p, i, false));
  const v = c.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, Math.max(w, h) * 0.72); v.addColorStop(0, "rgba(20,4,4,0)"); v.addColorStop(1, "rgba(20,4,6,.72)"); c.fillStyle = v; c.fillRect(0, 0, w, h);
}
// dört cam küre: eski seviyeden yenisine dolar ya da boşalır
const REN = { ulema: ["#3f8f86", "#1f5a56"], ordu: ["#c23a32", "#7a1c1c"], halk: ["#6fae4a", "#3a6a2a"], hazine: ["#efbf48", "#a8741a"] };
function gucler(c, w, h, t, r) {
  const n = 4, a = w / n, R = Math.min(a * 0.4, h * 0.33), cy = R + 5;
  Object.keys(GUC).forEach((k, i) => {
    const x = a * (i + 0.5), e = cik(k01((t - 0.4 - i * 0.18) / 1.1)), v = r.a[k] + (r.b[k] - r.a[k]) * e, d = r.b[k] - r.a[k], yy = cy + R - v / 100 * R * 2;
    c.fillStyle = "#2c0d12"; c.beginPath(); c.arc(x, cy, R, 0, TAU); c.fill(); c.save(); c.beginPath(); c.arc(x, cy, R * 0.94, 0, TAU); c.clip();
    const g = c.createLinearGradient(0, yy, 0, cy + R); g.addColorStop(0, REN[k][0]); g.addColorStop(1, REN[k][1]); c.fillStyle = g; c.beginPath(); c.moveTo(x - R, cy + R); for (let q = 0; q <= 16; q++) c.lineTo(x - R + q / 8 * R, yy + Math.sin(q * 0.8 + t * 3 + i) * R * 0.045); c.lineTo(x + R, cy + R); c.fill(); c.restore();
    c.strokeStyle = "#d9b25a"; c.lineWidth = 2.5; c.beginPath(); c.arc(x, cy, R, 0, TAU); c.stroke(); c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = R * 0.07; c.beginPath(); c.arc(x, cy, R * 0.8, Math.PI * 1.1, Math.PI * 1.45); c.stroke();
    c.textAlign = "center"; c.font = `${Math.round(R * 0.72)}px serif`; c.textBaseline = "middle"; c.fillStyle = "#fff"; c.fillText(GUC[k][0], x, cy + R * 0.04); c.textBaseline = "alphabetic";
    const fs = Math.max(15, Math.min(19, a * 0.19)); c.font = `600 ${fs}px "Cormorant Garamond", Georgia, serif`; c.fillStyle = "#F4E7CC"; c.fillText(GUC[k][1], x, cy + R + fs * 1.15);
    if (d) { c.globalAlpha = e; c.font = `700 ${fs * 1.15}px "Cormorant Garamond", Georgia, serif`; c.fillStyle = d > 0 ? "#9fdc84" : "#ff9a86"; c.fillText((d > 0 ? "▲ " : "▼ ") + Math.abs(d), x, cy + R + fs * 2.4); c.globalAlpha = 1; }
  });
}
export const RAPOR_TEST = { olcum, guc };
