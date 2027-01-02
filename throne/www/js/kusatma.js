// Kuşatma ve kale savunması (2.80, 55–56): sekiz gün, üç sur parçası, günde tek emir. Kural burada; görüntü uc/kusat3.js.
import { _t, yuzde } from "./i18n.js";
import { padGor } from "./kusam.js";
import { esc } from "./util.js";
import { COUNTRIES, PROV } from "./world.js";
import { fmtN, monthIdx, geriCek, tech, atWar, logEv } from "./realm.js";
import { simgeSvg } from "./simge.js";
import { sound, sfx } from "./audio.js";
import { azHareket } from "./canli.js";
import { ucAcik, ucAl, ucHata, ucYavasSoz } from "./ucyukle.js";
export const GUN = 8, YER = s => s ? [_t("Sağ sur"), _t("Orta sur"), _t("Sol sur")] : [_t("Sol sur"), _t("Orta sur"), _t("Sağ sur")], ARA = 4;
const sik = (v, a, b) => Math.min(b, Math.max(a, v)), ic = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, cz = d => `<path d="${d}" stroke="currentColor" stroke-width="2.1" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const TOP = '<path d="M2 14l13-7 2 4-13 7z" fill="currentColor"/><circle cx="8" cy="18" r="3.3" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="20" cy="7" r="2" fill="currentColor"/>';
export const IS = {   // y: sur parçası ister
  top: { ad: () => _t("Topa tut"), y: 1, ic: TOP }, lagim: { ad: () => _t("Lağım patlat"), y: 1, ic: cz("M3 20h18M5 20c0-7 4-9 7-9s7 2 7 9M12 11V6M9 6l3-3 3 3") }, metris: { ad: () => _t("Metris kaz"), ic: cz("M3 19h18M4 19v-6h4v6M10 19v-9h4v9M16 19v-6h4v6") }, hucum: { ad: () => _t("Hücum"), y: 1, ic: cz("M5 21L9 3M15 21l4-18M7 15h9M8 10h9M9 6h8") },
  onar: { ad: () => _t("Suru onar"), y: 1, ic: cz("M3 20h18M3 20v-5h6v5M9 20v-5h6v5M15 20v-5h6v5M6 15v-5h6v5M12 15v-5h6v5") }, ates: { ad: () => _t("Top ateşi"), ic: TOP }, yag: { ad: () => _t("Kızgın yağ"), y: 1, ic: cz("M5 5h14l-2 6H7zM9 14v3M12 15v5M15 14v3") }, huruc: { ad: () => _t("Huruç"), ic: cz("M4 21V9a6 6 0 0112 0v12M10 14h11M17 10l4 4-4 4") },
};
export const BEN = { kus: ["top", "lagim", "metris", "hucum"], sav: ["onar", "ates", "yag", "huruc"] };
// o: { sav: savunan biz miyiz, fort, n: kuşatan asker, top: topçuluk, kus: kuşatma çarpanı }
export function kusatKur(o) {
  const N = 6000 + o.fort * o.fort * 9000, q = sik(o.n / N, 0.12, 1.4); return { ...o, q, gun: 1, sur: [100, 100, 100], gar: 100, as: 100, met: 0, sus: 0, yag: -1, bitti: null, niyet: null, gun0: [] };
}
const zayif = M => M.sur.indexOf(Math.min(...M.sur));
export const sans = (M, y) => sik(0.04 + Math.pow(1 - M.sur[y] / 100, 1.25) * (M.sav ? 0.62 : 0.8) + (M.q - 0.45) * 0.3 + (100 - M.gar) * 0.004 - M.fort * 0.02 - (M.yag === y ? 0.5 : 0) + (M.met && !M.sav ? 0.05 : 0), 0.02, 0.93);
const topGuc = M => (13 + 4 * (M.top || 0)) * (0.75 + M.q * 0.5) * (M.kus || 1) * (1 - M.fort * 0.05) * (0.85 + Math.random() * 0.3) * (M.met && !M.sav ? 1.4 : 1);
// düşmanın bir sonraki işi önceden bellidir ve ekranda görünür
export function niyetKur(M) {
  if (M.sav) { const z = zayif(M), r = Math.random(), h = M.sur[z]; M.niyet = h < 50 && r < 0.3 + (50 - h) / 70 || M.gun === GUN && h < 80 ? { k: "hucum", y: z } : r > 0.86 ? { k: "lagim", y: Math.floor(Math.random() * 3) } : { k: "top", y: r < 0.55 ? z : Math.floor(Math.random() * 3) }; }
  else { const r = Math.random(), z = zayif(M); M.niyet = M.sur[z] < 62 && r < 0.55 ? { k: r < 0.3 ? "yag" : "onar", y: z } : r < 0.72 ? { k: "ates" } : M.gun > 2 && r < 0.84 ? { k: "huruc" } : { k: "onar", y: z }; }
}
// bir iş: olanı { k, y, biz, ok, d, kay } olarak döner. d: sura etki, kay: kayıp (kuşatan as, savunan gar)
function yap(M, k, y, biz) {
  const R = { k, y, biz, ok: true, d: 0, as: 0, gar: 0 }, sur = (i, d) => { const e = M.sur[i]; M.sur[i] = sik(e + d, 0, 100); R.d = Math.round(M.sur[i] - e); }, as = v => { v *= M.met ? 0.5 : 1; M.as = Math.max(0, M.as - v); R.as += v; }, gar = v => { M.gar = Math.max(0, M.gar - v); R.gar += v; };
  if (k === "top") { if (M.sus > 0) { M.sus--; R.ok = false; R.sus = 1; } else { sur(y, -topGuc(M)); gar(2); } }
  else if (k === "lagim") { R.ok = Math.random() < 0.62; if (R.ok) { sur(y, -(34 + Math.random() * 14)); gar(3); } else as(3); }
  else if (k === "metris") R.met = 1;
  else if (k === "hucum") { R.ok = Math.random() < (R.s = sans(M, y)); if (R.ok) { as(5); M.bitti = { al: true }; } else { as(M.yag === y ? 15 : 10); gar(9); } }
  else if (k === "onar") sur(y, M.sav ? 19 : 9);
  else if (k === "ates") as(M.sav ? 7 : 4);
  else if (k === "yag") R.yag = 1;
  else if (k === "huruc") { R.ok = Math.random() < (M.sav ? 0.62 : 0.4); if (R.ok) { M.sus = M.sav ? 2 : 1; as(6); gar(3); } else gar(13); }
  return R;
}
export function gunOyna(M, k, y) {   // oyuncunun emri, sonra düşmanınki; savunmada yağ ve onarım düşmanın hücumundan önce işler
  const L = [], N = M.niyet; M.yag = k === "yag" ? y : N.k === "yag" ? N.y : -1; const met = k === "metris"; L.push(yap(M, k, y, 1)); if (!M.bitti) L.push(yap(M, N.k, N.y, 0)); M.met = met ? 1 : 0;
  if (!M.bitti) { if (M.as < 45) M.bitti = { al: false, kir: 1 }; else if (M.gar <= 0) M.bitti = { al: true }; else if (++M.gun > GUN) M.bitti = { al: false }; } if (!M.bitti) niyetKur(M); return L;
}
// bilgisayar bizim yerimize: denge sınaması
export function kusatDene(o, akil = 1) { const M = kusatKur(o); niyetKur(M); while (!M.bitti) { const z = zayif(M), N = M.niyet; let k, y = z; if (M.sav) { if (N.k === "hucum") { k = "yag"; y = N.y; } else if (M.sus < 1 && Math.random() < 0.3 && M.gar > 50) k = "huruc"; else if (M.sur[N.y] < 70) { k = "onar"; y = M.sur[z] < 60 ? z : N.y; } else k = "ates"; } else k = sans(M, z) > 0.55 || M.gun === GUN ? "hucum" : M.gun === 1 ? "metris" : Math.random() < 0.2 ? "lagim" : "top"; if (!akil) { const B = BEN[M.sav ? "sav" : "kus"]; k = B[Math.floor(Math.random() * 4)]; y = Math.floor(Math.random() * 3); } gunOyna(M, k, y); } return M; }

// ---- saltanata bağ
export function kusatUygun(g) {
  const C = g.court, ay = monthIdx(g), me = g.player; if (!C || !C.g88 || g.over || ay - (C.meydan || -99) < ARA) return null;
  for (const p in g.siege) { const s = g.siege[p], own = g.owner[p], sav = own === me; if (s.oy || s.prog < 0.08 || s.prog >= 0.95 || !(sav || s.by === me)) continue; const A = g.armies.filter(a => a.p === p && !a.ship && atWar(g, a.o, own)), n = A.reduce((t, a) => t + a.n, 0); if (n < 4000 || !A.some(a => a.o === s.by)) continue;
    return { p, sav, by: s.by, own, n: Math.round(n), fort: (g.fort[p] || 0) + (PROV[p].cap ? 1 : 0), top: tech(g, s.by, "top") || 0, kis: g.m === 11 || g.m <= 1, ay: g.m, pad: A.some(a => a.gen === "sultan") && (padGor(g) || true) }; }
  return null;
}
export function kusatYaz(g, o, M) {
  const s = g.siege[o.p], r = M.bitti; if (!s) return; s.oy = 1; const A = g.armies.filter(a => a.p === o.p && !a.ship && atWar(g, a.o, o.own)), k = (100 - M.as) / 100 * 0.5, ad = PROV[o.p].name; for (const a of A) a.n = Math.round(a.n * (1 - k));
  if (r.al) { s.prog = 1.05; logEv(g, o.sav ? _t`${ad} surları aşıldı` : _t`${ad} surları aşıldı`, o.sav ? _t("Düşman kaleye girdi. Yardıma yetişen olmazsa şehir bu ay düşer.") : _t("Askerin kaleye girdi. Ay dönünce şehir senin."), "savas", [g.player]); return; }
  const ort = 1 - M.sur.reduce((a, b) => a + b, 0) / 300;
  if (o.sav || r.kir) { for (const a of A) a.mor = Math.max(0.1, a.mor - 0.3); geriCek(g, o.p, A); delete g.siege[o.p]; g.armies = g.armies.filter(a => a.n >= 200); if (o.sav) g.c[g.player].pres += 3; logEv(g, _t`${ad} kuşatması kalktı`, o.sav ? _t("Kale dayandı, düşman çekildi.") : _t("Kayıplar ağırdı, ordu geri çekildi."), "savas", [g.player]); }
  else s.prog = sik(s.prog + ort * 0.35, 0.05, 0.94);
}

// ---- ekran
let K = null;
export const kusatOn = () => !!K;
export function kusatKapat() { if (!K) return; const k = K; K = null; cancelAnimationFrame(k.raf); if (k.u3) try { k.u3.birak(); } catch (e) { /* zaten gitti */ } k.el.remove(); }
export function kusatAc(o) {
  kusatKapat(); const M = kusatKur(o); niyetKur(M); const el = document.createElement("div"), me = K = { el, M, o, sec: 1, mes: false, u3: null, goz: [...M.sur] }; el.id = "ks"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", o.sav ? _t("Kale savunması") : _t("Kuşatma"));
  const ad = PROV[o.p].name, B = COUNTRIES[o.by], S = COUNTRIES[o.own] || COUNTRIES.reb, q = s => el.querySelector(s);
  el.innerHTML = `<div class="ks-3"></div><div class="ks-u"></div><div class="ks-y"></div><div class="ks-h" aria-live="polite"></div><div class="ks-a"></div><div class="ks-k"><div><small>${esc(o.sav ? _t("Kale savunması") : _t("Kuşatma"))}</small><h2>${esc(ad)}</h2><p>${o.sav ? _t`Sekiz gün dayan. Düşmanın işareti neredeyse oraya hazırlan.` : _t`Suru zayıflat, sonra hücuma kalk. Sekiz günün var.`}</p><div class="s"><button type="button" class="m" data-ks="basla">${esc(o.sav ? _t("Surlara çık") : _t("Kuşatmayı yönet"))}</button><button type="button" data-ks="pasa">${esc(_t("Paşaya bırak"))}</button></div></div></div>`;
  document.body.appendChild(el); sfx("kos"); const T = BEN[o.sav ? "sav" : "kus"];
  return new Promise(ver => {
    const bitir = r => { kusatKapat(); ver(r); }, bek = ms => new Promise(r => setTimeout(r, azHareket() ? ms * 0.5 : ms));
    const ust = () => { const yn = (C, n, v, d) => `<span class="yn${d ? " d" : ""}"><i class="ms" style="--r:${C.col}"></i><span><b>${esc(C.short)}</b><u><s style="width:${Math.round(v)}%"></s></u>${n ? `<em>${n}</em>` : ""}</span></span>`, n = fmtN(o.n * (1 - (100 - M.as) / 200)); q(".ks-u").innerHTML = (o.sav ? yn(S, _t("Muhafız") + " " + yuzde(Math.round(M.gar)), M.gar, 0) : yn(B, n, M.as, 0)) + `<span class="or"><b>${esc(ad)}</b><em>${_t`Gün ${Math.min(M.gun, GUN)}/${GUN}`}</em></span>` + (o.sav ? yn(B, n, M.as, 1) : yn(S, _t("Muhafız") + " " + yuzde(Math.round(M.gar)), M.gar, 1)); };
    const surlar = () => { const N = M.niyet; q(".ks-y").innerHTML = YER(o.sav).map((a, i) => `<button type="button" data-y="${i}" class="${me.sec === i ? "on" : ""}" aria-pressed="${me.sec === i}" aria-label="${esc(a)} ${yuzde(Math.round(M.sur[i]))}"><b>${esc(a)}</b><u><s style="width:${M.sur[i]}%" class="${M.sur[i] < 40 ? "az" : ""}"></s></u><em>${yuzde(Math.round(M.sur[i]))}</em>${!M.bitti && N && N.y === i ? `<i title="${esc(IS[N.k].ad())}">${ic(IS[N.k].ic)}</i>` : ""}</button>`).join(""); yerles(); };
    const alt = () => { const N = M.niyet; q(".ks-a").innerHTML = M.bitti ? "" : `<div class="ks-n">${ic(IS[N.k].ic)}<span>${esc(o.sav ? _t("Düşman") : _t("Kale"))}: <b>${esc(IS[N.k].ad())}</b></span></div>` + T.map(k => `<button type="button" data-is="${k}"${me.mes ? " disabled" : ""}${k === "hucum" ? ' class="m"' : ""}>${ic(IS[k].ic)}<span>${esc(IS[k].ad())}</span>${k === "hucum" ? `<em>${yuzde(Math.round(sans({ ...M, yag: -1 }, me.sec) * 100))}</em>` : ""}</button>`).join(""); };
    const hepsi = () => { ust(); surlar(); alt(); }, yerles = () => { const L = el.querySelectorAll(".ks-y button"); L.forEach((b, i) => { const p = me.u3 ? me.u3.surYer(i) : [el.clientWidth * (0.25 + i * 0.25), el.clientHeight * 0.4]; b.style.transform = `translate(${Math.round(sik(p[0], 62, el.clientWidth - 62))}px,${Math.round(Math.max(122, p[1]))}px) translate(-50%,-100%)`; }); };
    const soz = R => { const a = YER(o.sav)[R.y]; if (R.sus) return _t("Toplar sustu"); if (R.k === "top") return `${a} −${yuzde(-R.d)}`; if (R.k === "lagim") return R.ok ? _t`Lağım patladı: ${a} −${yuzde(-R.d)}` : _t("Lağım bulundu, çöktü"); if (R.k === "metris") return _t("Metrisler kazıldı: yarın toplar güçlü, kayıp az"); if (R.k === "hucum") return R.ok ? _t("Sur aşıldı!") : _t("Hücum püskürtüldü"); if (R.k === "onar") return `${a} +${yuzde(R.d)}`; if (R.k === "yag") return _t`Kazanlar hazır: ${a}`; if (R.k === "ates") return _t("Kaleden top ateşi"); return R.ok ? _t("Huruç başarılı: toplar sustu") : _t("Huruç geri püskürtüldü"); };
    async function emir(k) {
      if (me.mes || M.bitti) return; me.mes = true; alt(); const L = gunOyna(M, k, me.sec), son = [...M.sur]; M.sur = [...me.goz];
      for (const R of L) { if (K !== me) return; const h = q(".ks-h"); h.innerHTML = `<span class="${R.biz ? "b" : ""}">${ic(IS[R.k].ic)}${esc(soz(R))}</span>`; if (R.k === "top" || R.k === "ates" || R.k === "lagim") sound(R.sus ? "wood" : "gok"); else if (R.k === "onar") sound("stone"); else if (R.k === "hucum" || R.k === "huruc") { sound("clang"); sfx("davul"); } else if (R.k === "metris") sound("wood"); else sound("pour"); if (me.u3) me.u3.olay(R); await bek(R.k === "hucum" ? 1500 : 850); if (K !== me) return; if (R.d) { me.goz[R.y] = sik(me.goz[R.y] + R.d, 0, 100); M.sur[R.y] = me.goz[R.y]; } ust(); surlar(); await bek(R.k === "hucum" ? 1700 : 700); }
      if (K !== me) return; M.sur = son; me.goz = [...son]; me.mes = false; q(".ks-h").innerHTML = ""; if (M.bitti) return sonuc(); if (o.sav && M.niyet.y != null) me.sec = M.niyet.y; hepsi();
    }
    function sonuc() {
      const al = M.bitti.al, iyi = o.sav ? !al : al, yil = !iyi ? 0 : o.sav ? (M.gar > 70 ? 3 : M.gar > 40 ? 2 : 1) : (M.as > 84 ? 3 : M.as > 68 ? 2 : 1); hepsi(); el.classList.add("bit"); sfx(iyi ? "zafer" : "bozgun"); if (me.u3) me.u3.son(al);
      setTimeout(() => { if (K !== me) return; const k = q(".ks-k"); k.className = "ks-k son"; k.hidden = false; k.innerHTML = `<div><h2>${esc(o.sav ? (al ? _t("Kale düştü") : _t("Kale dayandı!")) : al ? _t("Kale senin!") : _t("Kale dayandı"))}</h2><div class="sn-w" aria-label="${yil}/3">${[0, 1, 2].map(i => `<svg viewBox="0 0 24 24" class="${i < yil ? "on" : ""}" style="--i:${i}"><path d="M12 1.5l3.1 6.9 7.4.8-5.5 5 1.5 7.3L12 17.8 5.5 21.5 7 14.2l-5.5-5 7.4-.8z"/></svg>`).join("")}</div><p>${esc(o.sav ? _t("Düşmanın kaybı") : _t("Kaybın"))} <b>${fmtN(o.n * (100 - M.as) / 200)}</b></p><div class="s"><button type="button" class="m" data-ks="son">${esc(_t("Devam"))}</button></div></div>`; k.querySelector("button").focus(); }, 1500);
    }
    el.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; const k = b.dataset.ks; if (k === "pasa") return bitir(null); if (k === "basla") { q(".ks-k").hidden = true; el.classList.add("on"); if (o.sav && M.niyet.y != null) me.sec = M.niyet.y; hepsi(); sfx("davul"); return; } if (k === "son") return bitir(M); if (b.dataset.y) { me.sec = +b.dataset.y; sound("click"); surlar(); alt(); return; } if (b.dataset.is) emir(b.dataset.is); });
    const dus = e => { if (!me.u3) return; const u = me.u3; me.u3 = null; ucHata("kuşatma", e); try { u.birak(); } catch (x) { /* zaten gitti */ } el.classList.remove("uc"); if (K === me) yerles(); };
    let t0 = performance.now(), z = 0; const dongu = n => { if (K !== me) return; me.raf = requestAnimationFrame(dongu); z += Math.min(0.1, (n - t0) / 1000); t0 = n; if (me.u3) try { me.u3.ciz(z, me.goz, M, azHareket()); if (el.classList.contains("on")) yerles(); } catch (e) { dus(e); } }; me.raf = requestAnimationFrame(dongu);
    if (ucAcik()) ucAl("kusat").then(m => { if (K !== me) return; me.u3 = m.kusat3(q(".ks-3"), o, { B, S, kayip: dus, yavas: ucYavasSoz }); el.classList.add("uc"); }).catch(e => ucHata("kuşatma", e)); q(".ks-k button").focus();
  });
}
if (window.THRONE) window.__ks = () => K;
