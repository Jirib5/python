// Sade saltanat (1.26): padişahlık da şehzadelikle aynı düzende oynanır.
//  Olaylar ekranı kesmez: "Bugün" sayfasında kart olur. ★ kartlar kararını bekler; ötekiler gecikirse sadrazam karar verir.
import { simgeSvg } from "./simge.js";
import { sirSay, sirTop } from "./dokun.js";
import { ihsanVar, ihsanKalan, ihsanBedel, daireSahne } from "./canlidaire.js";
import { _t } from "./i18n.js";
import { esc, num1 } from "./util.js";
import { PROV } from "./world.js";
import { income, upkeep, armyTotal, fleetTotal, fmtN, ownedBy } from "./realm.js";
import { izOlc, izYaz } from "./rapor.js";
import { resolveChoice, choiceLock, scaledCost, alivePashas, reignYear, reignMonths, niyetLine, whoName } from "./court.js";
import { ajanda } from "./ajanda.js";
import { gidisat } from "./iz.js";
import { anSay, AN_SAY } from "./anlar.js";
import { muhurHtml } from "./muhur.js";
import { seasonLabel } from "./mevsim.js";
import { HALLS, hallInfo } from "./sarayview.js";
import { daireAy } from "./son.js";
import { karoVar, karoHtml, karoMini } from "./karo.js";

// ------------------------------------------------------------ bekleyen işler
// Sahneler kapalı işlev taşır, kayda yazılamaz: oyun kapanırken kalanları sadrazam karara bağlar (hepsiniBirak).
// sira: aynı ay gelen ikinci ★ iş; ayda bir tanesi önüne çıkar
const B = { g: null, l: [], sira: [], halletti: [] };
const EN = 2;   // aynı anda bekleyen sıradan iş
const YER = {
  court: ["👑", () => _t("Divan")], toren: ["🎺", () => _t("Tören")], adalet: ["⚖", () => _t("Adalet Kulesi")], ahval: ["🕌", () => _t("Haremeyn")], donanma: ["⚓", () => _t("Tersane")],
  elci: ["🕊", () => _t("Arz Odası")], enderun: ["🎓", () => _t("Enderun")], eyalet: ["🏞", () => _t("Taşra")], harem: ["🌹", () => _t("Harem")], kizlar: ["🌹", () => _t("Harem")],
  harp: ["⚔", () => _t("Serhad")], ist: ["⛵", () => _t("Deniz haberi")], kaos: ["🔥", () => _t("İstanbul")], mevsim: ["🌾", () => _t("Ambar")], ocak: ["🛡", () => _t("Yeniçeri Ocağı")],
  yoklama: ["🛡", () => _t("Yeniçeri Ocağı")], meclis: ["📿", () => _t("Ulema")], saray: ["🎨", () => _t("Has Oda")], salt: ["🕌", () => _t("Saray")], uzak: ["🌍", () => _t("Arz Odası")],
  hafiza: ["📜", () => _t("Arz Odası")], tabi: ["🤝", () => _t("Arz Odası")], celali: ["🔥", () => _t("Anadolu")], kriz: ["🔥", () => _t("Divan")], makam: ["📜", () => _t("Divan")], kayip: ["🏰", () => _t("Serhad")],
};
export const yer = k => YER[k] || ["📜", () => _t("Divan")];
const ONEMLI = new Set(["toren", "court", "celali", "kriz", "kaos", "makam", "kayip"]);

export function bekleyen(g) { if (B.g !== g) { B.g = g; B.l = []; B.sira = []; B.halletti = []; } return B; }
export const yildizVar = g => bekleyen(g).l.some(x => x.y);
export const cokIs = () => { try { return localStorage.getItem("throne_isler") === "cok"; } catch (e) { return false; } };
export const cokIsYaz = v => { try { localStorage.setItem("throne_isler", v ? "cok" : "az"); } catch (e) { /* kayıt yeri yok */ } };

const acik = (g, c) => !choiceLock(g, c) && !(c.cost && g.c.osm.gold < scaledCost(g, c.cost));
const bos = c => !c.fx && !c.cost && c.chance == null;
// Yalnız okunacak haber: tek düğmesi olan ve kimsenin ölümünü ya da hastalığını anlatmayan sahne
const haber = s => (s.ch || []).length <= 1 && !s.dead && !s.rescue;

// Sadrazamın seçimi: önce asıl yol, hazineyi zorluyorsa bedelsiz ve zarsız olan
export function vezirSec(g, s, kendi) {
  const A = (s.ch || []).filter(c => acik(g, c) && !(kendi && c.oyun)), L = A.some(c => !c.sulh) ? A.filter(c => !c.sulh) : A; if (!L.length) return null;   // pazarlık masası yalnız padişahındır
  const ucuz = c => !c.cost || scaledCost(g, c.cost) <= g.c.osm.gold * 0.12;
  return L.find(c => c.vezir) || L.find(c => c.main && ucuz(c)) || L.find(c => !c.cost && c.chance == null) || L.find(ucuz) || L[L.length - 1];
}
// Dönen: ölüm ya da oyun sonu gibi çağıranın bilmesi gereken sonuç (yoksa null)
export function sadrazama(g, it) {
  if (it.s.geri) { it.s.geri(g); return null; }   // canını ilgilendiren gece başkasına bırakılmaz: oyun kapanırsa sahne geri alınır, sonra yeniden gelir
  let s = it.s, ilk = "", son = null;
  for (let i = 0; s && i < 6; i++) {
    const c = vezirSec(g, s, 1); if (!c) break;
    if (!ilk) ilk = c.t; if (bos(c)) break;
    const iz = izOlc(g), r = resolveChoice(g, s, c); izYaz(g, s, c, iz, 1); if (r.died || r.gameover) { son = r; break; } s = r.next;
  }
  if (!haber(it.s)) { const H = bekleyen(g).halletti; H.unshift({ i: yer(it.k)[0], t: it.s.t, c: ilk }); if (H.length > 6) H.length = 6; }
  return son;
}
const cikar = (g, it) => { const l = bekleyen(g).l, i = l.indexOf(it); if (i >= 0) l.splice(i, 1); };
export function isAl(g, i) { const it = bekleyen(g).l[i]; if (it) cikar(g, it); return it || null; }

// Ayın sahneleri: dönen { haber: [başlık], son }
export function aylikIsler(g, sahneler) {
  const l = bekleyen(g).l, out = { haber: [], son: null }, ver = it => { cikar(g, it); const r = sadrazama(g, it); if (r) out.son = r; };
  let yeni = 0; const S = bekleyen(g).sira, ayni = s => [...l, ...S].some(x => x.y && x.s.t === s.t);
  const siradan = [];
  for (const { s, k } of sahneler) {
    const it = { s, k, y: ONEMLI.has(k) || !!s.dead || !!s.rescue || !!s.acil, ay: 0 };
    if (haber(s)) { out.haber.push(yer(k)[0] + " " + s.t); sadrazama(g, it); continue; }
    if (it.y) { if (s.dead || s.rescue || s.acil || k === "kayip" || k === "celali" || cokIs()) l.unshift(it); else if (!ayni(s)) S.push(it); continue; }
    siradan.push(it);
  }
  if (S.length && !l.some(x => x.y)) l.unshift(S.shift());
  if (l.some(x => x.y)) yeni = 1;   // karar bekleyen varsa sıradan iş sadrazama gider
  for (const it of siradan) {
    if (!cokIs() && yeni >= 1) { ver(it); continue; }
    yeni++; l.push(it);
    const sira = l.filter(x => !x.y); if (sira.length > (cokIs() ? 6 : EN)) ver(sira[0]);
  }
  return out;
}
// Ay dönerken: iki aydır bekleyen sıradan işi sadrazam görür
export function bekleyenYaslan(g) {
  let son = null;
  for (const it of [...bekleyen(g).l]) if (!it.y && ++it.ay >= 2) { cikar(g, it); son = sadrazama(g, it) || son; }
  return son;
}
// hepsi: oyun kapanırken ★ işler de karara bağlanır
export function hepsiniBirak(g, hepsi) {
  let son = null;
  for (const it of [...bekleyen(g).l]) if (hepsi || !it.y) { cikar(g, it); son = sadrazama(g, it) || son; }
  if (hepsi) for (const it of bekleyen(g).sira.splice(0)) son = sadrazama(g, it) || son;
  return son;
}

// ------------------------------------------------------------ sayfalar
const kart = (t, ic, cls = "") => `<div class="card ${cls}">${t ? `<h3>${t}</h3>` : ""}${ic}</div>`;
const git = (act, ad, main) => `<button type="button" class="b s${main ? " main" : ""}" data-rw="${act}">${esc(ad)}</button>`;

export function bugunHtml(g, ozet) {
  const S = bekleyen(g), A = ajanda(g), sira = S.l.filter(x => !x.y).length;
  const is = S.l.map((it, i) => { const [ik, ad] = yer(it.k), kim = it.s.dead ? "cavus" : (it.s.adv && it.s.adv[0] && it.s.adv[0][0]) || (it.s.who || [])[0];
    return `<li class="${it.y ? "star" : ""}"><i class="sd-i">${ik}</i><div><b>${it.y ? "★ " : ""}${esc(it.s.t)}</b><span>${esc(ad())}${kim ? " · " + esc(whoName(g, kim)) : ""}</span></div><button type="button" class="b s${it.y ? " main" : ""}" data-is="${i}">${esc(it.s.dead ? _t("Haberi dinle") : _t("Huzura al"))}</button></li>`; }).join("");
  const acil = A.acil.slice(0, S.l.length > 1 ? 1 : 3 - S.l.length).map(x => `<li>${karoMini(x.act) || `<i class="sd-i">${x.i}</i>`}<div><b>${esc(x.t)}</b></div>${git(x.act, _t("Git"))}</li>`).join("");
  const oneri = A.firsat[0] && ((!S.l.length && !acil) || (["tebdil", "surek", "mahya", "casus", "sarnic", "kanat", "dumen", "lagim"].includes(A.firsat[0].act) && S.l.length < 2)) ? `<li>${karoMini(A.firsat[0].act) || `<i class="sd-i">${A.firsat[0].i}</i>`}<div><b>${esc(A.firsat[0].t)}</b></div>${git(A.firsat[0].act, _t("Git"))}</li>` : "";
  return (ozet ? `<button type="button" class="sd-oz" data-rw="report">${ozet}<em>›</em></button>` : "")
    + `<div class="card evc"><div class="sd-bas"><h3>${esc(_t("Bugün sarayda"))}</h3>${sira ? `<button type="button" class="b s" data-rw="birak">📜 ${esc(_t("Sadrazama bırak"))}</button>` : ""}</div>
      ${is || acil || oneri ? `<ul class="evl">${is}</ul><ul class="evl sd-ac">${acil}${oneri}</ul>` : `<p class="sd-yok">✓ ${esc(_t("Bekleyen iş yok. Zaman akıyor."))}</p>`}
      ${S.halletti.length ? `<details class="sd-h"><summary>${esc(_t("Sadrazam halletti"))} · ${S.halletti.length}</summary>${S.halletti.map(h => `<p>${h.i} <b>${esc(h.t)}</b> <span>${esc(h.c)}</span></p>`).join("")}</details>` : ""}</div>`
    + muhurHtml(g) + (S.l.length < 3 ? `<div class="sd-iz sd-goz">${gozdekiler(g)}</div>` : "");
}
// "Bugün"ün altı: o an en zayıf üç şey, resmi ve çubuğuyla. Dokununca kendi sayfası açılır
function gozdekiler(g) {
  const C = g.court, k = g.c[g.player], net = income(g, g.player) - upkeep(g, g.player), P = alivePashas(g), H = C.adl && C.adl.k ? Object.values(C.adl.k) : [], ort = (a, y) => a.length ? a.reduce((x, z) => x + z, 0) / a.length : y;
  const kus = P.filter(id => C.p[id].sad < 30).length, halk = ort(H, 50), divan = ort(P.map(id => C.p[id].sad), 50), amb = C.mev ? C.mev.ambar : null;
  const L = [[halk, "⚖", _t("Halk"), "halk", Math.round(halk), halk < 35], [C.disiplin, "🛡", _t("Yeniçeri"), "ocak", Math.round(C.disiplin), C.disiplin < 35], [divan, "🏛", _t("Divan"), "court", kus ? "😠 " + kus : P.length, kus > 0],
    [Math.min(100, k.gold / 30 + (net < 0 ? -30 : 0)), "🪙", _t("Hazine"), "finance", fmtN(k.gold), net < 0]];
  if (amb != null) L.push([Math.min(100, amb / 12 * 100), "🌾", _t("Ambar"), "mevsim", num1(amb), amb < 5]);
  return L.sort((a, b) => (b[5] - a[5]) || a[0] - b[0]).slice(0, 3).map(([p, i, ad, act, v, uyar]) => kutu(i, ad, act, v, { p: Math.max(0, p), uyar })).join("");
}
export function gorevHtml(g) {
  const A = ajanda(g), n = A.vazife.filter(x => x.ok).length, gd = gidisat(g), m = reignMonths(g), top = Math.max(1, m + Math.max(0, 1622 * 12 + 11 - (g.y * 12 + g.m))), k = m / top;
  const li = (x, ok) => `<li class="${ok ? "done" : ""}">${karoMini(x.act)}<i>${ok ? "✓" : ""}</i><span>${esc(x.t)}</span>${ok ? "" : git(x.act, _t("Git"))}</li>`;
  const yap = [...A.acil, ...A.firsat];
  return kart(`${esc(_t`${g.y} yılının vazifeleri`)} · ${n}/${A.vazife.length}`, `<ul class="goals sd-g">${A.vazife.map(x => li(x, x.ok)).join("")}</ul>`, "chap")
    + (yap.length ? kart(esc(_t("Şimdi yapılabilir")), `<ul class="evl sd-ac">${yap.slice(0, 5).map(x => `<li>${karoMini(x.act) || `<i class="sd-i">${x.i}</i>`}<div><b>${esc(x.t)}</b></div>${git(x.act, _t("Git"))}</li>`).join("")}</ul>`) : "")
    + kart(`${esc(_t("Has Oda'nın anları"))} · ${anSay(g)}/${AN_SAY}`, `<div class="an-c"><p>${esc(_t("Taht odasında bir kıpırtı görürsen dokun."))}</p>${git("anlar", _t("Bak"))}</div><u class="pip"><i style="width:${Math.max(3, Math.round(anSay(g) / AN_SAY * 100))}%"></i></u>`)
    + kart(`${esc(_t("Saltanat"))} · ${esc(_t`${reignYear(g)}. yıl`)}`, `<div class="sd-bs">${[0, 1, 2, 3, 4].map(i => `<i style="height:${30 + i * 15}%"><u style="width:${Math.round(Math.max(0, Math.min(1, k * 5 - i)) * 100)}%"></u></i>`).join("")}<b>♛</b></div>
      <p>${gd ? `<b>${gd[0]} ${esc(gd[1])}</b>` : ""} <span class="small">1622</span></p>${niyetLine(g) ? `<p class="small">🎯 ${esc(niyetLine(g))}</p>` : ""}`);
}
// Büyük simge, bir sayı, bir çubuk: ayrıntı dokununca açılan sayfada
const kutu = (i, ad, act, v, o = {}) => `<button type="button" class="card sd-k${karoVar(act) ? " sd-c" : ""}${o.uyar ? " uyar" : ""}" data-rw="${act}">${karoVar(act) ? karoHtml(act, o.v ?? (o.p != null ? o.p / 100 : 0.5), 0, o.uyar) : `<i>${i}</i>`}<span><b>${esc(ad)}</b>${v !== "" && v != null ? `<em>${v}</em>` : ""}</span>${o.p != null ? `<u class="pip"><i style="width:${Math.max(3, Math.min(100, Math.round(o.p)))}%"></i></u>` : ""}</button>`;
export function devletHtml(g) {
  const C = g.court, k = g.c[g.player], net = income(g, g.player) - upkeep(g, g.player), P = alivePashas(g), E = Object.values((C.eya && C.eya.e) || {}).length;
  const kus = P.filter(id => C.p[id].sad < 30).length, ort = P.length ? P.reduce((a, id) => a + C.p[id].sad, 0) / P.length : 50;
  const A = C.adl && C.adl.k ? Object.values(C.adl.k) : [], halk = A.length ? A.reduce((a, b) => a + b, 0) / A.length : 50, amb = C.mev ? C.mev.ambar : null;
  return `<div class="sd-iz">${kutu("🪙", _t("Hazine"), "finance", `${fmtN(k.gold)} <small class="${net < 0 ? "bad" : "ok"}">${net >= 0 ? "+" : "−"}${Math.abs(Math.round(net))}</small>`, { uyar: net < 0, v: k.gold / 3000 })}
    ${kutu("🏛", _t("Divan"), "court", kus ? "😠 " + kus : P.length, { p: ort, uyar: kus })}
    ${kutu("⚖", _t("Halk"), "halk", Math.round(halk), { p: halk, uyar: halk < 35 })}
    ${kutu("🛡", _t("Yeniçeri"), "ocak", Math.round(C.disiplin), { p: C.disiplin, uyar: C.disiplin < 35 })}
    ${kutu("🌍", _t("Dış ilişkiler"), "rels", k.wars.length ? "⚔ " + k.wars.length : "🕊", { uyar: k.wars.length })}
    ${kutu("🏞", _t("Eyaletler"), "eyalet", E || ownedBy(g, g.player).length, { uyar: k.unrest > 0.25 })}
    ${kutu("🌾", _t("Ambar"), "mevsim", amb == null ? "" : num1(amb), { uyar: amb != null && amb < 5, v: amb == null ? 0.5 : amb / 12 })}
    ${kutu("🕊", _t("Elçiler"), "elci", "")}${kutu("🕵", _t("Casuslar"), "ist", "")}${kutu("🏗", _t("Yapılar"), "hassa", C.pad && C.pad.work.length ? C.pad.work.length : "")}
    ${kutu("⛏", _t("Büyük kazılar"), "kazi", "")}${kutu("🎓", _t("Enderun"), "enderun", "")}${kutu("📖", _t("Vakayiname"), "chron", "")}</div>`;
}
// Ordu ya da donanma: yeri, sayısı, moral çubuğu; yoldaysa varacağı şehir
const birlik = (i, a, d, to) => `<button type="button" class="card sd-k sd-c" ${d}>${karoHtml(i, a.n / (i === "liman" ? 90 : 45000), to ? 1 : 0, 0, a.p)}<span><b>${to ? "→ " : ""}${esc((PROV[to || a.p] || {}).name || "")}</b><em>${fmtN(a.n)}</em></span><u class="pip"><i style="width:${Math.round(a.mor * 100)}%"></i></u></button>`;
export function orduHtml(g) {
  const k = g.c[g.player], C = g.court, P = C.pad || {};
  return `<div class="sd-iz">${kutu("⚔", _t("Ordular"), "myarmies", fmtN(armyTotal(g, g.player)), { uyar: k.wars.length && !P.sefer })}
    ${kutu("⚓", _t("Donanma"), "fleet", fleetTotal(g, g.player))}
    ${kutu("⚑", _t("Sefer"), "sefer", P.sefer ? "🚶" : "", { uyar: k.wars.length && !P.sefer })}
    ${kutu("🔧", _t("Cebehane"), "tech", "")}</div>
    <div class="sd-iz sd-or">${g.armies.filter(a => a.o === g.player).sort((a, b) => b.n - a.n).map(a => birlik("ordugah", a, `data-rwa="${a.id}"`, a.path.length ? a.path[a.path.length - 1] : null)).join("")}${g.fleets.filter(f => f.o === g.player).sort((a, b) => b.n - a.n).map(f => birlik("liman", f, `data-rwf="${f.id}"`, f.path ? f.path.to : null)).join("")}</div>`;
}
// Saray haritasının sağ paneli: seçili dairenin adı, bir cümlesi, düğmesi; altında bütün daireler
export function sarayYan(g, id, kapaliSet, uyar = {}) {
  const H = HALLS.find(h => h.id === id) || HALLS[0], kp = kapaliSet && kapaliSet.has(H.id), a = hallInfo(H).replace(/^[^:]{2,60}:\s*(.)/, (m, h) => h.toLocaleUpperCase()).split(/(?<=\.)\s/)[0];
  const ih = !kp && ihsanVar(H.id), kal = ih ? ihsanKalan(g, H.id) : 0, b = ih ? ihsanBedel(g) : 0;
  return `<div class="sd-dp"><h2>${esc(H.n())}</h2>${daireSahne(H.id) ? `<div class="sd-dk"><canvas id="sd-daire" data-d="${H.id}" role="img" aria-label="${esc(a)}"></canvas>${kp ? "" : `<button type="button" data-odk="${H.id}" aria-label="${esc(_t("Büyüt ve dokun"))}">${simgeSvg("goz")}<span>${sirSay(g)}/${sirTop()}</span></button>`}</div>` : `<p>${esc(a)}</p>`}${kp ? `<p class="small">🔒 ${esc(_t`${daireAy(g, H.id)} ay`)}</p>` : uyar[H.id] && uyar[H.id].l ? `<p class="small warn">❗ ${esc(uyar[H.id].l)}</p>` : ""}
    <button type="button" class="b main" data-daire="${H.id}">${esc(kp ? _t("Kapıyı aç") : _t("İçeri gir"))}</button>
    ${ih ? `<div class="sd-ig"><button type="button" class="b" data-ihs="ihsan:${H.id}"${kal || g.c[g.player].gold < b ? " disabled" : ""}><i>🎁</i><span>${esc(_t("İhsan"))}<small>−${fmtN(b)}</small></span></button><button type="button" class="b" data-ihs="gazap:${H.id}"${kal ? " disabled" : ""}><i>⚡</i><span>${esc(_t("Gazap"))}</span></button></div>${kal ? `<p class="small">${esc(_t`${kal} ay sonra yine`)}</p>` : ""}` : ""}</div>
    <div class="chips">${HALLS.map(h => `<button type="button" class="chip${h.id === H.id ? " on" : ""}" data-sec="${h.id}">${kapaliSet && kapaliSet.has(h.id) ? "🔒 " : uyar[h.id] ? "❗ " : ""}${esc(h.n())}</button>`).join("")}</div>`;
}
export const mevsimAdi = g => seasonLabel(g);
