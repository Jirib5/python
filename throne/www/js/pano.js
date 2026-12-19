// Yan panel pencereleri için ortak 2D arayüz parçaları: halka göstergeler, büyük sayılar, simge kutucuklar,
// sekmeli göbek (hub) ve ⓘ ile açılan açıklamalar. Amaç az yazı, çok simge.
import { _t } from "./i18n.js";
import { esc } from "./util.js";

const HUB = {};   // her pencerenin açık sekmesi: pencere yeniden çizilince aynı sekme açık kalır
const pc = v => Math.max(0, Math.min(100, Math.round(v)));

// Halka gösterge: 0-100 arası değer, ortasında simge ve sayı
export function ring(v, col, icon, label, o = {}) {
  const p = pc(v);
  return `<div class="pn-ring${o.cls ? " " + o.cls : ""}" title="${esc(o.tip || label)}"><div class="pn-rg" style="--p:${p};--c:${col}"><i>${icon}</i><b>${o.val != null ? o.val : p}</b></div><small>${esc(label)}</small></div>`;
}
// İyi yüksekse yeşil, düşükse kırmızı; kötü yüksekse tersi
export const goodCol = v => v >= 60 ? "#9db37a" : v >= 35 ? "#d9a04a" : "#d0574a";
export const badCol = v => v <= 30 ? "#9db37a" : v <= 55 ? "#d9a04a" : "#d0574a";

// Büyük sayı
export function stat(icon, val, label, cls = "", tip = "") {
  return `<div class="pn-stat${cls ? " " + cls : ""}" title="${esc(tip || label)}"><i>${icon}</i><b>${val}</b><small>${esc(label)}</small></div>`;
}
// Simge kutucuk (düğme): attrs eylemi taşır (data-rw, data-fin...)
export function tile(icon, label, attrs, o = {}) {
  return `<button type="button" class="pn-tile${o.main ? " main" : ""}${o.cls ? " " + o.cls : ""}" ${attrs}${o.disabled ? " disabled" : ""} title="${esc(o.title || label)}"><i>${icon}</i><span>${esc(label)}</span>${o.cost != null ? `<em>${o.cost}</em>` : ""}${o.dot ? "<u></u>" : ""}</button>`;
}
// İnce çubuk
export function mbar(v, col) { return `<span class="pn-mb"><i style="width:${pc(v)}%;background:${col}"></i></span>`; }
// Üst şerit: göstergeler + ⓘ düğmesi
export function strip(html, cls = "") { return `<div class="pn-strip${cls ? " " + cls : ""}">${html}${tipBtn()}</div>`; }
export function tiles(html, cls = "") { return html ? `<div class="pn-tiles${cls ? " " + cls : ""}">${html}</div>` : ""; }
export function empty(icon, text) { return `<div class="pn-empty"><i>${icon}</i><span>${esc(text)}</span></div>`; }

// Sekmeli göbek: yalnızca seçili bölüm görünür; sekme değiştirmek pencereyi yeniden çizmez
export function hub(key, panes) {
  panes = panes.filter(p => p && p.html);
  if (!panes.length) return "";
  let on = HUB[key]; if (!panes.some(p => p.id === on)) on = panes[0].id;
  const tabs = panes.map(p => `<button type="button" class="pn-tab${p.id === on ? " on" : ""}" data-hub="${key}:${p.id}" title="${esc(p.label)}"><i>${p.icon}</i><span>${esc(p.label)}</span>${p.badge ? `<em>${p.badge}</em>` : ""}</button>`).join("");
  return `<div class="pn-hub"><div class="pn-tabs">${tabs}</div>${panes.map(p => `<section class="pn-pane" data-pane="${p.id}"${p.id === on ? "" : " hidden"}>${p.html}</section>`).join("")}</div>`;
}
export function hubClick(b) {
  const [k, id] = b.dataset.hub.split(":"); HUB[k] = id;
  const root = b.closest(".pn-hub"); if (!root) return;
  root.querySelectorAll(":scope > .pn-tabs > .pn-tab").forEach(t => t.classList.toggle("on", t === b));
  root.querySelectorAll(":scope > .pn-pane").forEach(s => { s.hidden = s.dataset.pane !== id; });
}
export const hubSet = (k, id) => { HUB[k] = id; };

// ⓘ: uzun açıklamalar varsayılan olarak gizli; bir dokunuşla açılır, tercih saklanır
const TIPK = "throne_tips";
export const tipsOn = () => { try { return localStorage.getItem(TIPK) === "1"; } catch (e) { return false; } };
export function applyTips() { document.body.classList.toggle("tips-on", tipsOn()); }
export function toggleTips() { try { localStorage.setItem(TIPK, tipsOn() ? "0" : "1"); } catch (e) { /* kayıt yeri yok */ } applyTips(); }
export const tipBtn = () => `<button type="button" class="pn-info" data-tips="1" title="${esc(_t("Açıklamaları göster ya da gizle"))}" aria-label="${esc(_t("Açıklamaları göster ya da gizle"))}">i</button>`;
