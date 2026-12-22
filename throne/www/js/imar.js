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
import { $, esc, clamp } from "./util.js";
import { modal, closeModal, toast } from "./ui.js";
import { sound } from "./audio.js";

const TAU = Math.PI * 2;
const TW = 1000, TH = 640;   // kasaba tasarım ölçüsü

// ------------------------------------------------------------ yapı listesi
// area: in (sur içi), out (tarla), sea (rıhtım) · st: devletin imar listesindeki yapı
const K = {
  ev: { n: () => _t("Mahalle evleri"), area: "in", cost: 3, mo: 2, fx: { inc: 0.035 }, i: () => _t("Yeni bir mahalle: nüfus artar, avarız vergisi gelir.") },
  dukkan: { n: () => _t("Dükkânlar"), area: "in", cost: 5, mo: 3, fx: { inc: 0.07, zanaat: 0.6 }, i: () => _t("Bir sıra dükkân: esnaf kira öder, zanaat canlanır.") },
  mescid: { n: () => _t("Mahalle mescidi"), area: "in", cost: 4, mo: 3, fx: { unrest: -0.0015 }, i: () => _t("Mahallenin imamı halkı yatıştırır.") },
  cesme: { n: () => _t("Çeşme"), area: "in", cost: 2, mo: 1, fx: { unrest: -0.001, ticaret: 0.2 }, i: () => _t("Mermer çeşme: su başında dua edilir.") },
  hamam: { n: () => _t("Çifte hamam"), area: "in", cost: 6, mo: 4, fx: { inc: 0.05, ticaret: 0.5, unrest: -0.001 }, i: () => _t("Kadınlar ve erkekler kısmı. Hamam kirası vakfa ve hazineye gelir.") },
  cami: { st: 1, area: "in", mo: 8 }, medrese: { st: 1, area: "in", mo: 5 }, imaret: { st: 1, area: "in", mo: 4 },
  kervansaray: { st: 1, area: "in", mo: 4 }, bedesten: { st: 1, area: "in", mo: 6 }, kisla: { st: 1, area: "in", mo: 4 }, tophane: { st: 1, area: "in", mo: 6 },
  tersane: { st: 1, area: "sea", mo: 6 },
  tarla: { n: () => _t("Buğday tarlası"), area: "out", cost: 2, mo: 1, fx: { inc: 0.03, tarim: 0.6 }, i: () => _t("Mîrî toprakta buğday: öşür ve ambar dolar.") },
  bag: { n: () => _t("Bağ"), area: "out", cost: 3, mo: 2, fx: { inc: 0.04, tarim: 0.3, ticaret: 0.2 }, i: () => _t("Üzüm, pekmez ve kuru üzüm: kervanlara yük.") },
  bostan: { n: () => _t("Bostan"), area: "out", cost: 2, mo: 1, fx: { tarim: 0.5, unrest: -0.0005 }, i: () => _t("Sebze bahçesi: çarşıda ucuz sebze.") },
  degirmen: { n: () => _t("Su değirmeni"), area: "out", cost: 4, mo: 2, fx: { tarim: 0.9, inc: 0.02 }, i: () => _t("Köylü buğdayını uzağa taşımaz.") },
};
const kName = id => K[id].st ? BUILDING[id].name : K[id].n();
const kInfo = id => K[id].st ? BUILDING[id].info : K[id].i();
const kCost = (g, id) => K[id].st ? buildCost(g, id) : scaledCost(g, K[id].cost);
const ORDER = { in: ["ev", "dukkan", "mescid", "cesme", "hamam", "cami", "medrese", "imaret", "kervansaray", "bedesten", "kisla", "tophane"], out: ["tarla", "bag", "bostan", "degirmen"], sea: ["tersane"] };

// ------------------------------------------------------------ kasabanın arsaları (şehrin adından türetilir, kayda girmez)
const IN_SLOTS = [[280, 166], [375, 166], [535, 166], [630, 166], [210, 252], [660, 252], [760, 252], [210, 360], [530, 360], [640, 360], [750, 360], [270, 450], [380, 450], [535, 450], [640, 450]];
const OUT_SLOTS = [[30, 420, 140, 90], [30, 530, 150, 92], [200, 566, 150, 66], [650, 566, 150, 66], [820, 530, 150, 92], [830, 420, 140, 90], [30, 160, 130, 96], [840, 160, 130, 96]];
const OWNERS = [() => _t("Hacı Ömer"), () => _t("Kara Yusuf"), () => _t("Rum tüccar Yorgi"), () => _t("Sarraf Salamon"), () => _t("Sipahi Hasan Bey"), () => _t("Dul Fatma Hatun"), () => _t("Debbağ loncası"), () => _t("Ermeni kuyumcu Agop"), () => _t("Molla Mustafa"), () => _t("Kethüda Bayram")];
const VAKIF = [() => _t("Mihrimah Sultan Vakfı"), () => _t("Rüstem Paşa Vakfı"), () => _t("Eski Ulu Cami Vakfı"), () => _t("Zaviye Vakfı")];
const seedOf = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
const rng = s => () => (s = (Math.imul(s, 48271) + 11) % 2147483647) / 2147483647;
const isPort = p => !!GEO.isPort[p];
const TOWN = {};
export function town(p) {
  if (TOWN[p]) return TOWN[p];
  const P = PROV[p], r = rng(seedOf(p) % 2147483646 + 1), plots = [];
  const nIn = clamp(6 + Math.floor(P.inc / 2), 6, IN_SLOTS.length), nOut = clamp(4 + Math.floor(P.inc / 4), 4, OUT_SLOTS.length);
  const order = IN_SLOTS.map((s, i) => [r(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]).slice(0, nIn).sort((a, b) => a - b);
  let dev = 0;
  for (const i of order) {
    const v = r(), kind = v < 0.42 ? "miri" : v < 0.84 ? "mulk" : "vakif"; if (kind === "miri") dev++;
    plots.push({ x: IN_SLOTS[i][0], y: IN_SLOTS[i][1], w: 84, h: 58, area: "in", kind, own: Math.floor(r() * 99) });
  }
  for (let k = 0; dev < 2 && k < plots.length; k++) if (plots[k].kind !== "miri") { plots[k].kind = "miri"; dev++; }
  for (let i = 0; i < nOut; i++) { const s = OUT_SLOTS[i]; plots.push({ x: s[0], y: s[1], w: s[2], h: s[3], area: "out", kind: r() < 0.5 ? "miri" : "mulk", own: Math.floor(r() * 99) }); }
  if (isPort(p)) plots.push({ x: 600, y: 52, w: 150, h: 52, area: "sea", kind: "miri", own: 0 });
  return (TOWN[p] = { p, plots, port: isPort(p), walls: P.fort >= 2, kale: P.fort >= 1, river: !isPort(p) && seedOf(p) % 3 === 0 });
}
const ownerName = pl => pl.kind === "vakif" ? VAKIF[pl.own % VAKIF.length]() : OWNERS[pl.own % OWNERS.length]();

// ------------------------------------------------------------ durum
export function ensureIm(g) {
  const C = g.court; if (!C.im) C.im = { p: {}, zor: [], last: -99, n: 0 };
  return C.im;
}
const tst = (g, p) => { const I = ensureIm(g); return (I.p[p] = I.p[p] || { pl: {} }); };
// devlet listesinde olup arsaya konmamış yapılar (eski kayıtlar, il panelinden yapılanlar) boş bir arsaya yerleşir
function settle(g, p) {
  const T = town(p), S = tst(g, p), have = (g.court.bld || {})[p] || {};
  for (const id in have) {
    if (!K[id] || Object.values(S.pl).some(x => x.b === id)) continue;
    const area = K[id].area;
    let i = T.plots.findIndex((pl, j) => pl.area === area && !S.pl[j] && pl.kind === "miri");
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
        logEv(g, PROV[p].name + ": " + kName(x.b), _t`${PROV[p].name} şehrinde ${kName(x.b)} tamamlandı.`, "olay", ["osm"]);
      }
      if (x.e > now || K[x.b].st) continue;
      const f = K[x.b].fx, out = K[x.b].area === "out", m = out ? hm * (winter && (x.b === "bag" || x.b === "bostan") ? 0.5 : 1) : 1;
      inc += (f.inc || 0) * Math.max(3, PROV[p].inc) * m; unrest += f.unrest || 0;
      for (const k in B) B[k] += (f[k] || 0) * (k === "tarim" ? m : 1);
      if (x.b === "tarla") ekin += 1; else if (x.b === "degirmen") ekin += 1.5;
    }
  }
  C.imarInc = inc; C.imarEkin = ekin; for (const k in B) B[k] = Math.min(12, B[k]); C.imarB = B;
  if (unrest) courtFx.unrest(g, Math.max(-0.012, unrest));
  // zorla alınan arsanın sahibi bir gün divana gelir
  if (R && I.zor.length && now - I.last >= 4 && Math.random() < 0.22) {
    const z = I.zor.shift(); I.last = now;
    if (g.owner[z.p] === "osm") R.events.push({ court: grievance(g, z) });
  }
}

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
    bg: "divan", t: vak ? _t("Vakıf arsası") : _t("İstimlak"), who: ["sehremini", who],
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
          if (Math.random() < ch) { take(0.15); return vak ? _t("Fetva çıktı: \"Maslahat-ı âmme için vakıf istibdal olunur.\" Vakfa küçük bir bedel ödendi.") : _t("Kadı, devletin maslahatına hükmetti. Sahibine bedelin bir kısmı ödendi; arsa devletin oldu."); }
          tst(g2, p).pl[i] = { no: monthIdx(g2) + 12 };
          return vak ? _t("Şeyhülislam fetva vermedi: \"Vakfa el uzatılmaz.\" Arsa bir yıl el değmeden kalacak.") : _t`Kadı ${nm} lehine hükmetti. Şer'i hüküm çiğnenmez; arsa bir yıl el değmeden kalacak.`;
        } },
      { t: _t("Emr-i şerifle zorla al"),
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
      : _t`${PROV[z.p].name} şehrinde arsası zorla alınan ${z.nm} Divan-ı Hümayun kapısında dilekçe uzatıyor.`) + "\n\n" + _t("Divanda herkes padişahın ne diyeceğini bekliyor."),
    adv: [[id, z.vak ? _t("Vakfın hakkı Allah'ın hakkıdır, padişahım.") : _t("Padişahım, ekmeğim o topraktaydı. Adaletinize sığındım.")]],
    ch: [
      { t: _t("Bedelini iki katıyla öde"), cost: 8, main: true, fx: g2 => { adlK(g2, z.vak ? "ulema" : "reaya", 6); if (z.vak) ulemaRel(g2, 4); courtFx.unrest(g2, -0.006); return _t("Bedel iki katıyla ödendi. Divan kâtipleri bu kararı \"adl-i hümayun\" diye deftere geçti."); } },
      { t: _t("Şehremininden hesap sor"), fx: g2 => { adlK(g2, "reaya", 3); adlK(g2, "saray", -3); return _t("Şehremini azarlandı, maaşından kesildi. Halk memnun; kalemiye tedirgin."); } },
      { t: _t("Devletin işi devletindir: reddet"), fx: g2 => { adlK(g2, z.vak ? "ulema" : "reaya", -5); courtFx.unrest(g2, 0.008, 6); return _t("Dilekçe yırtıldı. Kapının önündeki kalabalık sessizce dağıldı; sessizlik daha kötüydü."); } },
    ],
  };
}
// temel at: hazineden öde, inşaat başlasın
function start(g, p, i, id, extra = 0) {
  const cost = kCost(g, id) + Math.round(kCost(g, id) * extra), k = g.c.osm;
  k.gold -= cost;
  const mo = Math.max(1, K[id].mo);
  tst(g, p).pl[i] = { b: id, s: monthIdx(g), e: monthIdx(g) + mo, got: 1 };
  ensureIm(g).n++;
  logEv(g, PROV[p].name + ": " + kName(id), _t`${PROV[p].name} şehrinde ${kName(id)} için temel atıldı.`, "olay", ["osm"]);
}
function canBuild(g, p, i, id) {
  const T = town(p), pl = T.plots[i], S = tst(g, p), cost = kCost(g, id);
  if (g.owner[p] !== "osm") return _t("Burası senin toprağın değil.");
  if (g.siege[p]) return _t("Kuşatma altında imar olmaz.");
  if (K[id].st && (((g.court.bld[p] || {})[id]) || Object.values(S.pl).some(x => x.b === id))) return _t("Bu şehirde zaten var.");
  if (busy(g, p) >= 2) return _t("Bu şehirde aynı anda en çok iki yapı yürür.");
  if (g.c.osm.gold < cost * (pl.kind === "miri" || (S.pl[i] && S.pl[i].got) ? 1 : 1.4)) return _t("Hazine yetmiyor.");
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
const vcam = () => V.mode === "map" ? V.cam : V.tcam;
const dims = () => { const c = $("rwi-cv"), r = c.getBoundingClientRect(); return [r.width, r.height]; };
function ensureDom() {
  if ($("rw-imar")) return;
  const d = document.createElement("div"); d.id = "rw-imar"; d.hidden = true;
  d.innerHTML = `<canvas id="rwi-cv"></canvas>
  <div class="rwi-bar"><div><b id="rwi-t"></b><small id="rwi-s"></small></div><span class="rwi-z"><button type="button" class="b s" data-rwi="zo" aria-label="−">−</button><button type="button" class="b s" data-rwi="zi" aria-label="+">+</button></span><button type="button" class="b s" id="rwi-back" data-rwi="back"></button></div>
  <div class="rwi-info" id="rwi-info" hidden></div>
  <p class="rwi-hint" id="rwi-hint"></p>`;
  $("realm").appendChild(d);
  d.addEventListener("click", e => {
    const b = e.target.closest("[data-rwi]"); if (!b) return;
    const a = b.dataset.rwi;
    if (a === "back") { if (V.mode === "town") toMap(); else closeImar(); }
    else if (a === "zi" || a === "zo") { const [w, h] = dims(); zoomAt(w / 2, h / 2, a === "zi" ? 1.3 : 1 / 1.3); }
    else if (a === "enter") enterTown(b.dataset.p);
  });
  const cv = $("rwi-cv");
  cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); V.ptr.set(e.pointerId, [e.offsetX, e.offsetY]); if (V.ptr.size === 1) V.drag = { x: e.offsetX, y: e.offsetY, moved: 0 }; else if (V.ptr.size === 2) { const [a, b] = [...V.ptr.values()]; V.pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) }; V.drag = null; } });
  cv.addEventListener("pointermove", e => {
    const prev = V.ptr.get(e.pointerId);
    if (!prev) { hoverAt(e.offsetX, e.offsetY); return; }
    V.ptr.set(e.pointerId, [e.offsetX, e.offsetY]);
    if (V.pinch && V.ptr.size === 2) { const [a, b] = [...V.ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); zoomAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, d / (V.pinch.d || d)); V.pinch.d = d; return; }
    if (V.drag) { const c = vcam(), dx = e.offsetX - prev[0], dy = e.offsetY - prev[1]; V.drag.moved += Math.abs(dx) + Math.abs(dy); c.x -= dx / c.z; c.y -= dy / c.z; clampV(); }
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
const s2w = (sx, sy) => { const [w, h] = dims(), c = vcam(); return [(sx - w / 2) / c.z + c.x, (sy - h / 2) / c.z + c.y]; };
function zoomAt(sx, sy, k) {
  const c = vcam(), [wx, wy] = s2w(sx, sy), [w, h] = dims();
  c.z = clamp(c.z * k, minZ(), V.mode === "map" ? 6 : 4);
  c.x = wx - (sx - w / 2) / c.z; c.y = wy - (sy - h / 2) / c.z; clampV();
}
function minZ() { const [w, h] = dims(); return V.mode === "map" ? Math.max(w / WW, h / WH) : Math.min(w / TW, h / TH) * 0.9; }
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
function plotAt(sx, sy) {
  const [x, y] = s2w(sx, sy), T = town(V.p);
  return T.plots.findIndex(pl => x >= pl.x && x <= pl.x + pl.w && y >= pl.y && y <= pl.y + pl.h);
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
    if (dbl) { enterTown(p); return; }
    V.sel = p; sound("click"); info();
  } else {
    const i = plotAt(sx, sy); if (i >= 0) plotModal(i);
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
function setHead() {
  const g = V.g;
  if (V.mode === "map") {
    $("rwi-t").textContent = _t("İmar Dairesi"); $("rwi-s").textContent = _t`Şehremini · ${mine().length} şehir · hazine ${Math.round(g.c.osm.gold)}`;
    $("rwi-back").textContent = _t("Saraya dön"); $("rwi-hint").textContent = _t("Haritayı sürükle, iki parmakla ya da tekerlekle büyüt. Bir şehre çift dokun: kasaba açılır.");
  } else {
    const S = tst(g, V.p), T = town(V.p), built = Object.values(S.pl).filter(x => x.b).length;
    $("rwi-t").textContent = PROV[V.p].name; $("rwi-s").textContent = _t`${built}/${T.plots.length} arsa dolu · hazine ${Math.round(g.c.osm.gold)}`;
    $("rwi-back").textContent = _t("Haritaya dön"); $("rwi-hint").textContent = _t("Bir arsaya dokun. Boş mîrî arsa devletindir; mülk ve vakıf arsası önce istimlak edilir.");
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
  ensureDom(); V.g = g; V.open = true; V.mode = "map"; V.sel = null; V.onClose = o.onClose || null; V.onChange = o.onChange || null; V.t0 = performance.now();
  $("rw-imar").hidden = false; $("rwi-info").hidden = true; setHead();
  requestAnimationFrame(() => { fitMine(); if (!V.loop) { V.loop = true; requestAnimationFrame(loop); } });
  sound("page");
}
export const imarOpen = () => V.open;
export function closeImar() {
  V.open = false; $("rw-imar").hidden = true; terrFor(V.g, null);
  const cb = V.onClose; V.onClose = null; if (cb) cb();
}
function enterTown(p) {
  if (!p) return;
  V.mode = "town"; V.p = p; V.hp = -1; settle(V.g, p); $("rwi-info").hidden = true; setHead();
  const [w, h] = dims(); V.tcam.z = Math.min(w / TW, h / TH) * 0.98; V.tcam.x = TW / 2; V.tcam.y = TH / 2; clampV();
  sound("page");
}
function toMap() { V.mode = "map"; setHead(); info(); }
function changed() { setHead(); if (V.onChange) V.onChange(); }

// ---------- arsa penceresi
function plotModal(i) {
  const g = V.g, p = V.p, T = town(p), pl = T.plots[i], S = tst(g, p), x = S.pl[i], now = monthIdx(g);
  sound("click");
  if (x && x.b) {
    const left = x.e - now;
    modal(kName(x.b), kInfo(x.b) + "\n\n" + (left > 0 ? _t`İnşaat sürüyor: ${left} ay kaldı.` : _t("Yapı tamam; şehre hizmet ediyor.")), [{ text: _t("Tamam"), main: true }]);
    return;
  }
  if (x && x.no > now) { modal(_t("Arsa"), _t`Bu arsa ${ownerName(pl)} malı; kadı hükmüyle bir süre el değmeyecek (${x.no - now} ay).`, [{ text: _t("Tamam"), main: true }]); return; }
  const kind = x && x.got ? _t("Devletin arsası (istimlak edildi)") : pl.kind === "miri" ? (pl.area === "out" ? _t("Mîrî arazi: devletin toprağı") : _t("Mîrî arsa: devletin malı, boş")) : pl.kind === "vakif" ? _t`Vakıf arsası: ${ownerName(pl)}` : _t`Özel mülk: ${ownerName(pl)}`;
  const opts = ORDER[pl.area].filter(id => !(K[id].st && (((g.court.bld[p] || {})[id]) || Object.values(S.pl).some(y => y.b === id))));
  const free = pl.kind === "miri" || (x && x.got);
  const rows = opts.map(id => {
    const c = kCost(g, id), e = canBuild(g, p, i, id), f = K[id].st ? BUILDING[id].fx : K[id].fx;
    return `<button type="button" class="rwi-opt" data-imb="${id}"${e ? ` disabled title="${esc(e)}"` : ""}><b>${esc(kName(id))}</b><small>${c} ${esc(_t("bin altın"))} · ${K[id].mo} ${esc(_t("ay"))} · ${esc(fxText(f))}</small><span>${esc(kInfo(id))}</span></button>`;
  }).join("");
  const Mv = g.court.mev, hk = Mv && Mv.hasat && HASAT[Mv.hasat], hasatLine = pl.area === "out" && hk ? `<p class="rw-tip">${esc(_t`Son harman ${hk.t} geçti: tarlalar bu yıl olağan gelirin %${Math.round(hk.v / 12 * 100)} kadarını veriyor. Tarla ve değirmenler harmanda devlet ambarına da katkı yapar.`)}</p>` : "";
  modal(_t("Arsa") + " · " + PROV[p].name, `<p class="rw-tip">${esc(kind)}${free ? "" : " " + esc(_t("Önce sahibinden alınmalı: bedel, kadı ya da ferman."))}</p>${hasatLine}<div class="rwi-opts">${rows || `<p class="rw-tip">${esc(_t("Burada yapılacak bir şey kalmadı."))}</p>`}</div>`, [{ text: _t("Vazgeç"), small: true }], "", true);
  $("m-body").querySelectorAll("[data-imb]").forEach(b => b.addEventListener("click", () => order(g, p, i, b.dataset.imb, changed)));
}
function fxText(f) {
  const o = [];
  if (f.inc) o.push(_t("gelir")); if (f.tarim) o.push(_t("tarım")); if (f.ticaret) o.push(_t("ticaret")); if (f.zanaat) o.push(_t("zanaat"));
  if (f.unrest < 0) o.push(_t("huzur")); if (f.nizam) o.push(_t("nizam")); if (f.pres) o.push(_t("şan")); if (f.rusvet) o.push(_t("adalet")); if (f.mp) o.push(_t("asker")); if (f.ship) o.push(_t("gemi")); if (f.top) o.push(_t("top"));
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
  if (V.mode === "map") drawMap(ctx, w, h, t); else drawTown(ctx, w, h, t);
}
function drawMap(ctx, w, h, t) {
  const g = V.g, c = V.cam, terr = terrFor(g, g.player);
  ctx.fillStyle = "#8fa597"; ctx.fillRect(0, 0, w, h);
  ctx.save(); ctx.translate(w / 2, h / 2); ctx.scale(c.z, c.z); ctx.translate(-c.x, -c.y);
  ctx.drawImage(terr, 0, 0); ctx.drawImage(ownEdges(g), 0, 0);
  const now = monthIdx(g), I = ensureIm(g);
  const ad = [];   // şehir adları en sonda, büyük şehirden küçüğe; üst üste binen yazılmaz
  for (const p of mine()) {
    const P = PROV[p], r = (3 + Math.sqrt(P.inc) * 1.6) / Math.sqrt(c.z) * 1.6, sel = V.sel === p, hov = V.hover === p;
    const S = I.p[p], work = S && Object.values(S.pl).some(x => x.b && x.e > now);
    if (sel || hov) { ctx.fillStyle = `rgba(255,220,140,${0.35 + 0.15 * Math.sin(t * 4)})`; ctx.beginPath(); ctx.arc(P.x, P.y, r * 2.2, 0, TAU); ctx.fill(); }
    ctx.fillStyle = P.cap ? "#c0392b" : "#7a1f1a"; ctx.strokeStyle = "#f3e3c0"; ctx.lineWidth = 1.5 / c.z;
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
// ---------- kasaba
const roofC = ["#a8452e", "#b3532e", "#8f3a26", "#9c4a30"];
function house(c, x, y, w, h, col) { c.fillStyle = "#e9dcc0"; c.fillRect(x, y + h * 0.35, w, h * 0.65); c.fillStyle = col; c.beginPath(); c.moveTo(x - 2, y + h * 0.38); c.lineTo(x + w / 2, y); c.lineTo(x + w + 2, y + h * 0.38); c.closePath(); c.fill(); c.fillStyle = "#5a3a22"; c.fillRect(x + w * 0.4, y + h * 0.65, w * 0.2, h * 0.35); }
function dome(c, x, y, r, col = "#8796a2") { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.closePath(); c.fill(); c.fillStyle = "#c8a24a"; c.fillRect(x - 0.8, y - r - 5, 1.6, 5); }
function minaret(c, x, y, h) { c.fillStyle = "#eee4cc"; c.fillRect(x - 2.5, y - h, 5, h); c.fillStyle = "#7c8a96"; c.beginPath(); c.moveTo(x - 3.5, y - h); c.lineTo(x, y - h - 12); c.lineTo(x + 3.5, y - h); c.fill(); c.fillStyle = "#d8ccb0"; c.fillRect(x - 4, y - h * 0.7, 8, 2); }
function drawBld(c, id, pl, t) {
  const { x, y, w, h } = pl, cx = x + w / 2, by = y + h - 4;
  if (id === "ev") { for (let k = 0; k < 4; k++) house(c, x + 6 + (k % 2) * 38, y + 4 + Math.floor(k / 2) * 26, 30, 24, roofC[k]); return; }
  if (id === "dukkan") { c.fillStyle = "#e2d4b4"; c.fillRect(x + 4, y + 18, w - 8, h - 24); for (let k = 0; k < 5; k++) { c.fillStyle = k % 2 ? "#b8322a" : "#e8c27a"; c.beginPath(); c.moveTo(x + 6 + k * 15, y + 18); c.lineTo(x + 19 + k * 15, y + 18); c.lineTo(x + 21 + k * 15, y + 28); c.lineTo(x + 4 + k * 15, y + 28); c.fill(); c.fillStyle = "#5a3a22"; c.fillRect(x + 8 + k * 15, y + 32, 9, h - 38); } return; }
  if (id === "mescid") { c.fillStyle = "#eee4cc"; c.fillRect(cx - 20, y + 24, 40, h - 28); dome(c, cx, y + 24, 16); minaret(c, cx + 28, by, 46); return; }
  if (id === "cesme") { c.fillStyle = "#d8ccb0"; c.fillRect(cx - 18, y + 16, 36, 30); c.fillStyle = "#7c8a96"; c.beginPath(); c.moveTo(cx - 22, y + 16); c.lineTo(cx, y + 6); c.lineTo(cx + 22, y + 16); c.fill(); c.fillStyle = "#4a7a9a"; c.fillRect(cx - 10, y + 38, 20, 6); c.strokeStyle = `rgba(160,210,230,${0.6 + 0.3 * Math.sin(t * 6)})`; c.lineWidth = 1.5; c.beginPath(); c.moveTo(cx, y + 30); c.lineTo(cx, y + 38); c.stroke(); return; }
  if (id === "hamam") { c.fillStyle = "#e6dcc4"; c.fillRect(x + 6, y + 22, w - 12, h - 26); dome(c, x + 26, y + 22, 14, "#b9c3c9"); dome(c, x + 56, y + 24, 11, "#b9c3c9"); c.fillStyle = "#fff8d0"; for (let k = 0; k < 6; k++) c.fillRect(x + 18 + (k % 3) * 6, y + 12 + Math.floor(k / 3) * 5, 2, 2); return; }
  if (id === "cami") { c.fillStyle = "#eee4cc"; c.fillRect(x + 10, y + 24, w - 20, h - 28); dome(c, cx, y + 24, 22); dome(c, cx - 26, y + 30, 9); dome(c, cx + 26, y + 30, 9); minaret(c, x + 6, by, 62); minaret(c, x + w - 6, by, 62); return; }
  if (id === "medrese") { c.fillStyle = "#e6dcc4"; c.fillRect(x + 6, y + 14, w - 12, h - 18); c.fillStyle = "#94ab58"; c.fillRect(x + 22, y + 26, w - 44, h - 38); for (let k = 0; k < 6; k++) dome(c, x + 12 + k * 12, y + 14, 5); return; }
  if (id === "imaret") { c.fillStyle = "#e6dcc4"; c.fillRect(x + 8, y + 20, w - 16, h - 24); for (let k = 0; k < 3; k++) dome(c, x + 22 + k * 20, y + 20, 8); c.fillStyle = "#b8a684"; c.fillRect(x + w - 18, y + 4, 6, 18); c.fillStyle = `rgba(220,220,220,${0.5 + 0.2 * Math.sin(t * 2)})`; c.beginPath(); c.arc(x + w - 15, y + 2 - (t * 6 % 10), 4, 0, TAU); c.fill(); return; }
  if (id === "kervansaray") { c.fillStyle = "#d8c49a"; c.fillRect(x + 4, y + 6, w - 8, h - 10); c.fillStyle = "#c7b48a"; c.fillRect(x + 18, y + 18, w - 36, h - 34); c.fillStyle = "#5a3a22"; c.fillRect(cx - 6, by - 14, 12, 14); return; }
  if (id === "bedesten") { c.fillStyle = "#e2d4b4"; c.fillRect(x + 6, y + 18, w - 12, h - 22); for (let k = 0; k < 6; k++) dome(c, x + 16 + (k % 3) * 25, y + 18 + Math.floor(k / 3) * 16, 9); return; }
  if (id === "kisla") { c.fillStyle = "#d8c8a4"; c.fillRect(x + 4, y + 14, w - 8, h - 18); c.fillStyle = "#7c8a96"; c.fillRect(x + 2, y + 10, w - 4, 6); c.fillStyle = "#8a1c14"; c.fillRect(cx, y - 8, 2, 20); c.fillStyle = "#c0392b"; c.fillRect(cx + 2, y - 8, 14, 8); return; }
  if (id === "tophane") { c.fillStyle = "#8a5a44"; c.fillRect(x + 8, y + 20, w - 16, h - 24); c.fillStyle = "#5a3a2c"; c.fillRect(x + w - 22, y, 9, 24); c.fillStyle = `rgba(70,60,55,${0.4 + 0.2 * Math.sin(t * 2)})`; c.beginPath(); c.arc(x + w - 18, y - 4 - (t * 8 % 12), 5, 0, TAU); c.fill(); return; }
  if (id === "tersane") { for (let k = 0; k < 4; k++) { c.fillStyle = "#8a6a44"; c.beginPath(); c.moveTo(x + 6 + k * 35, y + 20); c.lineTo(x + 22 + k * 35, y + 4); c.lineTo(x + 38 + k * 35, y + 20); c.fill(); c.fillStyle = "#2e3a44"; c.fillRect(x + 12 + k * 35, y + 22, 20, h - 26); } return; }
  // tarla türleri
  if (id === "tarla") { for (let k = 0; k < 9; k++) { c.fillStyle = k % 2 ? "#d8b24a" : "#c99a36"; c.fillRect(x + 4, y + 4 + k * (h - 8) / 9, w - 8, (h - 8) / 9); } return; }
  if (id === "bag") { c.fillStyle = "#9aa858"; c.fillRect(x + 4, y + 4, w - 8, h - 8); for (let r = 0; r < 5; r++) for (let k = 0; k < 10; k++) { c.fillStyle = "#5a2a4a"; c.beginPath(); c.arc(x + 12 + k * (w - 24) / 9, y + 12 + r * (h - 24) / 4, 2.4, 0, TAU); c.fill(); } return; }
  if (id === "bostan") { for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) { c.fillStyle = (r + k) % 2 ? "#5f8d3e" : "#7cae54"; c.fillRect(x + 6 + k * (w - 12) / 4, y + 6 + r * (h - 12) / 3, (w - 12) / 4 - 3, (h - 12) / 3 - 3); } return; }
  if (id === "degirmen") { c.fillStyle = "#4a7a9a"; c.fillRect(x, y + h * 0.6, w, h * 0.18); house(c, cx - 24, y + 10, 40, 34, "#7a5a3a"); c.save(); c.translate(cx + 26, y + h * 0.6); c.rotate(t * 1.2); c.strokeStyle = "#5a3a22"; c.lineWidth = 2.5; for (let k = 0; k < 6; k++) { c.rotate(TAU / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(14, 0); c.stroke(); } c.restore(); }
}
function scaffold(c, pl, k, t) {
  const { x, y, w, h } = pl, hh = (h - 10) * Math.max(0.2, k);
  c.fillStyle = "#cdb994"; c.fillRect(x + 8, y + h - 6 - hh, w - 16, hh);
  c.strokeStyle = "#7a5a32"; c.lineWidth = 1.4;
  for (let i = 0; i <= 4; i++) { const xx = x + 8 + i * (w - 16) / 4; c.beginPath(); c.moveTo(xx, y + h - 4); c.lineTo(xx, y + 6); c.stroke(); }
  for (let j = 0; j < 4; j++) { const yy = y + h - 6 - j * (h - 12) / 3; c.beginPath(); c.moveTo(x + 8, yy); c.lineTo(x + w - 8, yy); c.stroke(); }
  c.fillStyle = "#e8b04a"; c.fillRect(x + 6, y + h - 4, (w - 12) * k, 3);
  const bob = Math.sin(t * 3 + x) * 2; c.fillStyle = "#6a4a2a"; c.beginPath(); c.arc(x + w * 0.3, y + 8 + bob, 3, 0, TAU); c.fill();
}
function drawTown(ctx, w, h, t) {
  const g = V.g, p = V.p, T = town(p), S = tst(g, p), now = monthIdx(g), c = V.tcam;
  const winter = g.m === 11 || g.m <= 1, grass = winter ? "#e6e9e4" : g.m >= 8 && g.m <= 10 ? "#b6a35c" : "#9fb46a";
  ctx.fillStyle = winter ? "#d4d8d0" : g.m >= 8 && g.m <= 10 ? "#a8955a" : "#8da25c"; ctx.fillRect(0, 0, w, h);
  ctx.save(); ctx.translate(w / 2, h / 2); ctx.scale(c.z, c.z); ctx.translate(-c.x, -c.y);
  const x = ctx;
  x.fillStyle = grass; x.fillRect(0, 0, TW, TH);
  // deniz ve rıhtım
  if (T.port) { const sg = x.createLinearGradient(0, 0, 0, 110); sg.addColorStop(0, "#3f7894"); sg.addColorStop(1, "#4f8fa6"); x.fillStyle = sg; x.fillRect(0, 0, TW, 108); x.fillStyle = "#cdb994"; x.fillRect(0, 104, TW, 8); x.strokeStyle = "rgba(255,255,255,.3)"; x.lineWidth = 1.5; for (let i = 0; i < 10; i++) { const xx = (i * 113 + t * 12) % TW, yy = 16 + (i % 4) * 22; x.beginPath(); x.moveTo(xx, yy); x.lineTo(xx + 26, yy); x.stroke(); } }
  if (T.river) { x.strokeStyle = "#5a8aa6"; x.lineWidth = 18; x.lineCap = "round"; x.beginPath(); x.moveTo(-10, 120); x.quadraticCurveTo(260, 180, 170, 330); x.quadraticCurveTo(80, 520, 220, 650); x.stroke(); }
  // ağaçlar ve servi
  { const r = rng(seedOf(p + "a") % 2147483646 + 1); for (let i = 0; i < 46; i++) { const tx = r() * TW, ty = (T.port ? 120 : 10) + r() * (TH - (T.port ? 130 : 20)); if (T.plots.some(pl => tx > pl.x - 8 && tx < pl.x + pl.w + 8 && ty > pl.y - 8 && ty < pl.y + pl.h + 12) || (Math.abs(tx - 500) < 150 && Math.abs(ty - 340) < 90) || Math.abs(tx - 500) < 14 || Math.abs(ty - 340) < 14) continue; if (i % 3) { x.fillStyle = winter ? "#7a8a80" : "#5f8d3e"; x.beginPath(); x.arc(tx, ty, 7 + r() * 4, 0, TAU); x.fill(); } else { x.fillStyle = winter ? "#4f6555" : "#2f5236"; x.beginPath(); x.ellipse(tx, ty, 3.5, 11, 0, 0, TAU); x.fill(); } } }
  // yollar
  x.strokeStyle = winter ? "#cfc9bc" : "#cdb48a"; x.lineWidth = 16; x.lineCap = "butt";
  x.beginPath(); x.moveTo(60, 340); x.lineTo(940, 340); x.moveTo(500, T.port ? 112 : 40); x.lineTo(500, 640); x.stroke();
  // sur ya da çit
  if (T.walls) { x.strokeStyle = "#a89470"; x.lineWidth = 12; x.beginPath(); x.ellipse(500, 340, 372, 236, 0, 0, TAU); x.stroke(); x.strokeStyle = "#cdb994"; x.lineWidth = 7; x.stroke(); for (let k = 0; k < 14; k++) { const a = k * TAU / 14, tx = 500 + Math.cos(a) * 372, ty = 340 + Math.sin(a) * 236; x.fillStyle = "#a89470"; x.fillRect(tx - 9, ty - 12, 18, 18); x.fillStyle = "#7c8a96"; x.beginPath(); x.moveTo(tx - 11, ty - 12); x.lineTo(tx, ty - 22); x.lineTo(tx + 11, ty - 12); x.fill(); } }
  else { x.strokeStyle = "rgba(110,80,40,.45)"; x.lineWidth = 3; x.setLineDash([8, 6]); x.beginPath(); x.ellipse(500, 340, 372, 236, 0, 0, TAU); x.stroke(); x.setLineDash([]); }
  if (T.kale) { const kx = 150, ky = T.port ? 150 : 110; x.fillStyle = "#b8a684"; x.fillRect(kx - 40, ky - 10, 80, 46); for (const dx of [-40, 30]) { x.fillStyle = "#a89470"; x.fillRect(kx + dx, ky - 26, 14, 62); } x.fillStyle = "#8a1c14"; x.fillRect(kx, ky - 40, 2, 30); x.fillStyle = "#c0392b"; x.fillRect(kx + 2, ky - 40, 16, 10); }
  // çarşı, ulu cami, kadı konağı
  x.fillStyle = "#e2d4b4"; x.fillRect(520, 262, 120, 64); for (let k = 0; k < 4; k++) dome(x, 535 + k * 30, 262, 10); lbl(x, _t("Çarşı"), 580, 300, c);
  if (!landmark(x, p, g, t, c)) { x.fillStyle = "#eee4cc"; x.fillRect(368, 262, 112, 62); dome(x, 424, 262, 22); minaret(x, 372, 324, 64); lbl(x, _t("Ulu Cami"), 424, 300, c); }
  house(x, 380, 362, 90, 56, "#7a5a3a"); lbl(x, _t("Kadı konağı"), 425, 410, c);
  // arsalar
  T.plots.forEach((pl, i) => {
    const s = S.pl[i], hov = V.hp === i;
    if (pl.area === "out" && !(s && s.b)) { x.fillStyle = winter ? "#dcdcd2" : "#b8b070"; x.fillRect(pl.x, pl.y, pl.w, pl.h); }
    if (s && s.b) {
      if (s.e > now) scaffold(x, pl, 1 - (s.e - now) / Math.max(1, s.e - (s.s || s.e - 1)), t);
      else drawBld(x, s.b, pl, t);
    } else if (pl.kind === "mulk" && !(s && s.got)) {
      if (pl.area === "in") { house(x, pl.x + 8, pl.y + 10, 32, 30, "#8a6a4a"); house(x, pl.x + 46, pl.y + 18, 28, 26, "#8a6a4a"); }
      else { for (let k = 0; k < 6; k++) { x.fillStyle = k % 2 ? "#a89a50" : "#98904a"; x.fillRect(pl.x + 4, pl.y + 4 + k * (pl.h - 8) / 6, pl.w - 8, (pl.h - 8) / 6); } }
    } else if (pl.kind === "vakif" && !(s && s.got)) {
      x.fillStyle = "#7cae54"; x.fillRect(pl.x + 6, pl.y + 6, pl.w - 12, pl.h - 12); x.fillStyle = "#e6dcc4"; x.fillRect(pl.x + pl.w / 2 - 10, pl.y + 18, 20, 20); dome(x, pl.x + pl.w / 2, pl.y + 18, 9, "#5f8d3e");
    } else {
      x.fillStyle = "rgba(150,110,60,.35)"; x.fillRect(pl.x + 4, pl.y + 4, pl.w - 8, pl.h - 8);
      for (const [dx, dy] of [[4, 4], [pl.w - 4, 4], [4, pl.h - 4], [pl.w - 4, pl.h - 4]]) { x.fillStyle = "#6a4a2a"; x.fillRect(pl.x + dx - 1.5, pl.y + dy - 6, 3, 8); x.fillStyle = "#c0392b"; x.fillRect(pl.x + dx + 1.5, pl.y + dy - 6, 5, 3); }
    }
    const col = s && s.b ? "rgba(232,194,122,.0)" : pl.kind === "miri" || (s && s.got) ? "rgba(255,240,190,.9)" : pl.kind === "vakif" ? "rgba(120,200,140,.9)" : "rgba(230,140,110,.9)";
    x.strokeStyle = hov ? "#ffe08a" : col; x.lineWidth = hov ? 3 : 1.6; x.setLineDash(s && s.b ? [] : [6, 4]); x.strokeRect(pl.x, pl.y, pl.w, pl.h); x.setLineDash([]);
    if (s && s.no > now) { x.fillStyle = "rgba(40,20,10,.45)"; x.fillRect(pl.x, pl.y, pl.w, pl.h); }
    if (hov) { const tx = s && s.b ? kName(s.b) : pl.kind === "miri" || (s && s.got) ? _t("Boş arsa") : ownerName(pl); lbl(x, tx, pl.x + pl.w / 2, pl.y - 4, c, true); }
  });
  // halk
  for (let i = 0; i < 10; i++) { const k = (t * 0.04 + i * 0.1) % 1, along = i % 2, px = along ? 70 + k * 860 : 500 + Math.sin(i) * 4, py = along ? 334 + (i % 3) * 4 : (T.port ? 120 : 50) + k * 580; x.fillStyle = ["#7a6a4a", "#2a4a7a", "#8a3a2a", "#4a5a3a"][i % 4]; x.fillRect(px - 2, py - 7, 4, 7); x.fillStyle = "#efe6d0"; x.beginPath(); x.arc(px, py - 9, 2.4, 0, TAU); x.fill(); }
  ctx.restore();
  // açıklama
  ctx.font = "12px system-ui, sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  const L = [["rgba(255,240,190,.9)", _t("Mîrî arsa")], ["rgba(230,140,110,.9)", _t("Özel mülk")], ["rgba(120,200,140,.9)", _t("Vakıf")]];
  L.forEach(([col, n], i) => { const y = h - 70 + i * 18; ctx.fillStyle = "rgba(20,8,6,.7)"; ctx.fillRect(10, y - 8, 118, 16); ctx.strokeStyle = col; ctx.setLineDash([4, 3]); ctx.strokeRect(16, y - 5, 16, 10); ctx.setLineDash([]); ctx.fillStyle = "#f3e3c0"; ctx.fillText(n, 38, y); });
}
// büyük şehirlerin kendi yapısı: Ulu Cami'nin yerinde durur (0.88)
const LANDMARK = {
  istanbul: { n: () => _t("Ayasofya"), d: x => { x.fillStyle = "#dba88c"; x.fillRect(362, 266, 124, 58); dome(x, 424, 266, 30, "#8a96a0"); dome(x, 384, 272, 12, "#8a96a0"); dome(x, 464, 272, 12, "#8a96a0"); for (const mx of [356, 492]) minaret(x, mx, 324, 70); for (const mx of [366, 482]) minaret(x, mx, 324, 58); } },
  edirne: { from: 1575, n: () => _t("Selimiye Camii"), d: x => { x.fillStyle = "#eee4cc"; x.fillRect(366, 268, 116, 56); dome(x, 424, 268, 34); for (const mx of [358, 368, 480, 490]) minaret(x, mx, 324, 86); } },
  bursa: { n: () => _t("Ulu Cami (yirmi kubbe)"), d: x => { x.fillStyle = "#eee4cc"; x.fillRect(362, 256, 124, 68); for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) dome(x, 375 + k * 24.5, 262 + r * 15, 8.5); minaret(x, 356, 324, 66); minaret(x, 492, 324, 66); } },
  konya: { n: () => _t("Mevlânâ Dergâhı"), d: (x, t) => { x.fillStyle = "#eee4cc"; x.fillRect(368, 278, 112, 46); x.fillStyle = "#3f9a7a"; x.fillRect(414, 246, 20, 32); x.beginPath(); x.moveTo(410, 246); x.lineTo(424, 214); x.lineTo(438, 246); x.closePath(); x.fill(); x.strokeStyle = "#2f7a5e"; x.lineWidth = 1.5; for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(417 + k * 5, 278); x.lineTo(417 + k * 5, 246); x.stroke(); } dome(x, 388, 278, 10); dome(x, 460, 278, 10); minaret(x, 472, 324, 52); } },
  kudus: { n: () => _t("Kubbetüssahra"), d: x => { x.fillStyle = "#d8cfbe"; x.fillRect(352, 300, 144, 24); x.fillStyle = "#2f6fa8"; x.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 8; x.lineTo(424 + Math.cos(a) * 40, 290 + Math.sin(a) * 18); } x.closePath(); x.fill(); x.fillRect(392, 270, 64, 22); dome(x, 424, 270, 22, "#e0b33a"); } },
  mekke: { n: () => _t("Kâbe ve Mescid-i Haram"), d: x => { x.fillStyle = "#e9e0cc"; x.fillRect(350, 250, 148, 76); x.fillStyle = "#cfc4ac"; for (let k = 0; k < 10; k++) { dome(x, 358 + k * 14.5, 256, 6); dome(x, 358 + k * 14.5, 322, 6); } x.fillStyle = "#1a1a1a"; x.fillRect(410, 276, 28, 28); x.fillStyle = "#c9a24a"; x.fillRect(410, 283, 28, 3); for (const [mx, my] of [[346, 326], [502, 326], [346, 252], [502, 252], [380, 252], [468, 252]]) minaret(x, mx, my, 50); } },
  sam: { n: () => _t("Emevî Camii"), d: x => { x.fillStyle = "#e6dcc4"; x.fillRect(346, 276, 156, 48); x.fillStyle = "#d4c8ac"; x.fillRect(408, 258, 32, 20); dome(x, 424, 258, 16); for (const mx of [350, 424, 498]) minaret(x, mx, mx === 424 ? 258 : 324, 58); } },
  kahire: { n: () => _t("Ezher Camii"), d: x => { x.fillStyle = "#e2d2b0"; x.fillRect(366, 266, 116, 58); dome(x, 424, 266, 18); for (const mx of [372, 400, 476]) minaret(x, mx, 324, 60); x.save(); x.globalAlpha = 0.9; x.fillStyle = "#d8bc7a"; for (const [px, ps] of [[930, 46], [978, 34]]) { x.beginPath(); x.moveTo(px - ps, 630); x.lineTo(px, 630 - ps * 1.1); x.lineTo(px + ps, 630); x.closePath(); x.fill(); } x.restore(); } },
};
function landmark(x, p, g, t, c) {
  const L = LANDMARK[p]; if (!L || (L.from && g.y < L.from)) return false;
  L.d(x, t); lbl(x, L.n(), 424, 300, c); return true;
}
function lbl(x, s, cx, cy, c, hi) {
  const fs = Math.max(10, 13 / Math.sqrt(c.z)) / c.z * 1.2;
  x.font = `600 ${fs}px Spectral, Georgia, serif`; x.textAlign = "center"; x.textBaseline = "bottom";
  const tw = x.measureText(s).width + 10 / c.z;
  x.fillStyle = hi ? "rgba(120,30,20,.92)" : "rgba(26,6,10,.66)"; x.fillRect(cx - tw / 2, cy - fs - 4 / c.z, tw, fs + 4 / c.z);
  x.fillStyle = "#f3e3c0"; x.fillText(s, cx, cy - 1 / c.z);
}
export const IMAR_TEST = { V, town, settle, enterTown, plotModal, order, start, K };
