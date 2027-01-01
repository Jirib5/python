// Karakterler hakkında bildiklerin. Bilgi kendiliğinden gelmez: onları tanıyan insanlarla konuşarak,
// ya da kişiyle yakınlaştıkça öğrenirsin. Kim söylediyse kaydedilir.
import { _t } from "./i18n.js";
import { S, dayIndex, journal } from "./state.js";

// src: kimden öğrenilir · about: kim hakkında · min: o kişiyle gereken en az sevgi · gift: bu bilgi hangi hediyeyi işaret eder
export const INFORMANTS = {
  // bahsis: "kabul" alır · "red" gücenir · "bazen" kişiye ve güne göre
  // kirar: reddeden gücenince kimin gözünde saygın düşer (ilişki kimliği)
  kethuda: { name: _t("Kethüda Hatun"), dat: _t("Kethüda Hatun'a"), role: _t("annenin kethüdası"), bahsis: "kabul" },
  abdi: { name: _t("Abdi Efendi"), dat: _t("Abdi Efendi'ye"), role: _t("kütüphaneci"), bahsis: "red", kirar: "hoca",
    red: _t("Abdi Efendi akçelere dokunmuyor bile. Gözlüğünü çıkarıp sana uzun uzun bakıyor:\n\n\"Sen beni ilmini akçeye satan biri mi zannettin, şehzadem? Kırk yıldır bu kitapların bekçisiyim; bir kuruş almadan.\"\n\nAkçeleri usulca sana geri itiyor. Bu akşam Hoca Sinan Efendi'yle çay içecekler; bunu ona da anlatacak.") },
  bali: { name: _t("Sipahi Bali"), dat: _t("Sipahi Bali'ye"), role: _t("Ferhad Ağa'nın sipahisi"), bahsis: "kabul" },
  ali: { name: _t("Çırak Ali"), dat: _t("Çırak Ali'ye"), role: _t("Yusuf Usta'nın çırağı"), bahsis: "kabul" },
  katip: { name: _t("Kâtip Mehmed Efendi"), dat: _t("Kâtip Mehmed Efendi'ye"), role: _t("babanın kâtibi"), bahsis: "bazen", kirar: "baba",
    red: _t("Kâtip Mehmed Efendi kalemini bırakıyor; yüzü kızarmış.\n\n\"Sen beni böyle biri mi zannettin, şehzadem? Babanızın defterleri benim namusumdur. Akçeyle açılmaz.\"\n\nKeseyi masanın kenarına, senden yana itiyor. Babana bundan söz eder mi, bilmiyorsun."),
    kabul: _t("Kâtip Mehmed Efendi kapıya bakıyor, sonra akçeleri hızla defterin altına kaydırıyor. \"Bunu ben söylemedim, şehzadem.\"") },
  anne: { name: _t("Annen"), role: "" },
  ferhad: { name: _t("Ferhad Ağa"), role: "" },
  hoca: { name: _t("Hoca Sinan Efendi"), role: "" },
};

export const FACTS = [
  // annen
  { id: "anne_cini", about: "anne", src: "kethuda", gift: "cini_kase", short: _t("Kütahya çinisini çok sever."),
    say: _t("Kethüda Hatun sesini alçaltıyor: \"Valide hanım Kütahya çinisine bayılır, şehzadem. Odasındaki mavi-beyaz kâseleri kimseye sildirmez, kendisi siler.\"") },
  { id: "anne_tespih", about: "anne", src: "kethuda", gift: "tespih", short: _t("Akşamları kehribar tespih çeker; eskisinin ipi koptu."),
    say: _t("Kethüda Hatun gülümsüyor: \"Anneniz akşam namazından sonra kehribar tespihini çeker. Geçen hafta ipi koptu, taneleri halının altından topladık. Hâlâ yenisini almadı.\"") },
  { id: "anne_mektup", about: "anne", src: "kethuda", min: 55, short: _t("Mektuplarını kimseye bırakmaz, hepsini kendisi okur ve yazar."),
    say: _t("Kethüda Hatun bir an duraksıyor: \"Anneniz gelen mektupları kendi eliyle açar, cevabını kendi yazar. Haremde bir şey olup da onun haberi olmaması mümkün değildir.\"") },
  { id: "anne_bicak", about: "anne", src: "kethuda", hate: "bicak", short: _t("Bıçak hediyesini uğursuz sayar: \"dostluğu keser\" der."),
    say: _t("Kethüda Hatun gülüyor: \"Annenize sakın bıçak hediye etmeyin, şehzadem. 'Bıçak dostluğu keser' der. Geçen yıl bir beyin karısı getirdi; bir hafta yüzüne bakmadı.\"") },
  { id: "anne_bulbul", about: "anne", src: "kethuda", gift: "bulbul", min: 50, short: _t("Manisa'daki bahçenin bülbüllerini özler."),
    say: _t("Kethüda Hatun pencereye bakıyor: \"Anneniz Manisa'dan beri bülbül sesini özler. 'Kütahya'nın bülbülleri bile utangaç,' der, gülümser.\"") },
  { id: "anne_murad", about: "anne", src: "anne", min: 70, short: _t("Geceleri Murad için dua eder; ondan haber gelmeyince uyuyamaz."),
    say: "" },
  // hocan
  { id: "hoca_kalem", about: "hoca", src: "abdi", gift: "kalemlik", short: _t("Sedef kalem kutusu kırıldı; kalemlerini bez parçasına sarıyor."),
    say: _t("Kütüphaneci Abdi Efendi gözlüğünü siliyor: \"Hocanızın sedef kalem kutusu geçen kış düşüp kırıldı. O günden beri kalemlerini bir bez parçasına sarıp taşıyor, garibim.\"") },
  { id: "hoca_tespih", about: "hoca", src: "abdi", gift: "tespih", short: _t("Ders aralarında tespih çeker."),
    say: _t("Abdi Efendi raflara bakıyor: \"Sinan Efendi ders aralarında tespih çeker, dudakları kıpırdar. Düşünürken de öyle yapar.\"") },
  { id: "hoca_misir", about: "hoca", src: "abdi", min: 50, short: _t("Gençliğinde Kahire'de okumuş; Ezher'i anlatmaya doyamaz."),
    say: _t("Abdi Efendi fısıldıyor: \"Hocanız gençliğinde Kahire'de, Ezher'de okumuş. Bir kez sorarsanız akşama kadar anlatır, haberiniz olsun.\"") },
  { id: "hoca_kahve", about: "hoca", src: "abdi", hate: "kahve_kese", short: _t("Kahveyi bid'at sayar; kahve kokusundan bile hoşlanmaz."),
    say: _t("Abdi Efendi fısıldıyor: \"Sakın hocanızın yanında kahveden söz etmeyin, şehzadem. Ebussuud Efendi'nin fetvasını ezbere okur; kahvehaneye 'fesat yuvası' der.\"") },
  { id: "hoca_saat", about: "hoca", src: "abdi", gift: "frenk_saati", min: 45, short: _t("Kahire'de bir Frenk saati görmüş; bir tane görmeyi düşler."),
    say: _t("Abdi Efendi gözlüğünü düzeltiyor: \"Hocanız Kahire'de bir müneccimin evinde tıkırdayan bir Frenk saati görmüş. 'İçinde yıldızların hesabı var,' der durur.\"") },
  // Ferhad Ağa
  { id: "ferhad_bicak", about: "ferhad", src: "bali", gift: "bicak", short: _t("Bıçak meraklısıdır; Şam çeliği görünce gözü parlar."),
    say: _t("Sipahi Bali kılıcını kınına sokuyor: \"Ağa'nın bıçak merakı vardır, şehzadem. Şam çeliği gördü mü çocuk gibi olur. Kendi bıçağı Zigetvar'a giden bir dostuna kaldı.\"") },
  { id: "ferhad_bosna", about: "ferhad", src: "bali", min: 45, short: _t("Bosnalıdır; devşirme gelmiş, köyünü hiç unutmaz."),
    say: _t("Bali sesini alçaltıyor: \"Ağa Bosnalıdır. On iki yaşında devşirmeyle gelmiş. Hâlâ köyünün adını anınca susar.\"") },
  { id: "ferhad_zihgir", about: "ferhad", src: "bali", gift: "zihgir", short: _t("Gümüş zihgirini de Zigetvar'a giden dostuna vermiş."),
    say: _t("Bali gülüyor: \"Ağa'nın gümüş zihgiri de Hüsrev'e kaldı. Şimdi kirişi çıplak parmakla çekiyor; başparmağı nasır bağladı ama kimseye bir şey demez.\"") },
  { id: "ferhad_acem", about: "ferhad", src: "bali", hate: "seccade", min: 40, short: _t("Revan önlerinde Acemlerden ok yemiş; Tebriz işi bir şey görse yüzü kararır."),
    say: _t("Bali sesini alçaltıyor: \"Ağa'nın yanında Tebriz işi bir şey açmayın. Revan önlerinde bir Acem oku yemiş; o desenleri görünce yüzü kararır.\"") },
  // Yusuf Usta
  { id: "yusuf_lale", about: "bostanci", src: "ali", gift: "lale", short: _t("İstanbul lalesi arar durur."),
    say: _t("Çırak Ali tırmığına yaslanıyor: \"Usta yıllardır İstanbul lalesi arar, şehzadem. 'Bu toprakta yetişmez' diyorlar, o inanmıyor. Bir kese soğan bulsa sevinçten ağlar.\"") },
  { id: "yusuf_nar", about: "bostanci", src: "ali", short: _t("Havuz başındaki nar ağacını kendi eliyle aşılamış."),
    say: _t("Ali havuz başındaki ağacı gösteriyor: \"O nar ağacını ustam kendi eliyle aşıladı. Kimse dalını kıramaz, kıranı kovalar.\"") },
  { id: "yusuf_kulah", about: "bostanci", src: "ali", gift: "kece_kulah", short: _t("Kışın kulakları üşür; kaba bir keçe külah ister."),
    say: _t("Ali kıkırdıyor: \"Ustamın kulakları kışın morarır, şehzadem. Bir keçe külahı olsa dünyalar onun olur ama 'akçe sokağa mı atılır' diyor.\"") },
  { id: "yusuf_saat", about: "bostanci", src: "ali", hate: "frenk_saati", short: _t("Tıkırdayan Frenk işlerinden korkar; \"şeytan işi\" der."),
    say: _t("Ali: \"Ustam bir keresinde bir Frenk tüccarının saatini duydu, 'içinde cin var' diye kaçtı! Vakti güneşten okur.\"") },
  // baban
  { id: "baba_siir", about: "baba", src: "katip", short: _t("\"Selîmî\" takma adıyla şiir yazar, kimseye göstermez."),
    say: _t("Kâtip Mehmed Efendi etrafına bakıp fısıldıyor: \"Babanız şiir yazar, şehzadem. 'Selîmî' takma adıyla. Kimseye göstermez ama defterini ben ciltledim.\"") },
  { id: "baba_bahce", about: "baba", src: "katip", short: _t("Akşamüstü bahçede yalnız yürümeyi sever."),
    say: _t("Kâtip gülümsüyor: \"Divandan sonra babanız bahçede yalnız yürümeyi sever. O saatlerde keyfi yerinde olur.\"") },
];
export const FACT = Object.fromEntries(FACTS.map(f => [f.id, f]));

const known = () => (S.w.facts = S.w.facts || {});
export const knows = id => !!known()[id];
export const factsAbout = who => FACTS.filter(f => f.about === who && knows(f.id));
import { CHAR } from "./config.js";
export const whoName = id => ({ anne: _t("Annen"), baba: _t("Baban"), hoca: _t("Hocan"), bostanci: _t("Yusuf Usta") })[id] || CHAR[id].name;
export const srcName = f => { const k = (known()[f.id] || {}).src; return k && !INFORMANTS[k] ? whoName(k) : INFORMANTS[f.src].name; };   // kendisi anlattıysa onun adı

export function learn(id, kim) {   // kim: aracıdan değil, başka birinden (çoğu zaman kendisinden) duydun
  const f = FACT[id]; if (!f || knows(id)) return null;
  known()[id] = { day: dayIndex(), src: kim || f.src };
  journal(_t("Öğrendin (") + srcName(f) + "): " + f.short, "bilgi", ["bilgi", f.about]);
  return f;
}

// Bir aracıdan sıradaki bilgiyi öğren. Yakınlık yetmiyorsa ya da bilgi bittiyse null döner.
export function nextFrom(src) {
  const rel = w => (S.w.rels[w] || {}).sevgi || 0;
  return FACTS.find(f => f.src === src && !knows(f.id) && rel(f.about) >= (f.min || 0)) || null;
}
export const hasMoreFrom = src => FACTS.some(f => f.src === src && !knows(f.id));

// Hediyeyi kimin sevdiğini biliyor musun?
export const knownFans = itemId => FACTS.filter(f => f.gift === itemId && knows(f.id));
// Hediyeyi kimin sevmediğini biliyor musun?
export const knownHaters = itemId => FACTS.filter(f => f.hate === itemId && knows(f.id));
