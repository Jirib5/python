// Mevsim mührü (2.13.0): her mevsim tek küçük hedef; bir oturuşta biter. Yapılınca mevsimin balmumu mührü basılır.
//  Dört mührü tamamlanan yıl "altın yıl" olur. Ceza yoktur: kaçan mevsim yalnız boş kalır. Durum g.court.muh içindedir.
import { _t } from "./i18n.js";
import { esc, clamp } from "./util.js";
import { logEv } from "./realm.js";
import { courtFx as fx, scaledCost } from "./court.js";
import { sirSay, sirTop } from "./dokun.js";
import { azHareket } from "./canli.js";
import { sound } from "./audio.js";

const sayac = { an: g => Object.values(g.court.anl || {}).reduce((a, b) => a + b, 0), sir: sirSay, dava: g => (g.court.adl && g.court.adl.n) || 0 };
// f: eylemin adı (act); say: sayacı artınca tamam; git: açılacak sayfa
const H = {
  an: { t: () => _t("Has Oda'da bir an yakala"), say: "an", ok: () => !azHareket() },
  halk: { t: () => _t("Bir topluluğa ihsan ver"), f: "hk-ver", git: "halk" },
  ocak: { t: () => _t("Yeniçeriye çorba dağıt"), f: "kl-corba", git: "ocak" },
  enderun: { t: () => _t("Enderun'da bir oğlanla ilgilen"), f: "mk-ver", git: "enderun" },
  tophane: { t: () => _t("Tophanede körüğe bas"), f: "tf-ver", git: "tech" },
  eyalet: { t: () => _t("Bir eyalete el at"), f: "vl-ver", git: "eyalet" },
  tersane: { t: () => _t("Tersanede bir iş buyur"), f: "tn-ver", git: "fleet" },
  sir: { t: () => _t("Sarayda bir odanın sırrını bul"), say: "sir", ok: g => sirSay(g) < sirTop(), git: "saray" },
  dava: { t: () => _t("Divanda bir davaya bak"), say: "dava", ok: g => !!g.court.adl, git: "halk" },
};
const AD = [() => _t("Kış"), () => _t("Bahar"), () => _t("Yaz"), () => _t("Güz")], RENK = ["#3f6f9c", "#3f8a5a", "#c08a1e", "#a8432a"];
const mev = m => m === 11 || m <= 1 ? 0 : m <= 4 ? 1 : m <= 7 ? 2 : 3;

const altin = g => scaledCost(g, 20);
export function muhur(g) {
  const C = g.court; if (!C || !C.sehzade) return null;
  const Y = g.y + (g.m === 11 ? 1 : 0), i = mev(g.m), M = C.muh || (C.muh = { y: Y, i: -1, k: "", b: 0, v: [0, 0, 0, 0], top: 0, altin: 0, son: [] });
  if (M.y !== Y) { M.y = Y; M.v = [0, 0, 0, 0]; M.i = -1; }
  if (M.i !== i) {
    const L = Object.keys(H).filter(k => !M.son.includes(k) && (!H[k].ok || H[k].ok(g)));
    M.i = i; M.k = !M.top && !M.son.length && L.includes("an") ? "an" : L[Math.floor(Math.random() * L.length)] || "halk"; M.son = [M.k, ...M.son].slice(0, 5); M.b = H[M.k].say ? sayac[H[M.k].say](g) : 0;
  }
  return M;
}
// Yapılan iş bu mevsimin hedefi mi? Dönen: 0 değil, 1 mühür basıldı, 2 altın yıl
export function muhurBak(g, is) {
  const M = muhur(g); if (!M || M.v[M.i] || !H[M.k]) return 0; const h = H[M.k];
  if (!(h.say ? sayac[h.say](g) > M.b : is === h.f)) return 0;
  M.v[M.i] = 1; M.top++; fx.pres(g, 2); g.court.nizam = clamp(g.court.nizam + 1, 0, 100);
  if (!M.v.every(Boolean)) return 1;
  M.altin++; fx.pres(g, 5); g.c.osm.gold += altin(g); logEv(g, _t("Altın yıl"), _t`${M.y} yılının dört mevsim mührü de basıldı.`, "buyuk", ["osm"]); return 2;
}
export const muhurIsi = n => Object.values(H).some(h => h.f === n);
// ---------- resim: balmumu mühür, ortasında mevsimin işareti
const IS = [`<path d="M32 17v30M19 24.5l26 15M45 24.5l-26 15M28 20l4 4 4-4M28 44l4-4 4 4"/>`, `<path d="M32 47V33M32 41c-7 0-9-4-9-7 5 0 9 2 9 7zM24 19c0 9 3 14 8 14s8-5 8-14l-4 5-4-6-4 6z"/>`, `<circle cx="32" cy="32" r="7"/><path d="M32 16v5M32 43v5M16 32h5M43 32h5M21 21l3 3M40 40l3 3M43 21l-3 3M24 40l-3 3"/>`, `<path d="M21 44C20 28 28 19 45 18c1 17-7 26-22 24M21 47c3-9 9-16 17-22"/>`];
const svg = (i, on, simdi) => `<svg viewBox="0 0 64 64" class="mu-m${on ? " on" : simdi ? " simdi" : ""}" aria-hidden="true">${on
  ? `<path d="M32 4c7 0 9 3 14 5s9 6 10 12 4 8 3 14-5 9-8 14-9 8-15 9-10 2-16-1-9-6-12-11-4-9-3-15 2-11 7-15S24 4 32 4z" fill="${RENK[i]}"/><circle cx="32" cy="32" r="20" fill="rgba(0,0,0,.2)"/><circle cx="32" cy="31" r="19" fill="${RENK[i]}"/><path d="M15 22c5-9 13-12 22-10" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="3" stroke-linecap="round"/>`
  : `<circle cx="32" cy="32" r="24" fill="rgba(255,236,200,.05)" stroke="rgba(232,194,122,${simdi ? 0.95 : 0.35})" stroke-width="2.4" stroke-dasharray="${simdi ? "none" : "5 6"}"/>`}<g fill="none" stroke="${on ? "#fff1cf" : `rgba(232,194,122,${simdi ? 1 : 0.4})`}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${IS[i]}</g></svg>`;
export function muhurHtml(g) {
  const M = muhur(g); if (!M) return ""; const ok = M.v[M.i], h = H[M.k], hep = M.v.every(Boolean);
  return `<div class="card mu-c${hep ? " altin" : ""}"><div class="mu-d" role="img" aria-label="${esc(_t`${M.v.filter(Boolean).length}/4 mevsim mührü`)}">${[0, 1, 2, 3].map(i => svg(i, M.v[i], i === M.i)).join("")}</div><p>${ok ? "✓ " + esc(hep ? _t("Altın yıl! Dört mühür tamam.") : _t("Mühür basıldı. Yenisi gelecek mevsim.")) : esc(h.t())}</p>${!ok && h.git ? `<button type="button" class="b s" data-rw="${h.git}">${esc(_t("Git"))}</button>` : ""}</div>`;
}
// Mühür iner, basılır, dağılır: ekranı kesmez, dokunuşu engellemez
export function muhurBas(g, r) {
  const M = g.court.muh, d = document.createElement("div"); d.className = "mu-bas" + (r === 2 ? " altin" : ""); d.setAttribute("role", "status");
  d.innerHTML = `${svg(M.i, 1)}<b>${esc(r === 2 ? _t("Altın yıl!") : _t`${AD[M.i]()} mührü`)}</b><small>${esc(r === 2 ? _t`Şan +7, altın +${altin(g)}` : _t("Şan +2, nizam +1"))}</small>`;
  document.querySelectorAll(".mu-bas").forEach(x => x.remove()); document.getElementById("realm").appendChild(d); setTimeout(() => sound("def"), azHareket() ? 0 : 320); if (r === 2) setTimeout(() => sound("alkis"), 700); setTimeout(() => d.remove(), 2900);
}
