// Edirne'de sürek avı (1.47): yılda bir, güzün. Önce yanına kimi alacağın seçilir, sonra av oynanır.
// En sonda ulu geyik çıkar: yanındaki de nişan alır. Vurursan şanın, ona bırakırsan aranız artar.
import { _t } from "./i18n.js";
import { sifat } from "./ek.js";
import { COUNTRIES } from "./world.js";
import { monthIdx, atWar, logEv } from "./realm.js";
import { scaledCost, T as huy, courtFx as fx, whoName, PASHA_LOOK, reignMonths, grow } from "./court.js";
import { kidName } from "./harem.js";
import { ogulYuzu } from "./sehzadeler.js";
import { clamp, esc } from "./util.js";
import { sound, sfx } from "./audio.js";
import { hooks, R } from "./state.js";
import { hunt } from "./av.js";
import { H as H0 } from "./flat.js";
import { drawTalker } from "./talker.js";
import { has as rand01 } from "./canli.js";

const adlK = (g, k, v) => { const A = g.court.adl; if (A && A.k && A.k[k] != null) A.k[k] = clamp(A.k[k] + v, 0, 100); };
const TAU = Math.PI * 2, DOGU = ["saf", "kir", "fas", "ozb"];
export const surekVar = g => !!(g.court && g.court.sehzade && reignMonths(g) >= 6 && g.m >= 8 && g.m <= 10 && g.court.surekY !== g.y && g.owner.edirne === "osm" && !(g.court.pad && g.court.pad.sefer && g.court.pad.sefer.sultan));
export const surekBedel = g => scaledCost(g, 3);
const yasi = (g, k) => Math.floor((monthIdx(g) - k.born) / 12);
const GENC = { full: true, skin: "#e8c0a0", robe: "#2f6a5a", trim: "#e3c06a", inner: "#efe4cc", hat: "kavuk", top: "#f4ede0", plume: true };
// Yanına alabileceklerin: sadrazam, yeniçeri ağası, oğlun, bir elçi
export function surekKim(g) {
  const C = g.court, L = [];
  if (C.sadr && C.p[C.sadr]) L.push({ k: "sadr", id: C.sadr, ad: whoName(g, C.sadr), i: "🤝", look: PASHA_LOOK(C.sadr) });
  const H = C.harem, O = H ? H.kids.filter(k => k.alive && k.g === "e" && yasi(g, k) >= 8 && k.sancak !== "isyan") : [], o = O.find(k => k.id === H.veliaht) || O[0];
  if (o) L.push({ k: "ogul", id: "sen", oid: o.id, ad: kidName(o), i: "❤", look: { ...GENC, ...ogulYuzu(), beard: undefined, age: yasi(g, o), ...(yasi(g, o) >= 20 ? { beard: (ogulYuzu() || {}).beard || "#3a2414", beardLen: 0.25, mustache: true } : {}) } });
  L.push({ k: "aga", id: "yeniceri", ad: _t("Yeniçeri ağası"), i: "🛡", look: PASHA_LOOK("yeniceri") });
  const E = Object.keys(COUNTRIES).filter(c => c !== "osm" && g.c[c] && !g.c[c].dead && Object.values(g.owner).includes(c) && !atWar(g, "osm", c)).map(c => [c, g.c.osm.rel[c] || 0]).filter(e => e[1] > -60 && e[1] < 70).sort((a, b) => b[1] - a[1]);
  if (E.length) { const c = E[(g.y * 7) % Math.min(4, E.length)][0], id = DOGU.includes(c) ? "elcidogu" : "elci"; L.push({ k: "elci", id, c, ad: _t`${sifat(COUNTRIES[c].short)} elçisi`, i: "🕊", look: PASHA_LOOK(id) }); }
  return L;
}
export function surekYaz(g, K, r) {
  const C = g.court, o = r.son === "o", E = []; C.surekY = g.y; g.c.osm.gold -= surekBedel(g);
  const sey = (i, ad, v) => v && E.push([i, ad, v]);
  if (K.k === "sadr") { const v = o ? 14 : 3; fx.sad(g, K.id, v); fx.bond(g, K.id, o ? { sev: 10, guv: 5 } : { say: 4 }); sey("🤝", K.ad, v); }
  if (K.k === "aga") { const v = o ? 8 : 2; C.disiplin = clamp(C.disiplin + v, 0, 100); sey("🛡", _t("Yeniçeri"), v); }
  if (K.k === "elci") { const v = o ? 18 : 6; fx.rel(g, K.c, v); sey("🕊", COUNTRIES[K.c].short, v); }
  if (K.k === "ogul") { const k = C.harem.kids.find(x => x.id === K.oid), v = o ? 14 : 5; if (k) { k.sad = clamp((k.sad == null ? 50 : k.sad) + v, 0, 100); if (k.kilic != null) k.kilic = clamp(k.kilic + (o ? 5 : 2), 0, 100); } C.harem.huzur = clamp(C.harem.huzur + 3, 0, 100); sey("❤", K.ad, v); }
  const san = (o ? 1 : 5) + (r.score >= 120 ? 3 : r.score >= 60 ? 1 : 0); fx.pres(g, san); sey("⭐", _t("Şan"), san);
  if (r.bad) { const v = -Math.min(6, r.bad * 3); adlK(g, "reaya", v); sey("🌾", _t("Köylü"), v); }
  grow(g, "gozlem", 0.4); grow(g, "binicilik", 0.4);
  C.surekEn = Math.max(C.surekEn || 0, r.score);
  logEv(g, _t("Edirne'de sürek avı"), o ? _t`Ulu geyiği ${K.ad} vurdu; padişah okunu indirip ona bıraktı.` : _t`Padişah ulu geyiği tek okla vurdu. Yanında ${K.ad} vardı.`, "hukumdar", ["osm"]);
  return E;
}

// ============================================================ Edirne: altın kavaklar, Tunca, köprü, ufukta Selimiye
function zemin(x, W, H, Z) {
  const { hills, tree, house, mosque } = H0, el = (c, X, Y, a, b) => { x.fillStyle = c; x.beginPath(); x.ellipse(X, Y, a, b, 0, 0, TAU); x.fill(); };
  const g0 = x.createLinearGradient(0, 0, 0, H * 0.55); g0.addColorStop(0, "#e39a5c"); g0.addColorStop(0.55, "#f3c98a"); g0.addColorStop(1, "#fbe6ba"); x.fillStyle = g0; x.fillRect(0, 0, W, H);
  const gn = x.createRadialGradient(W * 0.72, H * 0.33, 0, W * 0.72, H * 0.33, Z * 0.5); gn.addColorStop(0, "rgba(255,240,190,.95)"); gn.addColorStop(0.14, "rgba(255,226,150,.8)"); gn.addColorStop(1, "rgba(255,210,130,0)"); x.fillStyle = gn; x.fillRect(0, 0, W, H * 0.6);
  hills(x, "#c09a72", 0, H * 0.44, W, H * 0.05, 1.4);
  x.save(); x.globalAlpha = 0.95; x.translate(W * 0.4, H * 0.475); { const s = Z * 0.27, min = (X, k, a) => { const w = s * 0.05 * k, h = s * 1.66 * k; x.globalAlpha = a; x.fillStyle = "#d8ccb4"; x.fillRect(X - w, -h * 0.8, w * 2, h * 0.8); for (const q of [0.42, 0.6]) x.fillRect(X - w * 1.8, -h * q, w * 3.6, h * 0.03); x.fillStyle = "#6a7488"; x.beginPath(); x.moveTo(X - w * 1.25, -h * 0.8); x.lineTo(X, -h); x.lineTo(X + w * 1.25, -h * 0.8); x.fill(); }; min(-s * 0.66, 0.86, 0.85); min(s * 0.66, 0.86, 0.85); x.globalAlpha = 0.95; mosque(x, 0, 0, s, 0); min(-s * 0.46, 1, 1); } x.restore();   // Selimiye: dört minare
  for (let i = 0; i < 18; i++) house(x, W * (0.2 + i * 0.024), H * (0.485 + (i % 3) * 0.008), Z * 0.055, Z * 0.04, ["#a8452f", "#b0553a", "#9a3b2e"][i % 3]);
  hills(x, "#a98f4c", 0, H * 0.5, W, H * 0.03, 3.1);
  const kavak = (X, Y, r, c) => { x.fillStyle = "#6a4a2c"; x.fillRect(X - r * 0.02, Y - r * 0.2, r * 0.04, r * 0.22); for (let k = 0; k < 7; k++) el(c[k % 3], X + (k % 2 ? 1 : -1) * r * 0.03, Y - r * (0.24 + k * 0.12), r * (0.11 - k * 0.008), r * 0.13); };
  for (let i = 0; i < 26; i++) { const X = (i + rand01(i) * 0.8) / 25 * W; if (X > W * 0.3 && X < W * 0.52) continue; kavak(X, H * (0.53 + rand01(i + 9) * 0.015), Z * (0.2 + rand01(i + 20) * 0.12), [["#d9962e", "#e8b040", "#c47a22"], ["#c8641f", "#e08a30", "#b0531c"], ["#a89a3a", "#c4b04a", "#8f8430"]][i % 3]); }
  const g = x.createLinearGradient(0, H * 0.52, 0, H); g.addColorStop(0, "#cdb25e"); g.addColorStop(1, "#97803a"); x.fillStyle = g; x.fillRect(0, H * 0.53, W, H * 0.5);
  // Tunca ve taş köprü
  x.fillStyle = "#6f9fb0"; x.beginPath(); x.moveTo(0, H * 0.565); x.bezierCurveTo(W * 0.3, H * 0.54, W * 0.45, H * 0.6, W * 0.7, H * 0.565); x.lineTo(W, H * 0.555); x.lineTo(W, H * 0.6); x.bezierCurveTo(W * 0.75, H * 0.61, W * 0.5, H * 0.65, W * 0.28, H * 0.595); x.lineTo(0, H * 0.62); x.fill(); x.strokeStyle = "rgba(255,236,190,.6)"; x.lineWidth = Z * 0.005; for (let i = 0; i < 9; i++) { const X = W * (0.05 + i * 0.11); x.beginPath(); x.moveTo(X, H * 0.583); x.lineTo(X + Z * 0.08, H * 0.583); x.stroke(); }
  const kx = W * 0.8, kg = Z * 0.42, ky = H * 0.545; x.fillStyle = "#c9b48c"; x.beginPath(); x.moveTo(kx - kg / 2, ky + Z * 0.07); x.quadraticCurveTo(kx, ky - Z * 0.09, kx + kg / 2, ky + Z * 0.07); x.lineTo(kx + kg / 2, ky + Z * 0.11); x.lineTo(kx - kg / 2, ky + Z * 0.11); x.fill(); for (let i = -1; i <= 1; i++) { x.fillStyle = "#4f7480"; x.beginPath(); x.arc(kx + i * kg * 0.28, ky + Z * 0.11, Z * (i ? 0.045 : 0.06), Math.PI, 0); x.fill(); }
  for (const [px, py, r] of [[0.02, 0.63, 0.2], [0.98, 0.62, 0.2]]) { tree(x, px * W, py * H, r * Z * 0.62, 0); }
  for (let i = 0; i < 90; i++) { const X = rand01(i + 200) * W, Y = H * (0.66 + rand01(i + 300) * 0.34), r = Z * (0.012 + (Y / H - 0.6) * 0.05); if (i % 4 === 0) el(["#d9862e", "#c8541f", "#e8b040"][i % 3], X, Y, r * 0.5, r * 0.28); else { x.strokeStyle = i % 2 ? "#8a7430" : "#b09a48"; x.lineWidth = 1.4; for (const d of [-1, 0, 1]) { x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + d * r * 0.2, Y - r, X + d * r * 0.7, Y - r * 1.4); x.stroke(); } } }
}
// Hareketli üst: düşen yapraklar, ufukta davullu sürekçiler
function ust(c, now, W, H, Z) {
  const t = now / 1000;
  for (let i = 0; i < 9; i++) { const X = W * (0.06 + i * 0.105), Y = H * 0.665 + Math.sin(i * 2.1) * H * 0.006, s = Z * 0.09, v = Math.abs(Math.sin(t * 5 + i)); c.fillStyle = ["#a8282a", "#2a4a7a", "#2f6a4a"][i % 3]; c.fillRect(X - s * 0.13, Y - s * 0.62, s * 0.26, s * 0.5); c.fillStyle = "#e0b48c"; c.beginPath(); c.arc(X, Y - s * 0.74, s * 0.11, 0, TAU); c.fill(); c.fillStyle = "#f4ede0"; c.beginPath(); c.arc(X, Y - s * 0.82, s * 0.13, Math.PI, 0); c.fill(); c.fillStyle = "#2a1a12"; c.fillRect(X - s * 0.1, Y - s * 0.13, s * 0.07, s * 0.13); c.fillRect(X + s * 0.03, Y - s * 0.13, s * 0.07, s * 0.13);
    if (i % 2) { c.fillStyle = "#8a4a22"; c.beginPath(); c.ellipse(X + s * 0.2, Y - s * 0.38, s * 0.13, s * 0.17, 0, 0, TAU); c.fill(); c.strokeStyle = "#e8d8b0"; c.lineWidth = s * 0.04; c.beginPath(); c.moveTo(X, Y - s * 0.5); c.lineTo(X + s * 0.2, Y - s * (0.55 + v * 0.2)); c.stroke(); } else { c.strokeStyle = "#6a4a2c"; c.lineWidth = s * 0.04; c.beginPath(); c.moveTo(X + s * 0.18, Y); c.lineTo(X + s * 0.18, Y - s * 1.2); c.stroke(); c.fillStyle = "#c8302a"; c.beginPath(); c.moveTo(X + s * 0.18, Y - s * 1.2); c.quadraticCurveTo(X + s * 0.4, Y - s * (1.25 + v * 0.05), X + s * 0.62, Y - s * 1.08); c.lineTo(X + s * 0.18, Y - s * 0.95); c.fill(); } }
  for (let i = 0; i < 16; i++) { const q = (t * (0.05 + rand01(i) * 0.05) + rand01(i + 40)) % 1, X = ((rand01(i + 7) + q * 0.25) % 1) * W + Math.sin(t * 2 + i) * Z * 0.02, Y = q * H; c.save(); c.translate(X, Y); c.rotate(t * 1.5 + i); c.fillStyle = ["#e0912e", "#c8541f", "#ecc050"][i % 3]; c.beginPath(); c.ellipse(0, 0, Z * 0.012, Z * 0.006, 0, 0, TAU); c.fill(); c.restore(); }
}

// ============================================================ ekran
const CSS = `
#sv{position:fixed;inset:0;z-index:2147480400;background:#2a1408;color:#F4E7CC;font-family:var(--serif);-webkit-user-select:none;user-select:none;touch-action:none}
#sv>canvas{position:absolute;inset:0;width:100%;height:100%;cursor:crosshair}
#sv .sv-k{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:max(10px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left));background:rgba(28,12,4,.5)}
#sv h2{margin:0;font-size:30px;line-height:1.1;text-align:center;color:#ffe6ae;text-shadow:0 2px 8px #000}
#sv .sv-l{display:flex;gap:12px;flex-wrap:wrap;justify-content:center}
#sv .sv-l button{width:min(168px,42vw);padding:0 0 9px;overflow:hidden;display:flex;flex-direction:column;align-items:center;gap:5px;border-radius:16px;font:700 18px/1.1 var(--serif);color:#F4E7CC;background:#4a1a14;border:2px solid #b8923a;cursor:pointer}
#sv .sv-l canvas{width:100%;height:min(150px,34vh);display:block;background:linear-gradient(#e9a864,#a9743a)}
#sv button:focus-visible{outline:3px solid #ffe2a0;outline-offset:2px}
#sv .sv-x,#sv .sv-t{font:700 19px var(--serif);min-height:46px;padding:0 22px;border-radius:12px;color:#F4E7CC;background:rgba(58,12,20,.95);border:1px solid #b8923a;cursor:pointer}
#sv .sv-t{background:#8c2430;border-color:#E8C27A;min-width:170px}
#sv .sv-e{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
#sv .sv-e span{padding:6px 15px;border-radius:99px;font-size:19px;font-weight:700;background:#1f5a3a;color:#eafbe6}#sv .sv-e .k{background:#7a1c20;color:#ffe6e0}
`;
let kok = null;
export const surekOn = () => !!kok;
export function surekKapat() { if (kok) { kok.remove(); kok = null; } }
const yuz = (cv, K, t, expr) => { const q = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (!w) return; cv.width = w * q; cv.height = h * q; const c = cv.getContext("2d"); c.setTransform(q, 0, 0, q, 0, 0); drawTalker(c, w / 2, h * 1.25, h * 1.35, K.id, { t, look: K.look, expr }); };
// true: av yapıldı, false: vazgeçildi
export function surekAc(g) {
  surekKapat();
  if (!document.getElementById("sv-css")) { const s = document.createElement("style"); s.id = "sv-css"; s.textContent = CSS; document.head.appendChild(s); }
  const L = surekKim(g), me = kok = document.createElement("div"); me.id = "sv"; me.setAttribute("role", "dialog"); me.setAttribute("aria-modal", "true"); me.setAttribute("aria-label", _t("Edirne'de sürek avı"));
  me.innerHTML = `<canvas></canvas><div class="sv-k"><h2>${_t("Ava kiminle çıkıyorsun?")}</h2><div class="sv-l">${L.map((k, i) => `<button type="button" data-k="${i}"><canvas></canvas><span>${k.i} ${esc(k.ad)}</span></button>`).join("")}</div><button type="button" class="sv-x">${_t("Vazgeç")}</button></div>`;
  document.body.appendChild(me); sound("page");
  const cv = me.querySelector("canvas"), W = me.clientWidth, H = me.clientHeight, q = Math.min(2, devicePixelRatio || 1); cv.width = W * q; cv.height = H * q; { const c = cv.getContext("2d"); c.setTransform(q, 0, 0, q, 0, 0); zemin(c, W, H, Math.min(W, H)); ust(c, 0, W, H, Math.min(W, H)); }
  me.querySelectorAll(".sv-l canvas").forEach((c, i) => yuz(c, L[i], 0.4, "sakin")); me.querySelector(".sv-l button").focus({ preventScroll: true });
  return new Promise(ver => {
    me.querySelector(".sv-x").onclick = () => { if (kok === me) surekKapat(); ver(false); };
    me.querySelectorAll("[data-k]").forEach(b => b.onclick = async () => {
      const K = L[+b.dataset.k], tut = R.hold, ses = hooks.sound; me.querySelector(".sv-k").remove(); sound("click");
      hooks.sound = k => k === "horn" ? sound("davul") : sound(k);
      const r = await hunt(cv, { skill: (huy(g, "gozlem") + huy(g, "binicilik")) / 2, arrows: 12, secs: 32, zemin, ust, yoldas: { ad: K.ad, ciz: (c, w, h, Z, now, hal) => {
        const s = Z * 0.5, x = s * 0.36, y = h; drawTalker(c, x, y + s * 0.18, s, K.id, { t: now / 1000, look: K.look, expr: hal === "nisan" ? "supheli" : hal });
        if (hal === "nisan") { c.strokeStyle = "#6a3a1a"; c.lineWidth = Z * 0.016; c.beginPath(); c.arc(x + s * 0.3, y - s * 0.4, s * 0.3, -1.25, 1.0); c.stroke(); c.strokeStyle = "#f0e6d0"; c.lineWidth = Z * 0.004; c.beginPath(); c.moveTo(x + s * 0.395, y - s * 0.685); c.lineTo(x + s * 0.2, y - s * 0.42); c.lineTo(x + s * 0.46, y - s * 0.148); c.stroke(); c.strokeStyle = "#3a2414"; c.lineWidth = Z * 0.007; c.beginPath(); c.moveTo(x + s * 0.2, y - s * 0.42); c.lineTo(x + s * 0.68, y - s * 0.5); c.stroke(); }
      } } });
      hooks.sound = ses; R.hold = tut; if (kok !== me) return ver(true);
      const E = surekYaz(g, K, r), o = r.son === "o"; sfx(o ? "tamam" : "zafer");
      const s = document.createElement("div"); s.className = "sv-k"; s.innerHTML = `<h2>${o ? esc(_t`Geyiği ${K.ad} vurdu`) : _t("Ulu geyik senin!")}</h2><div class="sv-l"><button type="button" tabindex="-1"><canvas></canvas><span>${esc(K.ad)}</span></button></div><div class="sv-e">${E.map(e => `<span class="${e[2] < 0 ? "k" : ""}">${e[0]} ${esc(e[1])} ${e[2] > 0 ? "+" : "−"}${Math.abs(e[2])}</span>`).join("")}</div><button type="button" class="sv-t">${_t("Saraya dön")}</button>`;
      me.appendChild(s); yuz(s.querySelector("canvas"), K, 0.4, o ? "mutlu" : "sakin"); const t = s.querySelector(".sv-t"); t.onclick = () => { if (kok === me) surekKapat(); ver(true); }; t.focus({ preventScroll: true });
    });
  });
}
