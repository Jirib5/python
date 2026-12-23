// Karakter sesleri (1.79): herkes sözünü kendi sesiyle söyler. Yazı sesuret.js'te sese çevrilir; burada kime hangi sesin
// verileceği, sözün parça parça çalınması ve ağzın sesle birlikte oynaması var. konus(söz, kim) → yaklaşık süre (sn, ses yoksa 0)
import { isEN } from "./i18n.js";
import { S } from "./state.js";
import { settings, audioCore } from "./audio.js";
import { miks, kis } from "./miks.js";
import { sesUret } from "./sesuret.js";
import { LOOKS } from "./talker.js";
import { EXTRA_LOOKS, PASHA_LOOK } from "./court.js";
import { yuzOf } from "./duygu.js";
import { AGIZ } from "./canli.js";

// f0: sesin kalınlığı (Hz), boy: 1 erkek, 1.15 kadın, 1.27 çocuk; cizi: pürüz, hiz: konuşma hızı, oynak: söyleyişin inip çıkması
const KISI = {
  anne: { f0: 194, boy: 1.145, nefes: .2, hiz: .95, oynak: 1.08 }, ismihan: { f0: 226, boy: 1.17, nefes: .14, hiz: 1.06, oynak: 1.2 }, kethuda: { f0: 172, boy: 1.12, cizi: .22, hiz: .92, oynak: .85 },
  baba: { f0: 92, boy: .965, cizi: .2, hiz: .87, oynak: .85 }, murad: { f0: 134, boy: 1.01, cizi: .05, hiz: 1.02, oynak: .95, parlak: .62 }, sokollu: { f0: 98, boy: .95, cizi: .3, hiz: .84, oynak: .75 },
  hoca: { f0: 106, boy: .985, cizi: .27, hiz: .9, oynak: 1, titrek: .08 }, ferhad: { f0: 100, boy: .94, cizi: .32, hiz: 1.03, oynak: 1.05, parlak: .75 }, bali: { f0: 126, boy: 1, cizi: .1, hiz: 1.1, oynak: 1.2, parlak: .66 },
  bostanci: { f0: 114, boy: .99, cizi: .3, hiz: .92, oynak: 1.1 }, abdi: { f0: 124, boy: 1.01, cizi: .4, nefes: .28, hiz: .84, titrek: .28 }, dervis: { f0: 118, boy: .99, cizi: .42, nefes: .3, hiz: .8, titrek: .3, oynak: .9 },
  katip: { f0: 121, boy: 1.02, cizi: .08, hiz: 1.08, oynak: .8, burun: .35 }, asci: { f0: 116, boy: .96, cizi: .2, hiz: 1.08, oynak: 1.35 }, omer: { f0: 104, boy: .96, cizi: .3, hiz: .95, burun: .2 }, hekim: { f0: 111, boy: 1, cizi: .16, hiz: .93, oynak: .9 },
  kerem: { f0: 262, boy: 1.27, cizi: .05, hiz: 1.08, oynak: 1.3 }, ali: { f0: 236, boy: 1.2, cizi: .1, hiz: 1.05, oynak: 1.2 }, yahya: { f0: 146, boy: 1.05, cizi: .08, hiz: 1.02 }, hamdi: { f0: 112, boy: .98, cizi: .34, hiz: .82, titrek: .24 },
  mahmud: { f0: 88, boy: .94, cizi: .42, hiz: .92, oynak: .7 }, muhafiz: { f0: 97, boy: .95, cizi: .26, hiz: .97, parlak: .7 }, hizir: { f0: 91, boy: .94, cizi: .36, hiz: .98 }, sultan: { f0: 92, boy: .965, cizi: .2, hiz: .87, oynak: .85 },
  hacivat: { f0: 172, boy: 1.05, cizi: .04, hiz: 1.02, oynak: 1.5, burun: .75, parlak: .8 }, karagoz: { f0: 104, boy: .93, cizi: .5, hiz: 1.12, oynak: 1.55, parlak: .85 },
};
const has = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
// oyuncunun kendi sesi: büyüdükçe kalınlaşır
const benim = () => { const y = (S && S.p && S.p.age) || 17; return { f0: y < 20 ? 140 - (y - 16) * 3 : y < 45 ? 122 - (y - 20) * .5 : 108 + Math.max(0, y - 58) * .5, boy: y < 20 ? 1.03 : 1, cizi: y > 50 ? .3 : .08, hiz: y > 55 ? .9 : 1, oynak: 1 }; };
const ONCE = new Map();
export function sesi(id, bak) {   // bak: kişinin görünüşü biliniyorsa { age, woman } ondan okunur
  if (!id || id === "sen") return benim(); if (KISI[id]) return KISI[id]; if (/^th_/.test(id) && KISI[id.slice(3)]) return KISI[id.slice(3)];
  const L = bak || LOOKS[id] || EXTRA_LOOKS[id] || PASHA_LOOK(id) || {}, yas = L.age == null ? 45 : L.age, an = id + "|" + yas; if (ONCE.has(an)) return ONCE.get(an);
  const h = has(id), r = i => ((h >>> (i * 6)) & 63) / 63 - .5, kad = !!L.woman, cocuk = yas < 13;   // −0,5 … 0,5: kişiye özgü küçük farklar
  const V = yas < 3 ? { f0: 345 + r(0) * 40, boy: 1.4, cizi: .04, nefes: .12, hiz: .82, oynak: 1.5 }
    : cocuk ? { f0: 268 + r(0) * 30 - Math.max(0, yas - 6) * 4, boy: 1.27 + r(1) * .06, cizi: .05, hiz: 1.05, oynak: 1.3 }
    : kad ? { f0: (yas > 45 ? 178 : 208) + r(0) * 34, boy: 1.15 + r(1) * .06, cizi: yas > 50 ? .24 : .05, nefes: .16, hiz: 1 + r(2) * .16, oynak: 1.05 + r(3) * .3 }
    : { f0: (yas < 25 ? 134 : yas > 60 ? 116 : 110) + r(0) * 34, boy: (yas < 25 ? 1.02 : .98) + r(1) * .09, cizi: yas > 60 ? .36 : .16 + r(3) * .22, hiz: (yas > 60 ? .88 : 1) + r(2) * .16, oynak: 1 + r(3) * .4, titrek: yas > 65 ? .22 : 0, burun: r(4) > .3 ? .35 : 0, parlak: .5 + r(4) * .4 };
  ONCE.set(an, V); return V;
}

// ---------- yazıyı okunacak hâle getir: sayı yazıyla, işaretler dışarı
const TB = ["", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz"], TO = ["", "on", "yirmi", "otuz", "kırk", "elli", "altmış", "yetmiş", "seksen", "doksan"];
const EB = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"], EO = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const uc = (n, en) => en ? (n >= 100 ? EB[n / 100 | 0] + " hundred " : "") + (n % 100 < 20 ? EB[n % 100] : EO[(n % 100) / 10 | 0] + " " + EB[n % 10]) : (n >= 100 ? (n >= 200 ? TB[n / 100 | 0] + " " : "") + "yüz " : "") + TO[(n % 100) / 10 | 0] + " " + TB[n % 10];
export function sayiOku(n, en = isEN) { n = Math.round(+n) || 0; if (!n) return en ? "zero" : "sıfır"; const mi = n / 1e6 | 0, b = (n / 1e3 | 0) % 1000, k = n % 1000; return ((mi ? uc(mi, en) + (en ? " million " : " milyon ") : "") + (b ? (b === 1 && !mi && !en ? "" : uc(b, en)) + (en ? " thousand " : " bin ") : "") + uc(k, en)).replace(/\s+/g, " ").trim(); }
const temizle = (t, en) => String(t || "").replace(/<[^>]+>/g, " ").replace(/\([^)]*\)/g, " ").replace(/[^\p{L}\p{N}\s.,;:!?…'’—–-]/gu, " ").replace(/(\d)[.,](\d{3})\b/g, "$1$2").replace(/\d+/g, m => " " + sayiOku(m, en) + " ").replace(/\s+/g, " ").trim();
// uzun söz nefes yerlerinden bölünür: her parça sırası gelince üretilir, telefon takılmaz
function parcala(t) {
  const c = []; for (const m of t.matchAll(/[^.!?…;:]+[.!?…;:]*/g)) { let s = m[0].trim(); if (!/\p{L}/u.test(s)) continue;
    while (s.length > 74) { let k = s.lastIndexOf(",", 74); if (k < 18) k = s.lastIndexOf(" ", 66); if (k < 18) break; c.push(s.slice(0, k).replace(/,$/, "") + ","); s = s.slice(k + 1).trim(); }
    const o = c[c.length - 1]; if (o && o.length + s.length < 34 && !/[?!]$/.test(o)) c[c.length - 1] = o + " " + s; else c.push(s); }
  return c;
}
const HECE = /[aıoueiöüâîû]/gi, tahmini = (p, V) => { let s = 0; for (const x of p) s += ((x.match(HECE) || []).length * .165 + .16) / (V.hiz || 1); return s; };

let cur = null;
export const konusuyor = () => !!(cur && !cur.bitti);
// ağız açıklığı: söz çalarken sese göre, söz bitince kapalı; ses yoksa null (çizim kendi hareketini yapar)
export function agizSes() {
  if (!cur) return null; const C = audioCore(); if (!C) return null; const t = C.ac.currentTime - (C.ac.outputLatency || C.ac.baseLatency || 0);
  for (const p of cur.cal) if (t >= p.t0 && t < p.t0 + p.sure) return p.agiz[Math.min(p.agiz.length - 1, Math.floor((t - p.t0) * 30))] || 0;
  return 0;
}
AGIZ.f = agizSes;
export function sus(sn = .05) {
  if (!cur) return; const k = cur, C = audioCore(); cur = null; clearTimeout(k.z);
  if (C) for (const p of k.cal) try { p.g.gain.cancelScheduledValues(C.ac.currentTime); p.g.gain.setTargetAtTime(0, C.ac.currentTime, sn / 3 + .008); p.src.stop(C.ac.currentTime + sn + .06); } catch (_) { /* bitmiş */ }
  kis(false);
}
// kim: kişinin kimliği ya da hazır ses { f0, boy… }; o: { duygu, en, ezgi, guc, yan (−1 sol … 1 sağ), bitince }
export function konus(yazi, kim, o = {}) {
  sus(.04); const C = audioCore(), K = miks(); if (!C || !K || !settings.sound || settings.kisiSes === false || (settings.voice && !o.hep) || C.ac.state === "closed") return 0;
  const en = o.en ?? isEN, t = temizle(yazi, en), P = o.ezgi ? [t] : parcala(t); if (!P.length) return 0;
  const V = typeof kim === "object" && kim ? (kim.bak ? sesi(kim.id, kim.bak) : kim) : sesi(kim), duygu = o.duygu || yuzOf(yazi), me = cur = { cal: [], bitti: false, z: 0 }, { ac } = C;
  const cikis = ac.createGain(); cikis.gain.value = o.guc || 1; let son = cikis; if (o.yan && ac.createStereoPanner) { son = ac.createStereoPanner(); son.pan.value = o.yan; cikis.connect(son); } son.connect(K.ses);
  kis(true); let i = 0, an = ac.currentTime + .03;
  const sonraki = () => {
    if (cur !== me) return; if (i >= P.length) { me.z = setTimeout(() => { if (cur !== me) return; me.bitti = true; kis(false); if (o.bitince) o.bitince(); }, Math.max(0, (an - ac.currentTime) * 1000)); return; }
    let r = null; try { r = sesUret(P[i++], V, { en, duygu, enCok: 9, ezgi: o.ezgi }); } catch (_) { r = null; }
    if (!r) return sonraki(); const b = ac.createBuffer(1, r.d.length, r.sr); b.getChannelData(0).set(r.d);
    const src = ac.createBufferSource(), g = ac.createGain(); src.buffer = b; src.connect(g); g.connect(cikis); an = Math.max(an, ac.currentTime + .02); src.start(an); me.cal.push({ t0: an, sure: r.sure, agiz: r.agiz, src, g, hece: r.hece });
    an += r.sure + (/[,;:]$/.test(P[i - 1]) ? .02 : .13); me.z = setTimeout(sonraki, Math.max(0, (an - ac.currentTime) * 1000 - 320));
  };
  sonraki(); return tahmini(P, V);
}
