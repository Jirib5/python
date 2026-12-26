// Yapılar (2.64): mimarbaşının büyük eserleri, tek tek. Solda yapının kendisi iskelede yükselir, sağda ad, bir cümle ve tek düğme.
//  Eser bir ay taş isterse (dört ayda bir) parlayan taşa üç kez vurulur: iş bir ay kısalır. Kurallar padisah.js'dedir (PROJ, startProj); eski liste penceresi "Defter"de durur.
import { _t } from "./i18n.js";
import { esc, sayi } from "./util.js";
import { monthIdx } from "./realm.js";
import { PROJ, PROJ_BY, projLock, projCost, archOf, ensurePad } from "./padisah.js";
import { person } from "./life.js";
import { mosque, cypress, house } from "./zengin.js";
import { crane } from "./sarayview.js";
import { simgeSvg } from "./simge.js";
import { sound } from "./audio.js";
import { titre } from "./titresim.js";
import { azHareket, k01, has } from "./canli.js";
import { yagis } from "./sahnehava.js";
import { kut, oval, ciz, kutu, dusey, isik } from "./mektepsayfa.js";

const W = 400, H = 300, YER = 236, U = { sec: null, vur: 0, m: null, toz: [] };
const is = (g, id) => ensurePad(g).work.find(w => w.id === id);
const tasVar = (g, w) => { const P = ensurePad(g), n = monthIdx(g); return !!w && !w.stall && w.prog < 0.8 && !(P.tas != null && n - P.tas < 4 && n >= P.tas); };
const secili = g => { const P = ensurePad(g); if (!U.sec || !PROJ_BY[U.sec]) U.sec = (P.work[0] || PROJ.find(x => !projLock(g, x.id)) || PROJ.find(x => !P.done[x.id]) || PROJ[0]).id; return U.sec; };
export const eserSec = id => { if (PROJ_BY[id]) { U.sec = id; U.vur = 0; } };

// ---------- yapılar: hepsi YER çizgisine oturur, tepeleri 60 civarındadır
const kubbe = (c, x, y, r, k = "#6f8794") => { c.fillStyle = k; c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.fill(); c.fillStyle = "rgba(255,255,255,.2)"; c.beginPath(); c.arc(x - r * 0.25, y, r * 0.62, Math.PI, Math.PI * 1.6); c.fill(); ciz(c, "#e3c06a", 2, [[x, y - r], [x, y - r - r * 0.35]]); oval(c, "#e3c06a", x, y - r - r * 0.4, 2.4); };
const duvar = (c, x, y, w, h, k = "#dccca6") => { kut(c, k, x, y, w, h); for (let i = 1; i < h / 14; i++) kut(c, "rgba(90,64,34,.14)", x, y + i * 14, w, 1); kut(c, "rgba(60,34,20,.16)", x + w * 0.86, y, w * 0.14, h); };
const kemer = (c, x, y, w, h, k = "#3a2a3a") => { c.fillStyle = k; c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w / 2, y - h * 0.6); c.quadraticCurveTo(x - w / 2, y - h * 0.86, x, y - h); c.quadraticCurveTo(x + w / 2, y - h * 0.86, x + w / 2, y - h * 0.6); c.lineTo(x + w / 2, y); c.fill(); };
const cami = (c, t) => mosque(c, 200, YER, 150, t);
const CIZ = {
  selimiye: cami, yenicami: cami, selatin: cami,
  kirkcesme: c => { duvar(c, 40, 96, 320, YER - 96); for (let i = 0; i < 6; i++) kemer(c, 70 + i * 52, YER, 34, 74, "#9fc4cc"); for (let i = 0; i < 8; i++) kemer(c, 60 + i * 40, 154, 24, 44, "#9fc4cc"); kut(c, "#58b4cc", 40, 92, 320, 6); },
  darussifa: c => { duvar(c, 62, 150, 276, YER - 150); duvar(c, 148, 118, 104, YER - 118, "#e6d8b6"); for (let i = 0; i < 3; i++) { kubbe(c, 84 + i * 26, 150, 13); kubbe(c, 264 + i * 26, 150, 13); } kubbe(c, 200, 118, 46); kemer(c, 200, YER, 40, 74, "#4a2a2a"); for (const x of [84, 116, 284, 316]) kemer(c, x, 206, 16, 34, "#2f5a6a"); oval(c, "#fff", 200, 138, 9); kut(c, "#b0322e", 198, 132, 4, 12); kut(c, "#b0322e", 194, 136, 12, 4); },
  tophane: (c, t) => { duvar(c, 70, 142, 260, YER - 142, "#c9a888"); for (let i = 0; i < 5; i++) { kubbe(c, 96 + i * 52, 142, 25, "#7a7f8a"); kemer(c, 96 + i * 52, YER, 28, 62, i === 2 ? "#e8742a" : "#3a2420"); } for (const x of [122, 278]) { kut(c, "#8a5a44", x - 7, 84, 14, 60); for (let i = 0; i < 4; i++) { const q = (t * 0.25 + i / 4) % 1; oval(c, `rgba(90,80,84,${0.4 * (1 - q)})`, x + q * 22, 82 - q * 40, 6 + q * 13); } } },
  kasimpasa: c => { for (let i = 0; i < 4; i++) { const x = 84 + i * 78; duvar(c, x - 36, 134, 72, YER - 134, "#d2c0a0"); c.fillStyle = "#a8452f"; c.beginPath(); c.moveTo(x - 40, 136); c.lineTo(x, 100); c.lineTo(x + 40, 136); c.fill(); kemer(c, x, YER, 50, 76, "#2a3a4a"); c.fillStyle = "#8a5a2c"; c.beginPath(); c.moveTo(x - 20, YER - 18); c.quadraticCurveTo(x, YER + 4, x + 20, YER - 22); c.closePath(); c.fill(); } },
  yeniodalar: c => { for (const [y, w] of [[176, 300], [118, 250]]) { duvar(c, 200 - w / 2, y, w, 60, "#dfd0ac"); kut(c, "#a8452f", 200 - w / 2 - 6, y - 10, w + 12, 12); for (let i = 0; i < Math.floor(w / 30); i++) kemer(c, 200 - w / 2 + 16 + i * 30, y + 46, 14, 30, "#3a2a2a"); } kemer(c, 200, YER, 34, 58, "#7a1f2b"); },
  harem: c => { duvar(c, 58, 154, 284, YER - 154, "#e6d6b4"); duvar(c, 84, 110, 92, 60, "#eadfc4"); duvar(c, 230, 122, 84, 50, "#eadfc4"); kubbe(c, 130, 110, 34, "#5f7f86"); kubbe(c, 272, 122, 28, "#5f7f86"); kubbe(c, 202, 154, 24, "#8a6a7a"); for (let i = 0; i < 7; i++) kemer(c, 80 + i * 40, 214, 18, 40, i % 2 ? "#2f5a6a" : "#6a2f4a"); for (const x of [112, 148, 256, 288]) kemer(c, x, 160, 14, 30, "#2f5a6a"); },
};
export function eserCiz(cv, c, w, h, t, g, ac) {
  const id = secili(g), k = is(g, id), bit = !!ensurePad(g).done[id], kis = g.m === 11 || g.m <= 1, o = Math.max(w / W, h / H), ox = (w - W * o) / 2, oy = h - H * o; if (azHareket()) t = 1.3; U.m = { o, ox, oy, g, ac, id, k };
  c.save(); c.translate(ox, oy); c.scale(o, o); c.beginPath(); c.rect(0, -oy / o, W, H + oy / o); c.clip();
  kut(c, dusey(c, kis ? ["#8fa6c0", "#c6d3e0", "#e8ecf0"] : ["#f0a868", "#f8d49c", "#fcecc8"], 0, YER), 0, -oy / o, W, YER + oy / o + 1); isik(c, 316, 70, 80, "255,236,170", kis ? 0.35 : 0.8);
  for (let i = 0; i < 20; i++) house(c, i * 22 - 8, YER - 18 - has(i) * 10, 20, 18 + has(i + 3) * 8, kis ? "#e6ecf2" : ["#a8452f", "#9a3b2e", "#b0553a"][i % 3]); for (const x of [16, 384]) cypress(c, x, YER, 70, t);
  kut(c, dusey(c, kis ? ["#eef3f7", "#cfdae4"] : ["#c8a870", "#8a6a40"], YER - 4, H), 0, YER - 4, W, H - YER + 5);
  const p = bit ? 1 : k ? Math.max(0.06, k.prog) : 0, ust = YER - 206, y = YER - (YER - ust) * p, cz = CIZ[id];
  if (p < 1) { c.save(); c.globalAlpha = k ? 0.16 : 0.3; cz(c, 1); c.restore(); }   // çizimi: henüz yapılmamış yer silik
  if (p > 0) { c.save(); c.beginPath(); c.rect(0, y, W, H); c.clip(); cz(c, t); c.restore(); }
  if (k) {
    for (let x = 62; x <= 338; x += 46) ciz(c, "#8a5c30", 3, [[x, YER], [x, Math.max(40, y - 22)]]); for (let q = YER - 26; q > Math.max(40, y - 24); q -= 30) ciz(c, "#a87440", 2.4, [[54, q], [346, q]]);
    crane(c, 348, YER, 150, t, k.stall);
    if (!k.stall) for (let i = 0; i < 5; i++) person(c, 88 + i * 56, i < 3 ? Math.max(76, y) : YER + 14, 34, { act: i % 2 ? "talk" : "carry", robe: ["#8a5a34", "#3e5a7a", "#6a7a3a", "#7a3a4a", "#5a4a6a"][i], hat: "takke", beard: "", dir: i % 2 ? 1 : -1, t: t + i, seed: i + 2, kal: 1 });
  } else if (!bit) { person(c, 178, YER + 26, 62, { act: "stand", robe: "#8a5a24", hat: "sarik", beard: "#b8b2a6", beardLen: 0.7, t, seed: 5, kal: 1 }); kutu(c, "#f4e8cc", 206, YER - 14, 44, 30, 2); for (let i = 0; i < 3; i++) kut(c, "#4a6a9a", 212, YER - 8 + i * 8, 32 - i * 7, 1.6); }
  if (bit) for (let i = 0; i < 6; i++) person(c, ((i * 70 + t * 10) % 440) - 20, YER + 24 + (i % 2) * 14, 38, { act: "walk", robe: ["#a02a34", "#2f5a86", "#4a7a4a", "#8a5a9a"][i % 4], hat: ["sarik", "yasmak", "kavuk"][i % 3], beard: i % 3 === 1 ? "" : "#4a3a2a", dir: 1, t: t + i, seed: i + 1, kal: 1 });
  if (tasVar(g, k)) { const z = 1 - U.vur * 0.12; isik(c, 200, YER + 32, 52, "255,226,120", 0.7 + 0.25 * Math.sin(t * 4)); c.save(); c.translate(200, YER + 36); c.scale(z, z); kutu(c, "#b8a888", -26, -20, 52, 34, 5); kutu(c, "#d8cbb0", -26, -20, 52, 10, 5); if (U.vur) ciz(c, "#6a5a44", 2, [[-8, -18], [2, -4], [-4, 12]]); if (U.vur > 1) ciz(c, "#6a5a44", 2, [[12, -18], [6, -2], [16, 12]]); c.restore(); }
  const now = performance.now(); U.toz = U.toz.filter(q => now - q < 600); for (const T of U.toz) { const q = (now - T) / 600; for (let i = 0; i < 9; i++) oval(c, `rgba(240,226,196,${1 - q})`, 200 + Math.cos(i * 0.7) * q * 50, YER + 26 + Math.sin(i * 0.7) * q * 26 - q * 16, 5 * (1 - q) + 1); }
  if (kis) yagis(c, W, H, t, "kar"); c.restore();
  if (!cv.dataset.esr) { cv.dataset.esr = 1; cv.addEventListener("pointerup", e => { const r = cv.getBoundingClientRect(), m = U.m, x = (e.clientX - r.left - m.ox) / m.o, y = (e.clientY - r.top - m.oy) / m.o;
    if (tasVar(m.g, m.k) && Math.hypot(x - 200, y - YER - 30) < 56) { U.toz.push(performance.now()); titre(12); sound("pick"); if (++U.vur >= 3) { U.vur = 0; m.ac("esr-tas", m.id); } return; } sound(m.k ? "wood" : "tap"); }); }
}
// Taş yontuldu: iş bir ay ilerler; kalan bedel değişmez
export function eserTas(g, id) { const w = is(g, id); if (!tasVar(g, w)) return false; ensurePad(g).tas = monthIdx(g); w.prog = Math.min(0.98, w.prog + 1 / w.mo); return true; }

export function eserSayfa(g) {
  const P = ensurePad(g), id = secili(g), X = PROJ_BY[id], k = is(g, id), bit = P.done[id] != null, i = PROJ.indexOf(X), n = PROJ.length, lk = !k && !bit ? projLock(g, id) : null, c = projCost(g, id), pesin = Math.round(c * 0.3), A = archOf(g), az = g.c[g.player].gold < pesin;
  const ok = q => `<button type="button" class="az-ok" data-rw="esr-sec" data-arg="${PROJ[(i + q + n) % n].id}" aria-label="${esc(q < 0 ? _t("Önceki yapı") : _t("Sonraki yapı"))}">${q < 0 ? "‹" : "›"}</button>`, sz = X.info().replace(/\. /g, ".\n").split("\n"), soz = sz.length > 1 ? sz.slice(1).join(" ") : sz[0];
  const kalan = k ? Math.max(1, k.mo - Math.round(k.prog * k.mo)) : 0;
  return `<div class="im al esr"><div class="im-l"><canvas id="esr-cv" aria-label="${esc(X.n())}"></canvas></div><div class="im-r"><div class="al-k"><div class="az-b">${ok(-1)}<div><b class="al-b">${esc(X.n())}</b><small>${esc(A.n())}</small></div>${ok(1)}</div>
    <p class="esr-n" aria-hidden="true">${PROJ.map(q => `<i class="${P.done[q.id] != null ? "bit" : is(g, q.id) ? "is" : ""}${q.id === id ? " on" : ""}"></i>`).join("")}</p>
    <p class="cz-r">${esc(bit ? X.done().replace(/\. /g, ".\n").split("\n")[0] : k && k.stall ? (k.why === "foe" ? _t("İş durdu: şehir düşman elinde.") : _t("İş durdu: hazine gündeliği ödeyemiyor.")) : tasVar(g, k) ? _t("Parlayan taşa üç kez vur: iş bir ay kısalır.") : soz)}</p>
    ${k ? `<div class="kz-is"><i style="--k:${Math.round(k.prog * 100)}%"></i><small>${kalan} ${esc(_t("ay kaldı"))}</small></div>` : ""}
    <div class="al-ds">${k || bit ? "" : `<button type="button" class="al-d ana" data-rw="proj" data-arg="${id}"${lk || az ? " disabled" : ""}>${simgeSvg("cekic")}<b>${esc(_t("Temel at"))}</b><u>${sayi(pesin)}</u></button>`}<button type="button" class="al-d" data-rw="hassa-tam">${simgeSvg("kitap")}<b>${esc(_t("Defter"))}</b></button></div>
    ${k || bit ? "" : `<small class="kz-e">${esc(lk || (az ? _t("Hazine yetmiyor.") : _t`Toplam ${sayi(c)} altın, ${Math.round(X.mo * A.mul)} ay`))}</small>`}</div></div></div>`;
}
window.__esr = { U, YER };
