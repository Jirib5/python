// Herkesin kendi yüzü (2.71): başın biçimi, göz, kaş, burun, ağız ve sarığın sarımı kişiden kişiye değişir.
// Tanınan kişilerin yüzü elle verilir; ötekiler adından (yoksa görünüşünden) hep aynı yüzü alır. Ölçüler sehzadeler.js'teki gibidir.
const Y = (g, y, c, e, u) => ({ g, y, c, e, u }), G = (w, h, eg = 0, kr = 0) => ({ w, h, eg, kr }), K = (w, u, y, eg, al = 0) => ({ w, u, y, eg, al }), D = (w, alt, gul = 0, yan = 0) => ({ w, alt, gul, yan });
// erkek yüzleri
const TIP = [
  { yuz: Y(0.97, 1.03, 0, 0.02, 0.42), gz: G(1, 1, -0.02), ks: K(0.085, 1.02, 0.03, 0.01), brn: "duz", dd: D(1, 0.42) },
  { yuz: Y(1.06, 0.99, 0.09, 0.02, 0.54), gz: G(0.94, 0.88, 0.02), ks: K(0.115, 1.08, 0.005, 0.06, 0.02), brn: "genis", dd: D(1.1, 0.42) },
  { yuz: Y(0.92, 1.08, -0.04, 0.04, 0.34), gz: G(1.02, 0.92, -0.06), ks: K(0.08, 1.06, 0.035, -0.02), brn: "kemer", dd: D(0.94, 0.34) },
  { yuz: Y(1.1, 0.98, 0.06, 0.05, 0.58), gz: G(0.92, 0.9, -0.03), ks: K(0.09, 0.96, 0.03, -0.03), brn: "duz", dd: D(1.04, 0.5, 0.01) },
  { yuz: Y(0.95, 1.05, 0.03, 0.05, 0.4), gz: G(1.02, 0.8, 0.13), ks: K(0.095, 1.12, 0.01, 0.09, 0.01), brn: "duz", dd: D(1.02, 0.36) },
  { yuz: Y(1.0, 1.06, 0.05, 0, 0.48), gz: G(0.98, 0.94, 0.02), ks: K(0.105, 1.1, 0.02, 0.03), brn: "kemer", dd: D(1.06, 0.4, 0, 0.03) },
  { yuz: Y(1.03, 1.0, -0.02, 0.06, 0.38), gz: G(1.05, 1.08, 0), ks: K(0.075, 1, 0.045, -0.04), brn: "ince", dd: D(0.98, 0.5, 0.02) },
  { yuz: Y(0.98, 1.0, 0.07, 0.03, 0.5), gz: G(0.96, 0.86, 0.05), ks: K(0.12, 1.02, 0, 0.08, 0.03), brn: "genis", dd: D(1.0, 0.36, -0.02) },
];
// kadın yüzleri (tülbentin içinde): ince kaş, uzun kirpik
const KTIP = [
  { yuz: null, gz: G(1.05, 1.08, 0.05, 0.5), ks: K(0.055, 1.08, 0.05, 0.02), brn: "ince", dd: D(0.92, 0.55) },
  { yuz: null, gz: G(1.08, 1.0, 0.1, 0.6), ks: K(0.06, 1.12, 0.035, 0.05), brn: "duz", dd: D(1.0, 0.5) },
  { yuz: null, gz: G(1.02, 1.16, 0.0, 0.45), ks: K(0.05, 1.0, 0.06, -0.02), brn: "kalkik", dd: D(0.88, 0.6, 0.015) },
  { yuz: null, gz: G(1.0, 0.92, -0.04, 0.4), ks: K(0.06, 1.04, 0.03, -0.02), brn: "kemer", dd: D(0.96, 0.44) },
];
const COCUK = { yuz: Y(1.04, 0.95, 0.01, 0.07, 0.36), gz: G(1.1, 1.24, -0.02), ks: K(0.062, 0.96, 0.045, -0.03), brn: "kalkik", dd: D(0.92, 0.5, 0.015) };
const S = (w, h, sar) => ({ w, h, sar });
// tanınanlar: [taban, değişen]
const BEN = {
  anne: [KTIP[0], { gz: G(1.06, 1.04, 0.06, 0.55) }], ismihan: [KTIP[2], { gz: G(1.1, 1.18, 0.05, 0.6) }], kethuda: [KTIP[3]], valide: [KTIP[0], { gz: G(1.02, 0.94, 0.02, 0.45), ks: K(0.06, 1.06, 0.03, 0.03) }], haseki: [KTIP[1]],
  baba: [TIP[3], { yuz: Y(1.09, 0.99, 0.07, 0.05, 0.58), ks: K(0.1, 1, 0.03, 0), al: 0.24, sr: S(1.08, 1.06, 1) }],                       // Şehzade Selim: dolgun, al yanaklı, sarışın
  murad: [TIP[2], { yuz: Y(0.95, 1.07, 0, 0.03, 0.4), gz: G(1.06, 1.02, -0.05), sr: S(1.04, 1.04, 2) }], sultanMurad: [TIP[2], { yuz: Y(0.95, 1.07, 0, 0.03, 0.4), gz: G(1.06, 0.98, -0.05) }],
  sokollu: [TIP[5], { yuz: Y(0.95, 1.1, 0.03, 0.03, 0.44), gz: G(0.98, 0.84, 0.03), ks: K(0.12, 1.12, 0.015, 0.05) }],                       // uzun, kemerli burunlu
  hoca: [TIP[2], { sr: S(1.1, 1.3, 3) }], ferhad: [TIP[1]], bali: [TIP[7], { gz: G(1, 0.94, 0.04) }], bostanci: [TIP[1], { gz: G(0.92, 0.8, -0.03), sr: S(0.98, 0.84, 2) }],
  abdi: [TIP[6], { yuz: Y(0.92, 1.05, -0.05, 0.05, 0.34), sr: S(0.98, 0.9, 1) }], yahya: [COCUK, { yuz: Y(0.96, 1.02, 0, 0.04, 0.38), gz: G(1.06, 1.1, 0) }], katip: [TIP[2], { ks: K(0.12, 1.16, 0.005, 0.05, 0.02), sr: S(0.96, 0.92, 0) }],
  omer: [TIP[3], { sr: S(1.05, 0.92, 3) }], ali: [COCUK], dervis: [TIP[2], { yuz: Y(0.9, 1.07, -0.08, 0.07, 0.34), gz: G(1, 0.94, -0.08) }], kadi: [TIP[5], { ks: K(0.1, 1.1, 0.01, 0.07), sr: S(1.14, 1.28, 0) }],
  alaybey: [TIP[7], { yara: true, sr: S(1.02, 0.98, 3) }], subasi: [TIP[1], { yuz: Y(1.09, 0.98, 0.12, 0.01, 0.6), sr: S(1.0, 0.8, 0) }], bayram: [TIP[3], { sr: S(1.08, 1.1, 2) }], tuccar: [TIP[3], { yuz: Y(1.12, 0.96, 0.05, 0.06, 0.6), al: 0.2, sr: S(1.05, 0.95, 1) }],
  yoruk: [TIP[4]], muderris: [TIP[0], { sr: S(1.1, 1.24, 2) }], agop: [TIP[5]], hizir: [TIP[7], { sr: S(1.06, 1, 1) }], ulak: [TIP[4], { yuz: Y(0.93, 1.05, 0.02, 0.06, 0.4) }], kerem: [COCUK, { yuz: Y(0.98, 0.98, 0, 0.05, 0.38), gz: G(1.06, 1.16, 0.02) }],
  huseyin: [TIP[0], { sr: S(1.03, 1.02, 3) }], hekim: [TIP[2], { sr: S(1.02, 1.0, 3) }], muhafiz: [TIP[1]], davud: [TIP[0], { yuz: Y(1.0, 1.0, 0.06, 0.02, 0.48) }], asci: [TIP[3], { yuz: Y(1.13, 0.97, 0.06, 0.06, 0.62), al: 0.24, sr: S(0.98, 0.8, 2) }],
  seyis: [TIP[4], { sr: S(0.96, 0.82, 1) }], mahmud: [TIP[7], { ks: K(0.13, 1.12, 0, 0.1, 0.03), yara: true }], hamdi: [TIP[6], { yuz: Y(0.96, 1.04, 0, 0.04, 0.4), sr: S(1.14, 1.3, 1) }], talebe: [TIP[6], { sr: S(0.94, 0.86, 0) }],
  musa: [TIP[3], { yuz: Y(1.04, 1.02, 0.02, 0.05, 0.5), sr: S(1.0, 0.9, 3) }], kervanci: [TIP[4], { gz: G(1, 0.78, 0.1), sr: S(1.04, 0.86, 2) }], muhtesip: [TIP[5], { sr: S(1.02, 0.98, 0) }], hasta: [TIP[2]], arzuhalci: [TIP[7]],
};
const AYNI = { th_sokollu: "sokollu", th_valide: "valide", th_haseki: "haseki", th_murad: "murad", th_ferhad: "ferhad", th_dervis: "dervis", th_bostanci: "bostanci", th_hekim: "hekim", th_yoruk: "yoruk", th_cocuk: "kerem", th_kadin: "kethuda" };
const kar = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
const HAZIR = new Map();
// id: kişi; L: görünüşü (LOOKS ya da look.full). Kendi yuz'ü olan (şehzade) buraya gelmez.
export function kisiYuz(id, L) {
  const ad = AYNI[id] || id, ak = BEN[ad] ? ad + (L.woman ? "k" : "") : (id && id !== "sen" ? id : "") + "|" + (L.skin || "") + (L.robe || "") + (L.beard || "") + (L.hat || "") + (L.woman ? "k" : ""), v = HAZIR.get(ak); if (v) return v;
  let o; const b = BEN[ad];
  if (b && !!L.woman === KTIP.includes(b[0])) o = { ...b[0], ...(b[1] || null) };
  else { const h = kar(ak); o = L.woman ? { ...KTIP[h % KTIP.length] } : (L.age || 30) < 16 ? { ...COCUK } : { ...TIP[h % TIP.length], sr: S(0.97 + ((h >>> 5) % 9) * 0.015, 0, (h >>> 9) % 4) }; if (o.sr && !L.woman) delete o.sr.h; if (!L.woman && (h >>> 12) % 11 === 0 && (L.age || 30) > 26) o.yara = true; }
  if (HAZIR.size > 400) HAZIR.clear(); HAZIR.set(ak, o); return o;
}
// Sakalsız ya da genç yüzde şakağın saç rengi: verilmişse o, yoksa sakalı, kaşı ya da yaşına göre
export const sacRengi = L => L.sac || (L.hair && L.hair[0] === "#" ? L.hair : 0) || L.beard || L.brow || (L.age > 58 ? "#cfc8bc" : L.age > 46 ? "#7a7068" : "#2e1c12");
