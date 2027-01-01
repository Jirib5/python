// Sade saltanat (1.26): padişahlık da şehzadelikle aynı düzende oynanır.
//  Olaylar ekranı kesmez: "Bugün" sayfasında kart olur. ★ kartlar kararını bekler; ötekiler gecikirse sadrazam karar verir.
import { yeniKisi } from "./isler.js";
import { hatiraSay } from "./hatira.js";
import { simgeSvg } from "./simge.js";
import { sirSay, sirTop } from "./dokun.js";
import { ihsanVar, ihsanKalan, ihsanBedel, daireSahne } from "./canlidaire.js";
import { _t } from "./i18n.js";
import { esc, num1 } from "./util.js";
import { PROV } from "./world.js";
import { income, upkeep, armyTotal, fleetTotal, fmtN, ownedBy } from "./realm.js";
import { izOlc, izYaz } from "./rapor.js";
import { KANCA, resolveChoice, choiceLock, scaledCost, alivePashas, reignYear, reignMonths, niyetLine, whoName } from "./court.js";
import { defterHtml } from "./defter.js";
import { ajanda } from "./ajanda.js";
import { gidisat } from "./iz.js";
import { anSay, AN_SAY } from "./anlar.js";
import { muhurHtml } from "./muhur.js";
import { seasonLabel } from "./mevsim.js";
import { avSay, AV_SAY } from "./avluan.js";
import { evSay, EV_SAY } from "./evan.js";
import { isAdi } from "./avlu.js";
import { HALLS, hallInfo } from "./sarayview.js";
import { rehberKart } from "./sarayrehber.js";
import { tarafKart } from "./tarafsayfa.js";
import { yanSay } from "./taraf.js";
import { karoVar, karoHtml, karoMini } from "./karo.js";
import { vazifeBagis } from "./vazife.js";

// ------------------------------------------------------------ bekleyen işler
// Sahneler kapalı işlev taşır, kayda yazılamaz: oyun kapanırken kalanları sadrazam karara bağlar (hepsiniBirak).
// sira: aynı ay gelen ikinci ★ iş; ayda bir tanesi önüne çıkar
const B = { g: null, l: [], sira: [], halletti: [] };
const EN = 2;   // aynı anda bekleyen sıradan iş
const YER = {
  taraf: ["👑", () => _t("Taht salonu")], court: ["👑", () => _t("Divan")], toren: ["🎺", () => _t("Tören")], adalet: ["⚖", () => _t("Adalet Kulesi")], ahval: ["🕌", () => _t("Mekke ve Medine")], donanma: ["⚓", () => _t("Tersane")],
  elci: ["🕊", () => _t("Arz Odası")], enderun: ["🎓", () => _t("Enderun")], eyalet: ["🏞", () => _t("Taşra")], harem: ["🌹", () => _t("Harem")], kizlar: ["🌹", () => _t("Harem")],
  harp: ["⚔", () => _t("Serhad")], ist: ["⛵", () => _t("Deniz haberi")], kaos: ["🔥", () => _t("İstanbul")], mevsim: ["🌾", () => _t("Ambar")], ocak: ["🛡", () => _t("Yeniçeri Ocağı")],
  yoklama: ["🛡", () => _t("Yeniçeri Ocağı")], meclis: ["📿", () => _t("Ulema")], saray: ["🎨", () => _t("Has Oda")], salt: ["🕌", () => _t("Saray")], uzak: ["🌍", () => _t("Arz Odası")],
  hafiza: ["📜", () => _t("Arz Odası")], kapi: ["🚪", () => _t("Kapıdan gelen")], tabi: ["🤝", () => _t("Arz Odası")], celali: ["🔥", () => _t("Anadolu")], kriz: ["🔥", () => _t("Divan")], makam: ["📜", () => _t("Divan")], kayip: ["🏰", () => _t("Serhad")],
};
export const yer = k => YER[k] || ["📜", () => _t("Divan")];
const ONEMLI = new Set(["taraf", "toren", "court", "cag", "celali", "kriz", "kaos", "makam", "kayip"]);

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
  KANCA.oto = 1; try { return sadrazamGor(g, it); } finally { KANCA.oto = 0; }
}
function sadrazamGor(g, it) {
  let s = it.s, ilk = "", son = null; s.ogut = null;   // kendiliğinden görülen iş sadrazamın gölgesini uzatmaz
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

// Seyrek huzur (2.63): can, taht ve toprak işi olmayan karar iki ayda birden sık önüne gelmez; fazlasını sadrazam görür.
const CAN = s => s.dead || s.rescue || s.acil || s.sor || s.geri || s.golge || s.donus || s.film;
function seyrek(g, sira, it) {
  if (cokIs() || CAN(it.s) || it.k === "kayip" || it.k === "celali") return false; const C = g.court, ay = g.y * 12 + g.m;
  if (sira.length || (C.huz != null && ay - C.huz < 2 && ay >= C.huz)) return true; C.huz = ay; return false;
}
// Ayın sahneleri: dönen { haber: [başlık], son }
export function aylikIsler(g, sahneler) {
  const l = bekleyen(g).l, out = { haber: [], son: null }, ver = it => { cikar(g, it); const r = sadrazama(g, it); if (r) out.son = r; };
  let yeni = 0; const S = bekleyen(g).sira, ayni = s => [...l, ...S].some(x => x.y && x.s.t === s.t);
  const siradan = [];
  for (const { s, k } of sahneler) {
    const it = { s, k, y: ONEMLI.has(k) || !!s.dead || !!s.rescue || !!s.acil, ay: 0 };
    if (haber(s)) { out.haber.push(yer(k)[0] + " " + s.t); sadrazama(g, it); continue; }
    if (it.y && seyrek(g, S, it)) { sadrazama(g, it); continue; }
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

// Tek iş (2.63): önünde aynı anda bir kart durur. Önce kararını bekleyen, yoksa en acil iş, o da yoksa tek öneri.
// 2.66: oyunun mantığı tek kartta: bu yıl neyin peşindeyiz. En yakın vazife resmiyle durur, dokununca yerine götürür.
function hedefHtml(g, A) {
  const L = A.vazife, n = L.filter(x => x.ok).length, x = L.filter(q => !q.ok).sort((a, b) => b.p - a.p)[0]; if (!L.length) return "";
  return `<div class="card hdf"><div class="sd-bas"><h3>${esc(_t("Bu yılın hedefi"))}</h3><button type="button" class="b s hdf-n" data-rw="gorev" aria-label="${esc(_t("Görevler"))}">${L.map(q => `<i class="${q.ok ? "on" : ""}"></i>`).join("")}<span>${n}/${L.length}</span></button></div>${x ? `<button type="button" class="gvk" data-rw="${x.act}">${karoHtml(x.act, x.p)}<span><b>${esc(x.t)}</b></span><u class="pip"><i style="width:${Math.round(Math.max(0.03, x.p) * 100)}%"></i></u></button>` : `<p class="sd-yok">✓ ${esc(_t("Bu yılın hedefleri tamam. Halk seni konuşuyor."))}</p>`}</div>`;
}
export function bugunHtml(g, ozet) {
  const S = bekleyen(g), A = ajanda(g), i = Math.max(0, S.l.findIndex(x => x.y)), it = S.l[i], yn = it ? null : yeniKisi(g), o = it || yn ? null : A.acil[0] || A.firsat[0];
  const kisi = s => s.dead ? "cavus" : (s.adv && s.adv[0] && s.adv[0][0]) || (s.who || [])[0];
  const is = it ? `<li class="${it.y ? "star" : ""}"><i class="sd-i">${yer(it.k)[0]}</i><div><b>${it.y ? "★ " : ""}${esc(it.s.t)}</b><span>${esc(yer(it.k)[1]())}${kisi(it.s) ? " · " + esc(whoName(g, kisi(it.s))) : ""}</span></div><button type="button" class="b s${it.y ? " main" : ""}" data-is="${i}">${esc(it.s.dead ? _t("Haberi dinle") : _t("Huzura al"))}</button></li>`
    : yn ? `<li class="star"><i class="sd-i">🚪</i><div><b>${esc(_t`${yn.ad} huzura çıktı`)}</b><span>${esc(yn.ne)}</span></div><button type="button" class="b s main" data-rw="isl-ac" data-arg="${yn.id}">${esc(_t("Tanış"))}</button></li>`
    : o ? `<li>${karoMini(o.act) || `<i class="sd-i">${o.i}</i>`}<div><b>${esc(o.t)}</b></div>${git(o.act, _t("Git"))}</li>` : "";
  return `<div class="card evc tek"><div class="sd-bas"><h3>${esc(_t("Bugün sarayda"))}</h3>${it && !it.y ? `<button type="button" class="b s" data-rw="birak">📜 ${esc(_t("Sadrazama bırak"))}</button>` : ""}</div>
      ${is ? `<ul class="evl">${is}</ul>` : `<p class="sd-yok">✓ ${esc(_t("Bekleyen iş yok. Zaman akıyor."))}</p>`}</div>` + (ozet && !it ? `<button type="button" class="sd-oz" data-rw="report">${ozet}<em>›</em></button>` : "") + (tk => tk + rehberKart(g) + (tk && yanSay(g) < 3 ? "" : hedefHtml(g, A)))(tarafKart(g));   // taraf kurulurken yılın hedefi bekler
}
const bk = (ad, ic, h) => `<div class="bl-k" data-bl="${esc(ad)}" data-bi="${ic}">${h}</div>`;
export function gorevHtml(g) {
  const A = ajanda(g), n = A.vazife.filter(x => x.ok).length, gd = gidisat(g), m = reignMonths(g), k = Math.min(1, m / 360);
  const li = x => `<button type="button" class="gvk${x.ok ? " tm" : ""}" data-rw="${x.act}">${karoHtml(x.act, x.p)}<span><b>${esc(x.t)}</b><em>${x.ok ? simgeSvg("onay") : `${simgeSvg("yildiz")}+${x.od}`}</em></span><u class="pip"><i style="width:${Math.round(Math.max(0.03, x.p) * 100)}%"></i></u></button>`;
  const yap = [...A.acil, ...A.firsat], an = anSay(g) + avSay(g) + evSay(g), ht = hatiraSay(g);
  return bk(_t("Görevler"), "onay", muhurHtml(g) + kart(`${esc(_t`${g.y} yılının görevleri`)} · ${n}/${A.vazife.length}`, `<div class="gvk-g">${A.vazife.map(li).join("")}</div><p class="gvk-o">${simgeSvg("kese")}${esc(_t`Hepsi bitince hazineye ${vazifeBagis(g)} bin altın`)}</p>`, "chap gvk-c"))
    + (yap.length ? bk(_t("Yapılabilir"), "ok", kart(esc(_t("Şimdi yapılabilir")), `<div class="gvk-g kck">${yap.slice(0, 6).map(x => `<button type="button" class="gvk${karoVar(x.act) ? "" : " sade"}" data-rw="${x.act}">${karoVar(x.act) ? karoHtml(x.act) : ""}<span><b>${esc(x.t)}</b></span></button>`).join("")}</div>`, "gvk-c")) : "")
    + bk(_t("Saltanat"), "tac", `<div class="sln"><div class="card sln-s"><h3>${esc(_t("Saltanat"))} · ${esc(_t`${reignYear(g)}. yıl`)}</h3><div class="sln-t">${[0, 1, 2, 3, 4].map(i => `<i style="--d:${Math.round(Math.max(0, Math.min(1, k * 5 - i)) * 100)}%">${simgeSvg("tac")}</i>`).join("")}</div>
      ${gd ? `<p><b>${gd[0]} ${esc(gd[1])}</b></p>` : ""}${niyetLine(g) ? `<p class="small">🎯 ${esc(niyetLine(g))}</p>` : ""}
      <div class="sln-a"><span><b>${esc(_t("Sarayın anları"))}</b> ${an}/${AN_SAY + AV_SAY + EV_SAY}</span>${git("anlar", _t("Bak"))}<u class="pip"><i style="width:${Math.max(3, Math.round(an / (AN_SAY + AV_SAY + EV_SAY) * 100))}%"></i></u></div>
      <div class="sln-a"><span><b>${esc(_t("Hatıra sandığı"))}</b> ${ht[0]}/${ht[1]}</span>${git("hatira", _t("Aç"))}<u class="pip"><i style="width:${Math.max(3, Math.round(ht[0] / ht[1] * 100))}%"></i></u></div></div>${defterHtml(g)}</div>`);
}
// Saray haritasının sağ paneli: seçili dairenin adı, bir cümlesi, düğmesi; altında bütün daireler
export function sarayYan(g, id, uyar = {}) {
  const H = HALLS.find(h => h.id === id) || HALLS[0], a = hallInfo(H).replace(/^[^:]{2,60}:\s*(.)/, (m, h) => h.toLocaleUpperCase()).split(/(?<=\.)\s/)[0];
  const ih = ihsanVar(H.id), kal = ih ? ihsanKalan(g, H.id) : 0, b = ih ? ihsanBedel(g) : 0;
  return `<div class="sd-dp"><h2>${esc(H.n())}</h2><p class="sd-ne">${esc(isAdi(H.id))}</p>${daireSahne(H.id) ? `<div class="sd-dk"><canvas id="sd-daire" data-d="${H.id}" role="img" aria-label="${esc(a)}"></canvas><button type="button" data-odk="${H.id}" aria-label="${esc(_t("Büyüt ve dokun"))}">${simgeSvg("goz")}<span>${sirSay(g)}/${sirTop()}</span></button></div>` : ""}<p class="sd-bilgi">${esc(a)}</p>${uyar[H.id] && uyar[H.id].l ? `<p class="small warn">❗ ${esc(uyar[H.id].l)}</p>` : ""}
    <button type="button" class="b main" data-daire="${H.id}">${esc(_t("İçeri gir"))}</button>
    ${ih ? `<div class="sd-ig"><button type="button" class="b" data-ihs="ihsan:${H.id}"${kal || g.c[g.player].gold < b ? " disabled" : ""}><i>🎁</i><span>${esc(_t("İhsan"))}<small>−${fmtN(b)}</small></span></button><button type="button" class="b" data-ihs="gazap:${H.id}"${kal ? " disabled" : ""}><i>⚡</i><span>${esc(_t("Gazap"))}</span></button></div>${kal ? `<p class="small">${esc(_t`${kal} ay sonra yine`)}</p>` : ""}` : ""}</div>`;
}
export const mevsimAdi = g => seasonLabel(g);
