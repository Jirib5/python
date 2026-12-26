// Şehzadenin görev kartı (2.48): görevin yapılacağı yerin resmi, adı, ilerlemesi ve tek düğme.
import { esc } from "./util.js";
import { mod, hooks } from "./state.js";
import { paint } from "./art.js";
import { drawPlace } from "./placeart.js";
import { person } from "./life.js";
import { sky } from "./flat.js";
import { ufuk } from "./ufuk.js";
import { kutu, oval, cokgen, kut } from "./mektepsayfa.js";

// çarşının kapalı bir "mekân" resmi yok: üç tezgâh, tente ve müşteriler
function carsi(c, w, h) {
  sky(c, mod(), 0, 0, w, h * 0.62, 1); ufuk(c, w, h * 0.66, 20); kut(c, "#d9bd8c", 0, h * 0.64, w, h * 0.4);
  const b = w / 3;
  [["#b8343c", "#f2e2c0"], ["#2f6b55", "#f2e2c0"], ["#24508a", "#f2e2c0"]].forEach(([a, z], i) => {
    const x = i * b + b * 0.07, g = b * 0.86, y = h * 0.34;
    kutu(c, "#5a3a22", x + 3, y, 4, h * 0.42, 1); kutu(c, "#5a3a22", x + g - 7, y, 4, h * 0.42, 1); kut(c, "rgba(40,18,12,.55)", x + 7, y + h * 0.1, g - 14, h * 0.2);
    for (let k = 0; k < 6; k++) { cokgen(c, k % 2 ? z : a, [[x + 5 + (g - 10) * k / 6, y - h * 0.05], [x + 5 + (g - 10) * (k + 1) / 6, y - h * 0.05], [x - 2 + (g + 4) * (k + 1) / 6, y + h * 0.1], [x - 2 + (g + 4) * k / 6, y + h * 0.1]]); oval(c, k % 2 ? z : a, x - 2 + (g + 4) * (k + 0.5) / 6, y + h * 0.1, (g + 4) / 12, h * 0.025); }
    kutu(c, "#8a5a34", x, h * 0.64, g, h * 0.12, 2);
    for (let k = 0; k < 6; k++) oval(c, [["#c0392b", "#e08a3a"], ["#7a3f8a", "#d6b04a"], ["#e8dcc0", "#a84a3a"]][i][k % 2], x + g * (k + 0.7) / 6.4, h * 0.63, g * 0.07);
  });
  [[0.2, "#24406e", 1], [0.5, "#7a1f2b", -1], [0.82, "#3f6a4a", -1]].forEach(([x, robe, dir], i) => person(c, w * x, h * 0.97, h * 0.42, { act: "stand", robe, hat: "sarik", dir, t: i * 2, seed: 3 + i, beard: i ? "#3a2a1e" : "", kal: 1 }));
}
export function gorevKart({ id, ad, kim, ilerle, nasil, odul, oran, ikincil, yer: y0 }) {
  const yer = y0 || (hooks.gorevYer ? hooks.gorevYer(id) : "avlu");
  return `<li class="cur pgv${ikincil ? " pgv-2" : ""}"><canvas data-gyer="${esc(yer)}" aria-hidden="true"></canvas><div class="pgv-m"><b>${esc(ad)}</b>${ilerle || kim ? `<em>${esc(ilerle || kim)}</em>` : ""}${oran != null ? `<u><s style="width:${Math.round(oran * 100)}%"></s></u>` : ""}${nasil ? `<small class="g-how">${esc(nasil)}</small>` : ""}${odul ? `<small class="g-rw">${esc(odul)}</small>` : ""}</div>${hooks.gorevGit ? hooks.gorevGit(id) : ""}</li>`;
}
export function kartBoya() {
  for (const cv of document.querySelectorAll("#s-gorev [data-gyer]")) paint(cv, (c, w, h) => { const y = cv.dataset.gyer; if (y === "carsi") carsi(c, w, h); else drawPlace(c, w, h, mod(), y); });
}
