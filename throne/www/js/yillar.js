// Sekiz yıl (1566–1574): büyüyen şehzadenin görünüşü ve yılların kattıkları.
// Zaman atlamasını gerilim.js oynatır, resimleri filmkavga2.js çizer.
import { _t } from "./i18n.js";
import { TRAITS } from "./config.js";
import { benGorunus } from "./sehzadeler.js";

// Odaklar: seçilen alan daha çok büyür; diğerleri de biraz büyür, hiçbiri düşmez.
export const BASE_GAIN = 3;   // sekiz yıl uzun bir zaman: iki günlük oyundan çok daha fazla büyütür
export const FOCUS = [
  { id: "ders", t: _t("Kitaplar ve hocalar"), s: _t("Kanunnameler, tarih, Farsça divanlar, hesap…"), add: { zeka: 4, siyasi: 4, sabir: 2.5, gozlem: 2 },
    r: _t("Sekiz yıl boyunca Kütahya'ya devrin en iyi hocaları geldi. Kanunnameleri, vakanüvislerin tarihlerini, Farsça divanları okudun. Sarayda \"ağabeyinden çok kitap okumuş şehzade\" diye anılıyorsun.") },
  { id: "talim", t: _t("Kılıç ve talim"), s: _t("Her sabah talimhane: kılıç, ok, güreş…"), add: { kuvvet: 4, dayaniklilik: 4, cesaret: 3 },
    r: _t("Her sabah talimhanedeydin. Ferhad Ağa'nın kılıcı artık seni zorlamıyor; ok atışında Kütahya'da sana denk kimse kalmadı.") },
  { id: "at", t: _t("At, av ve yollar"), s: _t("Yaylalar, av yolları, karlı geçitler…"), add: { binicilik: 4.5, dayaniklilik: 2.5, gozlem: 2.5, cesaret: 1.5 },
    r: _t("Yaylalar, av yolları, karlı geçitler… Kütahya'dan İznik'e her patikayı biliyorsun. Bir günde iki konak sürebilen nadir şehzadelerdensin.") },
  { id: "insan", t: _t("İnsanlar arasında"), s: _t("Çarşı, divan, obalar: dinlemek, ikna etmek…"), add: { sosyal: 4, ikna: 4, siyasi: 2 }, itb: 3,
    r: _t("Çarşıda, divanda, Yörük obalarında insanlarla oturdun. Bir sözle kavgayı bitirmeyi, bir ricayla kapı açtırmayı öğrendin. Kütahya'da adın iyi anılıyor.") },
  { id: "denge", t: _t("Her şeyden biraz"), s: _t("Biraz kitap, biraz kılıç, biraz at, biraz sohbet"), all: 1,
    r: _t("Biraz kitap, biraz kılıç, biraz at, biraz sohbet. Hiçbirinde en iyisi olmadın ama hiçbir kapı sana kapalı değil.") },
];
export const focusGain = (f, id) => BASE_GAIN + 2 * ((f.all || 0) + ((f.add || {})[id] || 0));

// Odağı uygula: özellikleri yerinde değiştirir (aynı nesne sarayın elinde de)
export function applyFocus(f, traits, rels, k = 1) {
  for (const tr of TRAITS) traits[tr.id] = (traits[tr.id] ?? tr.start) + focusGain(f, tr.id) * k;
  if (f.itb && rels) rels.itibar = (rels.itibar ?? 10) + f.itb * k;
}

// Sekiz yıl geçerken şehzade en güçlü iki yanında daha çok büyür
export function buyut(traits, rels) {
  const puan = f => { const a = Object.keys(f.add || {}); return a.length ? a.reduce((n, k) => n + (traits[k] || 0), 0) / a.length : -1; };
  for (const f of [...FOCUS].sort((a, b) => puan(b) - puan(a)).slice(0, 2)) applyFocus(f, traits, rels, 0.5);
}

// O yaştaki hâli: sakalı ve kaftanı (sehzadeler.js)
export const princeLook = age => benGorunus(age);
