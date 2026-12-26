// Divan sahnelerinin kişileri: kimsesiz açılan padişahlık sahnelerinde kim konuşuyor, ne diyor.
// kis(g, anahtar) → { who, adv }: sahneye serpilir. SADR ve KAPT o günkü sadrazam ile kaptan-ı derya olur; makam boşsa vekili gelir.
import { EXTRA_LOOKS, WHO_NAME } from "./court.js";
import { _t } from "./i18n.js";

const L = EXTRA_LOOKS, N = WHO_NAME, kisi = (id, ad, o) => { L[id] = { full: true, age: 50, skin: "#d8ab88", trim: "#c9a24a", inner: "#ece2cc", beardLen: 0.7, ...o }; N[id] = ad; };
kisi("kdefter", _t("Defterdar"), { age: 54, robe: "#2f4a3c", hat: "orfi", beard: "#6a5a4a", beardLen: 0.8 });
kisi("knisan", _t("Nişancı"), { age: 57, robe: "#3a3a66", hat: "orfi", beard: "#b8b2a6", beardLen: 0.8 });
kisi("ksurre", _t("Surre emini"), { age: 60, robe: "#2c5a48", hat: "sarik", beard: "#e0dcd2", beardLen: 1 });
kisi("ktersane", _t("Tersane emini"), { age: 49, robe: "#2a4a66", hat: "sarik", beard: "#3a2a1a" });
kisi("kihtiyar", _t("Köylü ihtiyar"), { age: 72, skin: "#c08a64", robe: "#6a5038", trim: "#8a7050", inner: "#d8c8a8", hat: "sarik", beard: "#eeeae2", beardLen: 0.9 });
kisi("kmufettis", _t("Müfettiş"), { age: 46, robe: "#4a3a5a", hat: "orfi", beard: "#3a2a1a" });
kisi("ksarraf", _t("Galata sarrafı"), { age: 52, skin: "#e0b896", robe: "#2a2a36", trim: "#8a8a92", hat: "takke", cap: "#1c1c26", beard: "#8a8078", beardLen: 0.5 });
kisi("kdizdar", _t("Kale dizdarı"), { age: 47, skin: "#c48a62", robe: "#5a2a2a", trim: "#9a8a6a", hat: "sarik", beard: "#4a3a2a", beardLen: 0.45, mustache: true });
kisi("ksafevi", _t("Safevî şehzadesi"), { age: 24, robe: "#1f5a6a", trim: "#e3c06a", hat: "sarik", beard: "#1a1410", beardLen: 0.25, mustache: true });
kisi("kboyar", _t("Rus boyarı"), { age: 50, skin: "#ecc8ac", robe: "#6a2a2a", trim: "#b8925a", hat: "kulah", cap: "#4a3020", beard: "#a8763e", beardLen: 1 });
kisi("kerdel", _t("Erdelli bey"), { age: 38, skin: "#e8c4a8", robe: "#3a4a6a", trim: "#d0b070", hat: "takke", cap: "#6a1f2b", beard: "#5a3a20", beardLen: 0.2, mustache: true });
kisi("kmaden", _t("Maden emini"), { age: 48, skin: "#c08a64", robe: "#4a4640", trim: "#8a8070", hat: "sarik", beard: "#4a4038" });
kisi("kzahire", _t("Zahire nazırı"), { age: 53, robe: "#7a5a2a", hat: "sarik", beard: "#8a7a62" });
kisi("knuzul", _t("Nüzul emini"), { age: 45, skin: "#c99064", robe: "#5a5a3a", hat: "sarik", beard: "#3a2a1a", beardLen: 0.5 });
kisi("kharita", _t("Haritacı"), { age: 37, robe: "#2f5a62", hat: "takke", beard: "#2a1a10", beardLen: 0.4 });
kisi("kkerem", _t("Kerem Bey"), { age: 26, skin: "#c08a64", robe: "#7a3a22", trim: "#d8b060", inner: "#e6d2a8", hat: "kulah", cap: "#efe6d0", mustache: true, beard: "#2a1a10", beardLen: 0.25 });
kisi("ktuccar", _t("Tüccar"), { age: 46, robe: "#5a2a4a", hat: "sarik", beard: "#3a2a1a", beardLen: 0.5 });
kisi("kalaybey", _t("Alay beyi"), { age: 43, skin: "#c48a62", robe: "#6a2a22", hat: "sarik", beard: "#2a1a10", beardLen: 0.35, mustache: true });
kisi("kseyh", _t("Tekke şeyhi"), { age: 64, robe: "#e8e0cc", trim: "#8a7a5a", hat: "sarik", beard: "#eeeae2", beardLen: 1.1 });
kisi("kpatrik", _t("Metropolit"), { age: 61, skin: "#e0b896", robe: "#1e1c22", trim: "#6a6048", inner: "#2a2830", hat: "kulah", cap: "#17151a", beard: "#d8d4cc", beardLen: 1.2 });
kisi("khaham", _t("Haham"), { age: 63, skin: "#e0b896", robe: "#2a3040", trim: "#8a8a92", hat: "takke", cap: "#1c2030", beard: "#e4e0d8", beardLen: 1.1 });
kisi("kmuderris", _t("Müderris"), { age: 51, robe: "#3a5a4a", hat: "orfi", beard: "#5a4a3a", beardLen: 0.8 });
kisi("kaltmis", _t("İhtiyar kadın"), { age: 68, woman: true, skin: "#d8ab88", hair: "#8a8078", robe: "#5a4a5a", trim: "#8a7a6a", inner: "#d8ccb8", hat: "yasmak", cap: "#efe8da", veil: true });
kisi("kulak", _t("Ulak"), { age: 27, skin: "#c98e68", robe: "#6a4a22", hat: "kulah", cap: "#a8282a", mustache: true, beard: "#2a1a10", beardLen: 0.1 });
kisi("ksair", _t("Şair"), { age: 40, robe: "#5a3a6a", hat: "sarik", beard: "#3a2a1a", beardLen: 0.5 });
kisi("klonca", _t("Lonca kethüdası"), { age: 56, skin: "#c99064", robe: "#6a4a2a", hat: "sarik", beard: "#a89a86", beardLen: 0.7 });
kisi("kgumruk", _t("Gümrük emini"), { age: 50, robe: "#3a4a5a", hat: "sarik", beard: "#4a3a2a", beardLen: 0.5 });
kisi("ksuyolu", _t("Suyolu nazırı"), { age: 55, robe: "#2a5a6a", hat: "sarik", beard: "#9a9080" });
kisi("kcerrah", _t("Cerrahbaşı"), { age: 49, robe: "#5a2a3a", hat: "orfi", beard: "#4a3a2a", beardLen: 0.6 });
kisi("kakinci", _t("Akıncı beyi"), { age: 34, skin: "#c48a62", robe: "#3a4a2a", hat: "kulah", cap: "#7a1f2b", mustache: true, beard: "#1a1410", beardLen: 0.2 });
kisi("kboluk", _t("Elebaşı"), { age: 33, skin: "#c08a64", robe: "#4a2a22", trim: "#7a6a4a", hat: "sarik", beard: "#1a1410", beardLen: 0.4, mustache: true });
kisi("kfirinci", _t("Fırıncı"), { age: 45, skin: "#d2a07a", robe: "#7a6a52", trim: "#a89a7a", hat: "takke", cap: "#efe6d0", mustache: true, beard: "#3a2a1a", beardLen: 0.3 });
kisi("kgazi", _t("İhtiyar gazi"), { age: 70, skin: "#b9805a", robe: "#5a5040", trim: "#7a6a4a", inner: "#c8b898", hat: "sarik", beard: "#eeeae2", beardLen: 0.7, mustache: true });
kisi("kdul", _t("Dul kadın"), { age: 36, woman: true, skin: "#e0b896", hair: "#3a2418", robe: "#3a3a4a", trim: "#6a6a72", inner: "#d8ccb8", hat: "yasmak", cap: "#e8e0d2", veil: true });

// anahtar: [kişiler, [[kim, söz]…]]; metinde zaten konuşan biri varsa söz yazılmaz
const K = {
  ahit: () => [["SADR", "seyhulislam", "yeniceri"], [["SADR", _t("Az söz ver, padişahım; verdiğini tut.")], ["seyhulislam", _t("Ahit, kula da Hak'ka da borçtur.")], ["yeniceri", _t("Ocak sözünü duydu mu unutmaz.")]]],
  bilanco: () => [["kdefter", "knisan"], [["kdefter", _t("Defter yalan söylemez, padişahım.")]]],
  surre: () => [["ksurre"], [["ksurre", _t("Develer süslendi, padişahım. Mekke yolu bizi bekler.")]]],
  tersane: () => [["KAPT", "ktersane"], [["ktersane", _t("Çekiç sesi kesildi; kızaklar sustu, padişahım.")], ["KAPT", _t("Kerestesiz donanma, kanatsız kuştur.")]]],
  beylerbeyi: () => [["SADR"], [["SADR", _t("Üçü de iş görür. Hangisi sana sadık, onu sen bilirsin.")]]],
  arzuhal: () => [["kihtiyar", "SADR"], [["kihtiyar", _t("On gün yürüdük, padişahım. Kapını kapatma bize.")]]],
  mufettis: () => [["kmufettis"], [["kmufettis", _t("Gördüğümü yazdım, padişahım.")]]],
  asivali: () => [["SADR", "kdefter"], [["SADR", _t("Bugün akçeyi keser, yarın yolu.")], ["kdefter", _t("O irsaliye olmadan ulufe çıkmaz.")]]],
  halk: () => [["kihtiyar", "kdul"], [["kihtiyar", _t("Dedem senin dedeni böyle görmüştü, padişahım.")]]],
  muhacir: () => [["kdefter"], []],
  sarraf: () => [["ksarraf", "kdefter"], [["ksarraf", _t("Biz bekleriz, padişahım; faiz beklemez.")], ["kdefter", _t("Tekel verirsek bir daha geri alamayız.")]]],
  savas: () => [["SADR", "kakinci"], [["SADR", _t("Acele eden ordu, kendi tozunda boğulur.")], ["kakinci", _t("Bizi önden sal; yol açılsın.")]]],
  serhad: () => [["kdizdar"], [["kdizdar", _t("Taş eskir, asker acıkır; düşman ikisini de sayar.")]]],
  saf: () => [["ksafevi", "SADR"], [["ksafevi", _t("Kapına geldim. Beni kardeşime teslim etme.")]]],
  mos: () => [["kboyar", "SADR"], [["kboyar", _t("Çar'ın sofrasında oturdum. Duyduklarım işine yarar.")]]],
  hab: () => [["kerdel", "SADR"], [["kerdel", _t("Bana el ver; Erdel sana dost olsun.")]]],
  maden: () => [["kmaden"], [["kmaden", _t("Gümüş orada, padişahım. Biraz daha inmemiz gerek.")]]],
  iase: () => [["kzahire", "kfirinci"], [["kzahire", _t("Aç İstanbul, yeniçeriden gürültülüdür.")], ["kfirinci", _t("Un gelmezse yarın kepenk açamam.")]]],
  menzil: () => [["knuzul", "SADR"], [["knuzul", _t("Ordu önce midesiyle yürür, padişahım.")]]],
  kis: () => [["yeniceri", "SADR"], [["yeniceri", _t("Asker üşüyor; kazanlar boş kaynıyor.")], ["SADR", _t("Şimdi dönersek baharda baştan başlarız.")]]],
  kusatma: () => [["SADR", "yeniceri"], [["SADR", _t("Aman verirsek kan dökülmez, padişahım.")], ["yeniceri", _t("Gedik açılsın, gerisi bizim işimiz.")]]],
  harita: () => [["kharita", "SADR"], [["kharita", _t("Bilmediğin yeri koruyamazsın, padişahım.")]]],
  ilim: () => [["kmuderris"], [["kmuderris", _t("Bitti, padişahım. Mürekkebi daha kurumadı.")]]],
  kerem: () => [["kkerem"], []],
  sopa: () => [["SADR"], [["SADR", _t("Çocuk büyür, padişahım; iz büyümez ama silinmez.")]]],
  agop: () => [["kulak"], [["kulak", _t("Kendisi gelmedi. Fırın sönmesin, dedi.")]]],
  hizir: () => [["kalaybey", "SADR"], [["SADR", _t("Kırılan gönül, kırılan kılıçtan zor onarılır.")]]],
  kese: () => [["ktuccar"], []],
  buhran: () => [["kzahire", "yeniceri", "kfirinci"], [["yeniceri", _t("Ulufe yok, ekmek yok; ben neyle susturayım?")], ["kzahire", _t("Ambarın dibi göründü, padişahım.")]]],
  yangin: () => [["SADR", "kihtiyar"], [["SADR", _t("Tek yangına su yeter; üçüne birden yetmez.")], ["kihtiyar", _t("Tarlayı biz bırakmadık; tarla bizi bıraktı.")]]],
  kapali: () => [["ksarraf", "kdefter"], [["kdefter", _t("Kese boş, padişahım; dibi de delik.")]]],
  saray: () => [["valide", "kizlaragasi"], [["valide", _t("Fısıltıyı sen kesmezsen, birileri keser oğlum.")]]],
  valiler: () => [["SADR", "knisan"], [["SADR", _t("Birini tutarsak öteki diz çöker.")], ["knisan", _t("Mektupları elimde, padişahım. Aynı kalemden çıkmış.")]]],
  korku: () => [["kazasker", "SADR"], []],
  yumusak: () => [["SADR"], [["SADR", _t("Af güzeldir, padişahım; her gün verilirse ucuzlar.")]]],
  harc: () => [["mimar", "kdefter"], [["mimar", _t("Taş kalır, padişahım; biz geçeriz.")], ["kdefter", _t("Taş kalır; para kalmaz.")]]],
  yorgun: () => [["yeniceri", "kihtiyar"], [["kihtiyar", _t("Üç oğlum gitti; saban duvarda asılı.")], ["yeniceri", _t("Asker tuğu görünce sevinir, yolu görünce susar.")]]],
  makam: () => [["SADR"], [["SADR", _t("Makam adamı değil, adam makamı büyütsün.")]]],
  konak: () => [["hasoda"], [["hasoda", _t("Sandıkları saydım. On iki gecedir hiç durmadı.")]]],
  arz: () => [["kazasker"], []],
  kadi: () => [["kazasker"], [["kazasker", _t("Kadı iyi olursa halk senden şikâyet etmez.")]]],
  timar: () => [["kalaybey"], [["kalaybey", _t("Hepsini gözümle gördüm, padişahım. Yalan yazmadım.")]]],
  senlik: () => [["SADR", "KAPT"], [["SADR", _t("Halk bir gece gülerse bir yıl konuşur.")]]],
  tekke: () => [["kseyh"], [["kseyh", _t("Tekkenin damı akıyor; duası akmaz, padişahım.")]]],
  patrik: () => [["kpatrik", "SADR"], [["kpatrik", _t("Cemaat seçtiğini ister; borçluyu değil.")]]],
  haham: () => [["khaham"], [["khaham", _t("Havranın damı yandı; duamız açıkta kaldı.")]]],
  basma: () => [["kmuderris", "kazasker"], [["kmuderris", _t("Bir kitap parasına on talebe okur.")], ["kazasker", _t("Yazının bereketi kalemdedir, derler.")]]],
  heyet: () => [["SADR", "cavus"], [["SADR", _t("Elçi, senin gölgendir; kısa düşmesin.")]]],
  sikke: () => [["darpemin", "knisan"], [["darpemin", _t("Kalıplar hazır. Gümüşün sözünü sen söyle.")], ["knisan", _t("Tuğranı üç gece çektim, padişahım.")]]],
  irsaliye: () => [["kdefter"], [["kdefter", _t("Sandıklar mühürlü; ama hafif geldi bana.")]]],
  esir: () => [["KAPT", "SADR"], [["KAPT", _t("Küreklerim boş, padişahım.")], ["SADR", _t("Fidye, kürekten çok kazandırır.")]]],
  yagmur: () => [["yeniceri", "SADR"], [["yeniceri", _t("Çarıklar çamurda kalıyor.")], ["SADR", _t("Yol kaçarsa mevsim de kaçar.")]]],
  salgin: () => [["kcerrah", "yeniceri"], [["kcerrah", _t("Suyu kaynatın; gerisi Allah'tan.")], ["yeniceri", _t("Çadır ayırırsak asker ürker.")]]],
  casus: () => [["kakinci", "dervis"], [["kakinci", _t("Tesbihi var; ama tek dua bilmiyor.")]]],
  ordulufe: () => [["yeniceri"], []],
  cuma: () => [["kaltmis", "cavus"], [["kaltmis", _t("Oğlum masum, padişahım. Şu kâğıdı oku.")]]],
  kandil: () => [["seyhulislam"], [["seyhulislam", _t("Bu gece küsler barışır, padişahım.")]]],
  mektup: () => [["kulak"], []],
  hasta: () => [["hekim"], []],
  kizlar: () => [["kizlaragasi", "valide"], [["kizlaragasi", _t("Vakıf, güvendiğin elde bereketlenir.")], ["valide", _t("O bana yıllardır sadıktır, oğlum.")]]],
  sair: () => [["ksair"], [["ksair", _t("Bir beyit, bir kaleden uzun yaşar.")]]],
  lonca: () => [["klonca"], [["klonca", _t("Tek dileğimiz kepenk açık kalsın, padişahım.")]]],
  tutun: () => [["seyhulislam", "kgumruk"], [["seyhulislam", _t("Dumandan hayır gelmez.")], ["kgumruk", _t("Dumandan akçe gelir, padişahım.")]]],
  eliz: () => [["elci", "SADR"], [["elci", _t("Kraliçem cevabınızı bekler, haşmetlim.")]]],
  golge1: () => [["SADR"], [["SADR", _t("Siz yorulmayın, hünkârım. Ben her şeye bakarım.")]]],
  golge2: () => [["muhurdarak", "SADR"], [["muhurdarak", _t("Bu mührü ben kazımadım, hünkârım. Ama eli benimki kadar usta.")]]],
  golge3: () => [["hasoda"], [["hasoda", _t("Hünkârım, sadrazam içeride. Sizi bekliyormuş.")]]],
  liga2: () => [["orta", "SADR"], [["orta", _t("Kılıçlar bilendi, padişahım. Ocak yalnız senin sözünü bekler.")]]],
  arslan: () => [["bostanci", "KAPT"], [["bostanci", _t("Hünkârım, kapıyı ben kilitlemiştim. Kilidi içeriden biri açmış.")]]],
  mehter: () => [["yeniceri", "KAPT"], [["yeniceri", _t("Asker senin vuruşunla yürürse, hünkârım, dönüşü de seninle olur.")]]],
  cambaz: () => [["ypehlivan", "dgenc"], [["ypehlivan", _t("Kırk yıl düştüğüm yanın tersine baktım, hünkârım. Bütün sır bu.")]]],
  kitapyangin: () => [["yhattat", "dgenc"], [["yhattat", _t("Kırk yılda yazdım hünkârım, kırk nefeste yanıyor!")]]],
  batik: () => [["ddeniz", "KAPT"], [["ddeniz", _t("Dibi görmedim padişahım. Ama dipte biri beni gördü.")]]],
  bogaz: () => [["kdizdar", "KAPT"], [["kdizdar", _t("Toplar dolu. Sen 'at' de, gerisini su söyler.")]]],
  baskin: () => [["kakinci", "SADR"], [["kakinci", _t("Ay buluta girince üç nefeste ordugâhtayız.")]]],
  liga4: () => [["yeniceri", "SADR"], [["yeniceri", _t("Askerin çarığı delindi ama kimse dönelim demiyor.")]]],
  liga3: () => [["reisul", "SADR"], [["reisul", _t("Elçiler aynı kapıda bekliyor. Bu kez hiçbiri ötekine bakmıyor.")]]],
  liga: () => [["reisul", "SADR"], [["reisul", _t("Bir halkayı koparırsak zincir dağılır.")]]],
  iskan: () => [["kdefter", "yoruk"], [["yoruk", _t("Toprak ver, padişahım; gerisini obam yapar.")]]],
  suyolu: () => [["ksuyolu"], [["ksuyolu", _t("Su sabırlıdır; taş değildir, padişahım.")]]],
  cesme: () => [["ksuyolu", "kdul"], [["kdul", _t("Bir testi suya bir gündelik istiyorlar.")], ["ksuyolu", _t("Baharda söylemiştim, padişahım.")]]],
  tebcarsi: () => [["hasoda", "kfirinci"], []],
  tebgalata: () => [["yeniceri", "orta"], []],
  tebeyup: () => [["kdul"], []],
  tebat: () => [["kgazi"], [["kgazi", _t("Bu gözleri bilirim. Zigetvar'da da bakmıştı biri böyle.")]]],
  tebgece: () => [["kboluk", "hasoda"], []],
};
const VEKIL = { SADR: "reisul", KAPT: "ktersane" };
export function kis(g, k) {
  const C = (g && g.court) || {}, coz = id => id === "SADR" ? C.sadr || VEKIL.SADR : id === "KAPT" ? C.kaptan || VEKIL.KAPT : id;
  const q = K[k]; if (!q) return { who: [] };
  const [w, a] = q(), who = [...new Set(w.map(coz))], adv = [];
  for (const [id, s] of a) { const i = coz(id); if (!adv.some(x => x[0] === i)) adv.push([i, s]); }
  return adv.length ? { who, adv } : { who };
}
