// Komşu sayfalar (2.37): bir devlet ya da ordu sayfasındayken aynı bölümün öbür sayfaları resmin altında durur; geri dönmeden tek dokunuşla geçilir.
// Kırmızı nokta: o sayfada bakılması gereken bir iş var.
import { _t } from "./i18n.js";
import { esc } from "./util.js";
import { simgeSvg } from "./simge.js";
import { income, upkeep } from "./realm.js";
import { alivePashas } from "./court.js";

const AD = {
  hazine: ["kese", () => _t("Hazine")], ambar: ["basak", () => _t("Ambar")], eyalet: ["at", () => _t("Eyaletler")],
  divan: ["divan", () => _t("Divan")], halk: ["terazi", () => _t("Halk")], ocak: ["kalkan", () => _t("Yeniçeri")], enderun: ["kitap", () => _t("Enderun")],
  arz: ["harita", () => _t("Dünya")], elci: ["mektup", () => _t("Elçiler")], ist: ["goz", () => _t("Casuslar")],
  kazi: ["cekic", () => _t("Kazı")], kul: ["cami", () => _t("Külliye")], vaka: ["kalem", () => _t("Vakayiname")],
  otag: ["kilic", () => _t("Sefer")], tersane: ["gemi", () => _t("Donanma")], tophane: ["ok", () => _t("Cebehane")],
};
const AILE = [["devlet", "hazine", "ambar", "eyalet"], ["devlet", "divan", "halk", "ocak", "enderun"], ["devlet", "arz", "elci", "ist"], ["devlet", "kazi", "kul", "vaka"], ["ordu", "otag", "tersane", "tophane"]];
const ACIL = {
  hazine: (g, C, k) => k.gold < 0 || income(g, g.player) < upkeep(g, g.player),
  ambar: (g, C) => C.mev && C.mev.ambar < 5,
  eyalet: (g, C, k) => k.unrest > 0.25,
  divan: (g, C) => alivePashas(g).some(id => C.p[id].sad < 30),
  halk: (g, C) => C.adl && C.adl.k && (L => L.length && L.reduce((a, b) => a + b, 0) / L.length < 35)(Object.values(C.adl.k)),
  ocak: (g, C) => C.disiplin < 35,
  otag: (g, C, k) => k.wars.length && !(C.pad && C.pad.sefer),
};
// sayfanın sonuna eklenecek şerit; bölümü olmayan sayfada boş
export function komsuHtml(g, s) {
  const F = AILE.find(f => f.indexOf(s) > 0); if (!F) return "";
  const C = g.court, k = g.c[g.player], [ust, ...L] = F;
  return `<nav class="kom" aria-label="${esc(_t("Yakın sayfalar"))}"><button type="button" class="kom-g" data-rw="s-${ust}" aria-label="${esc(ust === "ordu" ? _t("Ordu") : _t("Devlet"))}">${simgeSvg("geri")}</button>${L.map(p => `<button type="button" data-rw="s-${p}"${p === s ? ' class="on" aria-current="page"' : ""}>${simgeSvg(AD[p][0])}<span>${esc(AD[p][1]())}</span>${p !== s && ACIL[p] && ACIL[p](g, C, k) ? "<i></i>" : ""}</button>`).join("")}</nav>`;
}
// şerit sayfanın kendi ızgarasının içinde dursun: son kapanan kutunun hemen önüne konur
export const komsuKoy = (g, s, h) => { const m = komsuHtml(g, s), i = h.lastIndexOf("</div>"); return m && i > 0 && h.startsWith('<div class="im ') ? h.slice(0, i) + m + h.slice(i) : h; };
