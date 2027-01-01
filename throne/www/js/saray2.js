// Saray ve hanedan (0.78.0). Kerem Kaya'nın listesinden üçüncü parti:
//  has oda ağaları (silahdar, çuhadar, rikabdar), Darüssaade ağası, veraset usulü (sancak ya da saray),
//  Topkapı'ya köşkler, nakkaşhane portresi, şairlerin himayesi, loncalar, tütün yasağı, damatların divanda yeri.
// Durum G.court.sr içinde; aylık işler sarayMonth, kart sarayHtml, düğmeler sarayAct.
import { kis } from "./meclikis.js";
import { tezgahSec } from "./tezgah.js";
import { sira, LONCA, AGA as AGAY } from "./varyant.js";
import { SAIRY } from "./varyant2.js";
import { _t } from "./i18n.js";
import { kapali, satir, etiket } from "./pano.js";
import { monthIdx, logEv } from "./realm.js";
import { courtFx as fx, scaledCost, grow, alivePashas, PASHAS } from "./court.js";
import { kidName } from "./harem.js";
import { esc, clamp } from "./util.js";

const roll = p => Math.random() < p;
const pick = a => a[Math.floor(Math.random() * a.length)];
const adlMod = (g, k, v) => { const A = g.court.adl; if (A && A.k && A.k[k] != null) A.k[k] = clamp(A.k[k] + v, 0, 100); };
const plot = (g, v) => { g.court.plot = clamp((g.court.plot || 0) + v, 0, 100); };

// has oda ağaları: her makamın üç adayı; adayın huyu ayda bir küçük etki verir
const AGA = {
  silahdar: { n: _t("Silahdar ağa"), d: _t("Padişahın kılıcını taşır; sarayın güvenliği ondan sorulur."),
    c: [[_t("Hasan Ağa"), "sadik"], [_t("Gürcü Mehmed Ağa"), "hirsli"], [_t("Bosnalı Ali Ağa"), "sert"]] },
  cuhadar: { n: _t("Çuhadar ağa"), d: _t("Padişahın kaftanlarını ve yağmurluğunu taşır; dışarıya giden her haber onun elinden geçer."),
    c: [[_t("Ahmed Ağa"), "sadik"], [_t("Arnavut Yusuf Ağa"), "hirsli"], [_t("Mustafa Ağa"), "sert"]] },
  rikabdar: { n: _t("Rikabdar ağa"), d: _t("Padişah ata binerken üzengiyi tutar; alaylarda hep yanındadır."),
    c: [[_t("Ömer Ağa"), "sadik"], [_t("Çerkes Hüseyin Ağa"), "hirsli"], [_t("Kara Davud Ağa"), "sert"]] },
};
const HUY = { sadik: _t("sadık"), hirsli: _t("hırslı"), sert: _t("sert") };
const KOSK = {
  sofa: { n: _t("Sofa Köşkü"), d: _t("Lale bahçesine bakan küçük bir köşk; padişah orada dinlenir."), cost: 16, fx: { sabir: 0.05 } },
  incili: { n: _t("İncili Köşk"), d: _t("Sarayburnu'nda denize bakan köşk; elçiler oradan donanmayı seyreder."), cost: 22, fx: { pres: 0.08 } },
  sepet: { n: _t("Sepetçiler Köşkü"), d: _t("Haliç kıyısında; donanma oradan uğurlanır, karşılanır."), cost: 20, fx: { mor: 0.004 } },
};

export function ensureSr(g) {
  const C = g.court; if (!C) return null;
  const now = monthIdx(g);
  if (!C.sr) C.sr = { aga: { silahdar: 0, cuhadar: 0, rikabdar: 0 }, agaAt: -99, dus: 55, dusAt: now + 9, ver: "sancak", kosk: {}, port: -99, sair: null, sairAt: now + 14, loncaAt: now + 11, tutun: 0, damatAt: now + 16 };
  return C.sr;
}

// ---------- Darüssaade ağası: haremin anahtarı onda
function dusScene(g) {
  const sr = g.court.sr, v = sira(g, "aga", AGAY.length + 1); if (v) return AGAY[v - 1](g);
  return { bg: "divan", t: _t("Darüssaade ağası"), ...kis(g, "kizlar"),
    x: _t("Kızlar ağası huzura geldi. Haremin bütün kapıları, Mekke ve Medine vakıflarının bütün gelirleri onun elinden geçer. Bu kez bir istekle geldi: Mekke ve Medine vakıflarının mütevelliliği kendi adamlarına verilsin. Valide Sultan bu isteği destekliyor."),
    ch: [
      { t: _t("İsteğini kabul et"), main: true, fx: g => { sr.dus = clamp(sr.dus + 15, 0, 100); adlMod(g, "saray", 4); g.court.rusvet = clamp((g.court.rusvet || 0) + 2, 0, 100); if (g.court.harem && g.court.harem.valide) g.court.harem.valide.sev = clamp((g.court.harem.valide.sev || 50) + 4, 0, 100); return _t("Ağa yerlere kadar eğildi. Harem bu ay sessiz ve memnun; vakıf defterleri ise artık onun kâtiplerinde."); } },
      { t: _t("Vakıflar Divan'ın denetiminde kalsın"), fx: g => { sr.dus = clamp(sr.dus - 10, 0, 100); adlMod(g, "ulema", 3); adlMod(g, "saray", -3); plot(g, 1); return _t("Ağa sessizce çekildi. Haremin koridorlarında fısıltılar başladı; ama vakıfların hesabı açık kaldı."); } },
      { t: _t("Ağayı Mısır'a sürgün et, yerine yenisini getir"), fx: g => { sr.dus = 40; adlMod(g, "saray", -6); plot(g, -3); grow(g, "cesaret", 0.4); logEv(g, _t("Darüssaade ağası sürüldü"), _t("Kızlar ağası görevden alınıp Mısır'a gönderildi."), "olay", ["osm"]); return _t("Ağa bir gecede Kahire yoluna çıkarıldı. Yeni ağa sana her şeyini borçlu; ve bunu biliyor."); } },
    ] };
}

// ---------- şairlerin himayesi
const SAIR = [
  { id: "baki", n: _t("Bâkî"), d: _t("Şairler sultanı; Kanuni'ye ağıt yazan büyük şair. Kadılık ve müderrislik istiyor."), to: 1600 },
  { id: "nevi", n: _t("Nev'î"), d: _t("Âlim bir şair; şehzadelere hocalık etmek istiyor."), to: 1599 },
  { id: "genc", n: _t("Genç bir şair"), d: _t("Kahvehanelerde okunan gazelleri dilden dile dolaşıyor; hicvi keskin."), to: 9999 },
];
function sairScene(g) {
  const v = sira(g, "sair", SAIRY.length + 3); if (v < SAIRY.length) return SAIRY[v](g);
  const sr = g.court.sr, list = SAIR.filter(s => g.y < s.to), s = pick(list);
  return { bg: "divan", t: _t`Şair huzurda: ${s.n}`, ...kis(g, "sair"), nes: "divit",
    x: _t`${s.d} Elinde sana sunduğu bir kaside var.`,
    ch: [
      { t: _t("Saray şairi yap, caize ver"), cost: 6, main: true, fx: g => { sr.sair = s.id; fx.pres(g, 2); grow(g, "zeka", 0.4); adlMod(g, "ulema", 1); logEv(g, _t("Saray şairi"), _t`${s.n} padişahın himayesine girdi.`, "olay", ["osm"]); return _t("Kaside Divan'da okundu; beyitleri ertesi gün çarşıda ezberlenmişti."); } },
      { t: _t("Kesesini ver, uğurla"), cost: 2, fx: g => { fx.pres(g, 1); return _t("Şair keseyi alıp eğildi. Kasidenin bir nüshası kütüphaneye kondu."); } },
      { t: _t("Kasideyi beğenme"), fx: g => { if (s.id === "genc") { adlMod(g, "reaya", -2); return _t("Genç şair kırgın çıktı. Bir hafta sonra kahvehanelerde sarayı hicveden bir gazel okunuyordu."); } return _t("Şair sessizce çekildi. Divan'da kimse onun adını bir daha anmadı."); } },
    ] };
}

// ---------- loncalar
function loncaScene(g) {
  const LL = [
    [_t("Ekmekçiler loncası"), _t("Un pahalandı; ekmekçiler narhın artırılmasını istiyor. Kadı narhı artırırsa yoksul aç kalır, artırmazsa fırınlar kapanır."), "ekmek"],
    [_t("Dericiler loncası"), _t("Dericiler, şehrin dışından gelen deri tüccarlarının çarşıya girmesini yasaklatmak istiyor."), "deri"],
    [_t("Kuyumcular loncası"), _t("Kuyumcular, kethüdalarının seçiminde Divan'ın karışmamasını istiyor; adaylardan biri sarayın sarrafı."), "kuyum"],
  ], v = sira(g, "lonca", LL.length + LONCA.length); if (v >= LL.length) return LONCA[v - LL.length](g);
  const L = LL[v];
  return { bg: "sehir", t: L[0], who: [{ ekmek: "nfirin", deri: "ndebbag", kuyum: "nkuyum" }[L[2]]], nes: L[2] === "kuyum" ? "tac" : L[2], x: L[1],
    ch: [
      tezgahSec(L[2]),
      { t: _t("Loncanın dediği olsun"), fx: g => { adlMod(g, "esnaf", 5); adlMod(g, "reaya", -2); return _t("Lonca ihtiyarları dua ederek çekildi. Çarşıda düzen sürüyor; yeni gelenler ise kapıda kaldı."); } },
      { t: _t("Kadı karar versin, narh ve kanun gözetilsin"), fx: g => { adlMod(g, "reaya", 2); adlMod(g, "esnaf", 1); if (g.court.adl) g.court.adl.v = clamp(g.court.adl.v + 1, 0, 100); return _t("Kadı iki tarafı dinledi, defteri açtı, kanunu okudu. Kimse tam memnun değil; kimse de haksızlığa uğramadı."); } },
      { t: _t("Loncayı dağıt, çarşı serbest olsun"), fx: g => { adlMod(g, "esnaf", -7); fx.gold(g, 4); fx.unrest(g, 0.01); return _t("Lonca mührü kırıldı. Fiyatlar biraz düştü; ama ustalar dükkânlarını kapatıp At Meydanı'nda toplandı."); } },
    ] };
}

// ---------- tütün: 1600'lerin başında Frenk gemileriyle gelir
function tutunScene(g) {
  const sr = g.court.sr;
  return { bg: "sehir", t: _t("Tütün"), ...kis(g, "tutun"), nes: "cubuk",
    x: _t("İngiliz ve Venedik gemileri yeni bir mal getirdi: tütün. Kahvehanelerde, kışlalarda herkes çubuk tüttürüyor. Yangınlar arttı; ulema \"israf ve bid'at\" diyor. Gümrük emini ise tütünden iyi vergi alınacağını söylüyor."),
    ch: [
      { t: _t("Yasakla"), fx: g => { sr.tutun = 1; adlMod(g, "ulema", 4); adlMod(g, "asker", -3); adlMod(g, "esnaf", -2); return _t("Tütün yasaklandı. Çubuklar kırıldı; ama kışlaların arka odalarında duman eksik olmadı."); } },
      { t: _t("Vergilendir"), main: true, fx: g => { sr.tutun = 2; fx.gold(g, 6); adlMod(g, "ulema", -2); return _t("Tütüne gümrük kondu. Hazine yeni bir gelir buldu; ulema ise homurdanıyor."); } },
      { t: _t("Karışma"), fx: g => { sr.tutun = 3; adlMod(g, "asker", 1); return _t("Tütün serbestçe satıldı. Kahvehanelerin tavanları sararmaya başladı."); } },
    ] };
}

// ---------- damatlar divanda
function damatScene(g, k) {
  const id = k.wed, P = PASHAS[id], nm = kidName(k);
  return { bg: "divan", sor: 1, t: _t`Damat paşa: ${P.short}`, who: [id],
    x: _t`${P.name}, ${nm} ile evli ve Divan'da daha büyük bir yer istiyor. Padişahın damadı olmak ona hem itibar hem düşman getirdi; öteki vezirler onun her sözünü saraya taşınmış bir haber gibi dinliyor.`,
    ch: [
      { t: _t("Kubbe vezirliğine yükselt"), main: true, fx: g => { fx.sad(g, id, 10); fx.bond(g, id, { guv: 6 }); fx.allSad(g, -2, id); return _t`${P.short} kubbe altında yerini aldı. Öteki vezirler ona gülümsüyor; ama birbirlerine bakışları başka.`; } },
      { t: _t("Taşrada büyük bir beylerbeyilik ver"), fx: g => { fx.sad(g, id, 4); plot(g, -1); return _t`${P.short} İstanbul'dan uzakta, büyük bir eyalete gönderildi. Sultan eşi ise saraydan ayrılmadı.`; } },
      { t: _t("Yerinde kalsın"), fx: g => { fx.sad(g, id, -6); if (k) k.sad = clamp((k.sad || 60) - 4, 0, 100); return _t`${P.short} sessizce eğildi. Sultan eşi bu akşam haremde senden şikâyet etti.`; } },
    ] };
}

export function sarayMonth(g, R) {
  const sr = ensureSr(g); if (!sr) return;
  const C = g.court, now = monthIdx(g);
  // has oda ağalarının huyları
  for (const k in sr.aga) { const h = AGA[k].c[sr.aga[k]][1];
    if (h === "sadik") plot(g, -0.08); else if (h === "hirsli") { plot(g, 0.06); g.court.rusvet = clamp((g.court.rusvet || 0) + 0.05, 0, 100); } else adlMod(g, "saray", -0.08); }
  // Darüssaade'nin gücü haremin huzurunu ve entrikayı iter
  if (sr.dus > 70) plot(g, 0.05);
  // veraset usulü
  const H = C.harem;
  if (H && H.kids) {
    const sons = H.kids.filter(k => k.alive && k.g === "e" && (now - k.born) >= 15 * 12);
    if (sr.ver === "sancak") { for (const k of sons) if (k.sancak && k.sancak !== "saray") k.siyaset = clamp((k.siyaset || 10) + 0.12, 0, 100); if (sons.length > 1) plot(g, 0.03 * (sons.length - 1)); }
    else { plot(g, -0.04); for (const k of sons) k.sad = clamp((k.sad || 60) - 0.1, 0, 100); }
  }
  // köşkler
  for (const id in sr.kosk) { const f = KOSK[id].fx; if (f.sabir) grow(g, "sabir", f.sabir); if (f.pres) fx.pres(g, f.pres); if (f.mor) fx.mor(g, f.mor); }
  if (sr.tutun === 2) fx.gold(g, 0.3);
  if (!R || !R.events) return;
  if (now >= sr.dusAt) { sr.dusAt = now + 14 + Math.floor(Math.random() * 8); R.events.push({ court: dusScene(g) }); return; }
  if (now >= sr.sairAt) { sr.sairAt = now + 18 + Math.floor(Math.random() * 10); R.events.push({ court: sairScene(g) }); return; }
  if (now >= sr.loncaAt) { sr.loncaAt = now + 12 + Math.floor(Math.random() * 8); R.events.push({ court: loncaScene(g) }); return; }
  if (!sr.tutun && g.y >= 1601 && roll(0.15)) { sr.tutun = -1; R.events.push({ court: tutunScene(g) }); return; }
  if (now >= sr.damatAt) { sr.damatAt = now + 20 + Math.floor(Math.random() * 10); const k = H && H.kids.find(x => x.alive && x.wed && C.p[x.wed] && C.p[x.wed].alive && PASHAS[x.wed]); if (k) { R.events.push({ court: damatScene(g, k) }); return; } }
}

export function sarayAct(g, kind, id) {
  const sr = ensureSr(g), now = monthIdx(g);
  if (kind === "aga") { if (!AGA[id]) return { err: "?" }; if (now - sr.agaAt < 6) return { err: _t("Has odada bu kadar sık değişiklik olmaz; ağalar huzursuzlanır.") };
    sr.aga[id] = (sr.aga[id] + 1) % 3; sr.agaAt = now; adlMod(g, "saray", -2); const [n, h] = AGA[id].c[sr.aga[id]];
    return { text: _t`${AGA[id].n} artık ${n} (${HUY[h]}).` }; }
  if (kind === "ver") { sr.ver = sr.ver === "sancak" ? "saray" : "sancak"; plot(g, 2);
    logEv(g, _t("Veraset usulü değişti"), sr.ver === "sancak" ? _t("Şehzadeler yeniden sancağa çıkacak.") : _t("Şehzadeler artık sarayda, gözetim altında büyüyecek."), "hukumdar", ["osm"]);
    return { text: sr.ver === "sancak" ? _t("Eski kanun: şehzadeler sancakta yönetmeyi öğrenecek. Ama sancaktaki her şehzadenin etrafında bir kapı halkı toplanır.") : _t("Şehzadeler sarayda kalacak. Taht kavgası azalır; ama devlet görmemiş bir şehzade tahta çıkabilir.") }; }
  if (kind === "kosk") { const K = KOSK[id]; if (!K) return { err: "?" }; if (sr.kosk[id]) return { err: _t("Bu köşk zaten yapıldı.") }; const cost = scaledCost(g, K.cost); if (g.c.osm.gold < cost) return { err: _t("Hazine yetmiyor.") };
    g.c.osm.gold -= cost; sr.kosk[id] = now; fx.pres(g, 2); logEv(g, _t`${K.n} yapıldı`, K.d, "olay", ["osm"]); return { text: _t`Hassa mimarları ${K.n} için temel attı. ${K.d}` }; }
  if (kind === "portre") { if (now - sr.port < 60) return { err: _t("Nakkaşhane son portreni daha yeni bitirdi.") }; const cost = scaledCost(g, 5); if (g.c.osm.gold < cost) return { err: _t("Hazine yetmiyor.") };
    g.c.osm.gold -= cost; sr.port = now; fx.pres(g, 3); grow(g, "sabir", 0.4); logEv(g, _t("Nakkaşhane portresi"), _t("Padişahın portresi şemâilnameye eklendi."), "olay", ["osm"]);
    return { text: _t("Nakkaşbaşı günlerce karşında oturdu. Portren, atalarının portrelerinin yanında şemâilnameye girdi; Frenk elçileri bir nüshasını istedi.") }; }
  return { err: "?" };
}

export function sarayHtml(g) {
  const sr = ensureSr(g); if (!sr) return "";
  const now = monthIdx(g);
  const b = (k, t, n) => `<button type="button" class="b s" data-rwp="${k}"${kapali(n)}>${etiket(t)}</button>`, az = c => g.c.osm.gold < c && _t("Hazine yetmiyor.");
  const an = now - sr.agaAt < 6 && _t("Has odada bu kadar sık değişiklik olmaz; ağalar huzursuzlanır.");
  const aga = Object.keys(AGA).map(k => { const [n, h] = AGA[k].c[sr.aga[k]]; return satir({ silahdar: "🗡", cuhadar: "🧥", rikabdar: "🐎" }[k], AGA[k].n, n + " · " + HUY[h], b("aga:" + k, _t("Değiştir"), an), AGA[k].d); }).join("");
  const kosk = Object.keys(KOSK).map(k => { const c = scaledCost(g, KOSK[k].cost); return satir("🏡", KOSK[k].n, sr.kosk[k] ? "✓ " + _t("Yapıldı") : KOSK[k].d, sr.kosk[k] ? "" : b("kosk:" + k, _t("Yaptır") + " · " + c, az(c))); }).join("");
  const dus = sr.dus >= 70 ? _t("çok güçlü") : sr.dus >= 45 ? _t("dengede") : _t("zayıf"), pc = scaledCost(g, 5);
  const sair = sr.sair ? (SAIR.find(s => s.id === sr.sair) || {}).n : _t("yok");
  return `<div class="rw-pal rw-sr"><b>${esc(_t("Saray ve hanedan"))}</b><small>${esc(_t`Darüssaade ağası: ${dus} · Saray şairi: ${sair}`)}</small><div class="pn-satlar">${aga}`
    + satir("👑", _t("Veraset"), sr.ver === "sancak" ? _t("Şehzadeler sancakta yetişiyor") : _t("Şehzadeler sarayda tutuluyor"), b("ver:x", sr.ver === "sancak" ? _t("Saraya al") : _t("Sancağa gönder")))
    + satir("🖼", _t("Nakkaşhane portresi"), _t("Yüzün minyatür olarak kalır."), b("portre:x", _t("Yaptır") + " · " + pc, now - sr.port < 60 ? _t("Nakkaşhane son portreni daha yeni bitirdi.") : az(pc)))
    + kosk + `</div></div>`;
}
export const _srScenes = { dusScene, sairScene, loncaScene, tutunScene, damatScene };
