// Enderun Mektebi (0.62.0): devşirme iç oğlanları yetişir, birkaç yılda kurgu paşa olarak divana girer.
// Paşa havuzu böylece 1600'lerde tükenmez. Yetişenler court.js registerGrads ile PASHAS'a "e_" önekiyle eklenir.
import { _t } from "./i18n.js";
import { kapali, satir, bedel, mbar } from "./pano.js";
import { monthIdx, logEv } from "./realm.js";
import { courtFx as fx, scaledCost, registerGrads, ENDERUN_ETH, PASHAS } from "./court.js";
import { esc, clamp, num1 } from "./util.js";

const roll = p => Math.random() < p;
const pick = a => a[Math.floor(Math.random() * a.length)];
const rnd = (a, b) => a + Math.random() * (b - a);
const NAMES = ["Ahmed", "Mehmed", "Hasan", "Hüseyin", "Ali", "Mustafa", "Ömer", "Davud", "Gazanfer", "Yusuf", "Cafer", "İbrahim", "Mahmud", "Kenan", "Hüsrev", "Recep", "Bayram", "Süleyman", "Hızır", "Derviş", "Osman", "İskender", "Hamza", "Rıdvan"];
const FOC = ["kalem", "kilic", "deniz"];
const FOC_T = { kalem: () => _t("Kalem"), kilic: () => _t("Kılıç"), deniz: () => _t("Deniz") };
const STAT = { kalem: "siyaset", kilic: "sevk", deniz: "deniz" };
const GRAD = 48;           // dört yıl
const EARLY = 24;          // iki yıldan sonra erken çıkarılabilir
const MAXP = 5;

export function ensureEnd(g) {
  const C = g.court; if (!C) return null;
  if (!C.end) C.end = { seq: 0, pupils: [], grads: [], next: monthIdx(g) + 2, ihsan: -99 };
  return C.end;
}
function newPupil(g, E) {
  const used = new Set(E.pupils.map(p => p.nm).concat(E.grads.map(p => p.nm)));
  const free = NAMES.filter(n => !used.has(n)), nm = pick(free.length ? free : NAMES);
  const pot = { siyaset: Math.round(rnd(3, 10)), sevk: Math.round(rnd(3, 10)), deniz: Math.round(rnd(2, 10)) };
  const p = { id: ++E.seq, nm, eth: pick(Object.keys(ENDERUN_ETH)), start: monthIdx(g), prog: 0, foc: pick(FOC), pot,
    cur: { siyaset: rnd(1, 3), sevk: rnd(1, 3), deniz: rnd(1, 2.5) }, has: false };
  E.pupils.push(p); return p;
}
function graduate(g, E, p, R) {
  const C = g.court, now = monthIdx(g), id = "e_" + p.id;
  const st = k => clamp(Math.round(p.cur[k]), 2, 10);
  const age = 20 + Math.floor((now - p.start) / 12);
  const life = Math.round(rnd(14, 36) * 12);
  const dieAt = now + life, dy = Math.floor(dieAt / 12), dm = dieAt % 12 + 1;
  const sad = clamp(62 + (p.has ? 18 : 0) + rnd(-6, 8), 40, 95);
  const beard = pick(["#2a1a10", "#3a2414", "#4a3020", "#5a3a20", "#1a1410", "#6a4a2a"]);
  const d = { id, nm: p.nm, eth: p.eth, foc: p.foc, has: p.has, born: g.y - age, from: g.y, die: [dy, dm, _t("yaşlılık")],
    sevk: st("sevk"), siyaset: st("siyaset"), deniz: st("deniz"), sad: Math.round(sad), enderun: 1,
    look: { robe: pick(["#3d5a44", "#4a2c5a", "#24427a", "#6a3a22", "#2a5a5a", "#5a4a2a", "#7a2a22", "#1f4a5a"]), beard, beardLen: rnd(0.3, 0.8), hat: "kallavi", fur: pick(["#5a3a22", "#3a2a1a", "#6a4a2e"]), mustache: roll(0.6) } };
  E.grads.push(d); E.pupils = E.pupils.filter(x => x !== p);
  registerGrads(g);
  C.p[id] = { alive: true, up: true, sevk: d.sevk, siyaset: d.siyaset, deniz: d.deniz, sad: d.sad, dieAt, cause: d.die[2], saved: 0, guv: d.sad, say: 55 + (p.has ? 10 : 0), sev: 50 + (p.has ? 15 : 0) };
  const P = PASHAS[id];
  logEv(g, _t("Enderun'dan çıkış: ") + P.short, P.name + _t` kubbe veziri olarak divana girdi (sevk ${d.sevk}, siyaset ${d.siyaset}, deniz ${d.deniz}).`, "olay", ["osm"]);
  if (R && R.events) R.events.push({ court: { bg: "divan", t: _t("Enderun'dan bir vezir"), who: [id],
    x: P.name + _t` Enderun'daki yıllarını bitirdi ve vezirlik tuğu aldı. ${P.bio}\n\nSevk ${d.sevk} · siyaset ${d.siyaset} · deniz ${d.deniz}. Artık divanda bir makam bekliyor.`,
    ch: [{ t: _t("Hayırlı olsun"), main: true, fx: g => { fx.sad(g, id, 3); return _t("Yeni vezir eteğini öptü ve divandaki yerini aldı."); } }] } });
  return P;
}
export function enderunMonth(g, R) {
  const C = g.court; if (!C || !C.sehzade) return;
  const E = ensureEnd(g), now = monthIdx(g);
  if (now >= E.next) {
    const n = { az: 1, olagan: 1, agir: 2 }[(C.pol && C.pol.devsirme) || "olagan"] || 1;
    for (let i = 0; i < n && E.pupils.length < MAXP; i++) newPupil(g, E);
    E.next = now + 12;
  }
  const boost = now - E.ihsan < 12 ? 1.25 : 1;
  for (const p of E.pupils.slice()) {
    p.prog += 1;
    for (const k of ["siyaset", "sevk", "deniz"]) { const f = (STAT[p.foc] === k ? 0.07 : 0.022) * boost * (p.has ? 1.15 : 1); p.cur[k] += (p.pot[k] - p.cur[k]) * f; }
    if (p.prog >= GRAD) graduate(g, E, p, R);
    else if (p.prog > 6 && roll(0.0015)) { E.pupils = E.pupils.filter(x => x !== p); logEv(g, _t("Enderun'da bir kayıp"), p.nm + _t(" ağır bir hastalıktan sonra Enderun'dan çıkarıldı."), "olay", ["osm"]); }
  }
}
// aferin: ayda bir kez, o ay göze giren oğlana. Kendi dersinde bir adım atar.
export function aferinVar(g) { const E = ensureEnd(g), now = monthIdx(g); if (!E || E.af === now || !E.pupils.length) return null; return E.pupils[now % E.pupils.length].id; }
export const enderunIhsanCost = g => scaledCost(g, 5);
export function enderunAct(g, kind, arg) {
  const E = ensureEnd(g), now = monthIdx(g); if (!E) return {};
  const p = E.pupils.find(x => String(x.id) === String(arg).split(":")[0]);
  if (kind === "foc" && p) { const f = String(arg).split(":")[1]; if (!FOC.includes(f)) return {}; p.foc = f; return { text: p.nm + _t(" artık ") + FOC_T[f]().toLocaleLowerCase() + _t(" hocalarından ders alıyor.") }; }
  if (kind === "has" && p) {
    if (p.has) return { err: _t("Zaten Has Oda'da.") };
    if (E.pupils.filter(x => x.has).length >= 2) return { err: _t("Has Oda'da en fazla iki iç oğlanı yetişir.") };
    const c = scaledCost(g, 2); if (g.c.osm.gold < c) return { err: _t("Hazine yetmiyor.") };
    g.c.osm.gold -= c; p.has = true; return { text: p.nm + _t(" Has Oda'ya alındı: padişahın hizmetinde, gözü önünde büyüyecek. Ona sadakati de buradan gelecek.") };
  }
  if (kind === "cikar" && p) {
    if (p.prog < EARLY) return { err: _t("İki yılını doldurmadan Enderun'dan çıkamaz.") };
    const P = graduate(g, E, p, null); return { text: P.name + _t(" erken çıkarıldı ve vezir oldu. Eğitimi yarım kaldı; ama divan bekleyemezdi.") };
  }
  if (kind === "aferin" && p) { if (aferinVar(g) !== p.id) return {}; E.af = now; const k = STAT[p.foc]; p.cur[k] += (p.pot[k] - p.cur[k]) * 0.1; return { text: p.nm + _t(" aferini kaptı: dersinde bir adım öne geçti.") }; }
  if (kind === "ihsan") {
    if (now - E.ihsan < 12) return { err: _t("Bu yıl Enderun'a zaten ihsan edildi.") };
    const c = enderunIhsanCost(g); if (g.c.osm.gold < c) return { err: _t("Hazine yetmiyor.") };
    g.c.osm.gold -= c; E.ihsan = now; for (const q of E.pupils) q.prog = Math.min(GRAD - 1, q.prog + 3);
    return { text: _t("Enderun'a yeni kitaplar, hocalara ihsan, iç oğlanlarına kaftan dağıtıldı. Bir yıl boyunca daha hızlı yetişecekler.") };
  }
  return {};
}
const bt = (t, data, on, dis) => `<button type="button" class="b s${on ? " main" : ""}" data-end="${data}"${kapali(dis)}>${t}</button>`;
export function enderunHtml(g) {
  const E = ensureEnd(g), now = monthIdx(g), C = g.court;
  let h = `<div class="hk-adl"><div><b>${esc(_t("Enderun Mektebi"))}</b> <span>${esc(_t`${E.pupils.length} iç oğlanı`)}</span></div>
    <p class="rw-tip">${esc(_t("Devşirme oğlanları burada dört yıl okur: kalem, kılıç ya da deniz. Yetişen her biri kubbe veziri olarak divana girer. Has Oda'da yetişenler padişaha daha sadık olur. Her bahar yeni oğlanlar gelir; devşirme kanunu sayılarını belirler."))}</p>
    </div><div class="pn-satlar">${satir("🎁", _t("Enderun'a ihsan"), _t("Bütün oğlanlar üç ay ileri gider"), bt(esc(_t("İhsan gönder")) + bedel(enderunIhsanCost(g)), "ihsan:x", false, now - E.ihsan < 12 && _t("Enderun'a yılda bir ihsan verilir.")), _t("Kitap, kaftan ve hocalara kese. Yılda bir kez."))}</div>`;
  h += `<h3 class="hk-h">${esc(_t("İç oğlanları"))}</h3>`;
  if (!E.pupils.length) h += `<p class="rw-tip">${esc(_t`Şu an mektepte kimse yok. Yeni oğlanlar ${Math.max(0, E.next - now)} ay sonra gelecek.`)}</p>`;
  h += `<div class="hk-ks">` + E.pupils.map(p => {
    const yrs = num1(p.prog / 12), known = p.prog >= 12, eth = ENDERUN_ETH[p.eth] ? ENDERUN_ETH[p.eth]() : "";
    const sts = known ? `<div class="en-st">${[["sevk", _t("Sevk")], ["siyaset", _t("Siyaset")], ["deniz", _t("Deniz")]].map(([k, t]) => `<span>${esc(t)} ${mbar(p.cur[k] * 10, "#d9b26a")} <b>${Math.round(p.cur[k])}</b></span>`).join("")}</div>` : `<small>${esc(_t("Hocalar henüz bir şey söyleyemiyor."))}</small>`;
    return `<div class="hk-k en${p.has ? " heir" : ""}"><b>${esc(eth + " " + p.nm)} <small>${esc(_t`${yrs} / 4 yıl`)}${p.has ? " · " + esc(_t("Has Oda")) : ""}</small></b>${sts}
      <div class="en-row"><small>${esc(_t("Dersi"))}</small>${FOC.map(f => bt(esc(FOC_T[f]()), "foc:" + p.id + ":" + f, p.foc === f)).join("")}</div>
      <div class="en-row">${p.has ? "" : bt(esc(_t("Has Oda'ya al")) + bedel(scaledCost(g, 2)), "has:" + p.id)}${bt(esc(_t("Erken çıkar")), "cikar:" + p.id, false, p.prog < EARLY && _t("Erken çıkmak için daha çok okuması gerek."))}</div></div>`;
  }).join("") + `</div>`;
  const gr = E.grads.filter(d => PASHAS[d.id]);
  if (gr.length) h += `<h3 class="hk-h">${esc(_t("Enderun'dan yetişen vezirler"))}</h3><div class="rw-gvzs">` + gr.map(d => {
    const P = C.p[d.id], off = C.sadr === d.id ? _t("sadrazam") : C.kaptan === d.id ? _t("kaptan-ı derya") : P && P.alive ? _t("kubbe veziri") : _t("vefat etti");
    return `<div class="rw-gvz"><b>${esc(PASHAS[d.id].short)}</b><span>${esc(off)} · ${esc(_t`sevk ${d.sevk}, siyaset ${d.siyaset}, deniz ${d.deniz}`)}</span></div>`;
  }).join("") + `</div>`;
  return h;
}
