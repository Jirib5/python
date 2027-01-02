// Bul (2.34): "ne yapmak istiyorsun?" Oyuncu işi seçer, ekran o işin sayfasını ve sekmesini açar.
//  Her satır: ad, simge, komut (realmui act), sekmenin adı (bolum.js data-bl), aranınca tutan başka kelimeler. Komut "sayfa" ise sayfanın kendisi açılır.
import { _t } from "./i18n.js";
import { $, esc } from "./util.js";
import { modal, closeModal } from "./ui.js";
import { simgeSvg } from "./simge.js";
import { sound } from "./audio.js";
import { bolumAd } from "./bolum.js";

const HZ = () => _t("Hazine"), AM = () => _t("Ambar"), HL = () => _t("Halk"), DV = () => _t("Divan"), YN = () => _t("Yeniçeri"), CH = () => _t("Devlet"), PD = () => _t("Padişah"), TR = () => _t("Tersane"), OT = () => _t("Ordu"), EL = () => _t("Elçiler"), AR = () => _t("Dış ilişkiler"), CS = () => _t("Casuslar"), IM = () => _t("İmar"), EY = () => _t("Eyaletler"), AI = () => _t("Aile"), EN = () => _t("Enderun"), TP = () => _t("Cebehane"), GV = () => _t("Görevler");
const LIS = () => [
  { ad: _t("Para bul"), ic: "kese", L: [
    [_t("Çarşıyı denetle"), "terazi", "hazine", _t("Düzen"), HZ, _t("esnaf vergi para")],
    [_t("Borç al"), "kese", "hazine", _t("Düzen"), HZ, _t("para sarraf faiz")],
    [_t("Vergiyi ayarla"), "tac", "hazine", _t("Vergi"), HZ, _t("para gelir")],
    [_t("Saray masrafını kıs"), "tabak", "hazine", _t("Düzen"), HZ, _t("para gider tasarruf")],
    [_t("Buğday sat"), "basak", "ambar", _t("Buğday"), AM, _t("para tüccar ambar")],
    [_t("Akçeyi hafiflet"), "terazi", "ambar", _t("Akçe"), AM, _t("para darphane")],
    [_t("Kervan yolla"), "at", "ist", _t("Yollar"), CS, _t("para ticaret ipek baharat")]] },
  { ad: _t("Halkı sevindir"), ic: "el", L: [
    [_t("Dava dinle"), "terazi", "halk", _t("Dava"), HL, _t("adalet mahkeme şikâyet")],
    [_t("Kese dağıt"), "kese", "halk", _t("Kese dağıt"), HL, _t("yardım para gönül")],
    [_t("Yoksula ekmek"), "basak", "ambar", _t("Buğday"), AM, _t("buğday açlık kıtlık")],
    [_t("Fiyatlara sınır koy"), "terazi", "ambar", _t("Akçe"), AM, _t("narh pahalı ekmek")],
    [_t("Şenlik yap"), "yildiz", "elci", _t("Bayram"), EL, _t("sünnet bayram eğlence")],
    [_t("Fişek gecesi"), "yildiz", "elci", _t("Bayram"), EL, _t("şenlik haliç havai yaz")],
    [_t("Kılık değiştirip gez"), "kaftan", "!tebdil", "", HL, _t("tebdil çarşı gizli")]] },
  { ad: _t("Orduyu güçlendir"), ic: "kilic", L: [
    [_t("Maaş öde"), "kazan", "ocak", _t("Neferler"), YN, _t("ulufe yeniçeri isyan moral")],
    [_t("Tüfek talimi"), "ok", "ocak", _t("Talim"), YN, _t("disiplin asker eğitim")],
    [_t("Asker topla"), "kilic", "!myarmies", "", OT, _t("ordu nefer birlik")],
    [_t("Sefere çık"), "at", "!sefer", "", OT, _t("savaş fetih kuşatma tatbikat")],
    [_t("Top döktür"), "cekic", "tophane", "", TP, _t("silah tüfek teknoloji cebehane")],
    [_t("Gemileri onar"), "gemi", "tersane", _t("Gemiler"), TR, _t("donanma kalafat kereste deniz")],
    [_t("Kürekçi bul"), "gemi", "tersane", _t("Kürekçi"), TR, _t("gemi donanma esir deniz")],
    [_t("Denize devriye çıkar"), "gemi", "ist", _t("Deniz"), CS, _t("gemi korsan donanma hafiye")]] },
  { ad: _t("Paşalar ve kanun"), ic: "divan", L: [
    [_t("Tarafını kur"), "tac", "taraf", "", () => _t("Taht salonu"), _t("destek adam güç söz kilit karşı taraf ulema ocak")],
    [_t("Vezirleri yönet"), "divan", "divan", _t("Vezirler"), DV, _t("paşa bahşiş sadrazam görevden al azlet idam kaptan")],
    [_t("Dilekçeleri cevapla"), "mektup", "!court-tam:mec", "", DV, _t("arz kanun meclis karar")],
    [_t("Kanun koy"), "kalem", "!court-tam:mec", "", DV, _t("kanunname nizam düzen meclis")],
    [_t("Devşirme ve tımar"), "kitap", "hazine", _t("Kanun"), HZ, _t("kanun sipahi iltizam")],
    [_t("Has odabaşına ihsan"), "hediye", "!court-tam:sar", "", DV, _t("koruma suikast sadakat ağa")],
    [_t("Valiyi değiştir"), "harita", "eyalet", _t("Vali"), EY, _t("eyalet beylerbeyi taşra")],
    [_t("Eyaleti gez"), "at", "eyalet", _t("Gezi"), EY, _t("seyahat taşra")]] },
  { ad: _t("İnşa et"), ic: "cekic", L: [
    [_t("Asker yetiştir"), "kilic", "ordugah", "asker", YN, _t("eğit kademe silah zırh ocak")],
    [_t("Komutanlar"), "yildiz", "ordugah", "kom", YN, _t("paşa serdar yetenek hüner seviye")],
    [_t("Ordu kur"), "kalkan", "ordugah", "ordu", YN, _t("sefer asker serdar")],
    [_t("Yaralılar"), "lale", "ordugah", "sifa", YN, _t("şifahane iyileştir")],
    [_t("Pehlivan meydanı"), "tac", "ordugah", "gures", YN, _t("güreş yağlı rakip başpehlivan")],
    [_t("Payitahtı büyüt"), "cekic", "payitaht", "", IM, _t("ev saray yol inşa şehir")],
    [_t("Cami, köprü, çeşme"), "cekic", "!hassa", "", IM, _t("yapı mimar sinan inşa")],
    [_t("Kanal kazdır"), "cekic", "kazi", "", IM, _t("süveyş don volga haliç köprü")],
    [_t("Adına külliye"), "tac", "kul", "", IM, _t("cami çarşı medrese inşa")],
    [_t("Ambarı büyüt"), "basak", "ambar", _t("Buğday"), AM, _t("buğday inşa")]] },
  { ad: _t("Aile ve saray"), ic: "lale", L: [
    [_t("Ailenle otur"), "sofra", "harem", "", AI, _t("valide haseki şehzade çocuk harem")],
    [_t("Enderun'a genç al"), "kalkan", "enderun", "", EN, _t("mektep devşirme sınav")],
    [_t("Sarayı gez"), "fener", "saray", "", () => _t("Saray"), _t("oda avlu daire")],
    [_t("Eski oyunları oyna"), "zar", "!hatira", "", GV, _t("hatıra sandığı aslan mehter dalış tekrar eğlence")],
    [_t("Saray rehberi"), "ayak", "!rehber", "", () => _t("Yardım"), _t("öğren nasıl yardım başlangıç ne yapacağım")],
    [_t("Yılın görevleri"), "onay", "gorev", _t("Görevler"), GV, _t("görev hedef")],
    [_t("Saltanatın defteri"), "kitap", "!chron", "", () => _t("Devlet"), _t("tarih defteri vakayiname geçmiş")]] },
  { ad: _t("Dünya"), ic: "harita", L: [
    [_t("Savaş ya da barış"), "kilic", "!rels", "", AR, _t("barış sulh ittifak devlet düşman")],
    [_t("Hediye yolla"), "hediye", "!rels", "", AR, _t("dostluk devlet elçi")],
    [_t("Haraç iste"), "kese", "cihan", "devlet", CH, _t("tehdit devlet güç")],
    [_t("Devletler meclisi"), "terazi", "cihan", "meclis", CH, _t("oy karar ambargo elçi")],
    [_t("Araştırma yap"), "kitap", "cihan", "ilim", CH, _t("ilim ağaç teknoloji")],
    [_t("Yeni çağa geç"), "tac", "cihan", "cag", CH, _t("çağ şart dönem")],
    [_t("Yaklaşan tarihler"), "kumsaati", "cihan", "tak", CH, _t("takvim bayram ateşkes")],
    [_t("Uzak diyara heyet"), "gemi", "cihan", "kesif", CH, _t("keşif yeni dünya hazine")],
    [_t("Padişahı giydir"), "kaftan", "kusam", "giy", PD, _t("kaftan kavuk kürk sorguç zırh kuşam")],
    [_t("Padişahın silahları"), "kilic", "kusam", "silah", PD, _t("kılıç gürz yay döv")],
    [_t("Ata bin, çayırda gez"), "at", "kusam", "gez", PD, _t("gezinti halka koşu")],
    [_t("Has ahır"), "at", "kusam", "ahir", PD, _t("at küheylan idman")],
    [_t("Yoldaş hayvan"), "kalp", "kusam", "yoldas", PD, _t("kedi tazı şahin pars")],
    [_t("Padişahın yüzü"), "goz", "kusam", "yuz", PD, _t("sakal ten görünüş")],
    [_t("Elçiyi huzura al"), "mektup", "elci", _t("Elçiler"), EL, _t("elçi divan")],
    [_t("Casus gönder"), "goz", "ist", _t("Casus"), CS, _t("sır ajan hafiye")],
    [_t("Haritayı aç"), "harita", "!harita", "", OT, _t("şehir ordu dünya")]] }];

let grup = 0, git = null;
const duz = s => String(s).toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i");
const satirlar = (G, q) => {
  if (!q) return G[grup].L.map((x, i) => [x, grup, i]);
  const S = duz(q).split(/\s+/).filter(Boolean), l = [];
  G.forEach((g, a) => g.L.forEach((x, i) => { const m = duz([x[0], x[3], x[4](), x[5], g.ad].join(" ")); if (S.every(k => (" " + m).includes(" " + k))) l.push([x, a, i]); }));
  return l.sort((a, b) => duz(b[0][0]).includes(S[0]) - duz(a[0][0]).includes(S[0])).slice(0, 12);
};
const liste = (G, q) => satirlar(G, q).map(([x, a, i]) => `<button type="button" class="bul-i" data-bulg="${a}:${i}"><i>${simgeSvg(x[1])}</i><span><b>${esc(x[0])}</b><small>${esc(x[4]())}${x[3] ? " › " + esc(x[3]) : ""}</small></span></button>`).join("")
  || `<p class="bul-y">${esc(_t("Böyle bir iş yok. Başka bir kelime dene."))}</p>`;
// acik(komut, arg): realmui'nin act'i. Pencere kapanır, iş kendi sayfasında açılır.
export function bulAc(acik) {
  git = acik; const G = LIS();
  modal(_t("Ne yapmak istiyorsun?"), `<div class="bul"><label class="bul-a"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6"/><path d="M15 15l5.500 5.500"/></svg><input type="search" maxlength="24" autocomplete="off" enterkeyhint="search" placeholder="${esc(_t("Ara: vergi, gemi, barış…"))}" aria-label="${esc(_t("Ara"))}"></label>
    <div class="bul-s" role="tablist">${G.map((g, i) => `<button type="button" role="tab" data-buls="${i}">${simgeSvg(g.ic)}<span>${esc(g.ad)}</span></button>`).join("")}</div><div class="bul-l"></div></div>`, [{ text: _t("Kapat"), small: true }], "", true);
  $("modal").classList.add("rwm", "bulm");
  const k = document.querySelector("#modal .bul"), inp = k.querySelector("input"), ciz = () => {
    const q = inp.value.trim(); k.querySelector(".bul-l").innerHTML = liste(G, q);
    for (const b of k.querySelectorAll("[data-buls]")) { const on = !q && +b.dataset.buls === grup; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); }
  };
  ciz(); inp.oninput = ciz; inp.onkeydown = e => { e.stopPropagation(); if (e.key === "Enter") { const b = k.querySelector(".bul-i"); if (b) b.click(); } };
  k.onclick = e => {
    const s = e.target.closest("[data-buls]"), g = e.target.closest("[data-bulg]");
    if (s) { grup = +s.dataset.buls; inp.value = ""; sound("tik"); ciz(); return; }
    if (!g) return;
    const [a, i] = g.dataset.bulg.split(":").map(Number), x = G[a].L[i], ad = x[2]; sound("page"); closeModal();
    if (ad[0] === "!") { const [n, arg] = ad.slice(1).split(":"); return git(n, arg); }
    if (x[3]) bolumAd(ad, x[3]); git("s-" + ad);
  };
}
export const bulListe = LIS;
