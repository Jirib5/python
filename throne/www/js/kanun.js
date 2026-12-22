// Kanun ve devlet işleri (0.83.0). Kerem Kaya'nın listesinden altıncı parti:
//  kanunname (yasa çıkar, kaldır; her yasanın aylık etkisi), Arz Odası'nda hızlı arz kartları,
//  barış şartları pazarlığı (uzun savaşta tazminat, toprak ya da beyaz barış), Hint Okyanusu seferi,
//  vilayetten vilayete yayılan salgın ve karantina.
// Durum G.court.kn içinde; aylık işler kanunMonth, kart kanunHtml, düğmeler kanunAct.
import { _t } from "./i18n.js";
import { kapali, satir, etiket } from "./pano.js";
import { monthIdx, logEv, GEO, makePeace } from "./realm.js";
import { courtFx as fx, scaledCost, T } from "./court.js";
import { COUNTRIES, PROV } from "./world.js";
import { esc, clamp } from "./util.js";

const roll = p => Math.random() < p;
const pick = a => a[Math.floor(Math.random() * a.length)];
const adlK = (g, k, v) => { const A = g.court.adl; if (A && A.k && A.k[k] != null) A.k[k] = clamp(A.k[k] + v, 0, 100); };
const ulema = (g, v) => { const U = g.court.ulema; if (U) U.rel = clamp(U.rel + v, 0, 100); };
const nizam = (g, v) => { g.court.nizam = clamp((g.court.nizam ?? 50) + v, 0, 100); };
const rusvet = (g, v) => { g.court.rusvet = clamp((g.court.rusvet ?? 20) + v, 0, 100); };
const disip = (g, v) => { g.court.disiplin = clamp((g.court.disiplin ?? 55) + v, 0, 100); };
const CN = id => (COUNTRIES[id] && COUNTRIES[id].short) || id;
const PN = p => (PROV[p] && PROV[p].name) || p;

// ---------- kanunname: her yasa çıkarılınca bir kez, yürürlükte kaldıkça her ay etki eder
const LAW = {
  narh: { n: _t("Narh kanunu"), d: _t("Çarşıda ekmek, et ve mumun en yüksek fiyatını kadı belirler. Halk rahatlar, esnaf kazancından olur."), cost: 4,
    mo: g => { fx.unrest(g, -0.002); adlK(g, "esnaf", -0.3); adlK(g, "reaya", 0.3); const M = g.court.mev; if (M && M.fiyat > 1) M.fiyat = Math.max(1, M.fiyat - 0.004); } },
  ihtisap: { n: _t("İhtisap kanunu"), d: _t("Muhtesip çarşıyı her gün dolaşır; eksik tartan, bozuk mal satan cezalanır. Rüşvet azalır, esnaf sıkılır."), cost: 5,
    mo: g => { rusvet(g, -0.2); adlK(g, "esnaf", -0.2); nizam(g, 0.1); } },
  yoklama: { n: _t("Tımar yoklaması"), d: _t("Sefere gelmeyen sipahinin tımarı elinden alınır. Ordu düzelir, sipahi kırılır."), cost: 6,
    mo: g => { disip(g, 0.25); adlK(g, "asker", -0.25); } },
  avariz: { n: _t("Avarız artırımı"), d: _t("Olağanüstü vergi her yıl alınır olur. Hazine dolar, köylü ezilir."), cost: 0,
    mo: g => { fx.gold(g, 0.6); adlK(g, "reaya", -0.35); fx.unrest(g, 0.0015); } },
  kahve: { n: _t("Kahve yasağı"), d: _t("Kahvehaneler fitne yuvası sayılır ve kapatılır. Ulema memnun, halk kırgın."), cost: 2, need: g => g.y >= 1580,
    mo: g => { ulema(g, 0.2); adlK(g, "reaya", -0.2); adlK(g, "esnaf", -0.15); } },
  tutun: { n: _t("Tütün yasağı"), d: _t("Tütün içmek yasaklanır; içen ağır cezalandırılır. Ulema memnun, gümrük geliri azalır."), cost: 2, need: g => g.y >= 1605,
    mo: g => { ulema(g, 0.2); fx.gold(g, -0.25); adlK(g, "asker", -0.1); } },
  sikke: { n: _t("Sikke tashihi"), d: _t("Darphane ayarı düzeltir, kırpılmış akçe toplanır. Fiyatlar yavaş yavaş iner, hazine bunu öder."), cost: 10,
    mo: g => { const M = g.court.mev; if (M) { M.ayar = Math.min(1, (M.ayar ?? 1) + 0.003); if (M.fiyat > 1) M.fiyat = Math.max(1, M.fiyat - 0.003); } fx.gold(g, -0.3); } },
};
const LAW_MAX = 5;

// ---------- arz kartları: her ay birkaç küçük dilekçe, tek tıkla kabul ya da ret
const ARZ = [
  { t: _t("Bursa ipekçileri yeni bir kervansaray istiyor."), y: g => { fx.gold(g, -2); adlK(g, "esnaf", 3); }, n: g => adlK(g, "esnaf", -2) },
  { t: _t("Bir sipahi, kardeşinin tımarının kendisine verilmesini istiyor."), y: g => { adlK(g, "asker", 2); rusvet(g, 1); }, n: g => adlK(g, "asker", -1) },
  { t: _t("Bir köyün imamı, yanan mescidin onarımı için yardım istiyor."), y: g => { fx.gold(g, -1); ulema(g, 2); adlK(g, "reaya", 1); }, n: g => ulema(g, -1) },
  { t: _t("Galata'daki bir Venedikli tüccar gümrük indirimi istiyor."), y: g => { fx.gold(g, -1); fx.rel(g, "ven", 4); }, n: g => fx.rel(g, "ven", -2) },
  { t: _t("Kadı, bir kasabada vergi tahsildarının zulmünü bildiriyor."), y: g => { adlK(g, "reaya", 3); rusvet(g, -1); adlK(g, "saray", -1); }, n: g => { adlK(g, "reaya", -2); rusvet(g, 1); } },
  { t: _t("Tersane emini yeni kalyon için kereste parası istiyor."), y: g => { fx.gold(g, -3); fx.mor(g, 0.02); }, n: () => {} },
  { t: _t("Bir derviş tekkesi vergiden muafiyet istiyor."), y: g => { fx.gold(g, -1); ulema(g, 1); adlK(g, "reaya", 1); }, n: g => ulema(g, -1) },
  { t: _t("Yeniçeri ortası, gecikmiş ulufesini istiyor."), y: g => { fx.gold(g, -3); disip(g, 2); }, n: g => { disip(g, -3); fx.unrest(g, 0.004); } },
  { t: _t("Bir müderris, medresesine kitap bağışı istiyor."), y: g => { fx.gold(g, -1); ulema(g, 2); }, n: () => {} },
  { t: _t("Kasaplar, koyun narhının artırılmasını istiyor."), y: g => { adlK(g, "esnaf", 3); adlK(g, "reaya", -2); }, n: g => adlK(g, "esnaf", -2) },
  { t: _t("Bir dul kadın, şehit kocasının tımarından aylık istiyor."), y: g => { fx.gold(g, -1); adlK(g, "asker", 2); adlK(g, "reaya", 1); }, n: g => adlK(g, "asker", -1) },
  { t: _t("Bir paşa, oğlunun sancakbeyi yapılmasını istiyor."), y: g => { adlK(g, "saray", 2); rusvet(g, 2); }, n: g => adlK(g, "saray", -2) },
];

export function ensureKn(g) {
  const C = g.court; if (!C) return null;
  const now = monthIdx(g);
  if (!C.kn) C.kn = { law: {}, arz: [], arzAt: -99, sulhAt: {}, hint: null, hintAt: -99, sal: null, salAt: now + 18 };
  return C.kn;
}
const K = g => g.court.kn;

// ---------- barış şartları pazarlığı
const menOf = (g, c) => g.armies.reduce((s, a) => s + (a.o === c ? a.n : 0), 0);
function sulhScene(g, foe) {
  const us = menOf(g, "osm") + 1, them = menOf(g, foe) + 1, edge = (us - them) / (us + them);
  const base = clamp(0.35 + edge * 0.5 + (g.c.osm.pres || 0) / 1200 + T(g, "ikna") / 400, 0.1, 0.85);
  const tz = Math.max(scaledCost(g, 6), Math.round(Math.min(scaledCost(g, 40), (g.c[foe].gold || 0) * 0.4)));
  const land = PIDSnear(g, foe);
  const ch = [
    { t: _t`Tazminat iste (${tz} bin altın)`, chance: base, main: true, fx: (g2, ok) => {
      if (!ok) { fx.pres(g2, -3); return _t("Elçi şartı duyunca kalktı. Savaş sürecek."); }
      makePeace(g2, "osm", foe); g2.c[foe].gold = Math.max(0, (g2.c[foe].gold || 0) - tz); g2.c.osm.gold += tz; fx.pres(g2, 6);
      return _t`Sulh yazıldı. ${CN(foe)} hazinesinden ${tz} bin altın Divan'a geldi.`; } },
    { t: _t("Beyaz barış: herkes elindekiyle kalsın"), chance: clamp(base + 0.3, 0.3, 0.95), fx: (g2, ok) => {
      if (!ok) return _t("Elçi \"Efendim bunu kabul etmez\" dedi. Savaş sürecek.");
      makePeace(g2, "osm", foe); fx.unrest(g2, -0.01); return _t`${CN(foe)} ile sulh yazıldı. Askerler evlerine dönüyor.`; } },
    { t: _t("Savaşa devam"), fx: () => _t("Elçi eli boş gönderildi. Ordu sefere devam edecek.") },
  ];
  if (land) ch.splice(1, 0, { t: _t`${PN(land)} bize bırakılsın`, chance: clamp(base - 0.2, 0.05, 0.7), fx: (g2, ok) => {
    if (!ok) { fx.pres(g2, -4); return _t`Elçi ${PN(land)} adını duyunca yüzünü buruşturdu: "Bunu kılıçla alırsınız." Savaş sürecek.`; }
    makePeace(g2, "osm", foe); if (g2.owner[land] === foe) g2.owner[land] = "osm"; fx.pres(g2, 10);
    logEv(g2, _t`Sulhla gelen toprak: ${PN(land)}`, _t`${CN(foe)} ile yapılan sulhta ${PN(land)} Osmanlı'ya bırakıldı.`, "baris", ["osm", foe]);
    return _t`Sulh yazıldı. ${PN(land)} artık Osmanlı toprağı; sancakbeyi yola çıktı.`; } });
  return {
    bg: "divan", t: _t`${CN(foe)} sulh istiyor`, who: ["elci", "reisul"],
    x: _t`Savaş uzadı. ${CN(foe)} elçisi Babüssaade'de; sulhun şartlarını konuşmak istiyor.` + "\n\n" + _t`Ordumuz ${Math.round(us / 1000)} bin, onlarınki ${Math.round(them / 1000)} bin.`,
    adv: [["reisul", edge > 0.15 ? _t("Padişahım, el bizde. Şimdi istenen verilir.") : edge < -0.15 ? _t("Padişahım, kış yaklaşıyor ve ordu yorgun. Az da olsa kârlı bir sulh, büyük bir bozgundan iyidir.") : _t("Terazi dengede. Çok istersek elçi kalkar, az istersek divan güler.")]],
    ch,
  };
}
// düşmanın bizim toprağımıza komşu bir vilayeti (başkent değil)
function PIDSnear(g, foe) {
  const c = [];
  for (const p in g.owner) {
    if (g.owner[p] !== foe || (PROV[p] && PROV[p].cap)) continue;
    if ((GEO.adj[p] || []).some(q => g.owner[q] === "osm")) c.push(p);
  }
  return c.length ? pick(c) : null;
}

// ---------- Hint Okyanusu seferi
function hintEnd(g) {
  const kn = K(g), h = kn.hint, ok = roll(clamp(0.45 + (h.cost >= 30 ? 0.12 : 0) + T(g, "zeka") / 500 + (g.court.uz && g.court.uz.kanal && g.court.uz.kanal.suveys && g.court.uz.kanal.suveys.done === 1 ? 0.15 : 0), 0.2, 0.85));
  kn.hint = null; kn.hintAt = monthIdx(g);
  if (ok) {
    const loot = Math.round(h.cost * 1.6); fx.gold(g, loot); fx.pres(g, 10); fx.rel(g, "por", -15);
    kn.hintGold = (kn.hintGold || 0) + 0.5;
    const t = _t("Hint seferi döndü"), x = _t`Basra'dan çıkan kadırgalar Hürmüz önünde Portekiz gemileriyle çarpıştı, Gücerat limanlarına bayrak gösterdi. Baharat yüklü ${loot} bin altınlık ganimetle döndüler; Hint tüccarı artık Basra yolunu da biliyor.`;
    logEv(g, t, x, "savas", ["osm", "por"]); return { t, x };
  }
  fx.pres(g, -6); fx.mor(g, -0.04);
  const t = _t("Hint seferi bozuldu"), x = _t("Muson rüzgârı erken döndü; kadırgalar açık denizde dağıldı. Kalyonlarıyla Portekizliler, kürekli gemilerin okyanusta ne kadar çaresiz kaldığını gösterdi. Dönenler azdı.");
  logEv(g, t, x, "savas", ["osm", "por"]); return { t, x };
}

// ---------- salgın: bir vilayette başlar, komşulara yayılır
function salStart(g) {
  const kn = K(g), own = Object.keys(g.owner).filter(p => g.owner[p] === "osm" && GEO.isPort[p]);
  if (!own.length) return null;
  const p = pick(own);
  kn.sal = { at: monthIdx(g), p: [p], kar: 0, n: 0 };
  return {
    bg: "divan", t: _t("Salgın haberi"), who: ["hekim", "reisul"],
    x: _t`${PN(p)} limanına yanaşan bir gemiden sonra şehirde ateşli bir hastalık başladı. Kadı her gün yeni ölüler yazıyor; kervanlar şehirden çıkıyor.` + "\n\n" + _t("Kervanlar ve gemiler hastalığı komşu vilayetlere taşıyabilir."),
    adv: [["hekim", _t("Padişahım, yolları kesmek ticareti kesmektir. Ama kesmezsek hastalık İstanbul'a kadar yürür.")]],
    ch: [
      { t: _t("Karantina: yolları kes, gemileri beklet"), cost: 8, main: true, fx: g2 => { K(g2).sal.kar = 1; adlK(g2, "esnaf", -3); return _t`${PN(p)} kapılarına asker kondu; gemiler kırk gün açıkta bekleyecek. Esnaf homurdanıyor.`; } },
      { t: _t("Tabip ve ilaç gönder"), cost: 4, fx: g2 => { K(g2).sal.tab = 1; adlK(g2, "reaya", 2); return _t("Darüşşifa'dan tabipler yola çıktı. Halk padişahın kendisini unutmadığını görüyor."); } },
      { t: _t("Takdir-i ilahi: dua edilsin"), fx: g2 => { ulema(g2, 1); return _t("Camilerde salgın duası okundu. Kervanlar yola devam ediyor."); } },
    ],
  };
}
function salMonth(g, R) {
  const kn = K(g), S = kn.sal, now = monthIdx(g);
  S.n++;
  // yayılma
  const tip = (g.court.il && g.court.il.done && g.court.il.done.tip != null);   // tıp mecmuası (1.04)
  const spread = (S.kar ? 0.08 : 0.35) * (tip ? 0.7 : 1);
  const add = [];
  for (const p of S.p) for (const q of GEO.adj[p] || []) if (g.owner[q] === "osm" && !S.p.includes(q) && !add.includes(q) && roll(spread)) add.push(q);
  S.p.push(...add.slice(0, 2));
  const inc = S.p.reduce((s, p) => s + ((PROV[p] && PROV[p].inc) || 2), 0);
  fx.gold(g, -Math.min(6, inc * 0.12)); fx.unrest(g, Math.min(0.012, 0.002 * S.p.length));
  if (S.kar) fx.gold(g, -0.3);
  if (add.length && R) R.events.push({ t: _t("Salgın yayılıyor"), x: _t`Hastalık ${add.slice(0, 2).map(PN).join(", ")} vilayetine sıçradı.` });
  // sönme
  const endCh = 0.06 + (tip ? 0.04 : 0) + S.n * 0.025 + (S.tab ? 0.06 : 0) + (S.kar ? 0.04 : 0);
  if (S.n >= 4 && roll(endCh)) {
    const t = _t("Salgın söndü"), x = _t`Aylar süren salgın ${S.p.length} vilayeti dolaştıktan sonra kesildi. Mezarlıklar genişledi; çarşılar yavaş yavaş açılıyor.`;
    logEv(g, t, x, "olay", ["osm"]); kn.sal = null; kn.salAt = now + 30 + Math.floor(Math.random() * 30);
    if (R) R.events.push({ t, x });
  }
}

// ---------- ay sonu
export function kanunMonth(g, R) {
  if (!g.court || g.player !== "osm") return;
  const kn = ensureKn(g), now = monthIdx(g);
  for (const id in kn.law) if (LAW[id]) LAW[id].mo(g);
  if (kn.hintGold) fx.gold(g, kn.hintGold);
  // arz kartları: her ay yenilenir (en çok 3)
  if (now !== kn.arzAt) {
    kn.arzAt = now;
    const n = 2 + (roll(0.4) ? 1 : 0), idx = [];
    while (idx.length < n) { const i = Math.floor(Math.random() * ARZ.length); if (!idx.includes(i)) idx.push(i); }
    kn.arz = idx;
  }
  if (kn.hint && now >= kn.hint.end) { const r = hintEnd(g); if (R) R.events.push(r); }
  if (kn.sal) salMonth(g, R);
  if (!R || !R.events) return;
  if (R.events.length > 1) return;
  // barış pazarlığı: bir yıldan uzun süren savaşta, iki yılda bir
  const k = g.c.osm;
  for (const foe of k.wars) {
    if (foe === "reb" || !g.c[foe] || !g.c[foe].alive) continue;
    const st = k.warStart && k.warStart[foe]; if (st == null || now - st < 12) continue;
    if (now - (kn.sulhAt[foe] ?? -99) < 18 || !roll(0.25)) continue;
    kn.sulhAt[foe] = now; R.events.push({ court: sulhScene(g, foe) }); return;
  }
  if (!kn.sal && now >= kn.salAt && roll(0.12)) { const sc = salStart(g); if (sc) { R.events.push({ court: sc }); return; } }
}

export function kanunAct(g, kind, id) {
  const kn = ensureKn(g), now = monthIdx(g);
  if (kind === "kanun") {
    const L = LAW[id]; if (!L) return { err: "?" };
    if (kn.law[id] != null) {
      if (now - kn.law[id] < 6) return { err: _t("Yeni çıkan kanun altı ay dolmadan kaldırılmaz.") };
      delete kn.law[id]; fx.pres(g, -1);
      logEv(g, _t`Kanun kaldırıldı: ${L.n}`, _t`${L.n} kaldırıldı.`, "olay", ["osm"]);
      return { text: _t`${L.n} kaldırıldı.` };
    }
    if (L.need && !L.need(g)) return { err: _t("Bunun zamanı henüz gelmedi.") };
    if (Object.keys(kn.law).length >= LAW_MAX) return { err: _t`Aynı anda en çok ${LAW_MAX} kanun yürürlükte olabilir.` };
    const cost = scaledCost(g, L.cost); if (g.c.osm.gold < cost) return { err: _t`Hazine yetmiyor (${cost}).` };
    g.c.osm.gold -= cost; kn.law[id] = now; nizam(g, 1);
    logEv(g, _t`Kanunname: ${L.n}`, L.d, "olay", ["osm"]);
    return { text: _t`${L.n} ilan edildi. ${L.d}` };
  }
  if (kind === "arz") {
    const [i, a] = String(id).split("."), n = +i, A = ARZ[n];
    if (!A || !kn.arz.includes(n)) return { err: _t("Bu arz artık masada değil.") };
    (a === "y" ? A.y : A.n)(g); kn.arz = kn.arz.filter(x => x !== n);
    return { text: a === "y" ? _t("Arz kabul edildi; ferman yazıldı.") : _t("Arz reddedildi.") };
  }
  if (kind === "hint") {
    if (kn.hint) return { err: _t`Donanma yolda: ${kn.hint.end - now} ay.` };
    if (now - kn.hintAt < 36) return { err: _t("Donanma yeni döndü; tersane hazırlanıyor.") };
    if (g.owner.basra !== "osm" && g.owner.aden !== "osm") return { err: _t("Hint Okyanusu'na açılan bir limanın yok (Basra ya da Aden).") };
    const cost = scaledCost(g, 30); if (g.c.osm.gold < cost) return { err: _t`Hazine yetmiyor (${cost}).` };
    g.c.osm.gold -= cost; kn.hint = { at: now, end: now + 8, cost: 30 };
    logEv(g, _t("Hint seferi"), _t("Basra ve Süveyş tersanelerinden kadırgalar Hint Okyanusu'na açıldı."), "savas", ["osm"]);
    return { text: _t("Kadırgalar Hint Okyanusu'na açıldı. Sefer sekiz ay sürecek.") };
  }
  if (kind === "karantina") {
    const S = kn.sal; if (!S) return { err: _t("Şu an salgın yok.") };
    if (S.kar) return { err: _t("Karantina zaten sürüyor.") };
    const cost = scaledCost(g, 8); if (g.c.osm.gold < cost) return { err: _t`Hazine yetmiyor (${cost}).` };
    g.c.osm.gold -= cost; S.kar = 1; adlK(g, "esnaf", -3);
    return { text: _t("Karantina ilan edildi: yollara asker, limanlara kırk gün kuralı.") };
  }
  return { err: "?" };
}

export function kanunHtml(g) {
  const kn = ensureKn(g); if (!kn) return "";
  const now = monthIdx(g);
  const b = (k, t, n, ana) => `<button type="button" class="b s${ana ? " main" : ""}" data-rwp="${k}"${kapali(n)}>${etiket(t)}</button>`, az = c => g.c.osm.gold < c && _t("Hazine yetmiyor.");
  const nLaw = Object.keys(kn.law).length;
  const laws = Object.keys(LAW).filter(id => !LAW[id].need || LAW[id].need(g)).map(id => {
    const L = LAW[id], on = kn.law[id] != null, c = L.cost ? scaledCost(g, L.cost) : 0;
    return `<div class="${on ? "on" : ""}">` + satir(on ? "✓" : "📜", L.n, L.d, b("kanun:" + id, on ? _t("Kaldır") : _t("İlan et") + (c ? " · " + c : ""), on ? now - kn.law[id] < 6 && _t("Yeni çıkan kanun altı ay dolmadan kaldırılmaz.") : nLaw >= LAW_MAX ? _t`En çok ${LAW_MAX} kanun yürürlükte olabilir. Önce birini kaldır.` : az(c))) + `</div>`;
  }).join("");
  const arz = kn.arz.map(i => satir("✉", ARZ[i].t, "", b(`arz:${i}.y`, _t("Kabul"), "", 1) + b(`arz:${i}.n`, _t("Ret")))).join("");
  const hc = scaledCost(g, 30), hk = !kn.hint && now - kn.hintAt < 36, yok = g.owner.basra !== "osm" && g.owner.aden !== "osm";
  const hint = satir("🌊", _t("Hint Okyanusu seferi"), kn.hint ? _t`Donanma yolda: ${kn.hint.end - now} ay.` : hk ? _t`Tersane hazırlanıyor: ${36 - (now - kn.hintAt)} ay.` : _t("Sekiz ay sürer; baharat yolunu açar."), kn.hint ? "" : b("hint:x", _t("Gönder") + " · " + hc, hk ? _t("Donanma yeni döndü; tersane hazırlanıyor.") : yok ? _t("Hint Okyanusu'na açılan bir limanın yok (Basra ya da Aden).") : az(hc)));
  const S = kn.sal, kc = scaledCost(g, 8);
  const sal = S ? satir("☣", _t`Salgın: ${S.p.map(PN).join(", ")}`, S.kar ? _t("karantina") : _t("Karantina yoksa yayılır."), S.kar ? "" : b("karantina:x", _t("Karantina") + " · " + kc, az(kc), 1)) : "";
  return `<div class="rw-pal rw-kn"><b>${esc(_t("Kanun ve devlet işleri"))}</b><div class="pn-satlar">${sal}${arz}${hint}</div>`
    + `<p>${esc(_t`Kanunname (yürürlükte ${nLaw}/${LAW_MAX}):`)}</p><div class="pn-satlar">${laws}</div></div>`;
}
export const _knScenes = { sulhScene, salStart, hintEnd, LAW, ARZ };
