// Şehzadenin görev kartı (2.48): görevin yapılacağı yerin resmi, adı, ilerlemesi ve tek düğme.
import { esc } from "./util.js";
import { mod, hooks } from "./state.js";
import { paint } from "./art.js";
import { drawPlace } from "./placeart.js";

export function gorevKart({ id, ad, kim, ilerle, nasil, odul, oran, ikincil, yer: y0 }) {
  const yer = y0 || (hooks.gorevYer ? hooks.gorevYer(id) : "avlu");
  return `<li class="cur pgv${ikincil ? " pgv-2" : ""}"><canvas data-gyer="${esc(yer)}" aria-hidden="true"></canvas><div class="pgv-m"><b>${esc(ad)}</b>${ilerle || kim ? `<em>${esc(ilerle || kim)}</em>` : ""}${oran != null ? `<u><s style="width:${Math.round(oran * 100)}%"></s></u>` : ""}${nasil ? `<small class="g-how">${esc(nasil)}</small>` : ""}${odul ? `<small class="g-rw">${esc(odul)}</small>` : ""}</div>${hooks.gorevGit ? hooks.gorevGit(id) : ""}</li>`;
}
export function kartBoya() {
  for (const cv of document.querySelectorAll("#s-gorev [data-gyer]")) paint(cv, (c, w, h) => { const y = cv.dataset.gyer; drawPlace(c, w, h, mod(), y === "carsi" ? "sehir_carsi" : y, { noTalk: true, zoom: 1.3 }); });
}
