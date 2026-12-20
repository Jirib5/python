// Odadaki haritanın bilinmez diyarları. Haritanın kenarlarında kimsenin doldurmadığı yerler var.
// Oyuncu sarayda doğru kişiye sorunca ya da doğru kitabı okuyunca o diyarı haritaya kendi eliyle işler.
// Her diyar bir kez açılır; beşi de açılınca küçük bir ödül ve nişan.
import { _t } from "./i18n.js";
import { S, R, hooks, mod, isBetween, journal, dayIndex } from "./state.js";
import { sceneExtras } from "./scenes.js";
import { earn } from "./shop.js";
import { defineQuest, takeQuest, questTaken } from "./gorevler.js";

// p: [boylam, enlem] çokgeni; l: yazının yeri. Hepsi 1566'da Osmanlı sarayında bilinen adlarla.
export const FOG = [
  { id: "sudan", n: _t("Bilâdü's-Sûdan"), l: [8, 12.5],
    hint: _t("Mısır'dan güneye inen kervanları bilen biri anlatabilir. Avluda sandık açan bir tüccar gibi."),
    p: [[-14, 18.2], [-8, 17.6], [0, 18.6], [10, 19.2], [20, 19.4], [28.3, 17.5], [29.4, 12], [28, 7], [-14, 7]] },
  { id: "rub", n: _t("Rub'ü'l-Hâlî"), l: [50.2, 19.6],
    hint: _t("Hacca gitmiş bir âlim Arabistan'ın içini bilir."),
    p: [[43.6, 20.4], [45.5, 22.6], [48.5, 23.4], [52, 23.2], [55.4, 22.6], [55.6, 20], [53.5, 17.6], [50, 17], [46.5, 17.2], [44, 18]] },
  { id: "hind", n: _t("Sind ve Hind"), l: [64.6, 24.5],
    hint: _t("Hint denizinden karadan dönen bir kaptan, gördüklerini kitap etmiş. Kütüphanede bir nüshası olabilir."),
    p: [[61.6, 30.5], [64, 31], [68.5, 31], [68.5, 6.5], [59.5, 6.5], [60.8, 18], [61.4, 24.6], [62.2, 26.5], [61.4, 29]] },
  { id: "turan", n: _t("Mâverâünnehir"), l: [62.5, 41.6],
    hint: _t("Semerkand'da yıldızları ölçen bir hükümdarın cetvelleri, oranın şehirlerini de yazar. Gökle uğraşan bir yerde aranmalı."),
    p: [[55.6, 38.9], [58, 38.2], [60.5, 37.3], [62.5, 36.6], [65, 37.1], [68.5, 37.1], [68.5, 47.2], [62, 47.4], [56.4, 47], [54.6, 44.5], [54.8, 41.2]] },
  { id: "sibir", n: _t("İdil'in Ötesi"), l: [60, 55.5],
    hint: _t("Kırım'dan gelen ulaklar Kazan'ın ve Sibir'in haberini getirir. Selamlıkta onlara kulak ver."),
    p: [[50.5, 62.8], [68.5, 62.8], [68.5, 47.2], [62, 47.4], [56.4, 47], [56.8, 50.5], [55.4, 53.2], [52.6, 54.8], [51, 57.5]] },
];
export const FOG_ID = Object.fromEntries(FOG.map(f => [f.id, f]));

export const DY = () => (S && S.w) ? (S.w.diyar ||= { k: {}, pend: [], seen: 0 }) : { k: {}, pend: [], seen: 0 };
export const diyarKnown = id => !!DY().k[id];
// Haritayı açınca: ilk kez görüyorsa görevi başlat
export function diyarSeen() {
  if (!S) return false;
  const d = DY(), first = !d.seen;
  if (first) { d.seen = dayIndex() + 1; if (!questTaken("diyar")) takeQuest("diyar"); }
  return first;
}
// Haritada solmaya bekleyenler (açıldı ama harita o günden beri açılmadı)
export function diyarTakePend() { const d = DY(), p = d.pend.slice(); d.pend = []; return p; }

defineQuest("diyar", {
  t: () => _t("Haritanın boş diyarlarını doldur"),
  who: () => (Object.keys(DY().k).length) + "/" + FOG.length,
  how: () => _t("Odadaki haritada sisli yerlere dokun: kime sorulacağı yazar."),
  state: () => FOG.every(f => DY().k[f.id]) ? "done" : "",
});

function learn(id, text) {
  const d = DY(); if (d.k[id]) return;
  d.k[id] = dayIndex() + 1; d.pend.push(id);
  const f = FOG_ID[id];
  journal(_t("Haritaya yeni bir diyar işledin: ") + f.n + ".", "olay", ["harita"]);
  R.html.bugun = null;
  if (FOG.every(q => d.k[q.id]) && !d.done) {
    d.done = 1; earn(60, _t("Harita ödülü:"));
    hooks.sound && hooks.sound("chime");
    const t = _t("Haritadaki bütün boşlukları doldurdun. +60 akçe · Nişan: Cihannümâ");
    if (hooks.notice) hooks.notice(_t("Görev tamam: Cihannümâ"), t, "gold"); else hooks.toast(t);
  } else hooks.toast(_t("Haritaya işlenecek: ") + f.n);
  return text;
}

// Sahne seçenekleri: haritayı en az bir kez görmüş ve o diyarı henüz bilmiyorsa
const open = id => S && DY().seen && !diyarKnown(id);
const RUN = (sc, title, traits) => sc.run({ title, minutes: 30, kind: "zihinsel", mental: 2, physical: 0, traits });

sceneExtras.push((sc, place) => {
  if (place === "avlu" && open("sudan")) {
    const why = isBetween(480, 1080) ? "" : _t("Hacı Ömer sandıklarını sabah açar, akşamüstü toplar.");
    return { text: _t("🗺 Hacı Ömer'e güneydeki diyarları sor (30 dk)"), disabled: !!why, reason: why || _t("Haritandaki boşluğu bir tüccar doldurabilir."),
      fn: async () => {
        const r = await RUN(sc, _t("Hacı Ömer'i dinliyorsun"), { siyasi: .3, sosyal: .2, gozlem: .1 });
        sc.after(learn("sudan", _t("Hacı Ömer sandığın kapağına oturuyor: \"Kahire'den Nil'i takip eden kervanlar Sennar'a varır, şehzadem. Ondan ötesi kum. Ama Sahra'yı tuz yüklü develerle aşan Mağribliler var: güneyde Songay padişahı Askiya Davud'un Gao'su, âlimleriyle meşhur Timbuktu, doğuda Bornu sultanlığı.\"\n\nGözleri parlıyor: \"Altın oradan gelir. Tuzu altınla tartarlar, derler.\"\n\nOdana dönünce haritadaki boşluğa bunları yazacaksın.")), r);
      } };
  }
  if (place === "ders" && open("rub")) {
    const why = isBetween(480, 1020) ? "" : _t("Hoca Sinan Efendi ders saatlerinde burada.");
    return { text: _t("🗺 Hocaya Arabistan'ın içini sor (30 dk)"), disabled: !!why, reason: why || _t("Hoca Sinan Efendi gençliğinde hacca gitmiş."),
      fn: async () => {
        const r = await RUN(sc, _t("Hocanı dinliyorsun"), { zeka: .3, siyasi: .1, gozlem: .1 });
        sc.after(learn("rub", _t("Hoca Sinan Efendi haritayı önüne açıyor: \"Gençken hacca gittim, oğlum. Şam'dan yola çıkan kervan kırk gün çölde yürür, sonra Medine'ye varır. Ben oradan öteye geçmedim ama çölde yaşayan bedeviler bana anlattı.\"\n\nParmağıyla gösteriyor: \"Medine'nin doğusu Necd: kuyuların başında yaşayan aşiretler. Daha güneyi ise Rub'ü'l-Hâlî, yani Boş Çeyrek. Orada kum tepeleri rüzgârla yer değiştirir; su yoktur, kuş bile uçmaz.\"\n\nGülümsüyor: \"Haritacılar orayı boş bırakmış. Bilerek boş bırakmak ayıp değil; bilmeden boş bırakmak ayıp.\"")), r);
      } };
  }
  if (place === "kutuphane" && open("hind")) {
    return { text: _t("🗺 Seydi Ali Reis'in kitabını oku (30 dk)"), reason: _t("Mir'âtü'l-Memâlik: Hint denizinden karadan dönen bir kaptanın yolculuğu."),
      fn: async () => {
        const r = await RUN(sc, _t("Mir'âtü'l-Memâlik'i okuyorsun"), { zeka: .3, siyasi: .2, cesaret: .1 });
        sc.after(learn("hind", _t("Seydi Ali Reis, Hint denizindeki donanmanın kaptanıymış. Fırtına gemilerini Gucerat kıyısına atmış. Geri dönemeyince karadan yola çıkmış: Lahor, Delhi'de Hümayun Şah'ın sarayı, Kâbil, Semerkand, Buhara, Meşhed, Kazvin, Bağdat... Üç yıl sonra İstanbul'a varmış.\n\nSind'in ırmaklarını, Hind'in fillerini anlatıyor. Sayfaların kenarına kendi notlarını düşüyorsun.")), r);
      } };
  }
  if (place === "gozlemevi" && open("turan")) {
    return { text: _t("🗺 Uluğ Bey'in zîcinde şehir cetvelini çöz (30 dk)"), reason: _t("Semerkand'ın hükümdar müneccimi, şehirlerin boylam ve enlemini yazmış."),
      fn: async () => {
        const r = await RUN(sc, _t("Zîcin cetvelini çözüyorsun"), { zeka: .4, sabir: .2 });
        sc.after(learn("turan", _t("Müneccimin defterinin arasında Uluğ Bey'in zîcinden bir cetvel çıkıyor: Semerkand, Buhara, Hârezm, Taşkent, Fergana... Her şehrin yanında iki sayı: güneşin öğle yüksekliği ve doğu-batı uzaklığı.\n\nSayıları tek tek haritaya taşıyorsun. Ceyhun ile Seyhun'un arası, Özbek hanlarının memleketi, kâğıtta yerini buluyor.")), r);
      } };
  }
  if (place === "baba" && open("sibir")) {
    const why = isBetween(540, 1020) ? "" : _t("Kırım ulağı 09:00 ile 17:00 arasında selamlıkta.");
    return { text: _t("🗺 Kırım'dan gelen ulağı dinle (30 dk)"), disabled: !!why, reason: why || _t("Kırım ulakları kuzeyin haberlerini getirir."),
      fn: async () => {
        const r = await RUN(sc, _t("Kırım ulağını dinliyorsun"), { siyasi: .4, sosyal: .1 });
        sc.after(learn("sibir", _t("Tozlu çizmeli bir Kırım ulağı şerbetini bir dikişte içip anlatmaya başlıyor: \"Şehzadem, kuzeyde işler kötü. Ruslar Kazan'ı da Astarhan'ı da aldı. Volga (biz İdil deriz) artık onların elinde.\"\n\n\"Ural ırmağının ötesinde Başkurtlar yaşar. Daha doğuda, uçsuz bucaksız ormanlarda Sibir Hanı Küçüm hüküm sürer. Samur, kakum gibi en değerli kürkler oradan gelir.\"\n\nOdana dönünce haritada İdil'in ötesine bu adları yazacaksın.")), r);
      } };
  }
  return null;
});
