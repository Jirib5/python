// Kalabalık sayfaların bölümleri (2.15): bir sayfaya sığmayan kutular konularına göre sekmelere ayrılır, ekran genişse hepsi birden görünür.
//  Kutunun üstünde data-bl (bölümün adı) ve data-bi (simgesi) yazar; aynı adı taşıyanlar bir sekmede toplanır, adsız kutu hep görünür.
import { _t } from "./i18n.js";
import { simgeSvg } from "./simge.js";
import { sound } from "./audio.js";

const SEC = {}, esc = s => String(s).replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[m]);
let son = null;
export function bolumle(y, s, sonra) {
  son = [y, s, sonra]; const r = y.querySelector(".im-r") || (y.querySelector(":scope > [data-bl]") ? y : null); if (!r) return;
  const eski = r.querySelector(":scope > .bl-c"); if (eski) eski.remove(); r.classList.remove("bl-r"); for (const k of r.children) k.classList.remove("bl-yok");
  // "Defter" bir iş değil, eski defterdir: her sayfada resmin aynı köşesinde küçük bir kitap olarak durur, asıl düğmelerle yarışmaz (2.65)
  const sol = y.querySelector(".im-l"), d = sol && !sol.querySelector(".ks-ay") && [...r.querySelectorAll('.al-d[data-rw$="-tam"]')].find(q => q.textContent.trim() === _t("Defter"));
  if (d) { const u = document.createElement("button"), ds = d.parentElement, k = d.closest(".al-k"); u.type = "button"; u.className = "ks-ay ks-ks"; u.dataset.rw = d.dataset.rw; u.innerHTML = simgeSvg("kitap") + esc(_t("Defter")); sol.append(u); d.remove(); if (ds !== r && !ds.children.length) ds.remove(); if (k && !k.children.length) k.remove(); }
  { const u = sol && sol.querySelector(".ks-ay"); if (u) { u.classList.add("ks-ks"); u.setAttribute("aria-label", _t("Defter")); u.title = _t("Defter"); } }
  const L = []; for (const k of r.children) if (k.dataset.bl) { const q = L.find(q => q.ad === k.dataset.bl); if (q) q.k.push(k); else L.push({ ad: k.dataset.bl, ic: k.dataset.bi, k: [k] }); }
  if (L.length < 2 || innerWidth < innerHeight || y.scrollHeight <= y.clientHeight + 4) return;
  if (typeof SEC[s] === "string") SEC[s] = Math.max(0, L.findIndex(q => q.ad === SEC[s]));   // Bul ekranı sekmeyi adıyla ister
  const i = Math.min(SEC[s] || 0, L.length - 1), c = document.createElement("div"); c.className = "bl-c"; c.setAttribute("role", "tablist"); c.style.setProperty("--n", L.length);
  c.innerHTML = L.map((q, j) => `<button type="button" role="tab" aria-selected="${j === i}" class="${j === i ? "on" : ""}" data-bn="${j}">${simgeSvg(q.ic || "konus")}<span>${esc(q.ad)}</span>${j !== i && q.k.some(k => k.matches(".uyar") || k.querySelector(".uyar, .kirik, .kot")) ? "<em></em>" : ""}</button>`).join("");
  L.forEach((q, j) => q.k.forEach(k => k.classList.toggle("bl-yok", j !== i))); r.classList.add("bl-r"); r.prepend(c);
  c.onclick = e => { const b = e.target.closest("[data-bn]"); if (!b) return; e.stopPropagation(); SEC[s] = +b.dataset.bn; sound("page"); y.scrollTop = 0; bolumle(y, s, sonra); if (sonra) sonra(); };
}
export const bolumAd = (s, ad) => { SEC[s] = ad; };
export const bolumSec = (s, i) => { SEC[s] = i; };
let zm = 0; addEventListener("resize", () => { clearTimeout(zm); zm = setTimeout(() => { if (son && son[0].isConnected && son[0].firstChild) { bolumle(...son); if (son[2]) son[2](); } }, 150); });
