// Saltanat ahdi, kurumlar ve yıllık bilanço (0.99.0). Kerem Kaya'nın 100 fikrinden 90, 95, 98 ve 100.
//  Cülustan iki ay sonra devletin hâlinden üç büyük hedef çıkar; padişah birini bırakıp ikisine ahdeder
//   (ya da üçüne birden: hepsi tutulursa şan büyük, biri bile tutulmazsa ağır). Tutulan ahit hemen kayda geçer.
//  Beş kurum her an ölçülür: adalet, hazine, taşra, ocak, veraset. Ayakta, sarsıldı ya da çöktü.
//   Saltanat sonunda kurumların hâli ve ahitler son sözün içinde anlatılır.
//  Her ocak ayında geçen yılın bilançosu: en çok değişen üç kalem ve muhtemel sebepleri.
// Durum G.court.ahd içinde; aylık işler ahdMonth, kart ahdHtml, son söz ahdEpilogue.
import { kis } from "./meclikis.js";
import { _t } from "./i18n.js";
import { monthIdx, logEv, ownedBy, fleetTotal, armyTotal, income } from "./realm.js";
import { courtFx as fx, scaledCost } from "./court.js";
import { esc, clamp, sayi } from "./util.js";

const pick = a => a[Math.floor(Math.random() * a.length)];

// ---------- ölçüler
function measure(g) {
  const C = g.court, k = g.c.osm, E = C.ey, H = C.harem;
  const eys = E ? Object.values(E.e) : [];
  return {
    gold: Math.round(k.gold), cities: ownedBy(g, "osm").length, adl: C.adl ? Math.round(C.adl.v) : 50, niz: Math.round(C.nizam), dis: Math.round(C.disiplin),
    cel: C.cel ? Math.round(C.cel.g) : 0, proj: C.pad ? Object.keys(C.pad.done || {}).length : 0, fleet: fleetTotal(g, "osm"), army: armyTotal(g, "osm"),
    pres: Math.round(k.pres), unr: Math.round((k.unrest || 0) * 100), debt: Math.round(C.debt || 0),
    duz: eys.length ? Math.round(eys.reduce((t, x) => t + x.k.duz, 0) / eys.length) : 50, eyN: eys.length,
    age: g.y - ((k.ruler || [])[1] || g.y - 30), sons: H && H.kids ? H.kids.filter(x => x.alive && x.g === "e").length : 0, moral: C.ocak ? Math.round(C.ocak.moral) : 60,
  };
}

// ---------- ahit türleri: hedefi başlangıç ölçüsünden türetilir
const GOALS = {
  hazine: { ic: "💰", need: (b, g) => b.gold < income(g, "osm") * 6 ? 14 : 4, mk: (b, g) => Math.max(Math.round(b.gold * 1.8), b.gold + scaledCost(g, 60)), t: v => _t`Hazinede en az ${v} bin altın olsun`, ok: (m, v) => m.gold >= v, cur: m => m.gold },
  fetih: { ic: "🏰", need: () => 9, mk: b => b.cities + 3, t: v => _t`Devlete üç şehir kat (${v} şehir)`, ok: (m, v) => m.cities >= v, cur: m => m.cities },
  adalet: { ic: "⚖", need: b => 70 - b.adl, mk: b => clamp(Math.max(70, b.adl + 12), 0, 90), t: v => _t`Adalet en az ${v} olsun`, ok: (m, v) => m.adl >= v, cur: m => m.adl },
  nizam: { ic: "📜", need: b => 70 - b.niz, mk: b => clamp(Math.max(70, b.niz + 10), 0, 90), t: v => _t`Devlet nizamı en az ${v} olsun`, ok: (m, v) => m.niz >= v, cur: m => m.niz },
  ocak: { ic: "🛡", need: b => 72 - b.dis, mk: b => clamp(Math.max(72, b.dis + 10), 0, 92), t: v => _t`Ocağın disiplini en az ${v} olsun`, ok: (m, v) => m.dis >= v, cur: m => m.dis },
  celali: { ic: "🔥", need: b => b.cel >= 15 ? b.cel : -99, mk: () => 3, t: () => _t("Anadolu'yu celalilerden temizle"), ok: (m, v) => m.cel <= v, cur: m => m.cel },
  imar: { ic: "🕌", need: () => 7, mk: b => b.proj + 2, t: () => _t("Hassa Mimarları'na iki büyük eser yaptır"), ok: (m, v) => m.proj >= v, cur: m => m.proj },
  donanma: { ic: "⚓", need: b => b.fleet < 120 ? 9 : 3, mk: b => Math.round(b.fleet * 1.4 + 10), t: v => _t`Donanma en az ${v} gemi olsun`, ok: (m, v) => m.fleet >= v, cur: m => m.fleet },
  tasra: { ic: "🗺", need: b => b.eyN >= 3 ? 68 - b.duz : -99, mk: () => 68, t: v => _t`Eyaletlerin düzeni en az ${v} olsun`, ok: (m, v) => m.duz >= v, cur: m => m.duz },
  san: { ic: "⭐", need: () => 5, mk: b => b.pres + 40, t: v => _t`Şan en az ${v} olsun`, ok: (m, v) => m.pres >= v, cur: m => m.pres },
};

export function ensureAhd(g) {
  const C = g.court; if (!C) return null;
  if (!C.ahd) C.ahd = { culus: null, goals: [], drop: null, all: 0, offered: null, yr: null, last: null };
  return C.ahd;
}

function offerScene(g) {
  const A = g.court.ahd, b = measure(g);
  const L = Object.keys(GOALS).map(id => [id, GOALS[id].need(b, g) + Math.random() * 10]).filter(x => x[1] > -50).sort((x, y) => y[1] - x[1]).slice(0, 3).map(x => x[0]);
  const G3 = L.map(id => ({ id, v: GOALS[id].mk(b, g), ok: 0, at: null }));
  const set = (keep, all) => g => { A.culus = g.court.culus; A.goals = G3.filter(x => keep.includes(x.id)); A.drop = all ? null : G3.find(x => !keep.includes(x.id)); A.all = all ? 1 : 0; A.base = b;
    logEv(g, _t("Saltanat ahdi"), A.goals.map(x => GOALS[x.id].t(x.v)).join(" · "), "hukumdar", ["osm"]);
    return all ? _t("Üç ahdi birden ettin. Divan sustu; kimse bunun kolay olacağını sanmıyor. Tutarsan adın büyür; tutamazsan dillere düşer.") : _t("Ahdin Kubbealtı'nda okundu ve deftere yazıldı. Bıraktığın dileği kimse anmayacak; ama tarih yazanlar her şeyi kaydeder."); };
  return { bg: "divan", t: _t("Saltanat ahdi"), ...kis(g, "ahit"),
    x: _t("Cülus bahşişleri dağıtıldı, kılıç kuşanıldı. Divan'ın ilk büyük toplantısında sadrazam, ulema ve ağalar padişahtan bir ahit bekliyor. Devletin hâline bakıp üç dilek dile getirdiler:") + " " + G3.map((x, i) => `${i + 1}) ${GOALS[x.id].ic} ${GOALS[x.id].t(x.v)}`).join(" ") + " " + _t("Hepsine birden yetişmek zor. Birini bırakıp ikisine ahdedebilirsin."),
    ch: [
      ...G3.map((x, i) => ({ t: _t`Bırak: ${GOALS[x.id].t(x.v)}`, main: i === 2, fx: set(G3.filter(y => y !== x).map(y => y.id), false) })),
      { t: _t("Üçüne birden ahdet"), fx: set(G3.map(y => y.id), true) },
    ] };
}

// ---------- kurumlar: 2 ayakta, 1 sarsıldı, 0 çöktü
export const KURUM = {
  adalet: { ic: "⚖", t: () => _t("Adalet"), v: m => m.adl },
  hazine: { ic: "💰", t: () => _t("Hazine"), v: (m, g) => clamp(50 + (m.gold > 0 ? Math.min(40, m.gold / Math.max(1, income(g, "osm")) * 5) : -40) - Math.min(40, m.debt / Math.max(1, income(g, "osm")) * 8), 0, 100) },
  tasra: { ic: "🗺", t: () => _t("Taşra"), v: m => clamp(m.duz - m.cel * 0.6, 0, 100) },
  ocak: { ic: "🛡", t: () => _t("Yeniçeri"), v: m => Math.round((m.dis + m.moral) / 2) },
  veraset: { ic: "👑", t: () => _t("Veraset"), v: m => m.sons >= 3 ? 80 : m.sons === 2 ? 65 : m.sons === 1 ? 42 : m.age < 32 ? 38 : 12 },
};
export const kurumState = v => v >= 55 ? 2 : v >= 30 ? 1 : 0;
export const kurumWord = s => [_t("çöktü"), _t("sarsıldı"), _t("ayakta")][s];
export function kurumlar(g) { const m = measure(g); return Object.keys(KURUM).map(id => { const v = Math.round(KURUM[id].v(m, g)); return { id, v, s: kurumState(v) }; }); }

// ---------- yıllık bilanço
function bilancoScene(g, a, b) {
  const D = [
    ["gold", _t("Hazine"), b.gold - a.gold, Math.max(1, income(g, "osm")) * 3],
    ["niz", _t("Nizam"), b.niz - a.niz, 6], ["adl", _t("Adalet"), b.adl - a.adl, 6], ["unr", _t("Huzursuzluk"), b.unr - a.unr, 4],
    ["cities", _t("Şehirler"), b.cities - a.cities, 1], ["army", _t("Ordu"), b.army - a.army, 15000], ["fleet", _t("Donanma"), b.fleet - a.fleet, 15],
    ["dis", _t("Ocağın disiplini"), b.dis - a.dis, 6], ["duz", _t("Eyaletlerin düzeni"), b.duz - a.duz, 6], ["cel", _t("Celali gücü"), b.cel - a.cel, 6],
  ].map(x => [x[0], x[1], x[0] === "army" ? Math.round(x[2] / 100) * 100 : Math.round(x[2]), x[3]]).filter(x => x[2]).sort((x, y) => Math.abs(y[2]) / y[3] - Math.abs(x[2]) / x[3]).slice(0, 3);
  const C = g.court, k = g.c.osm;
  const BAD = { gold: -1, niz: -1, adl: -1, unr: 1, cities: -1, army: -1, fleet: -1, dis: -1, duz: -1, cel: 1 };
  const why = (id, d) => {
    const c = [];
    if (Math.sign(d) !== BAD[id]) return id === "gold" && b.cities > a.cities ? _t(" Sebep: ") + _t("yeni şehirlerin vergisi") + "." : "";
    if (id === "gold") { if (k.wars.length) c.push(_t("seferlerin masrafı")); if (b.debt > a.debt) c.push(_t("alınan borçlar")); if ((C.rusvet || 0) > 45) c.push(_t("rüşvetin yediği pay")); }
    if (id === "niz" || id === "duz") { if ((C.rusvet || 0) > 40) c.push(_t("rüşvet")); if (b.cel > 20) c.push(_t("celaliler")); if (C.ey && Object.values(C.ey.e).some(x => x.sk >= 7)) c.push(_t("taşrada biriken şikâyetler")); }
    if (id === "adl") { if ((C.rusvet || 0) > 40) c.push(_t("kadılıkların satılması")); }
    if (id === "unr") { if (C.mev && C.mev.ambar < 5) c.push(_t("ambarın boşalması")); if (C.ocak && C.ocak.gecik) c.push(_t("geciken ulufe")); if (k.wars.length) c.push(_t("uzayan savaş")); }
    if (id === "army" || id === "fleet" || id === "cities") { if (k.wars.length) c.push(_t("savaş")); }
    if (id === "dis" && C.ocak && C.ocak.gecik) c.push(_t("geciken ulufe"));
    if (id === "cel" && b.cel > a.cel) c.push(_t("boşalan köyler ve kaçgun"));
    return c.length ? _t(" Sebep: ") + c.slice(0, 2).join(", ") + "." : "";
  };
  const fmt = x => `${x[2] > 0 ? "▲" : "▼"} ${x[1]} ${x[2] > 0 ? "+" : "-"}${sayi(Math.abs(x[2]))}.${why(x[0], x[2])}`;
  const A = C.ahd; A.last = { y: g.y - 1, d: D.map(x => [x[0], x[1], x[2]]) };
  const ahd = A.goals && A.goals.length ? " " + _t("Ahitlerin:") + " " + A.goals.map(x => `${GOALS[x.id].ic} ${x.ok ? "✓" : `${GOALS[x.id].cur(b)}/${x.v}`}`).join(" · ") + "." : "";
  return { bg: "divan", t: _t`${g.y - 1} yılının bilançosu`, ...kis(g, "bilanco"),
    x: _t`Defterdar ve nişancı geçen yılın defterlerini kapattı.` + " " + (D.length ? D.map(fmt).join(" ") : _t("Kayda değer bir değişiklik yok; devlet geçen yılki yerinde duruyor.")) + ahd,
    ch: [{ t: _t("Defteri kapat"), main: true, fx: () => _t("Defter rafa kalktı. Yeni yıl, yeni hesap.") }] };
}

export function ahdMonth(g, R) {
  const A = ensureAhd(g); if (!A) return;
  const C = g.court, now = monthIdx(g);
  if (C.culus == null) return;
  // ahitlerin takibi
  if (A.culus === C.culus && A.goals.length) {
    const m = measure(g);
    for (const x of A.goals) if (!x.ok && GOALS[x.id].ok(m, x.v)) { x.ok = 1; x.at = now; fx.pres(g, A.all ? 6 : 4); logEv(g, _t("Ahit tutuldu"), GOALS[x.id].t(x.v), "hukumdar", ["osm"]); }
    if (A.drop && !A.drop.ok && GOALS[A.drop.id].ok(m, A.drop.v)) { A.drop.ok = 1; fx.pres(g, 2); logEv(g, _t("Bırakılan dilek de gerçekleşti"), GOALS[A.drop.id].t(A.drop.v), "hukumdar", ["osm"]); }
  }
  if (!R || !R.events) return;
  if (A.culus !== C.culus && A.offered !== C.culus && now - C.culus >= 2) { A.offered = C.culus; A.goals = []; A.drop = null; R.events.push({ court: offerScene(g) }); return; }
  // yıllık bilanço (ocak ayında)
  if (g.m === 0) {
    const m = measure(g);
    if (A.yr && A.yr.y === g.y - 1) R.events.push({ court: bilancoScene(g, A.yr.m, m) });
    A.yr = { y: g.y, m };
  } else if (!A.yr) A.yr = { y: g.y, m: measure(g) };
}

// ---------- saltanat sonu
export function ahdEpilogue(g) {
  const C = g.court; if (!C) return [];
  const A = C.ahd, out = [];
  if (A && A.culus === C.culus && A.goals.length) {
    const ok = A.goals.filter(x => x.ok), no = A.goals.filter(x => !x.ok);
    out.push(no.length === 0 ? (A.all ? _t("Cülusta üç ahit etti ve üçünü de tuttu. Vakanüvisler onu \"sözünün eri\" diye andı.") : _t("Cülusta ettiği iki ahdi de tuttu.")) + " " + ok.map(x => GOALS[x.id].t(x.v)).join("; ") + "."
      : ok.length ? _t`Cülusta ettiği ahitlerden ${ok.length} tanesini tuttu (${ok.map(x => GOALS[x.id].t(x.v)).join("; ")}); tutamadığı: ${no.map(x => GOALS[x.id].t(x.v)).join("; ")}.`
      : _t`Cülusta ettiği ahitlerin hiçbirini tutamadı: ${no.map(x => GOALS[x.id].t(x.v)).join("; ")}.` + (A.all ? " " + _t("Üçüne birden söz vermişti; meyhanelerde bunu alaya alan şarkılar yakıldı.") : ""));
  }
  const K = kurumlar(g), up = K.filter(x => x.s === 2), mid = K.filter(x => x.s === 1), down = K.filter(x => x.s === 0);
  const nm = L => L.map(x => KURUM[x.id].t().toLocaleLowerCase()).join(", ");
  out.push(_t("Ardında bıraktığı devlet:") + " " + [up.length ? _t`${nm(up)} ayakta` : "", mid.length ? _t`${nm(mid)} sarsılmış` : "", down.length ? _t`${nm(down)} çökmüş` : ""].filter(Boolean).join("; ") + "."
    + (down.length >= 3 ? " " + _t("Halef, temelleri çatlamış bir devlet devraldı.") : up.length >= 4 ? " " + _t("Halefine sağlam bir devlet bıraktı.") : ""));
  return out;
}

// ---------- Divan kartı
export function ahdHtml(g) {
  const A = ensureAhd(g), C = g.court; if (!A) return "";
  const m = measure(g), K = kurumlar(g);
  const col = s => ["#d0574a", "#d9a04a", "#9db37a"][s];
  const goals = A.culus === C.culus && A.goals.length ? A.goals.map(x => `<span class="ah-g${x.ok ? " ok" : ""}" title="${esc(GOALS[x.id].t(x.v))}">${GOALS[x.id].ic} ${esc(GOALS[x.id].t(x.v))} <em>${x.ok ? "✓" : esc(`${GOALS[x.id].cur(m)}/${x.v}`)}</em></span>`).join("") : `<span class="ah-g">${esc(_t("Ahit cülustan iki ay sonra edilir."))}</span>`;
  const kur = K.map(x => `<span class="ah-k" style="--c:${col(x.s)}" title="${esc(KURUM[x.id].t() + ": " + kurumWord(x.s))}"><i>${KURUM[x.id].ic}</i><b>${esc(KURUM[x.id].t())}</b><em>${esc(kurumWord(x.s))}</em></span>`).join("");
  const last = A.last ? `<small>${esc(_t`${A.last.y} bilançosu:`)} ${A.last.d.map(d => esc(`${d[2] > 0 ? "▲" : "▼"} ${d[1]}`)).join(" · ")}</small>` : "";
  return `<div class="rw-pal ah"><b>📜 ${esc(_t("Saltanat ahdi ve kurumlar"))}</b><div class="ah-gs">${goals}</div><div class="ah-ks">${kur}</div>${last}</div>`;
}
export const _ahdScenes = { offerScene, bilancoScene };
