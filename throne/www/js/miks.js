// Ses masası (1.79): her ses kendi kanalından geçer (efekt, ortam, müzik). Bulunulan yerin yankısı eklenir,
// en sonda sınırlayıcı taşmayı önler. Açma kapama da buradadır.
import { yanki as yankiYap } from "./tini.js";
import { iste } from "./isci.js";
let M = null, DZ = 1;
// yankı: sn = sönme süresi, tiz = yankının parlaklığı (Hz), pay = ne kadar duyulur, ilk = duvarlardan ilk dönüşler [sn, güç]
const MEKAN = {
  oda:    { sn: .36, tiz: 3000, pay: .13, ilk: [[.007, .5], [.013, .36], [.021, .24]] },
  salon:  { sn: 1.05, tiz: 3400, pay: .2, ilk: [[.017, .5], [.029, .4], [.043, .3]] },
  kubbe:  { sn: 3, tiz: 2500, pay: .32, ilk: [[.035, .4], [.061, .4], [.09, .3]] },
  hamam:  { sn: 1.9, tiz: 5200, pay: .36, ilk: [[.011, .6], [.019, .5], [.03, .45]] },
  mahzen: { sn: 1.5, tiz: 2600, pay: .3, ilk: [[.014, .5], [.026, .45], [.041, .4]] },
  magara: { sn: 2.3, tiz: 6500, pay: .34, ilk: [[.019, .5], [.034, .42], [.057, .34]] },
  carsi:  { sn: .85, tiz: 2600, pay: .17, ilk: [[.021, .5], [.037, .35]] },
  avlu:   { sn: .55, tiz: 2300, pay: .12, ilk: [[.055, .5], [.11, .3], [.17, .16]] },
  acik:   { sn: .22, tiz: 1700, pay: .045, ilk: [[.09, .35]] },
};
const YERI = { kule: "kubbe", bogaz: "avlu", kir: "acik", gemi: "acik", lagim: "mahzen", yangin: "avlu", baslik: "acik", taht: "salon", taht_harita: "acik", sifahane: "salon", kutuphane: "salon", mutfak: "carsi", hamam: "hamam", mahzen: "mahzen", hazine: "mahzen", dehliz: "magara", sehir_sokak: "carsi", bahce: "acik", talim: "acik", okmeydani: "acik", avlu: "avlu", ahir: "carsi", baba: "salon", karagoz: "salon", gozlemevi: "salon", yemek: "salon",
  golge: "salon", huzur: "salon", sarnic: "magara", koru: "acik", cayir: "acik", meydan: "avlu", mahya: "avlu", kusatma: "acik", ordugah: "acik", gokte: "acik", damlar: "acik",
  sehir_carsi: "carsi", sehir_cami: "kubbe", sehir_han: "avlu", harita: "acik", divan: "salon", sefer: "acik", liman: "acik", gece: "avlu", sokak: "avlu", harem: "oda" };
const IZ = new Map();   // yankı bir kez hesaplanır; sayfadan sayfaya geçince yeniden üretilmez
const DUZEY = { efekt: .62, ortam: .62, muzik: .62 }, GONDER = { efekt: .8, ortam: .35, muzik: 1 };
export function miksKur(ac, acik) {
  const ana = ac.createGain(), sinir = ac.createDynamicsCompressor(), yanki = ac.createGain();
  ana.gain.value = acik ? DZ : 0; sinir.threshold.value = -9; sinir.knee.value = 8; sinir.ratio.value = 12; sinir.attack.value = .002; sinir.release.value = .17;
  // sıcaklık (2.69): bas biraz dolar, kulağı tırmalayan tizler yumuşar
  const suz = (tip, hz, db, q = .7) => { const f = ac.createBiquadFilter(); f.type = tip; f.frequency.value = hz; f.gain.value = db; f.Q.value = q; return f; }, bas = suz("lowshelf", 190, 2.2), orta = suz("peaking", 3300, -1.8, .8), tiz = suz("highshelf", 7200, -3);
  yanki.connect(ana); ana.connect(bas); bas.connect(orta); orta.connect(tiz); tiz.connect(sinir); sinir.connect(ac.destination);
  M = { ac, ana, sinir, yanki, mek: "", yk: null, gonder: ac.createGain() };
  for (const k in DUZEY) { const g = ac.createGain(), s = ac.createGain(); g.gain.value = DUZEY[k]; s.gain.value = GONDER[k]; g.connect(ana); g.connect(s); s.connect(M.gonder); M[k] = g; }
  miksYer("oda"); return M;
}
export const miks = () => M;
export function miksSes(on) { if (M) M.ana.gain.setTargetAtTime(on ? DZ : 0, M.ac.currentTime, .05); }
export function miksDuzey(n) { DZ = Math.pow(n / 5, 1.7); if (M && M.ana.gain.value > 0) M.ana.gain.setTargetAtTime(DZ, M.ac.currentTime, .05); }   // kulak eşit adım duysun diye üslü
export function kanalAc(ad, on) { if (M && M[ad]) M[ad].gain.setTargetAtTime(on ? DUZEY[ad] : 0, M.ac.currentTime, .12); }
export function kanalKapali(ad, kapali) { if (!M) return; M[ad + "_"] = !kapali; kanalAc(ad, !kapali); }
// bulunulan yer değişince yankı yumuşakça değişir. Yankı işçide hesaplanır; gelene kadar eski yerin yankısı sürer
const izAl = async ad => { const { ac } = M, m = MEKAN[ad], L = await iste("yanki", ac.sampleRate, m) || yankiYap(ac.sampleRate, m), b = ac.createBuffer(2, L[0].length, ac.sampleRate); L.forEach((d, k) => b.getChannelData(k).set(d)); return b; };
export function miksYer(yer) {
  if (!M) return; const ad = MEKAN[yer] ? yer : YERI[yer] || "oda"; if (ad === M.mek) return; M.mek = ad;
  if (!IZ.has(ad)) IZ.set(ad, izAl(ad)); IZ.get(ad).then(b => { const tak = () => { if (M.mek === ad && M.duy !== ad) yankiTak(ad, b); }; if (M.duy && window.requestIdleCallback) requestIdleCallback(tak, { timeout: 2500 }); else tak(); }   // yankıyı takmak da ağırdır: sayfa otursun, sonra
   , () => IZ.delete(ad));
}
function yankiTak(ad, b) {
  M.duy = ad; const { ac } = M, m = MEKAN[ad], c = ac.createConvolver(), g = ac.createGain(), t = ac.currentTime; c.normalize = true; c.buffer = b; g.gain.value = 0; g.gain.setTargetAtTime(m.pay * 2.2, t, .12);
  M.gonder.connect(c); c.connect(g); g.connect(M.yanki);
  const e = M.yk; M.yk = { c, g }; if (e) { e.g.gain.setTargetAtTime(0, t, .15); setTimeout(() => { try { M.gonder.disconnect(e.c); e.c.disconnect(); e.g.disconnect(); } catch (_) { /* zaten ayrılmış */ } }, 1500); }
}
