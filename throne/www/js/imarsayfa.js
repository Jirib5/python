// İmar sayfası (1.59): solda büyüyen maket, sağda resimli kartlar. Kurallar imar.js'te (DUZ), çizim kasaba.js'te.
import { _t } from "./i18n.js";
import { esc, sayi } from "./util.js";
import { ensureIm, DUZ, duzCost, duzMo, duzBasla, FXC, ayYaz } from "./imar.js";
import { maket, duzResmi } from "./izomaket.js";
import { simgeSvg } from "./simge.js";
import { drawTalker } from "./talker.js";
import { monthIdx } from "./realm.js";
import { ARCH, archOf } from "./padisah.js";
import { sound } from "./audio.js";
import { toast } from "./ui.js";

const SIRA = ["ev", "saray", "malz", "yol"], S = { sec: "ev", m: null };
// devrin baş mimarı padisah.js'teki listeden gelir; burada yalnızca yüzleri var
const YUZLER = [{ robe: "#8a6a3a", hat: "orfi", beard: "#f0ece2", beardLen: 1, age: 80 }, { robe: "#4a5a7a", hat: "orfi", beard: "#8a7a68", beardLen: 0.8, age: 60 }, { robe: "#2f6a6a", hat: "orfi", beard: "#4a3a2a", beardLen: 0.6, age: 45 }, { robe: "#7a3a5a", hat: "orfi", beard: "#6a5040", beardLen: 0.7, age: 50 }, { robe: "#3a5a4a", hat: "orfi", beard: "#cfc6b6", beardLen: 0.9, age: 66 }, { robe: "#5a4a7a", hat: "orfi", beard: "#7a6450", beardLen: 0.5, age: 52 }, { robe: "#7a4a2a", hat: "orfi", beard: "#e4ddd0", beardLen: 1, age: 72 }, { robe: "#2a5a7a", hat: "orfi", beard: "#4a3626", beardLen: 0.6, age: 46 }, { robe: "#6a2f3a", hat: "orfi", beard: "#9a8c7a", beardLen: 0.8, age: 60 }];
// kalfalar da insan: otuz beş yılda bir yerlerine yenisi gelir
const KALFA = { hiz: [_t("Kalfa Hüsrev"), _t("Kalfa Behram"), _t("Kalfa İdris"), _t("Kalfa Selim"), _t("Kalfa Hamza")], tutum: [_t("Kalfa Yani"), _t("Kalfa Kirkor"), _t("Kalfa Todori"), _t("Kalfa Agop"), _t("Kalfa Nikola")] };
const kusak = g => Math.max(0, Math.floor((g.y - 1566) / 35)) % 5;
const SAKAL = ["#2a1c14", "#5a4634", "#7a4a2a", "#1c1612", "#8a7a68"];
const usta = g => Math.max(0, ARCH.indexOf(archOf(g)));
const MIMAR = {
  usta: { n: g => archOf(g).n(), x: () => _t("Her yapı şan getirir"), ic: "yildiz", look: g => YUZLER[usta(g)] },
  hiz: { n: g => KALFA.hiz[kusak(g)], x: () => _t("Üçte bir daha çabuk"), ic: "kos", look: g => ({ robe: "#a8482a", hat: "orfi", beard: SAKAL[kusak(g)], beardLen: 0.35, age: 30 }) },
  tutum: { n: g => KALFA.tutum[kusak(g)], x: () => _t("Beşte bir daha ucuz"), ic: "kese", look: g => ({ robe: "#4a6a3a", hat: "kavuk", beard: SAKAL[(kusak(g) + 1) % 5], beardLen: 0.5, age: 42 }) },
};
const YUZ = {};
function yuz(g, k) {
  const a = k + (k === "usta" ? usta(g) : kusak(g)); if (YUZ[a]) return YUZ[a]; const c = document.createElement("canvas"); c.width = c.height = 132; const x = c.getContext("2d"), q = x.createRadialGradient(66, 50, 4, 66, 66, 84); q.addColorStop(0, "#b87a3a"); q.addColorStop(1, "#4a1a16"); x.fillStyle = q; x.fillRect(0, 0, 132, 132); const s = 226;
  drawTalker(x, 66, 74 + s * 0.605, s, "sen", { t: 0.4, look: { full: true, mustache: true, skin: "#d8a67e", ...MIMAR[k].look(g) } }); return (YUZ[a] = c.toDataURL("image/jpeg", 0.92));
}
const pul = (n, is) => `<em class="im-pul">${[1, 2, 3].map(i => `<u class="${i <= n ? "on" : i === n + 1 && is ? "is" : ""}"></u>`).join("")}</em>`;

export function imarSayfa(g) {
  const D = ensureIm(g).duz, now = monthIdx(g), k = S.sec, d = DUZ[k], L = D[k], is = D.is[k], c = duzCost(g, k), az = g.c.osm.gold < c;
  const kart = SIRA.map(q => `<button type="button" class="im-k${q === k ? " on" : ""}" data-rw="im-sec" data-arg="${q}"><img src="${duzResmi(q, D[q])}" alt=""><b>${esc(DUZ[q].n())}</b><small>${esc(DUZ[q].l[D[q]]())}</small>${pul(D[q], D.is[q])}</button>`).join("");
  const alt = L >= 3 ? `<div class="im-yk"><img src="${duzResmi(k, 3)}" alt=""><div><b>${esc(d.l[3]())}</b><small>${esc(_t("Daha iyisi yok."))}</small></div></div>`
    : `<div class="im-yk"><img src="${duzResmi(k, L)}" alt=""><i>➜</i><img src="${duzResmi(k, L + 1)}" alt="" class="yeni"><div><b>${esc(d.l[L + 1]())}</b><p class="rwi-fx">${FXC(d.fx)}</p>${is ? `<small>${simgeSvg("fener")}${esc(is.e - now === 1 ? _t("1 ay kaldı") : _t`${is.e - now} ay kaldı`)}</small>` : `<button type="button" class="b main" data-rw="im-yap" data-arg="${k}"${az ? " disabled" : ""}>${esc(az ? _t("Hazine yetmiyor") : _t("Yükselt"))} <u>${sayi(c)}</u><span>${simgeSvg("fener")}${esc(ayYaz(duzMo(g, k)))}</span></button>`}</div></div>`;
  const mim = Object.keys(MIMAR).map(q => `<button type="button" class="im-m${D.mimar === q ? " on" : ""}" data-rw="im-mimar" data-arg="${q}" aria-pressed="${D.mimar === q}"><img src="${yuz(g, q)}" alt=""><span><b>${esc(MIMAR[q].n(g))}</b><small>${simgeSvg(MIMAR[q].ic)}${esc(MIMAR[q].x())}</small></span></button>`).join("");
  return `<div class="im"><div class="im-l"><canvas id="im-cv" aria-label="${esc(_t("Şehrin maketi"))}"></canvas><button type="button" class="im-insa" data-rw="imar">${simgeSvg("harita")}<b>${esc(_t("İnşa et"))}</b><small>${esc(_t("Haritayı aç"))}</small></button></div><div class="im-r"><div class="im-ks">${kart}</div>${alt}<h4>${esc(_t("Mimarını seç"))}</h4><div class="im-ms">${mim}</div></div></div>`;
}
export function imarCiz(cv, ctx, w, h, t, g, ac) {
  S.m = maket(ctx, w, h, ensureIm(g).duz, S.sec, t, g.m);
  if (!cv.dataset.im) { cv.dataset.im = 1; cv.addEventListener("click", e => { const r = cv.getBoundingClientRect(), k = S.m && S.m.bul(e.clientX - r.left, e.clientY - r.top); if (k) ac("im-sec", k); }); }
}
// dönen değer: sayfa yenilensin mi
export function imarIs(g, name, arg) {
  const D = ensureIm(g).duz;
  if (name === "im-sec") { if (!DUZ[arg]) return false; S.sec = arg; sound(arg === "saray" ? "chime" : arg === "malz" ? "stone" : arg === "yol" ? "nal" : "wood"); return true; }
  if (name === "im-mimar") { if (!MIMAR[arg] || D.mimar === arg) return false; D.mimar = arg; sound("page"); toast(_t`${MIMAR[arg].n(g)} işin başında.`); return true; }
  if (name === "im-yap") { if (!duzBasla(g, arg)) return false; for (let q = 0; q < 5; q++) setTimeout(() => sound(q % 2 ? "wood" : "pick"), q * 160); toast(_t("Temel atıldı. Ustalar iş başında.")); return true; }
  return false;
}
