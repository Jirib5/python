// İmar Dairesi (0.81): şehremini devletin kendi topraklarını haritada gösterir; şehre çift dokununca kasaba açılır.
// Kasabada arsalar vardır: devletin (mîrî) arsası boştur; özel mülk ve vakıf arsası önce istimlak edilir.
// İstimlakte bedel, kadı hükmü ya da zor seçilir; zorla alınan arsanın sahibi sonra divana gelebilir.
// Selâtin yapıları (cami, medrese, imaret, kervansaray, bedesten, kışla, tophane, tersane) devletin imar listesiyle (C.bld) aynıdır.
// Küçük yapılar (ev, dükkân, mescid, çeşme, hamam) ve tarlalar (tarla, bağ, bostan, değirmen) C.im'de tutulur.
import { _t } from "./i18n.js";
import { PROV, WW, WH } from "./world.js";
import { terrFor, ownEdges } from "./worldmap.js";
import { monthIdx, logEv, ownedBy, GEO } from "./realm.js";
import { courtFx, scaledCost, build as stateBuild, buildCost, EXTRA_LOOKS, WHO_NAME } from "./court.js";
import { BUILDING } from "./devlet.js";
import { HASAT } from "./mevsim.js";
import { showCourt } from "./courtui.js";
import { $, esc, clamp, sayi } from "./util.js";
import { modal, closeModal, toast } from "./ui.js";
import { sound } from "./audio.js";
import { simgeSvg } from "./simge.js";
import { KW, KH, iz, ters, yapiResmi } from "./kasaba.js";
import { sahneCiz, sahneSil } from "./izosahne.js";
import { ucAcik, ucAl, ucHata, ucYavasSoz } from "./ucyukle.js";
import { azHareket, k01, cik, yay, has as rnd } from "./canli.js";

const TAU = Math.PI * 2;
const TW = KW, TH = KH;   // kasaba resminin ölçüsü (kasaba.js)

// ------------------------------------------------------------ yapı listesi
// area: in (sur içi), out (tarla), sea (rıhtım) · st: devletin imar listesindeki yapı
const K = {
  ev: { n: () => _t("Mahalle evleri"), area: "in", cost: 3, mo: 2, fx: { inc: 0.035 }, i: () => _t("Yeni bir mahalle: nüfus artar, ek vergi gelir.") },
  dukkan: { n: () => _t("Dükkânlar"), area: "in", cost: 5, mo: 3, fx: { inc: 0.07, zanaat: 0.6 }, i: () => _t("Bir sıra dükkân: esnaf kira öder, zanaat canlanır.") },
  mescid: { n: () => _t("Mahalle mescidi"), area: "in", cost: 4, mo: 3, fx: { unrest: -0.0015 }, i: () => _t("Mahallenin imamı halkı yatıştırır.") },
  cesme: { n: () => _t("Çeşme"), area: "in", cost: 2, mo: 1, fx: { unrest: -0.001, ticaret: 0.2 }, i: () => _t("Mermer çeşme: su başında dua edilir.") },
  hamam: { n: () => _t("Çifte hamam"), area: "in", cost: 6, mo: 4, fx: { inc: 0.05, ticaret: 0.5, unrest: -0.001 }, i: () => _t("Kadınlar ve erkekler kısmı. Hamam kirası vakfa ve hazineye gelir.") },
  cami: { st: 1, area: "in", mo: 8 }, medrese: { st: 1, area: "in", mo: 5 }, imaret: { st: 1, area: "in", mo: 4 },
  kervansaray: { st: 1, area: "in", mo: 4 }, bedesten: { st: 1, area: "in", mo: 6 }, kisla: { st: 1, area: "in", mo: 4 }, tophane: { st: 1, area: "in", mo: 6 },
  tersane: { st: 1, area: "sea", mo: 6 },
  tarla: { n: () => _t("Buğday tarlası"), area: "out", cost: 2, mo: 1, fx: { inc: 0.03, tarim: 0.6 }, i: () => _t("Devlet toprağında buğday: öşür ve ambar dolar.") },
  bag: { n: () => _t("Bağ"), area: "out", cost: 3, mo: 2, fx: { inc: 0.04, tarim: 0.3, ticaret: 0.2 }, i: () => _t("Üzüm, pekmez ve kuru üzüm: kervanlara yük.") },
  bostan: { n: () => _t("Bostan"), area: "out", cost: 2, mo: 1, fx: { tarim: 0.5, unrest: -0.0005 }, i: () => _t("Sebze bahçesi: çarşıda ucuz sebze.") },
  degirmen: { n: () => _t("Su değirmeni"), area: "out", cost: 4, mo: 2, fx: { tarim: 0.9, inc: 0.02 }, i: () => _t("Köylü buğdayını uzağa taşımaz.") },
};
const kName = id => K[id].st ? BUILDING[id].name : K[id].n();
const kInfo = id => K[id].st ? BUILDING[id].info : K[id].i();
const mimar = g => ((g.court.im || {}).duz || {}).mimar;
const kCost = (g, id) => Math.max(1, Math.round((K[id].st ? buildCost(g, id) : scaledCost(g, K[id].cost)) * (mimar(g) === "tutum" ? 0.8 : 1)));
const kMo = (g, id) => Math.max(1, Math.round(K[id].mo * (mimar(g) === "hiz" ? 0.65 : 1)));
const ORDER = { in: ["ev", "dukkan", "mescid", "cesme", "hamam", "cami", "medrese", "imaret", "kervansaray", "bedesten", "kisla", "tophane"], out: ["tarla", "bag", "bostan", "degirmen"], sea: ["tersane"] };

// ------------------------------------------------------------ kasabanın arsaları (şehrin adından türetilir, kayda girmez)
const IN_SLOTS = [[280, 166], [375, 166], [535, 166], [630, 166], [210, 252], [660, 252], [760, 252], [210, 360], [530, 360], [640, 360], [750, 360], [270, 450], [380, 450], [535, 450], [640, 450]];
const OUT_SLOTS = [[30, 420, 140, 90], [30, 530, 150, 92], [200, 566, 150, 66], [650, 566, 150, 66], [820, 530, 150, 92], [830, 420, 140, 90], [30, 160, 130, 96], [840, 160, 130, 96]];
const OWNERS = [() => _t("Hacı Ömer"), () => _t("Kara Yusuf"), () => _t("Rum tüccar Yorgi"), () => _t("Sarraf Salamon"), () => _t("Sipahi Hasan Bey"), () => _t("Dul Fatma Hatun"), () => _t("Derici loncası"), () => _t("Ermeni kuyumcu Agop"), () => _t("Molla Mustafa"), () => _t("Kethüda Bayram")];
const VAKIF = [() => _t("Mihrimah Sultan Vakfı"), () => _t("Rüstem Paşa Vakfı"), () => _t("Eski Ulu Cami Vakfı"), () => _t("Zaviye Vakfı")];
const seedOf = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
const rng = s => () => (s = (Math.imul(s, 48271) + 11) % 2147483647) / 2147483647;
const isPort = p => !!GEO.isPort[p];
const BUYUK = { hamam: 2, medrese: 2, imaret: 2, bedesten: 2, tophane: 2, cami: 3, kervansaray: 3, kisla: 3 }, MALZ = { cami: 2, bedesten: 2 };   // yapının istediği arsa boyu ve malzeme
const TOWN = {};
export function town(p) {
  if (TOWN[p]) return TOWN[p];
  const P = PROV[p], r = rng(seedOf(p) % 2147483646 + 1), plots = [];
  const nIn = clamp(6 + Math.floor(P.inc / 2), 6, IN_SLOTS.length), nOut = clamp(4 + Math.floor(P.inc / 4), 4, OUT_SLOTS.length);
  const order = IN_SLOTS.map((s, i) => [r(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]).slice(0, nIn).sort((a, b) => a - b);
  let dev = 0;
  for (const i of order) {
    const v = r(), kind = v < 0.42 ? "miri" : v < 0.84 ? "mulk" : "vakif"; if (kind === "miri") dev++;
    plots.push({ x: IN_SLOTS[i][0], y: IN_SLOTS[i][1], w: 84, h: 58, sz: 2, area: "in", kind, own: Math.floor(r() * 99) });
  }
  for (let k = 0; dev < 2 && k < plots.length; k++) if (plots[k].kind !== "miri") { plots[k].kind = "miri"; dev++; }
  // boylar: 1 küçük, 2 orta, 3 büyük; her şehirde devletin en az bir büyük arsası olur
  const rb0 = rng(seedOf(p + "boy") % 2147483646 + 1), rb = () => Math.abs(rb0()), M = [0, [62, 44], [80, 56], [92, 66]]; let mi = Math.floor(rb() * 3); for (const q of plots) { const v = rb(); q.sz = q.kind === "miri" ? [3, 1, 2][mi++ % 3] : v < 0.4 ? 1 : v < 0.8 ? 2 : 3; } if (!plots.some(q => q.kind === "miri" && q.sz === 3)) (plots.find(q => q.kind === "miri") || plots[0]).sz = 3;
  for (const q of plots) { const [a, b] = M[q.sz]; q.x += (84 - a) / 2; q.y += (58 - b) / 2; q.w = a; q.h = b; }
  for (let i = 0; i < nOut; i++) { const s = OUT_SLOTS[i]; plots.push({ x: s[0], y: s[1], w: s[2], h: s[3], sz: 2, area: "out", kind: r() < 0.5 ? "miri" : "mulk", own: Math.floor(r() * 99) }); }
  if (isPort(p)) plots.push({ x: 600, y: 52, w: 150, h: 52, sz: 3, area: "sea", kind: "miri", own: 0 });
  return (TOWN[p] = { p, plots, port: isPort(p), walls: P.fort >= 2, kale: P.fort >= 1, river: !isPort(p) && seedOf(p) % 3 === 0 });
}
const ownerName = pl => pl.kind === "vakif" ? VAKIF[Math.abs(pl.own) % VAKIF.length]() : OWNERS[Math.abs(pl.own) % OWNERS.length]();

// ------------------------------------------------------------ durum
export function ensureIm(g) {
  const C = g.court; if (!C.im) C.im = { p: {}, zor: [], last: -99, n: 0 }; if (!C.im.duz) C.im.duz = { ev: 0, saray: 0, malz: 1, yol: 0, mimar: null, is: {} };
  return C.im;
}
const tst = (g, p) => { const I = ensureIm(g); return (I.p[p] = I.p[p] || { pl: {} }); };
// devlet listesinde olup arsaya konmamış yapılar (eski kayıtlar, il panelinden yapılanlar) boş bir arsaya yerleşir
function settle(g, p) {
  const T = town(p), S = tst(g, p), have = (g.court.bld || {})[p] || {};
  for (const id in have) {
    if (!K[id] || Object.values(S.pl).some(x => x.b === id)) continue;
    const area = K[id].area;
    let i = T.plots.findIndex((pl, j) => pl.area === area && !S.pl[j] && pl.kind === "miri" && pl.sz >= (BUYUK[id] || 1)); if (i < 0) i = T.plots.findIndex((pl, j) => pl.area === area && !S.pl[j] && pl.kind === "miri");
    if (i < 0) i = T.plots.findIndex((pl, j) => pl.area === area && !S.pl[j]);
    if (i >= 0) S.pl[i] = { b: id, e: 0, got: 1 };
  }
}
const busy = (g, p) => Object.values(tst(g, p).pl).filter(x => x.b && x.e > monthIdx(g)).length;
export const imarBusy = g => { const I = g.court && g.court.im; if (!I) return 0; let n = 0; for (const p in I.p) if (g.owner[p] === g.player) n += busy(g, p); return n; };

// ------------------------------------------------------------ ay sonu
export function imarMonth(g, R) {
  if (!g.court || g.player !== "osm") return;
  const C = g.court, I = ensureIm(g), now = monthIdx(g);
  let inc = 0, unrest = 0, ekin = 0; const B = { tarim: 0, ticaret: 0, zanaat: 0 };
  // tarlalar yılın harmanına bağlı: bereketli yılda 1,33 kat, kıtlıkta 0,4 kat; bağ ve bostan kışın yarı verir
  const M = C.mev, hm = M && M.hasat && HASAT[M.hasat] ? HASAT[M.hasat].v / 12 : 1, winter = g.m === 11 || g.m <= 1;
  for (const p in I.p) {
    if (g.owner[p] !== "osm") continue;
    for (const i in I.p[p].pl) {
      const x = I.p[p].pl[i]; if (!x.b) continue;
      if (x.e && x.e <= now && !x.done) {
        x.done = 1;
        if (K[x.b].st) { (C.bld[p] = C.bld[p] || {})[x.b] = 1; if (BUILDING[x.b].fx.pres) courtFx.pres(g, BUILDING[x.b].fx.pres * 20); }
        if (I.duz.mimar === "usta") courtFx.pres(g, K[x.b].st ? 3 : 1);
        logEv(g, PROV[p].name + ": " + kName(x.b), _t`${PROV[p].name} şehrinde ${kName(x.b)} tamamlandı.`, "olay", ["osm"]);
      }
      if (x.e > now || K[x.b].st) continue;
      const f = K[x.b].fx, out = K[x.b].area === "out", m = out ? hm * (winter && (x.b === "bag" || x.b === "bostan") ? 0.5 : 1) : 1;
      inc += (f.inc || 0) * Math.max(3, PROV[p].inc) * m; unrest += f.unrest || 0;
      for (const k in B) B[k] += (f[k] || 0) * (k === "tarim" ? m : 1);
      if (x.b === "tarla") ekin += 1; else if (x.b === "degirmen") ekin += 1.5;
    }
  }
  const D = I.duz; inc *= 1 + (D.malz - 1) * 0.15; inc += [0, 0.3, 0.8, 1.7][D.ev] * scaledCost(g, 10) / 10; unrest -= D.ev * 0.0008; B.ticaret += D.yol * 1.3;
  for (const k in D.is) if (D.is[k].e <= now) { delete D.is[k]; D[k]++; if (k === "saray") { courtFx.pres(g, 6 * D.saray); C.nizam = clamp(C.nizam + 2, 0, 100); } logEv(g, DUZ[k].n(), _t`${DUZ[k].n()}: ${DUZ[k].l[D[k]]()} seviyesine çıktı.`, "olay", ["osm"]); }
  C.imarInc = inc; C.imarEkin = ekin; for (const k in B) B[k] = Math.min(12, B[k]); C.imarB = B;
  if (unrest) courtFx.unrest(g, Math.max(-0.012, unrest));
  // zorla alınan arsanın sahibi bir gün divana gelir
  if (R && I.zor.length && now - I.last >= 4 && Math.random() < 0.22) {
    const z = I.zor.shift(); I.last = now;
    if (g.owner[z.p] === "osm") R.events.push({ court: grievance(g, z) });
  }
}

// ------------------------------------------------------------ ülke çapında imar: evler, saray, malzeme, yollar (imarsayfa.js gösterir)
export const DUZ = {
  ev: { n: () => _t("Evler"), l: [() => _t("Ahşap"), () => _t("Kerpiç"), () => _t("Taş"), () => _t("Konak")], c: [8, 16, 30], mo: [3, 5, 7], fx: { inc: 1, unrest: -1 } },
  saray: { n: () => _t("Saray"), l: [() => _t("Eski saray"), () => _t("Yeni köşkler"), () => _t("Altın kubbe"), () => _t("Cihan sarayı")], c: [12, 24, 45], mo: [4, 6, 9], fx: { pres: 1, nizam: 1 } },
  malz: { n: () => _t("Malzeme"), l: [() => _t("Ahşap"), () => _t("Tuğla"), () => _t("Kesme taş"), () => _t("Mermer")], c: [0, 14, 32], mo: [1, 4, 7], fx: { inc: 1 } },
  yol: { n: () => _t("Yollar"), l: [() => _t("Toprak"), () => _t("Çakıl"), () => _t("Kaldırım"), () => _t("Taş köprülü")], c: [6, 12, 22], mo: [2, 4, 6], fx: { ticaret: 1 } },
};
export const duzCost = (g, k) => { const D = ensureIm(g).duz; return D[k] >= 3 ? 0 : Math.max(1, Math.round(scaledCost(g, DUZ[k].c[D[k]]) * (D.mimar === "tutum" ? 0.8 : 1))); };
export const ayYaz = n => n === 1 ? _t("1 ay") : n + " " + _t("ay");
export const duzMo = (g, k) => { const D = ensureIm(g).duz; return Math.max(1, Math.round(DUZ[k].mo[D[k]] * (D.mimar === "hiz" ? 0.65 : 1))); };
export function duzBasla(g, k) { const D = ensureIm(g).duz, c = duzCost(g, k); if (D[k] >= 3 || D.is[k] || g.c.osm.gold < c) return false; g.c.osm.gold -= c; const n = monthIdx(g); D.is[k] = { s: n, e: n + duzMo(g, k) }; return true; }
// ------------------------------------------------------------ istimlak
const LOOK = {
  sehremini: { full: true, age: 52, skin: "#d6a684", robe: "#5a3a22", trim: "#c9a24a", inner: "#efe4cc", hat: "orfi", beard: "#6a5a4a", beardLen: 0.8 },
  mulk: { full: true, age: 50, skin: "#d2a07a", robe: "#4a5a3a", trim: "#b89a5a", inner: "#ece0c4", hat: "takke", cap: "#e8dcc4", mustache: true, beard: "#8a7a6a", beardLen: 0.7 },
  kadin: { full: true, age: 44, woman: true, skin: "#e8c4a6", hair: "#3a2016", robe: "#5a4a6a", trim: "#c9b07a", inner: "#efe4cc", hat: "yasmak", veil: true },
  mutevelli: { full: true, age: 62, skin: "#d6a684", robe: "#2a4a3a", trim: "#c9a24a", inner: "#efe6d0", hat: "orfi", beard: "#cfcac0", beardLen: 1.0 },
};
EXTRA_LOOKS.sehremini = LOOK.sehremini; WHO_NAME.sehremini = _t("Şehremini");
function ownerWho(pl) {
  const id = "imsahip";
  EXTRA_LOOKS[id] = pl.kind === "vakif" ? LOOK.mutevelli : pl.own % OWNERS.length === 5 ? LOOK.kadin : LOOK.mulk;
  WHO_NAME[id] = pl.kind === "vakif" ? _t("Vakfın mütevellisi") : ownerName(pl);
  return id;
}
const adlK = (g, k, v) => { const A = g.court.adl; if (A && A.k && A.k[k] != null) A.k[k] = clamp(A.k[k] + v, 0, 100); };
const ulemaRel = (g, v) => { const U = g.court.ulema; if (U) U.rel = clamp(U.rel + v, 0, 100); };
function istimlak(g, p, i, id, done) {
  const T = town(p), pl = T.plots[i], cost = kCost(g, id), who = ownerWho(pl), nm = ownerName(pl), vak = pl.kind === "vakif";
    const take = (extra) => { start(g, p, i, id, extra); };
  const sc = {
    bg: "divan", t: vak ? _t("Vakıf arsası") : _t("Başkasının arsası"), who: ["sehremini", who],
    x: (vak ? _t`${PROV[p].name} şehrinde ${kName(id)} için seçilen arsa ${nm} malı. Vakıf malı satılmaz; ancak trampa edilir ya da Şeyhülislam fetva verir.`
      : _t`${PROV[p].name} şehrinde ${kName(id)} için seçilen arsa ${nm} mülkü. Sahibi arsasını vermek istemiyor; dedesinden kalmış.`)
      + "\n\n" + _t("Şehremini kararı bekliyor."),
    adv: [["sehremini", _t("Padişahım, devletin imarı mülkten önce gelir; ama halkın gönlü de bir hazinedir.")],
      [who, vak ? _t("Bu arsanın geliri yetimlere ve mescide gider. Vakfı bozan, vakfedenin duasını da bozar.") : _t("Padişahım, bu toprakta babam, dedem yatar. Çocuklarım nereye gitsin?")]],
    ch: [
      { t: vak ? _t("Vakfa başka bir arsa ver (trampa)") : _t("Rayiç bedelini öde"), cost: Math.max(1, Math.round((K[id].st ? BUILDING[id].cost : K[id].cost) * (vak ? 0.25 : 0.4))), main: true,
        fx: g2 => { adlK(g2, vak ? "ulema" : "reaya", 2); take(0); return vak ? _t("Vakfa şehrin öbür ucunda daha büyük bir arsa verildi. Mütevelli dua ederek çıktı.") : _t`${nm} bedeli saydı, tapuyu teslim etti. Mahallede "padişah hakkı yemez" deniyor.`; } },
      { t: vak ? _t("Şeyhülislamdan fetva iste") : _t("Kadının hükmüne bırak"),
        fx: g2 => {
          const A = g2.court.adl, U = g2.court.ulema, ch = vak ? clamp(0.25 + (U ? U.rel : 50) / 160, 0.2, 0.85) : clamp(0.45 + (A ? A.v : 50) / 300, 0.35, 0.8);
          if (Math.random() < ch) { take(0.15); return vak ? _t("Fetva çıktı: \"Halkın yararı için vakıf yeri değiştirilebilir.\" Vakfa küçük bir bedel ödendi.") : _t("Kadı, devletin yararına hükmetti. Sahibine bedelin bir kısmı ödendi; arsa devletin oldu."); }
          tst(g2, p).pl[i] = { no: monthIdx(g2) + 12 };
          return vak ? _t("Şeyhülislam fetva vermedi: \"Vakfa el uzatılmaz.\" Arsa bir yıl el değmeden kalacak.") : _t`Kadı ${nm} lehine hükmetti. Şer'i hüküm çiğnenmez; arsa bir yıl el değmeden kalacak.`;
        } },
      { t: _t("Fermanla zorla al"),
        fx: g2 => {
          take(0); courtFx.unrest(g2, vak ? 0.02 : 0.012, 6); adlK(g2, vak ? "ulema" : "reaya", vak ? -6 : -4); if (vak) ulemaRel(g2, -6);
          ensureIm(g2).zor.push({ p, nm, vak: vak ? 1 : 0, w: pl.own % OWNERS.length === 5 ? 1 : 0 });
          if (Math.random() < 0.35) return { text: _t("Subaşı ferman okudu. Ama mahalleli arsanın başında toplandı; taşlar elde."), next: crowdScene(g2, p) };
          return vak ? _t("Vakıf arsası ferman ile alındı. Ulema arasında \"padişah vakfa el uzattı\" diye konuşuluyor.") : _t`${nm} arsasından çıkarıldı. Mahallede homurtu var.`;
        } },
      { t: _t("Vazgeç, başka arsa bakılsın"), fx: () => _t("Şehremini defterini kapattı. Arsa sahibinde kaldı.") },
    ],
  };
  showCourt(sc, g, done);
}
function crowdScene(g, p) {
  return {
    bg: "sehir", t: _t("Arsa başında kalabalık"), who: ["sehremini", "yeniceri"],
    x: _t`${PROV[p].name} şehrinde temel kazılacak arsanın başına mahalleli toplandı. İmam öne çıkmış, kadınlar damlardan bağırıyor.`,
    ch: [
      { t: _t("Yeniçeri gönder, kalabalığı dağıt"), fx: g2 => { courtFx.unrest(g2, 0.015, 6); adlK(g2, "reaya", -4); adlK(g2, "asker", 2); return _t("Kalabalık dağıtıldı. İki kişi yaralandı; temel kazıldı, ama mahalle sizi unutmayacak."); } },
      { t: _t("Bir kese ver, gönüllerini al"), cost: 6, main: true, fx: g2 => { adlK(g2, "reaya", 3); courtFx.unrest(g2, -0.006); return _t("Mahallenin imamına kese verildi; mescide halı, çeşmeye lüle. Kalabalık dua ederek dağıldı."); } },
    ],
  };
}
function grievance(g, z) {
  const id = "imsahip";
  EXTRA_LOOKS[id] = z.vak ? LOOK.mutevelli : z.w ? LOOK.kadin : LOOK.mulk; WHO_NAME[id] = z.vak ? _t("Vakfın mütevellisi") : z.nm;
  return {
    bg: "divan", t: _t("Arsası alınanın şikâyeti"), who: [id, "sehremini"],
    x: (z.vak ? _t`${PROV[z.p].name} şehrinde ferman ile alınan vakıf arsasının mütevellisi divana geldi. Elinde vakfiye var.`
      : _t`${PROV[z.p].name} şehrinde arsası zorla alınan ${z.nm} Divan kapısında dilekçe uzatıyor.`) + "\n\n" + _t("Divanda herkes padişahın ne diyeceğini bekliyor."),
    adv: [[id, z.vak ? _t("Vakfın hakkı Allah'ın hakkıdır, padişahım.") : _t("Padişahım, ekmeğim o topraktaydı. Adaletinize sığındım.")]],
    ch: [
      { t: _t("Bedelini iki katıyla öde"), cost: 8, main: true, fx: g2 => { adlK(g2, z.vak ? "ulema" : "reaya", 6); if (z.vak) ulemaRel(g2, 4); courtFx.unrest(g2, -0.006); return _t("Bedel iki katıyla ödendi. Divan kâtipleri bu kararı \"padişah adaleti\" diye deftere geçti."); } },
      { t: _t("Şehremininden hesap sor"), fx: g2 => { adlK(g2, "reaya", 3); adlK(g2, "saray", -3); return _t("Şehremini azarlandı, maaşından kesildi. Halk memnun; kalemiye tedirgin."); } },
      { t: _t("Devletin işi devletindir: reddet"), fx: g2 => { adlK(g2, z.vak ? "ulema" : "reaya", -5); courtFx.unrest(g2, 0.008, 6); return _t("Dilekçe yırtıldı. Kapının önündeki kalabalık sessizce dağıldı; sessizlik daha kötüydü."); } },
    ],
  };
}
// temel at: hazineden öde, inşaat başlasın
function start(g, p, i, id, extra = 0) {
  const cost = kCost(g, id) + Math.round(kCost(g, id) * extra), k = g.c.osm;
  k.gold -= cost;
  const mo = kMo(g, id);
  tst(g, p).pl[i] = { b: id, s: monthIdx(g), e: monthIdx(g) + mo, got: 1 };
  ensureIm(g).n++;
  logEv(g, PROV[p].name + ": " + kName(id), _t`${PROV[p].name} şehrinde ${kName(id)} için temel atıldı.`, "olay", ["osm"]);
}
function canBuild(g, p, i, id) {
  const T = town(p), pl = T.plots[i], S = tst(g, p), cost = kCost(g, id);
  if (g.owner[p] !== "osm") return _t("Burası senin toprağın değil.");
  if (g.siege[p]) return _t("Kuşatma altında imar olmaz.");
  if (K[id].st && (((g.court.bld[p] || {})[id]) || Object.values(S.pl).some(x => x.b === id))) return _t("Bu şehirde zaten var.");
  if (pl.sz < (BUYUK[id] || 1)) return BUYUK[id] === 3 ? _t("Büyük arsa ister") : _t("Orta arsa ister");
  if (ensureIm(g).duz.malz < (MALZ[id] || 0)) return _t("Taş ustalığı ister");
  if (busy(g, p) >= 2) return _t("İki inşaat sürüyor");
  if (g.c.osm.gold < cost * (pl.kind === "miri" || (S.pl[i] && S.pl[i].got) ? 1 : 1.4)) return _t("Hazine yetmiyor");
  return null;
}
function order(g, p, i, id, cb) {
  const T = town(p), pl = T.plots[i], S = tst(g, p), e = canBuild(g, p, i, id);
  if (e) { toast(e); sound("hit"); return; }
  closeModal();
  if (pl.kind === "miri" || (S.pl[i] && S.pl[i].got)) { start(g, p, i, id, 0); sound("coin"); toast(_t("Temel atıldı: ") + kName(id)); cb(); return; }
  istimlak(g, p, i, id, cb);
}

// ============================================================ görünüm: harita ve kasaba
const V = { open: false, g: null, mode: "map", cam: { x: 0, y: 0, z: 1 }, tcam: { x: TW / 2, y: TH / 2, z: 1 }, sel: null, hover: null, p: null, hp: -1, t0: 0, ptr: new Map(), drag: null, pinch: null, tap: null, onClose: null, onChange: null };
// ---- 3B şehir (uc/imar3.js): aynı arsalar, aynı kamera sayıları. Kurulamazsa ya da düşerse 2B resim sürer
const U3 = { s: null, no: "", mod: null, bek: 0 };
const uc3 = () => V.mode === "town" ? U3.s : null;
function uc3Kapat() { if (U3.s) { const s = U3.s; U3.s = null; U3.no = ""; s.birak(); } const d = $("rw-imar"); if (d) d.classList.remove("uc"); }
const uc3Dus = e => { ucHata("imar", e); uc3Kapat(); };
const uc3Iste = () => { if (ucAcik() && !U3.mod && !U3.bek) { U3.bek = performance.now(); ucAl("imar").then(m => { U3.mod = m; }, e => ucHata("imar", e)).finally(() => { U3.bek = 0; }); } };
// dönen: "ciz" 3B çizildi, "bek" iniyor (bulut dursun), "" 2B çizilsin
function uc3Ciz(ctx, w, h, T, P, o, cam, now) {
  if (!ucAcik()) { if (U3.s) uc3Kapat(); return ""; } if (!U3.mod) { uc3Iste(); return U3.bek && now - U3.bek < 6000 && !V.iki ? "bek" : (V.iki = true, ""); } if (V.iki) return "";   // 2B açıldıysa şehirdeyken değişmez, sonraki girişte 3B gelir
  const no = [T.p, o.ay, o.ev, o.yol, o.anit].join("|");
  try { if (U3.no !== no) { uc3Kapat(); U3.s = U3.mod.imar3($("rw-imar"), { T, P, o, kayip: uc3Dus, yavas: ucYavasSoz }); U3.no = no; $("rw-imar").classList.add("uc"); } U3.s.kam(cam.x, cam.y, cam.z); U3.s.ciz(now, ctx, w, h, P, o.hay, o.hayT, V.sec, V.hp, azHareket()); return "ciz"; } catch (e) { uc3Dus(e); return ""; }
}
window.__imr3 = () => U3.s;
const vcam = () => V.mode === "map" ? V.cam : V.tcam;
const dims = () => { const c = $("rwi-cv"), r = c.getBoundingClientRect(); return [r.width, r.height]; };
function ensureDom() {
  if ($("rw-imar")) return;
  const d = document.createElement("div"); d.id = "rw-imar"; d.hidden = true;
  d.innerHTML = `<canvas id="rwi-cv"></canvas>
  <div class="rwi-bar"><div><b id="rwi-t"></b><small id="rwi-s"></small></div><span class="rwi-z"><button type="button" class="b s" data-rwi="zo" aria-label="−">−</button><button type="button" class="b s" data-rwi="zi" aria-label="+">+</button></span><button type="button" class="b s" id="rwi-back" data-rwi="back"></button><span class="rwi-kese"><b id="rwi-k"></b></span></div>
  <div class="rwi-sem" id="rwi-sem" hidden></div>
  <div class="rwi-info" id="rwi-info" hidden></div><div class="rwi-sec" id="rwi-sec" hidden></div>
  <p class="rwi-hint" id="rwi-hint"></p>`;
  $("realm").appendChild(d);
  d.addEventListener("click", e => {
    const b = e.target.closest("[data-rwi]"); if (!b) return;
    const a = b.dataset.rwi;
    if (a === "back") { if (V.mode === "town") toMap(); else closeImar(); }
    else if (a === "zi" || a === "zo") { const [w, h] = dims(); zoomAt(w / 2, h / 2, a === "zi" ? 1.3 : 1 / 1.3); }
    else if (a === "semt") semtGit(b.dataset.s); else if (a === "enter") girSehir(b.dataset.p); else if (a === "seckapa") { sound("click"); kapatSec(); } else if (a === "cekic") cekicVur(V.sec);
  });
  const cv = $("rwi-cv");
  cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); V.ptr.set(e.pointerId, [e.offsetX, e.offsetY]); if (V.ptr.size === 1) V.drag = { x: e.offsetX, y: e.offsetY, moved: 0 }; else if (V.ptr.size === 2) { const [a, b] = [...V.ptr.values()]; V.pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) }; V.drag = null; } });
  cv.addEventListener("pointermove", e => {
    const prev = V.ptr.get(e.pointerId);
    if (!prev) { hoverAt(e.offsetX, e.offsetY); return; }
    V.ptr.set(e.pointerId, [e.offsetX, e.offsetY]);
    if (V.pinch && V.ptr.size === 2) { const [a, b] = [...V.ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); zoomAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, d / (V.pinch.d || d)); V.pinch.d = d; return; }
    if (V.drag) { const c = vcam(), dx = e.offsetX - prev[0], dy = e.offsetY - prev[1]; V.drag.moved += Math.abs(dx) + Math.abs(dy); if (uc3()) { const a = s2w(...prev), b = s2w(e.offsetX, e.offsetY); c.x += a[0] - b[0]; c.y += a[1] - b[1]; } else { c.x -= dx / c.z; c.y -= dy / c.z; } V.hed = null; clampV(); }
  });
  const up = e => {
    const had = V.ptr.has(e.pointerId); V.ptr.delete(e.pointerId);
    if (V.ptr.size < 2) V.pinch = null;
    if (had && V.drag && V.drag.moved < 8 && V.ptr.size === 0) tapAt(e.offsetX, e.offsetY);
    if (V.ptr.size === 0) V.drag = null;
  };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  cv.addEventListener("pointerleave", () => { V.hover = null; V.hp = -1; });
  cv.addEventListener("wheel", e => { e.preventDefault(); zoomAt(e.offsetX, e.offsetY, e.deltaY < 0 ? 1.15 : 1 / 1.15); }, { passive: false });
}
const s2w = (sx, sy) => { const u = uc3(), q = u && u.yer(sx, sy); if (q) return iz(q[0], q[1]); const [w, h] = dims(), c = vcam(); return [(sx - w / 2) / c.z + c.x, (sy - h / 2) / c.z + c.y]; };
function zoomAt(sx, sy, k) {
  const c = vcam(), [wx, wy] = s2w(sx, sy), [w, h] = dims();
  c.z = clamp(c.z * k, minZ(), V.mode === "map" ? 6 : 3); V.hed = null; if (uc3()) { uc3().kam(c.x, c.y, c.z); const [ax, ay] = s2w(sx, sy); c.x += wx - ax; c.y += wy - ay; clampV(); return; }
  c.x = wx - (sx - w / 2) / c.z; c.y = wy - (sy - h / 2) / c.z; clampV();
}
function minZ() { const [w, h] = dims(); return V.mode === "map" ? Math.max(w / WW, h / WH) : Math.max(Math.min(w / TW, h / TH), 0.42); }
function clampV() {
  const c = vcam(), [w, h] = dims(), W0 = V.mode === "map" ? WW : TW, H0 = V.mode === "map" ? WH : TH;
  c.z = Math.max(minZ(), c.z);
  const hw = w / 2 / c.z, hh = h / 2 / c.z;
  c.x = W0 < hw * 2 ? W0 / 2 : clamp(c.x, hw, W0 - hw); c.y = H0 < hh * 2 ? H0 / 2 : clamp(c.y, hh, H0 - hh);
}
const mine = () => ownedBy(V.g, V.g.player);
function cityAt(sx, sy) {
  const c = V.cam, [w, h] = dims(); let best = null, bd = 26;
  for (const p of mine()) { const P = PROV[p], x = (P.x - c.x) * c.z + w / 2, y = (P.y - c.y) * c.z + h / 2, d = Math.hypot(x - sx, y - sy); if (d < bd) { bd = d; best = p; } }
  return best;
}
// yapılar yukarı doğru yükselir: önce dokunulan nokta, sonra biraz altındaki zemin denenir
function plotAt(sx, sy) {
  if (uc3()) return uc3().arsa(sx, sy);
  const [X, Y] = s2w(sx, sy), T = town(V.p); for (const dy of [0, 12, 24, 36]) { const [x, y] = ters(X, Y + dy), i = T.plots.findIndex(pl => x >= pl.x - 3 && x <= pl.x + pl.w + 3 && y >= pl.y - 3 && y <= pl.y + pl.h + 3); if (i >= 0) return i; } return -1;
}
function hoverAt(sx, sy) {
  const cv = $("rwi-cv");
  if (V.mode === "map") { V.hover = cityAt(sx, sy); cv.style.cursor = V.hover ? "pointer" : "grab"; }
  else { V.hp = plotAt(sx, sy); cv.style.cursor = V.hp >= 0 ? "pointer" : "grab"; }
}
function tapAt(sx, sy) {
  const now = performance.now();
  if (V.mode === "map") {
    const p = cityAt(sx, sy);
    if (!p) { V.sel = null; info(); return; }
    const dbl = V.tap && V.tap.p === p && now - V.tap.t < 420;
    V.tap = { p, t: now };
    if (dbl) { girSehir(p); return; }
    V.sel = p; sound("click"); info();
  } else {
    const i = plotAt(sx, sy), s = i >= 0 && tst(V.g, V.p).pl[i]; if (s && s.b && s.e > monthIdx(V.g) && V.sec === i) return cekicVur(i); if (i >= 0) return plotModal(i);
    const [X, Y] = s2w(sx, sy); for (const [x, y, w, h, ad, ses] of MERKEZ) for (const dy of [0, 20, 40]) { const [a, b] = ters(X, Y + dy); if (a > x && a < x + w && b > y && b < y + h) { sound(ses); toast(ad(V.p)); return; } }
    if (V.sec >= 0) kapatSec();
  }
}
function info() {
  const box = $("rwi-info"), g = V.g;
  if (V.mode !== "map" || !V.sel) { box.hidden = true; return; }
  const p = V.sel, P = PROV[p], T = town(p), S = tst(g, p), built = Object.values(S.pl).filter(x => x.b).length;
  box.hidden = false;
  box.innerHTML = `<b>${esc(P.name)}</b><small>${esc(_t("Gelir"))} ${P.inc} · ${esc(_t("Kale"))} ${P.fort} · ${esc(_t("Arsa"))} ${built}/${T.plots.length}${busy(g, p) ? " · " + esc(_t("inşaat sürüyor")) : ""}</small>
  <button type="button" class="b main" data-rwi="enter" data-p="${p}">${esc(_t("Şehre gir"))}</button>`;
}
// semtler: düğme kamerayı o semte kaydırır; aynı düğmeye yeniden basınca sıradaki bekleyen arsaya gider
const SEMT = { in: { n: () => _t("Sur içi"), ic: "kapi" }, out: { n: () => _t("Sur dışı"), ic: "basak" }, sea: { n: () => _t("Rıhtım"), ic: "gemi" } };
const bekler = (g, p, k) => { const S = tst(g, p), now = monthIdx(g); return town(p).plots.map((q, i) => i).filter(i => town(p).plots[i].area === k && !(S.pl[i] && (S.pl[i].b || S.pl[i].no > now))); };
function semtGit(k) {
  const ayni = V.sem === k, T = town(V.p), L = bekler(V.g, V.p, k), H = L.length ? L : T.plots.map((q, i) => i).filter(i => T.plots[i].area === k); V.sem = k; kapatSec(); sound("click"); V.sira = ayni ? (V.sira || 0) + 1 : 0; const [w, h] = dims(), z0 = Math.max(minZ(), Math.min(h / 400, w / 430));
  if (k === "in" && !ayni) V.hed = { x: 545, y: 285, z: z0 * 1.25 }; else if (H.length) { const q = T.plots[H[V.sira % H.length]], [X, Y] = iz(q.x + q.w / 2, q.y + q.h / 2); V.hed = { x: X, y: Y, z: Math.min(3, z0 * (k === "in" ? 2 : 1.7)) }; } setHead();
}
function setHead() {
  const g = V.g; $("rw-imar").classList.toggle("sehir", V.mode === "town"); $("rwi-sem").hidden = V.mode !== "town";
  if (V.mode === "map") {
    $("rwi-t").textContent = _t("İmar Dairesi"); $("rwi-s").textContent = _t`Hazine ${sayi(Math.round(g.c.osm.gold))} · ${mine().length} şehir`.replace(" ·", "\u00a0·");
    $("rwi-back").textContent = _t("Saraya dön"); $("rwi-hint").textContent = _t("Bir kırmızı noktaya çift dokun: şehre in");
  } else {
    const S = tst(g, V.p), T = town(V.p), built = Object.values(S.pl).filter(x => x.b).length;
    void built; const n = bekler(g, V.p, V.sem).length; $("rwi-t").textContent = PROV[V.p].name + " · " + SEMT[V.sem].n(); $("rwi-s").textContent = n ? n === 1 ? _t("1 arsa bekliyor") : _t`${n} arsa bekliyor` : _t("Bütün arsalar dolu"); $("rwi-k").textContent = sayi(Math.round(g.c.osm.gold));
    $("rwi-sem").innerHTML = ["in", "out", ...(T.port ? ["sea"] : [])].map(k => { const m = bekler(g, V.p, k).length; return `<button type="button" class="ins-b${V.sem === k ? " on" : ""}" data-rwi="semt" data-s="${k}" aria-pressed="${V.sem === k}">${simgeSvg(SEMT[k].ic)}<b>${esc(SEMT[k].n())}</b>${m ? `<em>${m}</em>` : ""}</button>`; }).join("");
    $("rwi-back").textContent = _t("Haritaya dön"); $("rwi-hint").textContent = _t("Altın artıya dokun: orası boş arsa");
  }
}
function fitMine() {
  const ps = mine(); if (!ps.length) return;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const p of ps) { const P = PROV[p]; x0 = Math.min(x0, P.x); y0 = Math.min(y0, P.y); x1 = Math.max(x1, P.x); y1 = Math.max(y1, P.y); }
  const [w, h] = dims(); V.cam.x = (x0 + x1) / 2; V.cam.y = (y0 + y1) / 2; V.cam.z = Math.min(w / (x1 - x0 + 160), h / (y1 - y0 + 160));
  // küçük ekranda bütün ülke sığınca şehirler seçilmiyor: payitahtın çevresinden başlanır
  if (V.cam.z < 0.72) { const B = PROV[V.g.owner.istanbul === V.g.player ? "istanbul" : ps[0]]; V.cam.x = B.x; V.cam.y = B.y + 40; V.cam.z = 0.85; }
  clampV();
}
export function openImar(g, o = {}) {
  ensureDom(); V.g = g; V.open = true; V.mode = "map"; V.sel = null; V.gec = null; V.sec = -1; V.hay = null; sahneSil(); V.onClose = o.onClose || null; V.onChange = o.onChange || null; V.t0 = performance.now();
  $("rw-imar").hidden = false; $("rwi-info").hidden = true; kapatSec(); setHead();
  requestAnimationFrame(() => { fitMine(); if (!V.loop) { V.loop = true; requestAnimationFrame(loop); } });
  sound("page");
}
export const imarOpen = () => V.open;
export function closeImar() {
  uc3Kapat(); V.iki = false;  V.open = false; $("rw-imar").hidden = true; terrFor(V.g, null);
  const cb = V.onClose; V.onClose = null; if (cb) cb();
}
// çift dokunuş: harita şehre dalar, bulutlar kapanır, açılınca kasabadasın
function girSehir(p) { if (!p || V.gec) return; V.sel = null; info(); V.gec = { p, t: performance.now(), x: V.cam.x, y: V.cam.y, z: V.cam.z }; sound("yel"); }
function enterTown(p) {
  if (!p) return; V.iki = false; uc3Iste();
  V.mode = "town"; V.p = p; V.sem = "in"; V.sira = 0; V.hp = -1; V.cek = null; V.hed = null; settle(V.g, p); $("rwi-info").hidden = true; kapatSec(); setHead(); V.acT = performance.now();
  const [w, h] = dims(); V.tcam.z = Math.max(minZ(), Math.min(h / 400, w / 430)); V.tcam.x = 545; V.tcam.y = 285 - 24 / V.tcam.z; clampV();
  sound("page");
}
function toMap() { uc3Kapat(); V.iki = false; kapatSec(); V.mode = "map"; setHead(); info(); }
function changed() { setHead(); if (V.onChange) V.onChange(); }

// ---------- arsa paneli: önce arsa anlatılır, sonra yapı seçilir; seçilen yapı arsanın üstünde hayal gibi belirir
const BOY = [null, () => _t("Küçük arsa"), () => _t("Orta arsa"), () => _t("Büyük arsa")];
const FXI = { inc: ["kese", () => _t("gelir")], tarim: ["yem", () => _t("tarım")], ticaret: ["gemi", () => _t("ticaret")], zanaat: ["kazan", () => _t("zanaat")], nizam: ["divan", () => _t("düzen")], pres: ["yildiz", () => _t("şan")], rusvet: ["kalem", () => _t("adalet")], mp: ["kilic", () => _t("asker")], ship: ["gemi", () => _t("gemi")], top: ["mum", () => _t("top")], disiplin: ["kalem", () => _t("disiplin")] };
export const FXC = f => Object.keys(f).map(k => k === "unrest" ? (f[k] < 0 ? ["lale", _t("huzur")] : null) : FXI[k] ? [FXI[k][0], FXI[k][1]()] : null).filter(Boolean).map(([ic, ad]) => `<i>${simgeSvg(ic)}${esc(ad)}</i>`).join("");
const pul = n => `<em class="rwi-pul">${"<u class='on'></u>".repeat(n)}${"<u></u>".repeat(3 - n)}</em>`;
function kapatSec() { V.sec = -1; V.hay = null; const b = $("rwi-sec"); if (b) b.hidden = true; $("rw-imar").classList.remove("sec"); }
function plotModal(i) {
  const g = V.g, p = V.p, T = town(p), pl = T.plots[i]; if (!pl) return; const S = tst(g, p), x = S.pl[i], now = monthIdx(g), b = $("rwi-sec"), ayni = V.sec === i && !b.hidden;
  V.sec = i; if (!ayni) { V.hay = null; sound("pick"); odakla(pl); } b.hidden = false; $("rw-imar").classList.add("sec");
  const kapa = `<button type="button" class="rwi-x" data-rwi="seckapa" aria-label="${esc(_t("Kapat"))}">${simgeSvg("cik")}</button>`, bos = pl.kind === "miri" || (x && x.got);
  if (x && x.b) {
    const left = x.e - now, f = K[x.b].st ? BUILDING[x.b].fx : K[x.b].fx;
    b.innerHTML = `${kapa}<div class="rwi-bas"><img src="${yapiResmi(x.b, evSev(g))}" alt=""><div><b>${esc(kName(x.b))}</b><small>${esc(kInfo(x.b))}</small><p class="rwi-fx">${FXC(f)}</p></div></div>${left > 0 ? `<div class="rwi-is"><span>${simgeSvg("fener")} ${esc(left === 1 ? _t("1 ay kaldı") : _t`${left} ay kaldı`)}</span><i style="--k:${Math.round((1 - left / Math.max(1, x.e - x.s)) * 100)}%"></i></div>${x.yar ? `<small class="rwi-not">${esc(_t("Ustalar elinden geleni yapıyor."))}</small>` : `<button type="button" class="ins-b ins-ana rwi-cek" data-rwi="cekic">${simgeSvg("cekic")}<b>${esc(_t("Ustalara yardım et"))}</b><em>${V.cek && V.cek.i === i ? V.cek.n : 0}/8</em></button>`}` : ""}`;
    return;
  }
  const ad = bos ? _t("Devletin toprağı") : ownerName(pl), acik = x && x.no > now ? _t`Kadı hükmü var: ${x.no - now} ay dokunulmaz.` : bos ? (pl.area === "out" ? _t("Boş tarla. Ekip biçebilirsin.") : pl.area === "sea" ? _t("Boş rıhtım. Tersane kurulur.") : _t("Boş. Hemen temel atabilirsin.")) : pl.kind === "vakif" ? _t("Vakıf malı. Önce takas ya da fetva gerekir.") : _t("Sahibi var. Önce arsayı almalısın.");
  const opts = ORDER[pl.area].filter(id => !(K[id].st && (((g.court.bld[p] || {})[id]) || Object.values(S.pl).some(y => y.b === id)))), kilit = x && x.no > now;
  const L = opts.map(id => ({ id, e: kilit ? _t("Dokunulmaz") : canBuild(g, p, i, id) })).sort((a, c) => (a.e ? 1 : 0) - (c.e ? 1 : 0)); if (V.hay && !opts.includes(V.hay)) V.hay = null;
  const kart = L.map(({ id, e }) => `<button type="button" class="rwi-opt${V.hay === id ? " on" : ""}${e ? " yok" : ""}" data-imb="${id}"${e ? ` aria-disabled="true"` : ""}><img src="${yapiResmi(id, evSev(g))}" alt=""><b>${esc(kName(id))}</b><small>${e ? simgeSvg("kilit") + esc(e) : `<u>${sayi(kCost(g, id))}</u>${simgeSvg("fener")}${esc(ayYaz(kMo(g, id)))}`}</small></button>`).join("");
  const h = V.hay && K[V.hay], he = V.hay && L.find(q => q.id === V.hay).e, fx = h ? `<p class="rwi-fx">${FXC(h.st ? BUILDING[V.hay].fx : h.fx)}</p>` : "", alt = L.length ? `<button type="button" class="ins-b ins-ana rwi-yap"${h ? ` data-imk="${V.hay}"` : ""}${!h || he ? " disabled" : ""}>${simgeSvg("cekic")}<b>${esc(h && he || (bos ? _t("Temel at") : _t("Arsayı iste")))}</b>${h && !he ? `<u>${sayi(kCost(g, V.hay))}</u>` : ""}</button>` : "";
  const kay = b.querySelector(".rwi-opts"), st = kay ? kay.scrollLeft + kay.scrollTop : 0;
  b.innerHTML = `${kapa}<div class="rwi-bas"><span class="rwi-tur ${bos ? "bos" : pl.kind}">${simgeSvg(bos ? "tac" : pl.kind === "vakif" ? "cami" : "kilit")}</span><div><b>${esc(ad)}</b>${fx || `<small>${esc(acik)}</small>`}</div><span class="rwi-boy">${pul(pl.sz)}<small>${esc(pl.area === "out" ? _t("Tarla") : pl.area === "sea" ? _t("Rıhtım") : BOY[pl.sz]())}</small></span></div><div class="rwi-opts">${kart || `<p>${esc(_t("Burada yapılacak bir şey kalmadı."))}</p>`}</div>${alt}`;
  const y2 = b.querySelector(".rwi-opts"); if (ayni && y2) { y2.scrollTop = st; y2.scrollLeft = st; }
  b.querySelectorAll("[data-imb]").forEach(q => q.addEventListener("click", () => { V.hay = V.hay === q.dataset.imb ? null : q.dataset.imb; V.hayT = performance.now(); sound("wood"); plotModal(i); }));
  const k = b.querySelector("[data-imk]"); if (k) k.addEventListener("click", () => { const id = k.dataset.imk; order(g, p, i, id, () => { changed(); if (V.open && V.mode === "town" && V.p === p && S.pl[i] && S.pl[i].b) { V.hay = null; V.toz = { i, t: performance.now() }; if (uc3()) uc3().toz(i); for (let q = 0; q < 4; q++) setTimeout(() => sound(q % 2 ? "wood" : "pick"), q * 170); plotModal(i); } }); });
}
// seçilen arsa panelin örtmediği yere kayar
function odakla(pl) { const [w, h] = dims(), [X, Y] = iz(pl.x + pl.w / 2, pl.y + pl.h / 2), dik = h > w, z = Math.max(V.tcam.z, Math.min(3, Math.max(minZ(), Math.min(h / 400, w / 430)) * 1.7)); V.hed = { x: X, y: Y + h * (dik ? 0.1 : 0.15) / z, z }; if (V.sem !== pl.area) { V.sem = pl.area; setHead(); } }
function cekicVur(i) {
  const g = V.g, x = tst(g, V.p).pl[i], now = monthIdx(g); if (!x || !x.b || x.e <= now) return; V.vur = { i, t: performance.now() }; if (uc3()) uc3().vur(i); sound(Math.random() < 0.5 ? "pick" : "wood"); if (x.yar) return;
  if (!V.cek || V.cek.i !== i || V.cek.p !== V.p) V.cek = { i, p: V.p, n: 0 }; V.cek.n++;
  if (V.cek.n >= 8) { x.yar = 1; x.e = Math.max(now, x.e - 1); V.cek = null; if (x.e <= now) { x.e = now; } sound("alkis"); toast(_t("Ustalar coştu: bir ay kazandın.")); changed(); }
  plotModal(i);
}
function fxText(f) {
  const o = [];
  if (f.inc) o.push(_t("gelir")); if (f.tarim) o.push(_t("tarım")); if (f.ticaret) o.push(_t("ticaret")); if (f.zanaat) o.push(_t("zanaat"));
  if (f.unrest < 0) o.push(_t("huzur")); if (f.nizam) o.push(_t("düzen")); if (f.pres) o.push(_t("şan")); if (f.rusvet) o.push(_t("adalet")); if (f.mp) o.push(_t("asker")); if (f.ship) o.push(_t("gemi")); if (f.top) o.push(_t("top"));
  return "+" + o.join(", +");
}

// ---------- çizim döngüsü
function fit(c) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), r = c.getBoundingClientRect();
  const W = Math.max(1, Math.round(r.width * dpr)), H = Math.max(1, Math.round(r.height * dpr));
  if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
  const ctx = c.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); return [ctx, r.width, r.height];
}
function loop(now) {
  if (!V.open) { V.loop = false; return; }
  requestAnimationFrame(loop);
  const [ctx, w, h] = fit($("rwi-cv")), t = (now - V.t0) / 1000;
  if (V.mode === "map") { const G2 = V.gec; if (G2) { const k = k01((now - G2.t) / 850), e = k * k * (3 - 2 * k), P = PROV[G2.p]; V.cam.z = G2.z + (7 - G2.z) * e * e; V.cam.x = G2.x + (P.x - G2.x) * cik(k); V.cam.y = G2.y + (P.y - G2.y) * cik(k); drawMap(ctx, w, h, t); bulut(ctx, w, h, k01((k - 0.35) / 0.6)); if (k >= 1) { V.cam.z = G2.z; V.cam.x = P.x; V.cam.y = P.y; V.gec = null; clampV(); enterTown(G2.p); } return; } drawMap(ctx, w, h, t); } else drawTown(ctx, w, h, t);
}
function drawMap(ctx, w, h, t) {
  const g = V.g, c = V.cam, terr = terrFor(g, g.player);
  ctx.fillStyle = "#8fa597"; ctx.fillRect(0, 0, w, h);
  ctx.save(); ctx.translate(w / 2, h / 2); ctx.scale(c.z, c.z); ctx.translate(-c.x, -c.y);
  ctx.drawImage(terr, 0, 0); ctx.drawImage(ownEdges(g), 0, 0);
  const now = monthIdx(g), I = ensureIm(g);
  const ad = [];   // şehir adları en sonda, büyük şehirden küçüğe; üst üste binen yazılmaz
  for (const p of mine()) {
    const P = PROV[p], r = (3 + Math.sqrt(P.inc) * 1.1) / Math.sqrt(c.z) * 1.5, sel = V.sel === p, hov = V.hover === p;
    const S = I.p[p], work = S && Object.values(S.pl).some(x => x.b && x.e > now);
    if (sel || hov) { ctx.fillStyle = `rgba(255,220,140,${0.35 + 0.15 * Math.sin(t * 4)})`; ctx.beginPath(); ctx.arc(P.x, P.y, r * 2.2, 0, TAU); ctx.fill(); }
    { const n = (t * 0.5 + P.x * 0.013) % 1; ctx.strokeStyle = `rgba(230,40,30,${0.7 * (1 - n)})`; ctx.lineWidth = 2 / c.z; ctx.beginPath(); ctx.arc(P.x, P.y, r * (1 + n * 1.3), 0, TAU); ctx.stroke(); }
    const kr = ctx.createRadialGradient(P.x - r * 0.35, P.y - r * 0.4, 0, P.x, P.y, r); kr.addColorStop(0, "#ff9a80"); kr.addColorStop(0.35, "#e8281e"); kr.addColorStop(1, "#8a0c0c"); ctx.fillStyle = kr; ctx.strokeStyle = P.cap ? "#ffd860" : "#f3e3c0"; ctx.lineWidth = (P.cap ? 2.4 : 1.4) / c.z;
    ctx.beginPath(); ctx.arc(P.x, P.y, r, 0, TAU); ctx.fill(); ctx.stroke();
    if (work) { ctx.strokeStyle = "#e8b04a"; ctx.lineWidth = 2.2 / c.z; ctx.beginPath(); ctx.arc(P.x, P.y, r * 1.6, t * 2, t * 2 + 4); ctx.stroke(); }
    if (c.z > 0.7 || P.inc >= 8 || sel || hov) ad.push({ P, r, on: sel || hov });
  }
  const fs = Math.max(9, 12 / Math.sqrt(c.z)) / c.z * 1.3, dolu = [];
  ctx.font = `600 ${fs}px Spectral, Georgia, serif`; ctx.textAlign = "center"; ctx.textBaseline = "top";
  ad.sort((a, b) => (b.on ? 1 : 0) - (a.on ? 1 : 0) || b.P.inc - a.P.inc);
  for (const { P, r, on } of ad) {
    const y = P.y + r + 2 / c.z, en = ctx.measureText(P.name).width / 2, k = [P.x - en, y, P.x + en, y + fs];
    if (!on && dolu.some(d => k[0] < d[2] && k[2] > d[0] && k[1] < d[3] && k[3] > d[1])) continue;
    dolu.push(k); ctx.lineWidth = 3 / c.z; ctx.strokeStyle = "rgba(40,20,10,.75)"; ctx.strokeText(P.name, P.x, y); ctx.fillStyle = "#fbf0d4"; ctx.fillText(P.name, P.x, y);
  }
  ctx.restore();
}
// ---------- kasaba: durağan resim (kasaba.js) bir kez çizilir, üstüne canlı katman gelir
const evSev = g => (ensureIm(g).duz || {}).ev || 0;
function durum(g, p) { const S = tst(g, p), now = monthIdx(g), P = {}; for (const i in S.pl) { const x = S.pl[i]; P[i] = { b: x.b, got: x.got, bit: x.b && x.e <= now, k: x.b ? k01(1 - (x.e - now) / Math.max(1, x.e - (x.s == null ? x.e - 1 : x.s))) : 0, vur: V.vur && V.vur.i === +i ? k01(1 - (performance.now() - V.vur.t) / 420) : 0 }; } return P; }
// durağan resim hazır olana kadar bulutlar kapalı durur, sonra açılır
function drawTown(ctx, w, h, t) {
  const g = V.g, p = V.p, T = town(p), P = durum(g, p), c = V.tcam, D = ensureIm(g).duz || {}, now = performance.now(), L = LANDMARK[p], dpr = Math.min(2, window.devicePixelRatio || 1), o = { ay: g.m, ev: D.ev || 0, yol: D.yol || 0, anit: !!L && !(L.from && g.y < L.from), hay: V.sec >= 0 && V.hay && T.plots[V.sec] && !(P[V.sec] || {}).b ? [V.sec, V.hay] : null, hayT: V.hayT || 0 };
  const ac = k01((now - (V.acT || 0)) / 900); if (V.hed) { const k = 0.12; c.x += (V.hed.x - c.x) * k; c.y += (V.hed.y - c.y) * k; const dz = V.hed.z ? V.hed.z - c.z : 0; c.z += dz * k; if (Math.hypot(V.hed.x - c.x, V.hed.y - c.y) < 0.6 && Math.abs(dz) < 0.01) V.hed = null; }
  const z = c.z * (0.72 + 0.28 * cik(ac)); const u3 = uc3Ciz(ctx, w, h, T, P, o, { x: c.x, y: c.y, z }, now); if (u3 === "bek" || (!u3 && !sahneCiz(ctx, w, h, dpr, { x: c.x, y: c.y, z }, T, P, o, t, now, V.sec, V.hp))) { V.acT = now; ctx.fillStyle = "#d8cdb8"; ctx.fillRect(0, 0, w, h); bulut(ctx, w, h, 1); return; }
  if (V.toz && !u3) { const k = (now - V.toz.t) / 900, pl = T.plots[V.toz.i]; if (k >= 1 || !pl) V.toz = null; else { ctx.save(); ctx.translate(w / 2, h / 2); ctx.scale(z, z); ctx.translate(-c.x, -c.y); for (let i = 0; i < 18; i++) { const A = i / 18 * TAU, [X, Y] = iz(pl.x + pl.w / 2 + Math.cos(A) * pl.w * (0.3 + k * 0.5), pl.y + pl.h / 2 + Math.sin(A) * pl.h * (0.3 + k * 0.6)); ctx.fillStyle = `rgba(226,200,150,${0.7 * (1 - k)})`; ctx.beginPath(); ctx.arc(X, Y - k * 16, 4 + k * 9, 0, TAU); ctx.fill(); } ctx.restore(); } }
  const gr = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.5, w / 2, h / 2, Math.max(w, h) * 0.76); gr.addColorStop(0, "rgba(255,190,90,0)"); gr.addColorStop(1, "rgba(50,14,16,.34)"); ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
  if (ac >= 1) etiketler(ctx, w, h, g, T, P, o, c, z, u3 === "ciz");
  if (ac < 1) bulut(ctx, w, h, 1 - cik(ac));
}
// arsanın hâli üstünde kısa bir etikette yazar; sahnenin içine değil üst tuvale çizilir, üst üste binenler yazılmaz
function etiketler(c, w, h, g, T, P, o, cam, z, uc) {
  const now = monthIdx(g), S = tst(g, V.p), L = []; T.plots.forEach((q, i) => { const s = P[i] || {}; if (s.bit || (o.hay && o.hay[0] === i)) return; let p, k; if (uc) { const a = uc3().ust(i); if (!a[2]) return; p = a; k = a[3]; } else { const [X, Y] = iz(q.x + q.w / 2, q.y + q.h / 2); p = [(X - cam.x) * z + w / 2, (Y - cam.y) * z + h / 2]; k = z; }
    const bos = q.kind === "miri" || s.got, n = s.b ? S.pl[i].e - now : 0, m = s.b ? kName(s.b) + " · " + ayYaz(n) : bos ? _t("Boş arsa") : q.kind === "vakif" ? _t("Vakıf malı") : _t("Sahibi var"), on = i === V.sec ? 0 : s.b ? 1 : bos ? 2 : 3; if (on === 3 && z < 1.3) return; L.push({ m, on, x: p[0], y: p[1] + (s.b ? -46 : bos ? -40 : -58) * (uc ? k : Math.max(0.95, k)), r: s.b ? "#f0c860" : bos ? "#cfeabc" : "#f2c4b0", k: s.b ? s.k : -1 }); });
  L.sort((a, b) => a.on - b.on || b.y - a.y); const D = [], alt = V.sec >= 0 ? h - ($("rwi-sec").offsetHeight || 0) - 10 : h - 34; c.save(); c.font = '600 13px "Cormorant Garamond", Georgia, serif'; c.textAlign = "center"; c.textBaseline = "middle";
  for (const q of L) { const b = c.measureText(q.m).width + 18, K = [q.x - b / 2, q.y - 11, q.x + b / 2, q.y + 11]; if (K[0] < 6 || K[2] > w - 6 || K[1] < 64 || K[3] > alt || (w > h && K[0] < 104 && K[1] < 250) || D.some(d => K[0] < d[2] + 4 && K[2] > d[0] - 4 && K[1] < d[3] + 3 && K[3] > d[1] - 3)) continue; D.push(K); c.fillStyle = "rgba(42,8,13,.86)"; c.beginPath(); c.roundRect(K[0], K[1], b, 22, 8); c.fill(); c.strokeStyle = q.on ? "rgba(184,146,58,.75)" : "#ffe2a0"; c.lineWidth = 1.2; c.stroke(); if (q.k >= 0) { c.fillStyle = "rgba(255,236,200,.2)"; c.fillRect(K[0] + 7, K[3] - 4.5, b - 14, 2.5); c.fillStyle = "#f0c860"; c.fillRect(K[0] + 7, K[3] - 4.5, (b - 14) * q.k, 2.5); } c.fillStyle = q.r; c.fillText(q.m, q.x, q.y - (q.k >= 0 ? 1 : 0)); } c.restore();
}
// şehre inerken önü bulut kaplar (k 1: her yer bulut)
function bulut(c, w, h, k) { for (let i = 0; i < 26; i++) { const yon = i % 2 ? 1 : -1, r = Math.max(w, h) * (0.16 + rnd(i) * 0.12), x = w / 2 + yon * (rnd(i + 5) * w * 0.5 + (1 - k) * w * 0.75), y = rnd(i + 11) * h; c.fillStyle = `rgba(${250 - i % 5 * 6},${240 - i % 5 * 8},${224 - i % 5 * 10},${Math.min(1, k * 1.6) * 0.8})`; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } }
const LANDMARK = { istanbul: { n: () => _t("Ayasofya") }, edirne: { from: 1575, n: () => _t("Selimiye Camii") }, bursa: { n: () => _t("Ulu Cami (yirmi kubbe)") }, konya: { n: () => _t("Mevlânâ Dergâhı") }, kudus: { n: () => _t("Kubbetüssahra") }, mekke: { n: () => _t("Kâbe") }, sam: { n: () => _t("Emevî Camii") }, kahire: { n: () => _t("Ezher Camii") } };
const MERKEZ = [[352, 250, 144, 78, p => { const L = LANDMARK[p]; return L && !(L.from && V.g.y < L.from) ? L.n() : _t("Ulu Cami"); }, "chime"], [520, 262, 120, 64, () => _t("Çarşı"), "kalabalik"], [374, 358, 104, 62, () => _t("Kadı konağı"), "page"]];
export const IMAR_TEST = { PROV, V, town, settle, enterTown, plotModal, order, start, K };
