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
  // yalnız "Defter" düğmesi taşıyan kutu yer kaplamasın: düğme resmin köşesine çıkar
  const sol = y.querySelector(".im-l"); if (sol && !sol.querySelector(".ks-ay")) { const d = r.querySelector(".ey-df"), k = d && d.closest(".al-k"); if (k && k.querySelectorAll("button").length === 1 && k.parentElement === r && k.children.length === 1) { const b = document.createElement("button"); b.type = "button"; b.className = "ks-ay ks-ks"; b.dataset.rw = d.dataset.rw; b.innerHTML = simgeSvg("kitap") + esc(_t("Defter")); sol.append(b); k.remove(); } }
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
