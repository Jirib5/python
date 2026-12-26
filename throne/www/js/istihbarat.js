// Padişahlık 6 (0.46): istihbarat, ticaret yolları ve korsanlar.
// Casus ağı yabancı sarayları gözler, rapor getirir, yüksek seviyede fesat çıkarır; içerideki hafiyeler tertipleri söndürür.
// Ticaret yolları her ay hazineye gelir getirir: güvenliği kervansaray, savaş ve korsanlar belirler.
// Akdeniz'de korsan tehdidi büyür; devriye, levent izni ve korsan olayları onu değiştirir.
import { sira, DENIZ } from "./varyant.js";
import { _t, yuzde, DATE_LOC } from "./i18n.js";
import { bas, devlet, sifat } from "./ek.js";
import { monthIdx, logEv, atWar, armyTotal, fleetTotal, tech } from "./realm.js";
import { COUNTRIES } from "./world.js";
import { courtFx as fx, WHO_NAME, EXTRA_LOOKS, scaledCost, goldScale, T } from "./court.js";
import { kapali, satir, bedel } from "./pano.js";
import { esc } from "./util.js";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const roll = p => Math.random() < p;
const pick = a => a[Math.floor(Math.random() * a.length)];
const CN = c => COUNTRIES[c].short;
const CNc = c => devlet(CN(c)), CNs = c => sifat(CN(c)), DN = c => devlet(COUNTRIES[c].name);   // İngilizce cümlede: the Habsburgs · Venetian · the Kingdom of Spain

EXTRA_LOOKS.reis = { full: true, age: 44, skin: "#b9805a", robe: "#2a3a5a", trim: "#c9a24a", inner: "#e0d4bc", hat: "sarik", beard: "#2a1a10", beardLen: 0.7 };
EXTRA_LOOKS.casus = { full: true, age: 36, skin: "#d2a07a", robe: "#3a3430", trim: "#6a5a40", inner: "#c8bca4", hat: "takke", cap: "#2a2420", mustache: true, beard: "#2a2018", beardLen: 0.3 };
WHO_NAME.reis = _t("Kaptan reis");
WHO_NAME.casus = _t("Casus");

// ---------- ticaret yolları
export const YOLLAR = [
  { id: "ipek", t: _t("İpek Yolu"), x: _t("Tebriz'den Halep ve Bursa'ya ipek kervanları."), need: ["halep", "bursa"], base: 2, foe: "saf" },
  { id: "baharat", t: _t("Baharat Yolu"), x: _t("Hint'ten Basra ve Süveyş üzerinden Kahire ile İskenderiye'ye biber ve tarçın."), need: ["kahire", "iskenderiye"], base: 2.5, foe: "por" },
  { id: "akdeniz", t: _t("Akdeniz deniz yolu"), x: _t("İskenderiye'den Rodos önünden İstanbul'a buğday, şeker ve kumaş gemileri."), need: ["iskenderiye", "istanbul"], base: 2, sea: 1, gemi: 1 },
  { id: "karadeniz", t: _t("Karadeniz yolu"), x: _t("Kefe'den İstanbul'a tuz, kürk, bal ve balmumu gemileri."), need: ["kefe", "istanbul"], base: 1, foe: "mos", gemi: 1 },
];
// casus gönderilebilecek saraylar
export const SPY = ["ven", "hab", "isp", "saf", "fra", "leh", "mos", "por"];

export function ensureIst(g) {
  const C = g.court; if (!C) return null;
  if (!C.ist) C.ist = { net: {}, haf: 0, kor: 35, dev: 0, reis: 0, kerv: {}, rap: [], log: [], next: monthIdx(g) + 4, fes: -99, gelir: 0 };
  return C.ist;
}
const ilog = (g, t) => { const I = g.court.ist; I.log.unshift({ m: monthIdx(g), t }); if (I.log.length > 8) I.log.pop(); };
const rap = (g, c, t) => { const I = g.court.ist; I.rap.unshift({ m: monthIdx(g), c, t }); if (I.rap.length > 10) I.rap.pop(); };
const modA = (g, k, v) => { const A = g.court.adl; if (A) A.mod[k] = clamp(A.mod[k] + v, -30, 30); };
const alive = (g, c) => g.c[c] && g.c[c].alive;

// bir yolun güvenliği (0–100) ve açık olup olmadığı
export function yolDurum(g, Y) {
  const I = ensureIst(g);
  if (!Y.need.every(p => g.owner[p] === "osm")) return { open: false, why: _t("Yolun ucundaki şehirler senin elinde değil."), s: 0 };
  let s = 55 + (I.kerv[Y.id] || 0) * 14 - g.c.osm.unrest * 60;
  if (Y.sea) s = 100 - I.kor + (I.kerv[Y.id] || 0) * 8;
  if (Y.foe && alive(g, Y.foe) && atWar(g, "osm", Y.foe)) s -= 45;
  if (Y.id === "ipek" && g.owner.tebriz === "osm") s += 15;
  if (Y.id === "baharat" && alive(g, "por")) s -= 12;
  return { open: true, s: clamp(Math.round(s), 0, 100) };
}
const yolGelir = (g, Y) => { const d = yolDurum(g, Y); return d.open ? Y.base * d.s / 100 : 0; };

// ---------- casus raporları
function report(g, c) {
  const k = g.c[c], rel = k.rel.osm || 0, out = [];
  if (!atWar(g, "osm", c) && rel < -20) out.push(_t`${bas(CNc(c))}: sarayda Osmanlı'ya karşı savaş konuşuluyor. Ordusu aşağı yukarı ${Math.round(armyTotal(g, c) / 1000)} bin asker.`);
  if (k.wars.length) out.push(_t`${bas(CNc(c))} şu an ${k.wars.filter(w => COUNTRIES[w]).map(CNc).join(", ")} ile savaşta.`);
  out.push(_t`${bas(CNc(c))} hazinesinde aşağı yukarı ${Math.round(k.gold).toLocaleString(DATE_LOC)} bin altın var.`);
  if (fleetTotal(g, c)) out.push(_t`${CNc(c)} limanlarında ${fleetTotal(g, c)} savaş gemisi sayıldı.`);
  if (k.unrest > 0.15) out.push(_t`${CNc(c)} içinde huzursuzluk büyük; isyan çıkabilir.`);
  if (k.allies.length) out.push(_t`${bas(CNc(c))} şu devletlerle müttefik: ${k.allies.filter(a => COUNTRIES[a]).map(CNc).join(", ")}.`);
  if (rel > 25) out.push(_t`${CNc(c)} sarayında Osmanlı dostluğu seviliyor; elçimiz itibar görüyor.`);
  const last = g.court.ist.rap.find(r => r.c === c), fresh = out.filter(t => !last || t !== last.t);
  return pick(fresh.length ? fresh : out);
}

// ---------- korsan ve casus sahneleri
function bigFleet(g) { return g.fleets.filter(f => f.o === "osm").sort((a, b) => b.n - a.n)[0]; }
function korsanScene(g) {
  const I = g.court.ist, fl = fleetTotal(g, "osm"), bah = tech(g, "osm", "bahriye");
  const kinds = ["malta", "uskok"];
  if (g.owner.cezayir === "osm") kinds.push("cezayir");
  const v = sira(g, "deniz", kinds.length + DENIZ.length); if (v >= kinds.length) return DENIZ[v - kinds.length](g);
  const k = kinds[v];
  if (k === "malta") return { bg: "divan", t: _t("Malta korsanları"), who: ["reis", "cavus"],
    x: _t("Malta şövalyelerinin kadırgaları İskenderiye'den gelen bir hacı gemisini bastı. Yolcular esir alınıp Malta'ya götürüldü; aralarında bir kadı efendi ile ailesi de var."),
    adv: [["reis", _t("Padişahım, bunlar durmaz. Ya yuvalarını basarız ya da her yıl bir gemi daha veririz.")]],
    ch: [
      fl >= 20 && { t: _t("Donanmayı korsanların peşine gönder"), chance: clamp(0.35 + bah * 0.08 + Math.min(fl, 120) / 400, 0.2, 0.85), fx: (g, ok) => {
        if (ok) { I.kor = clamp(I.kor - 30, 0, 100); fx.pres(g, 3); modA(g, "reaya", 3); ilog(g, _t("Malta korsanları denizde yakalandı")); return _t("Kadırgalarımız korsanları Girit açıklarında yakaladı. İki korsan gemisi batırıldı, esirler kurtarıldı."); }
        const f = bigFleet(g); if (f) f.n = Math.max(1, Math.round(f.n * 0.88)); fx.pres(g, -2); ilog(g, _t("Korsan avı başarısız oldu"));
        return _t("Korsanlar fırtınayı fırsat bilip kaçtı; peşlerine düşen gemilerimizden birkaçı kayalara bindi."); } },
      { t: _t("Esirleri fidyeyle kurtar"), cost: 6, fx: g => { modA(g, "reaya", 3); modA(g, "ulema", 2); fx.pres(g, 1); ilog(g, _t("Malta'daki esirler fidyeyle kurtarıldı")); return _t("Fidye Venedikli aracılarla ödendi. Kadı efendi ve hacılar aylar sonra İstanbul'a döndü."); } },
      { t: _t("İspanya'ya sert bir name gönder"), fx: g => { fx.rel(g, "isp", -8); I.kor = clamp(I.kor - 4, 0, 100); return _t("Name yazıldı. Malta şövalyeleri kimseyi dinlemez; ama İspanya kralı gerginliği hissetti."); } },
      { t: _t("Sessiz kal"), fx: g => { fx.pres(g, -2); modA(g, "reaya", -4); return _t("Hacıların aileleri saray kapısında ağlıyor. Halk padişahın denizi koruyamadığını konuşuyor."); } },
    ].filter(Boolean) };
  if (k === "uskok") return { bg: "divan", t: _t("Uskok akını"), who: ["casus", "cavus"],
    x: _t("Adriyatik'te Senj kalesinden çıkan Uskok korsanları Dubrovnik'ten gelen bir tüccar gemisini yağmaladı. Uskoklar Habsburg'un himayesinde; ama Venedik de onları durdurmuyor."),
    ch: [
      { t: _t("Venedik'ten tazminat iste"), chance: clamp(0.35 + T(g, "ikna") / 250, 0.2, 0.75), fx: (g, ok) => { if (ok) { fx.gold(g, 5); return _t("Venedik balyosu tazminatı ödemeyi kabul etti; Adriyatik'te kendi kadırgalarıyla devriye gezecek."); } fx.rel(g, "ven", -8); return _t("Balyos suçu Habsburg'a attı. Tazminat yok; Venedik'le aran soğudu."); } },
      { t: _t("Bosna sancakbeyine akın emri ver"), fx: g => { I.kor = clamp(I.kor - 12, 0, 100); fx.rel(g, "hab", -6); fx.rel(g, "ven", -4); ilog(g, _t("Bosna akıncıları Uskokları cezalandırdı")); return _t("Bosna akıncıları sınır boyundaki Uskok köylerini yaktı. Senj korkuyla bekliyor."); } },
      { t: _t("Görmezden gel"), fx: g => { modA(g, "esnaf", -3); return _t("Dubrovnik tüccarları bir sonraki gemiyi sigortasız göndermeyecek."); } },
    ] };
  return { bg: "divan", t: _t("Cezayir reisleri"), who: ["reis", "cavus"],
    x: _t("Cezayir'den reisler geldi; Akdeniz'den topladıkları ganimetin padişah payını getirdiler. Hristiyan kıyılarına yeni akınlar için izin istiyorlar."),
    adv: [["reis", _t("İzin verirseniz İspanya kıyıları geceleri uyumaz, padişahım. Gemilerimiz de deniz harbini unutmaz.")]],
    ch: [
      { t: _t("Levent izni ver (bir yıl)"), main: true, fx: g => { I.reis = 12; fx.gold(g, 4); for (const c of ["isp", "ven", "fra"]) if (alive(g, c)) fx.rel(g, c, -5); ilog(g, _t("Cezayir reislerine levent izni verildi")); return _t("Reisler fermanı alıp denize açıldı. Ganimetin beşte biri hazineye gelecek; ama Avrupa limanlarında öfke büyüyor."); } },
      { t: _t("Ganimeti al, akınları yasakla"), fx: g => { fx.gold(g, 3); I.reis = 0; for (const c of ["isp", "ven", "fra"]) if (alive(g, c)) fx.rel(g, c, 3); return _t("Ganimet hazineye kondu. Reisler homurdanarak Cezayir'e döndü."); } },
    ] };
}
function yakalandiScene(g, c) {
  const I = g.court.ist;
  return { bg: "gece", t: _t`Casus yakalandı: ${CNc(c)}`, who: ["casus", "cavus"],
    x: _t`${DN(c)} sarayında adamlarımızdan biri yakalandı. Elinde şifreli mektuplar varmış. Elçileri cevap bekliyor.`,
    ch: [
      { t: _t("Her şeyi inkâr et"), chance: clamp(0.4 + T(g, "ikna") / 250, 0.25, 0.8), fx: (g, ok) => { if (ok) return _t("Elçi kuşkulu ama kanıtlar zayıf. Mesele kapandı; ağ yaşıyor."); I.net[c] = Math.max(0, (I.net[c] || 0) - 1); fx.rel(g, c, -10); return _t("Mektuplar divanda okundu; inkâr işe yaramadı. Ağ dağıldı, ilişkiler bozuldu."); } },
      { t: _t("Casusu fidyeyle geri al"), cost: 5, fx: g => { fx.rel(g, c, -3); return _t("Adamımız sessizce serbest bırakıldı. Bildiklerini kimseye söylemedi."); } },
      { t: _t("Onu tanımadığını söyle"), fx: g => { I.net[c] = Math.max(0, (I.net[c] || 0) - 1); fx.rel(g, c, -2); return _t("Casus zindanda kaldı. Diğerleri bunu duyunca daha az cesur olacak."); } },
    ] };
}

// ---------- aylık işleyiş
export function istMonth(g, R) {
  const C = g.court; if (!C || g.player !== "osm" || C.collapsed) return;
  const I = ensureIst(g), now = monthIdx(g);
  const busy = () => R.events.filter(e => e.court).length;
  // ticaret
  let gelir = 0;
  for (const Y of YOLLAR) gelir += yolGelir(g, Y);
  if (I.reis > 0) { gelir += 0.4; I.reis--; }
  I.gelir = Math.round(gelir * goldScale(g) * 10) / 10;
  fx.gold(g, gelir);
  // ağların masrafı
  const nets = Object.values(I.net).reduce((s, v) => s + v, 0) + I.haf;
  if (nets) fx.gold(g, -0.12 * nets);
  if (I.dev > 0) { fx.gold(g, -0.5); I.dev--; }
  // yapımı süren kervansaraylar ve limanlar
  const insa = I.insa || (I.insa = {});
  for (const id in insa) if (--insa[id] <= 0) {
    delete insa[id]; I.kerv[id] = (I.kerv[id] || 0) + 1;
    const Y = YOLLAR.find(y => y.id === id); if (Y) ilog(g, Y.gemi ? _t`${Y.t}: liman ve fener onarıldı` : _t`${Y.t}: yeni kervansaray`);
  }
  // korsan tehdidi
  let dk = 3;
  for (const c of ["isp", "ven"]) if (alive(g, c) && atWar(g, "osm", c)) dk += 3;
  if (I.dev > 0) dk -= fleetTotal(g, "osm") >= 30 ? 9 : 4;
  if (I.reis > 0) dk -= 3;
  if (C.pad && C.pad.cruise) dk -= 8;   // Akdeniz'deki donanma korsanı limanına kapatır
  if (g.m === 11 || g.m <= 1) dk -= 4;   // kışın deniz kapalı
  I.kor = clamp(I.kor + dk, 5, 100);
  // hafiyeler tertibi söndürür
  if (I.haf && C.plot != null) C.plot = Math.max(0, C.plot - 1.5 * I.haf);
  // casus raporları ve yakalanma
  for (const c of Object.keys(I.net)) {
    const l = I.net[c]; if (!l) continue;
    if (!alive(g, c)) { delete I.net[c]; continue; }
    if (roll(0.25 + l * 0.15)) rap(g, c, report(g, c));
    if (roll(0.035 / l) && busy() < 2) R.events.push({ court: yakalandiScene(g, c) });
  }
  // korsan olayları
  if (now >= I.next && busy() < 2 && roll(0.25 + I.kor / 160)) { R.events.push({ court: korsanScene(g) }); I.next = now + 9 + Math.floor(Math.random() * 7); }
}

// ---------- düğmeler
export function istAct(g, kind) {
  const I = ensureIst(g), now = monthIdx(g), k = g.c.osm;
  const spend = v => { const c = scaledCost(g, v); if (k.gold < c) return false; k.gold -= c; return true; };
  const [op, arg] = kind.split(":");
  if (op === "ag") {
    const l = I.net[arg] || 0; if (l >= 3) return { err: _t("Bu saraydaki ağ en güçlü hâlinde.") };
    if (!spend(6 * (l + 1))) return { err: _t("Hazine yetmiyor.") };
    I.net[arg] = l + 1; ilog(g, _t`${CNc(arg)} sarayına casus yerleştirildi`);
    return { text: l ? _t`${CNc(arg)} sarayındaki ağ genişledi.` : _t`${CNc(arg)} sarayına bir adam yerleştirildi. Raporları yakında gelir.` };
  }
  if (op === "fesat") {
    const l = I.net[arg] || 0; if (l < 2) return { err: _t("Fesat için en az ikinci seviye ağ gerekir.") };
    if (now - I.fes < 6) return { err: _t("Yakın zamanda bir fesat çıkarıldı. Adamlar saklanıyor.") };
    if (!spend(10)) return { err: _t("Hazine yetmiyor.") };
    I.fes = now;
    if (roll(clamp(0.3 + l * 0.12 + T(g, "ikna") / 400, 0.2, 0.8))) {
      const t = g.c[arg]; t.unrest = clamp(t.unrest + 0.12, 0, 0.6); t.unrestT = Math.max(t.unrestT || 0, 10); t.gold = Math.max(0, t.gold * 0.85);
      ilog(g, _t`${CNc(arg)} içinde fesat çıkarıldı`); logEv(g, _t`Fesat: ${CNc(arg)}`, _t`${DN(arg)} içinde karışıklık çıktı.`, "olay", [arg]);
      return { text: _t`Adamlarımız ${CNc(arg)} içinde vergi isyanını kışkırttı; hazinesi zarar gördü.` };
    }
    I.net[arg] = l - 1; fx.rel(g, arg, -15); ilog(g, _t`${CNc(arg)} içinde fesat ortaya çıktı`);
    return { text: _t`Fesat ortaya çıktı. ${CNc(arg)} öfkeli; ağın zayıfladı.` };
  }
  if (op === "haf") {
    if (I.haf >= 2) return { err: _t("Hafiye teşkilatı en güçlü hâlinde.") };
    if (!spend(10 * (I.haf + 1))) return { err: _t("Hazine yetmiyor.") };
    I.haf++; return { text: _t("Bostancıbaşı'nın emrinde yeni hafiyeler çarşıya, kahvehanelere ve paşa konaklarına dağıldı.") };
  }
  if (op === "kerv") {
    const Y = YOLLAR.find(y => y.id === arg), l = I.kerv[arg] || 0;
    const insa = I.insa || (I.insa = {});
    if (!Y || l >= 3) return { err: _t("Bu yolda yeni bir şey yapılamaz.") };
    if (insa[arg]) return { err: _t("Bu yoldaki yapı daha bitmedi.") };
    if (!spend(5 * (l + 1))) return { err: _t("Hazine yetmiyor.") };
    insa[arg] = Y.gemi ? 4 : 6; modA(g, "esnaf", 2);
    return { text: Y.gemi ? _t("Limanlarda rıhtım ve fener işine başlandı; dört ayda biter.") : _t("Yol üstünde kervansaray, çeşme ve derbent karakolu için temel atıldı; altı ayda biter.") };
  }
  if (op === "dev") {
    if (I.dev > 0) return { err: _t("Devriye zaten denizde.") };
    if (fleetTotal(g, "osm") < 10) return { err: _t("Devriyeye çıkacak kadar gemi yok.") };
    if (g.m >= 10 || g.m <= 2) return { err: _t("Kasım'dan Nisan'a donanma tersanede kışlar; devriye baharda çıkar.") };
    I.dev = 6; return { text: _t("Kadırgalar altı ay boyunca Ege ve Doğu Akdeniz'de devriye gezecek.") };
  }
  return {};
}

// ---------- pencere
const bar = (v, col) => `<span class="rw-bar"><i style="width:${Math.round(clamp(v, 0, 100))}%;background:${col}"></i></span>`;
const b = (t, data, dis) => `<button type="button" class="b s" data-ist="${data}"${kapali(dis)}>${t}</button>`;
const LV = [_t("casus yok"), _t("bir adam"), _t("küçük ağ"), _t("güçlü ağ")];
export function istHtml(g) {
  const I = ensureIst(g), now = monthIdx(g);
  // ticaret
  const est = Math.round((YOLLAR.reduce((s, Y) => s + yolGelir(g, Y), 0) + (I.reis > 0 ? 0.4 : 0)) * goldScale(g));
  let h = `<h3 class="hk-h">${esc(_t("Ticaret yolları"))}</h3><p class="rw-tip">${esc(_t`Yollar hazineye ayda aşağı yukarı ${est} bin altın getiriyor. Güvenli yol daha çok kazandırır; savaş, isyan ve korsan yolu keser.`)}</p>`;
  h += `<div class="pn-satlar">`;
  for (const Y of YOLLAR) {
    const d = yolDurum(g, Y), l = I.kerv[Y.id] || 0, ins = (I.insa || {})[Y.id];
    h += satir(Y.gemi ? "⛵" : "🐪", Y.t, d.open ? _t`güvenlik %${d.s} · ayda ${Math.round(yolGelir(g, Y) * goldScale(g))} bin altın` : _t("Kapalı"), d.open && l < 3 ? b(esc(Y.gemi ? _t("Liman ve fener yaptır") : _t("Kervansaray yaptır")) + bedel(scaledCost(g, 5 * (l + 1))), "kerv:" + Y.id, ins && _t`Yapım sürüyor: ${ins} ay kaldı.`) : "",
      (d.open ? "" : d.why + " ") + (Y.gemi ? _t`Onarılan limanlar: ${l}/3.` : _t`Kervansaraylar: ${l}/3.`) + (ins ? " " + _t`Yapım sürüyor: ${ins} ay kaldı.` : ""));
  }
  h += `</div>`;
  // korsanlar
  h += `<h3 class="hk-h">${esc(_t("Akdeniz'de korsanlar"))}</h3><div class="hk-adl"><div><b>${esc(_t("Korsan tehdidi"))}</b> ${bar(I.kor, I.kor > 60 ? "#c0392b" : "#c9a24a")} <span>${esc(yuzde(Math.round(I.kor)))}</span></div>
    <p class="rw-tip">${esc(_t("Malta şövalyeleri ve Uskoklar tüccar gemilerini basıyor; tehdit büyüdükçe deniz yolu güvensizleşir. İspanya ve Venedik'le savaşta tehdit hızla artar; kışın deniz kapanınca azalır."))}</p></div>
    <div class="pn-satlar">` + satir("⛵", _t("Deniz devriyesi"), (I.dev > 0 ? _t`Devriye denizde: ${I.dev} ay kaldı.` : _t("Denizde devriye yok.")) + (I.reis > 0 ? " " + _t`Cezayir reislerinin levent izni: ${I.reis} ay.` : ""), b(esc(_t("Devriyeye çıkar")), "dev", I.dev > 0 ? _t`Devriye denizde: ${I.dev} ay kaldı.` : (g.m >= 10 || g.m <= 2) && _t("Kışın deniz kapalı. Devriye Nisan ile Ekim arasında çıkar.")), _t("Altı ay sürer, her ay biraz altına mal olur. Otuz gemiden büyük donanma korsanı hızla azaltır.")) + `</div>`;
  // istihbarat
  h += `<h3 class="hk-h">${esc(_t("İstihbarat"))}</h3><p class="rw-tip">${esc(_t("Tüccarlar, tercümanlar ve Raguzalı aracılar yabancı saraylardan haber getirir. Ağ büyüdükçe raporlar sıklaşır; ikinci seviyeden sonra fesat çıkarılabilir. Her ağın aylık bir masrafı var ve casuslar yakalanabilir."))}</p><div class="ist-ag">`;
  for (const c of SPY.filter(c => alive(g, c))) {
    const l = I.net[c] || 0;
    h += `<div class="ist-c"><b>${esc(CN(c))}</b><span>${esc(LV[l])}</span><div>${l < 3 ? b(esc(l ? _t("Ağı büyüt") : _t("Casus gönder")) + bedel(scaledCost(g, 6 * (l + 1))), "ag:" + c) : ""}${l >= 2 ? b(esc(_t("Fesat çıkar")) + bedel(scaledCost(g, 10)), "fesat:" + c, now - I.fes < 6 && _t("Fesat altı ayda bir çıkarılabilir.")) : ""}</div></div>`;
  }
  h += `</div><div class="pn-satlar">` + satir("👂", _t("Hafiyeler"), [_t("Şu an hiç yok"), _t("Az sayıda"), _t("Çok sayıda")][I.haf], I.haf < 2 ? b(esc(_t("Hafiye tut")) + bedel(scaledCost(g, 10 * (I.haf + 1))), "haf") : "", _t("Paşa konaklarını ve kahvehaneleri dinler; saraydaki tertipler daha zor büyür.")) + `</div>`;
  if (I.rap.length) h += `<h3 class="hk-h">${esc(_t("Son raporlar"))}</h3><div class="hk-log">${I.rap.map(r => `<p>${esc(r.t)}</p>`).join("")}</div>`;
  if (I.log.length) h += `<h3 class="hk-h">${esc(_t("Son işler"))}</h3><div class="hk-log">${I.log.map(l => `<p>${esc(l.t)}</p>`).join("")}</div>`;
  return h;
}
