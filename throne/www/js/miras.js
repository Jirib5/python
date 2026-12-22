// Şehzadeliğin mirası (1.36): Kütahya'da yaptıkların tahta seninle gelir. Ayrıca zorluğun saltanata etkisi,
// yakınların yaşlanması ve görülen sonların defteri.
import { _t } from "./i18n.js";
import { C, TRAITS } from "./config.js";
import { S } from "./state.js";
import { LOOKS } from "./talker.js";
import { kavgaUyum } from "./gerilim.js";

const BAS = Object.fromEntries(TRAITS.map(t => [t.id, t.start]));
const art = (...ids) => ids.reduce((a, id) => a + Math.max(0, (S.p.traits[id] || 0) - BAS[id]), 0);
const pay = (v, bol, enc) => Math.min(enc, Math.floor(v / bol));

// her satır: [neden, gösterge, puan]
export function miras() {
  const L = [
    [_t("Zekân ve sabrın"), "p", pay(art("zeka", "sabir"), 4, 6)],
    [_t("Biriktirdiğin kese"), "p", pay(S.w.akce, 150, 4)],
    [_t("İtibarın"), "h", pay((S.w.itibar ?? 10) - 10, 5, 6)],
    [_t("Tatlı dilin"), "h", pay(art("sosyal", "ikna"), 4, 5)],
    [_t("Kılıcın ve atın"), "o", pay(art("kuvvet", "binicilik", "dayaniklilik"), 5, 7)],
    [_t("Devlet bilgin ve cesaretin"), "s", pay(art("siyasi", "cesaret", "gozlem"), 5, 6)],
    [_t("Seçtiğin yola sadakatin"), "s", kavgaUyum() * 2],
  ];
  return L.filter(x => x[2] > 0);
}

const ZOR = { kolay: { bas: 5, yip: 0.6 }, olagan: { bas: 0, yip: 1 }, zor: { bas: -4, yip: 1.3 } };
const zor = () => ZOR[S.w.zor] || ZOR.olagan;
export const zorBas = () => zor().bas;
// dönem yıpranması: yalnız kayıplar zorluğa göre değişir, kazançlar aynı kalır
export const zorYip = v => v > 0 ? Math.round(v * zor().yip) : v;

// Yıllar yalnız seni yaşlandırmaz
const sakal = y => y > 52 ? "#cfc8bc" : y > 42 ? "#8a7a68" : "#4a3020";
export function yaslandir(t) {
  const y = t.y, m = Math.max(9, y - 1566), h = LOOKS.th_haseki, s = LOOKS.th_sehzade, a = LOOKS.th_cocuk;
  if (h) h.age = 24 + y - 1575;
  if (s) Object.assign(s, { age: m, beardLen: m < 24 ? 0 : Math.min(0.8, 0.3 + (m - 24) * 0.02), beard: sakal(m), mustache: m >= 21 });
  if (a) { const q = t.by.ali ? Math.min(30, 10 + y - t.by.ali) : 10; Object.assign(a, { age: q, beardLen: q < 23 ? 0 : 0.3, beard: "#3a2616", mustache: q >= 20 }); }
}

// Görülen sonlar cihazda kalır: her yeni şehzade başka bir sona gidebilir
const AK = "empeira_sonlar_kisa", HEPSI = 10;
const oku = () => { try { const v = JSON.parse(localStorage.getItem(AK)); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
export function sonYaz(id) { const L = oku(); if (L.includes(id)) return false; try { localStorage.setItem(AK, JSON.stringify([...L, id])); } catch (e) { /* yer yoksa defter tutulmaz */ } return true; }
export const sonSayi = () => Math.min(HEPSI, oku().length) + "/" + HEPSI;
