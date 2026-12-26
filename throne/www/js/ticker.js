// Sesli ve simgeli bildirim (1.15): değerler değişince yazı yerine bir ses ve köşede küçük bir simge-sayı.
// Kese dolunca şıngırtı, boşalınca tok bir düşüş; itibar ve nizam yükselince çıkan, düşünce inen bir ton.
// Ses kapalı oynayan da köşedeki küçük işaretten anlar. Aynı türden peş peşe değişiklikler tek işarette toplanır.
import { S } from "./state.js";
import { TAHT } from "./tahtkapi.js";
import { sfx } from "./audio.js";
import { DATE_LOC } from "./i18n.js";

const WATCH = [
  // [anahtar, okuyucu, simge, artış sesi, düşüş sesi, en küçük fark]
  ["akce", () => S && S.w ? S.w.akce : null, "🪙", "kese", "harca", 1],
  ["itibar", () => S && S.w ? S.w.itibar : null, "✪", "yuksel", "dus", 1],
  ["gold", () => { const G = TAHT.G; return !(TAHT.U && TAHT.U.montage) && G && G.c && G.c.osm && !G.over ? G.c.osm.gold : null; }, "🪙", "kese", "harca", 1],
  ["nizam", () => { const G = TAHT.G; return !(TAHT.U && TAHT.U.montage) && G && G.court && G.court.nizam != null ? Math.round(G.court.nizam) : null; }, "⚖", "yuksel", "dus", 1],
  ["pres", () => { const G = TAHT.G; return !(TAHT.U && TAHT.U.montage) && G && G.c && G.c.osm ? Math.round(G.c.osm.pres || 0) : null; }, "👑", "yuksel", "dus", 1],
];
const last = {}, pend = {};
let box = null;
const el = () => {
  if (box && document.body.contains(box)) return box;
  box = document.createElement("div"); box.id = "ticker"; box.setAttribute("aria-live", "polite"); document.body.appendChild(box);
  return box;
};
const fmt = v => { const a = Math.abs(v); return (v > 0 ? "+" : "−") + (a >= 10000 ? Math.round(a / 1000) + "k" : Math.round(a).toLocaleString(DATE_LOC)); };
function chip(icon, d) {
  const b = el(), c = document.createElement("span");
  c.className = "tk " + (d > 0 ? "up" : "down");
  c.innerHTML = `<i>${icon}</i><b>${fmt(d)}</b>`;
  b.appendChild(c);
  while (b.children.length > 4) b.firstChild.remove();
  setTimeout(() => c.classList.add("out"), 2000);
  setTimeout(() => c.remove(), 2600);
}
function flush(k) {
  const p = pend[k]; delete pend[k];
  if (!p || !p.d) return;
  chip(p.icon, p.d);
  sfx(p.d > 0 ? p.up : p.down, Math.abs(p.d));
}
setInterval(() => {
  for (const [k, read, icon, up, down, min] of WATCH) {
    let v; try { v = read(); } catch (e) { v = null; }
    if (v == null || isNaN(v)) { last[k] = null; continue; }
    if (last[k] == null) { last[k] = v; continue; }   // ilk okuma ya da yeni oyun: ses yok
    const d = v - last[k]; last[k] = v;
    if (Math.abs(d) < min) continue;
    // yeni kayıt yüklenince büyük sıçrama: sessiz geç
    if (k === "akce" && Math.abs(d) > 5000) continue;
    const p = pend[k] ||= { d: 0, icon, up, down, t: setTimeout(() => flush(k), 350) };
    p.d += d;
  }
}, 200);
