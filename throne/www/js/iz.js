// Karakter hafızası ve merak (madde 35, 36, 38, 39, 40):
//  "Bunu hatırlayacak" işareti, yatarken yarına kalan merak ve sabah cevabı, uzun aradan sonra "Sen yokken",
//  oyunun zorluğu, tahtın basamakları, devletin gidişatı ve çocuklukta tanıdıkların padişahlıkta geri dönmesi.
import { kis } from "./meclikis.js";
import { _t } from "./i18n.js";
import { S, R, hooks, isteMi, journal, dayIndex, mod } from "./state.js";
import { CHAR } from "./config.js";
import { changeRel, growTrait, minuteListeners, fatherAway } from "./sim.js";
import { talkerCanvas, LOOKS } from "./talker.js";
import { whoName } from "./facts.js";
import { modal } from "./ui.js";
import { calloutOpen } from "./callout.js";
import { monthIdx, logEv } from "./realm.js";
import { courtFx as fx, grow } from "./court.js";
import { esc, clamp } from "./util.js";
import { merakEk } from "./merak2.js";

// ---------- "Annen bunu hatırlayacak"
let top = {}, izT = 0;
hooks.iz = (id, dim, amt) => {
  if (!S || !CHAR[id] || S.p.state === "uyuyor") return;
  top[id] = (top[id] || 0) + amt; clearTimeout(izT);
  izT = setTimeout(() => { const L = Object.entries(top).filter(([, v]) => Math.abs(v) >= 3).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])); top = {}; if (L.length) isaret(L[0][0], L[0][1]); }, 700);
};
function isaret(id, v) {
  const m = S.w.iz ||= {}; (m[id] ||= []).push({ d: dayIndex(), v }); if (m[id].length > 12) m[id].shift();
  document.querySelector(".iz")?.remove();
  const e = document.createElement("div"); e.className = "iz" + (v < 0 ? " kotu" : ""); e.setAttribute("role", "status");
  e.innerHTML = `<canvas width="88" height="88" aria-hidden="true"></canvas><span></span>`;
  e.querySelector("span").textContent = v < 0 ? _t`${whoName(id)} bunu unutmayacak` : _t`${whoName(id)} bunu hatırlayacak`;
  document.body.appendChild(e); try { talkerCanvas(e.querySelector("canvas"), id, { t: 1, talk: 0, expr: v < 0 ? "ofkeli" : "mutlu" }); } catch (_) { e.querySelector("canvas").remove(); }
  const art = document.querySelector("#scene:not([hidden]) .art"), k = art && innerHeight > innerWidth && !document.querySelector("#sc-bubble.low:not([hidden])") && art.getBoundingClientRect();
  if (k && k.height > 150) { e.classList.add("resimde"); e.style.bottom = Math.round(innerHeight - k.bottom + 8) + "px"; }   // dik telefonda resmin alt kenarında durur, cevapları örtmez
  setTimeout(() => e.classList.add("out"), 2600); setTimeout(() => e.remove(), 3100);
}

// ---------- zorluk
export const ZORLUK = [["kolay", _t("Kolay"), _t("Becerilerin çabuk gelişir, hataların az kırar.")], ["olagan", _t("Olağan"), _t("Oyunun asıl dengesi.")], ["zor", _t("Zor"), _t("Beceriler yavaş gelişir, kırdığın kalp zor onarılır.")]];
export const zorKat = () => S && S.w.zor === "kolay" ? 1.3 : S && S.w.zor === "zor" ? 0.75 : 1;
hooks.zorKat = zorKat;
hooks.zorRel = amt => amt < 0 && S ? S.w.zor === "zor" ? amt * 1.5 : S.w.zor === "kolay" ? amt * 0.6 : amt : amt;

// ---------- tahtın basamakları
const BAS = [_t("Şehzade"), _t("Adı duyulan"), _t("Sözü dinlenen"), _t("Ardında adam olan"), _t("Tahta layık"), _t("Taht hazır")];
export function basamakHtml(pct) {
  const k = Math.min(5, Math.floor(pct / 20)), kal = (k + 1) * 20 - pct;
  return `<div class="bsm" role="img" aria-label="${esc(BAS[k])}">${BAS.slice(1).map((n, i) => `<i class="${i < k ? "on" : i === k ? "cur" : ""}" style="--h:${22 + i * 13}px"></i>`).join("")}<b aria-hidden="true">♛</b></div>`
    + `<p class="bsm-t"><b>${esc(BAS[k])}</b>${k < 5 ? ` <small>${esc(_t`Sıradaki basamak: ${BAS[k + 1]}. ${kal} puan kaldı.`)}</small>` : ""}</p>`;
}

// ---------- merak: yatarken bir soru, sabah cevabı
const akce = n => { S.w.akce = Math.max(0, S.w.akce + n); };
// ilişkisi tutulmayan kişilerde iyilik şöhretine yazılır
const rel = (id, dim, n) => { if (S.w.rels[id]) changeRel(id, dim, n); else S.w.itibar = Math.min(100, (S.w.itibar ?? 10) + (n >= 4 ? 1 : 0.5)); };
const O = [
  { id: "kagit", s: _t("Kapının altından katlanmış bir kâğıt itildi. Gözlerin kapanıyor; sabah okuyacaksın."), t: _t("Kapının altındaki kâğıt"), who: "yahya", x: _t("Kâğıtta titrek bir yazı: \"Şehzadem, anam hasta, hekime verecek param yok. Adımı yazmaya utandım.\" Mürekkep lekesinden Yahya'nın eli belli."),
    c: [[_t("Parayı gizlice yastığının altına koy (20 akçe)"), 20, () => { rel("yahya", "sevgi", 5); growTrait("sabir", 0.5); return _t("Ertesi gün Yahya defterini açarken gözleri doldu ama bir şey demedi. Sen de demedin."); }], [_t("Hekimbaşını evine yolla"), 0, () => { rel("yahya", "sevgi", 3); growTrait("siyasi", 0.4); return _t("Hekim gitti, ilacını verdi. Yahya akşam elini öpmeye geldi."); }]] },
  { id: "tay", s: _t("Ahırdan garip bir kişneme geldi. Seyis Hasan'ın feneri hâlâ yanıyor."), t: _t("Ahırda yeni doğan"), who: "seyis", x: _t("Sabah Hasan kapıda, yüzü yorgun ama gülüyor: \"Gece bir tay doğdu, şehzadem. Alnında ay gibi bir akıtma var. Adını siz koyun.\""),
    c: [[_t("\"Hilal olsun\""), 0, () => { rel("seyis", "sevgi", 4); growTrait("binicilik", 0.4); return _t("Hasan tayın kulağına üç kez fısıldadı: \"Hilal.\" Tay ayağa kalkmaya çalıştı, düştü, yine kalktı."); }], [_t("\"Adını sen koy, gece başında sen bekledin\""), 0, () => { rel("seyis", "saygi", 5); return _t("Hasan bir an sustu. \"O zaman Sabır olsun,\" dedi. Bu iyiliği unutmayacağı belliydi."); }]] },
  { id: "golge", s: _t("Bahçe duvarının dibinde bir gölge kımıldadı, sonra kayboldu."), t: _t("Duvarın dibindeki gölge"), who: "muhafiz", x: _t("Muhafız Davud bir delikanlının kolundan tutmuş getiriyor: \"Narları çalıyormuş.\" Çocuğun koynunda üç nar, ayağında tek pabuç var."),
    c: [[_t("Narları ver, bırak gitsin"), 0, () => { rel("muhafiz", "sevgi", 1); S.w.itibar = Math.min(100, (S.w.itibar ?? 10) + 1); return _t("Çocuk koşarken bir kez dönüp baktı. Öğleye kadar bütün mahalle bunu konuştu."); }], [_t("Bahçıvana çırak yap"), 0, () => { growTrait("siyasi", 0.6); return _t("Bahçıvan başını kaşıdı ama kabul etti. Çocuk o akşam ilk kez iki pabuçla yattı."); }]] },
  { id: "sandik", s: _t("Annenin dairesinden tıkırtılar geliyor. Bu saatte eski bir sandığı açtırmış."), t: _t("Annenin eski sandığı"), who: "anne", x: _t("Sandıktan senin ilk entarin çıkmış; avuç içi kadar. Annen kumaşı katlıyor: \"Bunu saklayayım mı, yoksa bir yoksul çocuğa mı verelim?\""),
    c: [[_t("\"Sakla anne\""), 0, () => { rel("anne", "sevgi", 5); return _t("Annen entariyi göğsüne bastırdı. \"Saklarım,\" dedi. \"Sen büyüsen de.\""); }], [_t("\"Bir çocuğu ısıtsın\""), 0, () => { rel("anne", "saygi", 5); growTrait("sabir", 0.3); return _t("Annen uzun uzun yüzüne baktı. \"Büyümüşsün,\" dedi."); }]] },
  { id: "kilic", s: _t("Ferhad Ağa bugün giderken \"Yarın sana bir şey göstereceğim\" dedi. Ne olduğunu söylemedi."), t: _t("Ferhad Ağa'nın gösterdiği"), who: "ferhad", x: _t("Bir bezin içinden çentikli eski bir kılıç çıkarıyor: \"Babamındı. Her çentik bir hikâye. Bugün talimde bununla mı çalışalım, yoksa anlatayım mı?\""),
    c: [[_t("\"Kılıcı ver\""), 0, () => { growTrait("kuvvet", 0.7); rel("ferhad", "saygi", 3); return _t("Kılıç sandığından ağırdı. Bir saat sonra kolların titriyordu; Ferhad Ağa gülüyordu."); }], [_t("\"Anlat\""), 0, () => { growTrait("cesaret", 0.6); rel("ferhad", "sevgi", 4); return _t("En derin çentiğin hikâyesini anlatırken sesi kısıldı. Bunu kimseye anlatmadığını söyledi."); }]] },
  { id: "kitap", s: _t("Kütüphanede bir kitabın arasından eski bir harita ucu sarkıyordu. Vakit geçti, bakamadın."), t: _t("Kitabın arasındaki harita"), who: "abdi", x: _t("Abdi Efendi haritayı açıyor: Kütahya'nın altındaki su yolları. Bir köşesinde silik bir işaret var. \"Bunu elli yıldır kimse açmadı,\" diyor."),
    c: [[_t("Haritayı birlikte temize çekin"), 0, () => { growTrait("zeka", 0.7); rel("abdi", "sevgi", 4); return _t("Bütün sabah iki baş bir kâğıdın üstünde eğildi. İşaret eski bir çeşmeymiş; suyu hâlâ akıyormuş."); }], [_t("Yerini gidip kendin ara"), 0, () => { growTrait("gozlem", 0.8); return _t("İşaretin gösterdiği yerde yosunlu bir taş ve altında buz gibi bir su buldun."); }]] },
  { id: "mutfak", s: _t("Mutfaktan bu saatte tarçın kokusu geliyor. Hüseyin Usta gizli bir şey pişiriyor."), t: _t("Gece pişen tatlı"), who: "asci", x: _t("Hüseyin Usta kapağı kaldırıyor: üstü çatlamış bir güllaç denemesi. \"Olmadı,\" diyor. \"Bir tadın, açık söyleyin.\""),
    c: [[_t("\"Gülsuyu fazla\""), 0, () => { growTrait("gozlem", 0.5); rel("asci", "saygi", 4); return _t("Hüseyin Usta bir kaşık aldı, başını salladı: \"Doğru söylediniz. Bana burada kimse doğruyu söylemez.\""); }], [_t("\"Çok güzel olmuş\""), 0, () => { growTrait("sosyal", 0.4); rel("asci", "sevgi", 4); return _t("Usta sevindi. Sana büyük bir tabak daha koydu; onu da yemek zorunda kaldın."); }]] },
  { id: "yildiz", s: _t("Hoca Sinan Efendi avluda tek başına göğe bakıyordu. Seni görünce hemen içeri girdi."), t: _t("Hocanın göğe bakışı"), who: "hoca", x: _t("Hocaya soruyorsun. Biraz utanıyor: \"Gençken müneccim olmak isterdim. Babam izin vermedi.\" Cebinden kendi çizdiği bir yıldız kâğıdı çıkarıyor."),
    c: [[_t("\"Bana da öğretin\""), 0, () => { growTrait("zeka", 0.6); rel("hoca", "sevgi", 5); return _t("Hoca o gün dersi yarım bıraktı ve sana yedi yıldızın adını öğretti."); }], [_t("Kâğıdı çerçeveletip ona hediye et (15 akçe)"), 15, () => { rel("hoca", "sevgi", 6); rel("hoca", "saygi", 2); return _t("Ertesi hafta kâğıt dershanenin duvarındaydı. Hoca her derste bir kez ona bakıyor."); }]] },
];
O.push(...merakEk({ rel, growTrait, itibar: n => { S.w.itibar = Math.min(100, (S.w.itibar ?? 10) + n); } }));
const izin = o => (!o.who || LOOKS[o.who]) && !(o.baba && fatherAway());
const kalan = () => { const g = S.w.merakG ||= []; return O.filter(o => izin(o) && !g.includes(o.id)); };
export function merakSoz() {   // yatarken: yarına kalan soru
  if (!S || dayIndex() < 1) return "";
  let m = S.w.merak; if (!m) { const L = kalan(); if (!L.length) return ""; m = S.w.merak = { id: L[(dayIndex() * 5) % L.length].id, d: dayIndex() + (mod() < 300 ? 0 : 1) }; }
  const o = O.find(x => x.id === m.id); return o ? o.s : "";
}
hooks.merakSoz = merakSoz;
function cevap(bas) {
  const m = S.w.merak, o = m && O.find(x => x.id === m.id); S.w.merak = null; if (!o) return false;
  (S.w.merakG ||= []).push(o.id); if (S.w.rels[o.who] && !S.w.known[o.who]) S.w.known[o.who] = true;
  modal(o.t, (bas ? bas + "\n\n" : "") + o.x, o.c.map(([t, para, f], i) => ({ text: t, main: !i, disabled: para > S.w.akce, fn: () => { if (para > S.w.akce) return; if (para) akce(-para); const r = f(); journal(o.t + ": " + r, "iliski"); modal(o.t, r, [{ text: _t("Tamam"), main: true }]); hooks.render(); } })), "");
  const c = document.createElement("canvas"); c.className = "mrk"; const h = document.getElementById("m-title"); if (o.who && h) { document.getElementById("m-title").parentNode.querySelector(".mrk")?.remove(); h.before(c); try { const L = () => { if (!c.isConnected) return; talkerCanvas(c, o.who, { t: performance.now() / 1000, talk: 0 }); if (document.getElementById("m-title").textContent === o.t && !document.getElementById("modal").hidden) requestAnimationFrame(L); else c.remove(); }; L(); } catch (_) { c.remove(); } }
  return true;
}
const bos = () => S && S.p.state === "uyanik" && !R.scene && !R.hold && !R.travelling && !isteMi() && !R.ulakAcik && !R.preview && !calloutOpen() && document.getElementById("modal").hidden && document.getElementById("title").hidden;
minuteListeners.push(() => { const m = S.w.merak; if (m && dayIndex() >= m.d && mod() >= 370 && mod() < 1200 && bos()) cevap(""); });
// uzun aradan sonra: saat senin için durmuştu, hiçbir şey kaybolmaz; bekleyen merak hemen cevaplanır
export function donus(savedAt) {
  if (!S || !savedAt || Date.now() - savedAt < 4 * 3600e3 || dayIndex() < 1) return;
  if (!S.w.merak) { const L = kalan(); if (!L.length) return; S.w.merak = { id: L[0].id, d: dayIndex() }; }
  let n = 0; const go = () => { if (!S || !S.w.merak) return; if (bos()) cevap(_t("Sen yokken saray seni bekledi; hiçbir şey kaybolmadı.")); else if (n++ < 40) setTimeout(go, 1500); }; setTimeout(go, 900);
}

// ---------- devletin gidişatı: son altı ayın nizamı, hazinesi ve huzuru
export function gidisat(g) {
  const C = g.court; if (!C) return null; const H = C.hist || [], a = H[Math.max(0, H.length - 7)], b = H[H.length - 1];
  const k = a && b && a !== b ? clamp((b.nizam - a.nizam) / 4, -2, 2) + clamp((b.gold - a.gold) / 60, -1, 1) : 0, u = g.c.osm ? g.c.osm.unrest || 0 : 0;
  const v = k - u * 3 - (C.nizam < 25 ? 1 : 0) - (C.debt > 0 ? 0.3 : 0);
  return v > 0.7 ? ["↗", _t("Devlet yükseliyor"), "iyi"] : v > -0.7 ? ["→", _t("Devlet yerinde sayıyor"), ""] : v > -1.8 ? ["↘", _t("Devlet sarsılıyor"), "orta"] : ["↓", _t("Devlet geriliyor"), "kotu"];
}

// ---------- çocuklukta tanıdıkların padişahlıkta geri döner
const GERI = [
  { k: "yorukCocuk", ay: 7, f: g => ({ bg: "divan", t: _t("Eski bir çocuk: Kerem"), ...kis(g, "kerem"), x: _t("Kapıda iri bir Yörük beyi bekliyor; elinde bembeyaz bir tay. \"Beni bağışladığınız gece on yaşındaydım, padişahım. Kütahya'da, ahırda. Bu tay size.\""), ch: [
    { t: _t("Tayı kabul et, obasına ferman ver"), main: true, fx: g => { fx.pres(g, 3); fx.unrest(g, -0.01, 6); return _t("Kerem Bey obasına fermanla döndü. O yaz Yörükler vergilerini kendileri getirdi."); } },
    { t: _t("\"Ordumda yerin var\""), fx: g => { fx.pres(g, 1); g.court.disiplin = clamp((g.court.disiplin || 50) + 3, 0, 100); return _t("Kerem Bey ertesi sabah kırk atlıyla geldi. Hepsi eyersiz binebiliyor."); } }] }) },
  { k: "yorukKin", ay: 9, f: g => ({ bg: "divan", t: _t("Unutulmayan sopa"), ...kis(g, "sopa"), x: _t("Bir Yörük obası vergi vermiyor. Beylerinin adı Kerem. Çocukken Kütahya'da at çaldı diye kadıya verdiğin çocuk; sırtındaki izleri herkese gösteriyormuş."), ch: [
    { t: _t("Özür fermanı ve bir at gönder"), cost: 6, main: true, fx: g => { fx.unrest(g, -0.012, 6); grow(g, "sabir", 0.6); return _t("Fermanı okuyunca uzun süre sustu. Obası o güz yaylaya sessizce çıktı."); } },
    { t: _t("Vergiyi askerle topla"), fx: g => { fx.gold(g, 8); fx.unrest(g, 0.02, 8); return _t("Vergi toplandı. Dağlarda senin adınla yeni bir türkü söyleniyor; sözleri iyi değil."); } }] }) },
  { k: "agop", ay: 14, f: g => ({ bg: "divan", t: _t("Agop Usta'nın hediyesi"), ...kis(g, "agop"), x: _t("Kütahya'dan altı araba çini geldi. Üstündeki kâğıtta yalnız şu yazıyor: \"Yangında kovayı elime siz vermiştiniz. Ustalar unutmaz. Agop.\""), ch: [
    { t: _t("Çinileri yeni bir camiye ver"), main: true, fx: g => { fx.pres(g, 4); return _t("Mihrap Agop'un laleleriyle döşendi. Ustanın adı bir köşeye küçücük yazıldı."); } },
    { t: _t("Sat, parasını yangın sandığına koy"), fx: g => { fx.gold(g, 10); fx.unrest(g, -0.006, 6); return _t("O yıl İstanbul'da yanan her dükkâna sandıktan yardım gitti."); } }] }) },
  { k: "sipahiKin", ay: 11, f: g => ({ bg: "sefer", t: _t("Hızır Bey'in kini"), ...kis(g, "hizir"), x: _t("Eski bir düşman: Hızır Bey. Kütahya'da onu herkesin önünde küçük düşürmüştün. Şimdi üç sancağın sipahisi onun sözüne bakıyor ve sefere gelmiyor."), ch: [
    { t: _t("Onu huzuruna çağır, elini uzat"), chance: g => clamp(0.45 + ((g.court.traits || {}).ikna || 0) / 180, 0.3, 0.9), main: true, fx: (g, ok) => { if (ok) { fx.pres(g, 2); g.court.disiplin = clamp((g.court.disiplin || 50) + 4, 0, 100); return _t("Uzattığın ele baktı, sonra öptü. \"On yıl bekledim bunu,\" dedi."); } fx.unrest(g, 0.012, 6); return _t("Elini görmezden geldi. Kapıdan çıkarken kılıcının sesi avluda çınladı."); } },
    { t: _t("Tımarını elinden al"), fx: g => { fx.gold(g, 6); fx.unrest(g, 0.016, 8); return _t("Tımar hazineye geçti. Hızır Bey dağa çıktı."); } }] }) },
  { k: "rusvet", ay: 18, f: g => ({ bg: "divan", t: _t("Eski bir kese"), ...kis(g, "kese"), x: _t("Bir tüccar gülümseyerek eğiliyor: \"Kütahya'da bir kesemi kabul etmiştiniz, padişahım. Şimdi gümrük işim var; kese bu sefer daha ağır.\""), ch: [
    { t: _t("Keseyi yüzüne çarp"), main: true, fx: g => { g.court.rusvet = clamp((g.court.rusvet || 0) - 3, 0, 100); fx.pres(g, 2); return _t("Altınlar mermere saçıldı. O gün divanda kimse kese çıkarmadı."); } },
    { t: _t("Al ve işini gör"), fx: g => { fx.gold(g, 14); g.court.rusvet = clamp((g.court.rusvet || 0) + 4, 0, 100); return _t("Kese ağırdı. Akşama kadar üç tüccar daha geldi."); } }] }) },
];
export function izMonth(g, res) {
  const C = g.court; if (!C || !C.sehzade || !C.rels || !res || !res.events) return;
  const ol = C.rels.olay || {}, Z = C.iz ||= { b: monthIdx(g), g: [] }, ay = monthIdx(g) - Z.b;
  const e = GERI.find(x => ol[x.k] && ay >= x.ay && !Z.g.includes(x.k)); if (!e || ay - (Z.son ?? -9) < 4) return;
  Z.g.push(e.k); Z.son = ay; const s = e.f(g); res.events.push({ court: s }); logEv(g, s.t, s.x, "saray");
}
