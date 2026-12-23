// Saltanatın seyri (0.71.0): üç ayda bir devletin hâli kaydedilir; divanda dört küçük grafik.
//  Her grafik tek seri, tek eksen: hazine, nizam, adalet, huzursuzluk. Noktanın üzerine gelince ay ve değer.
import { _t, yuzde } from "./i18n.js";
import { monthIdx } from "./realm.js";
import { MONTHS_TR } from "./world.js";
import { esc } from "./util.js";

export function ensureSy(g) {
  const C = g.court; if (!C || !C.sehzade) return null;
  if (!C.sy) C.sy = [];
  return C.sy;
}
const snap = g => { const C = g.court, k = g.c[g.player]; return { i: monthIdx(g), y: g.y, m: g.m, gold: Math.round(k.gold), niz: Math.round(C.nizam || 0), adl: Math.round(C.adl ? C.adl.v : 50), unr: Math.round((k.unrest || 0) * 100) }; };
export function seyirMonth(g) {
  const S = ensureSy(g); if (!S) return;
  const last = S[S.length - 1];
  if (!last || monthIdx(g) - last.i >= 3) { S.push(snap(g)); if (S.length > 140) S.splice(0, S.length - 140); }
}

const SER = [
  { k: "gold", n: () => _t("Hazine"), u: () => _t("bin altın"), fix: false },
  { k: "niz", n: () => _t("Nizam"), u: () => "/100", fix: true },
  { k: "adl", n: () => _t("Adalet"), u: () => "/100", fix: true },
  { k: "unr", n: () => _t("Huzursuzluk"), u: () => "", yz: true, fix: true },
];
const deger = (s, v) => s.yz ? yuzde(v) : String(v);
function spark(pts, s) {
  const W = 220, H = 54, P = 4, vals = pts.map(p => p[s.k]);
  let lo = s.fix ? 0 : Math.min(...vals), hi = s.fix ? 100 : Math.max(...vals);
  if (s.k === "unr") hi = Math.max(20, ...vals);
  if (hi - lo < 1) { hi += 1; lo -= 1; }
  const X = i => P + (W - 2 * P) * (pts.length < 2 ? 0.5 : i / (pts.length - 1)), Y = v => H - P - (H - 2 * P) * (v - lo) / (hi - lo);
  const d = pts.map((p, i) => `${i ? "L" : "M"}${X(i).toFixed(1)},${Y(p[s.k]).toFixed(1)}`).join("");
  const last = pts[pts.length - 1], bw = (W - 2 * P) / Math.max(1, pts.length - 1);
  const hits = pts.map((p, i) => `<rect x="${(X(i) - bw / 2).toFixed(1)}" y="0" width="${bw.toFixed(1)}" height="${H}" fill="transparent"><title>${esc(MONTHS_TR[p.m] + " " + p.y + ": " + deger(s, p[s.k]) + " " + s.u())}</title></rect>`).join("");
  return `<svg viewBox="0 0 ${W} ${H}" class="sy-g" role="img" aria-label="${esc(s.n())}"><line x1="${P}" x2="${W - P}" y1="${H - P}" y2="${H - P}" class="sy-ax"/><path d="${d}" class="sy-l"/><circle cx="${X(pts.length - 1).toFixed(1)}" cy="${Y(last[s.k]).toFixed(1)}" r="4" class="sy-d"/>${hits}</svg>`;
}
export function seyirHtml(g) {
  const S = ensureSy(g); if (!S || S.length < 3) return "";
  const first = S[0], last = S[S.length - 1];
  const rows = SER.map(s => {
    const dv = last[s.k] - first[s.k];
    return `<div class="sy-r"><span><b>${esc(s.n())}</b> ${esc(deger(s, last[s.k]))} <small>${esc(s.u())}</small><em>${dv > 0 ? "+" : ""}${dv}</em></span>${spark(S, s)}</div>`;
  }).join("");
  return `<div class="rw-pal rw-sy"><b>${esc(_t("Saltanatın seyri"))}</b><small>${esc(MONTHS_TR[first.m] + " " + first.y + " – " + MONTHS_TR[last.m] + " " + last.y)}</small>${rows}</div>`;
}
