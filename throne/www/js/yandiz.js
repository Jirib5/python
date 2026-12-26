// Yan dizin (2.51): telefonda kart yığınını ikiye böler. Solda resimli başlıklar, sağda yalnız seçilen kart. Kartların içi ve düğmeleri olduğu gibi kalır.
//  yanDiz(kok, anahtar): kökteki her .pn-pane içindeki .rw-pal, .pn-pasha ve .pn-rel kartlarını toplar. Seçim SEC'te durur; pencere yeniden çizilince aynı kart açık kalır.
import { _t } from "./i18n.js";
import { esc } from "./util.js";
import { sound } from "./audio.js";
import { simgeSvg } from "./simge.js";
import { PROV } from "./world.js";
const SEC = {};
const SIM = [["ah", "terazi"], ["us", "goz"], ["pn-sul", "tac"], ["rw-gun", "kumsaati"], ["rw-vz", "onay"], ["rw-mk rw-tb", "harita"], ["rw-mk", "kalem"], ["rw-ah", "konus"], ["rw-uz", "cekic"], ["rw-mc", "divan"], ["rw-sl", "cami"], ["rw-kn", "kitap"], ["il-box", "raf"], ["rw-sr", "kapi"], ["rw-hr", "kilic"]];
const simge = k => { if (k.dataset.sim) return k.dataset.sim; const s = SIM.find(([c]) => c.split(" ").every(q => k.classList.contains(q))); return s ? s[1] : /🛡/.test(k.textContent.slice(0, 8)) ? "kalkan" : "yildiz"; };
export const dar = () => innerHeight <= 520 || innerWidth <= 640;
export function yanDiz(kok, ad) {
  if (!dar()) return;
  kok.querySelectorAll(".pn-pane").forEach(p => {
    const K = [...p.querySelectorAll(":scope > .rw-palace > .rw-pal, :scope > .pn-pashas > .pn-pasha, :scope > .pn-rels > .pn-rel, :scope > .hk-ks > .hk-k[data-sim]")]; if (K.length < 2) return;
    const key = ad + ":" + p.dataset.pane, kim = k => k.querySelector("canvas[data-pface]"), bay = k => k.querySelector(":scope > .pn-relh > .pn-flag"), adi = k => (k.querySelector(".pn-pai > b") || k.querySelector("b")).textContent.replace(/^[^\p{L}\p{N}]+/u, "").trim();
    const kapak = document.createElement("div"), sol = document.createElement("div"), sag = document.createElement("div"); kapak.className = "yn"; sol.className = "yn-l" + (K.some(k => kim(k) || bay(k)) ? " yn-y" : ""); sag.className = "yn-r";
    let on = Math.min(SEC[key] || 0, K.length - 1);
    sol.innerHTML = K.map((k, i) => { const f = kim(k), y = bay(k), d = (f || y) && k.querySelector(".pn-rg"), kotu = k.classList.contains("bad"), is = k.querySelector("button.main:not([disabled]), button.hot:not([disabled])");
      return `<button type="button" class="yn-b${f || y ? " f" : ""}${kotu ? " kotu" : ""}" aria-pressed="${i === on}">${f ? `<canvas data-pface="${esc(f.dataset.pface)}" aria-hidden="true"></canvas>` : y ? `<em style="${esc(y.getAttribute("style"))}">${esc(y.textContent)}</em>` : simgeSvg(simge(k))}<span>${esc(f ? adi(k).replace(/\s+(Paşa|Pasha)$/, "") : adi(k))}</span>${d ? `<u style="${esc(d.getAttribute("style"))}"></u>` : ""}${k.dataset.dol ? `<u style="--p:${+k.dataset.dol};--c:${esc(k.dataset.renk)}"></u>` : ""}${is || kotu ? `<i title="${esc(_t("Bekleyen iş"))}"></i>` : ""}</button>`; }).join("");
    const ac = i => { on = SEC[key] = i; K.forEach((k, j) => { k.hidden = j !== i; }); [...sol.children].forEach((b, j) => b.setAttribute("aria-pressed", j === i)); };
    [...sol.children].forEach((b, i) => { b.onclick = () => { ac(i); sound("click"); sag.scrollTop = 0; }; });
    const eski = [...new Set(K.map(k => k.parentElement))]; eski[0].before(kapak); K.forEach(k => sag.append(k)); eski.forEach(e => { if (!e.children.length) e.remove(); }); kapak.append(sol, sag);
    p.querySelectorAll(":scope > .pn-dead").forEach(d => sag.append(d)); ac(on);
  });
}
// Şehir listesi bölgelere ayrılır (2.52): uzun .pn-cards yığınında aynı anda tek bölge görünür. Harita koordinatından bulunur, yeni alınan şehir kendi yerine düşer.
const BOLGE = [["rum", () => _t("Rumeli")], ["ana", () => _t("Anadolu")], ["kuz", () => _t("Kuzey")], ["dog", () => _t("Doğu")], ["gun", () => _t("Güney")], ["bat", () => _t("Batı")]];
export function bolgeOf(p) {
  const { x, y } = PROV[p]; if (x < 600) return "bat"; if (y < 430 || (x > 790 && y < 455) || (x > 900 && y < 480)) return "kuz";
  if (x < 822 || p === "istanbul") return "rum"; if (x >= 1060 && y >= 590 && y < 860) return "dog"; return y < 690 && (x < 1015 || y < 600) ? (x < 1160 ? "ana" : "dog") : "gun";
}
export function bolgeBar(kok, ad) {
  kok.querySelectorAll(".pn-pane").forEach(p => {
    const K = [...p.querySelectorAll(":scope > .pn-cards > .city")]; if (K.length < 13) return;
    const key = ad + ":" + p.dataset.pane, B = K.map(k => bolgeOf(k.dataset.rwpv)), L = BOLGE.filter(([b]) => B.includes(b)); if (L.length < 2) return;
    const bar = document.createElement("div"); bar.className = "blg"; bar.setAttribute("role", "group");
    bar.innerHTML = L.map(([b, n]) => `<button type="button" data-blg="${b}">${esc(n())}<i>${B.filter(q => q === b).length}</i></button>`).join("");
    const ac = b => { SEC[key] = b; K.forEach((k, i) => { k.hidden = B[i] !== b; }); [...bar.children].forEach(d => d.setAttribute("aria-pressed", d.dataset.blg === b)); };
    bar.onclick = e => { const d = e.target.closest("[data-blg]"); if (d) { e.stopPropagation(); ac(d.dataset.blg); sound("click"); } };
    const T = p.querySelector(":scope > .rw-tip"); K[0].parentElement.before(bar); if (T) bar.after(T); ac(L.some(([b]) => b === SEC[key]) ? SEC[key] : L[0][0]);
  });
}
