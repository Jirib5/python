// Ses masası (1.79): her ses kendi kanalından geçer (efekt, ortam, söz, müzik). Bulunulan yerin yankısı eklenir,
// en sonda sınırlayıcı taşmayı önler. Açma kapama ve "biri konuşurken arka plan kısılsın" işi de buradadır.
let M = null;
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
// yankının kendisi: sönen, giderek koyulaşan hışırtı; sağ ve sol ayrı olunca ses genişler
function iz(ac, m) {
  const sr = ac.sampleRate, n = Math.ceil(sr * (m.sn + .05)), b = ac.createBuffer(2, n, sr);
  for (let k = 0; k < 2; k++) {
    const d = b.getChannelData(k); let y = 0;
    for (let i = 0; i < n; i++) { const t = i / sr, a = 1 - Math.exp(-2 * Math.PI * m.tiz * Math.exp(-1.6 * t / m.sn) / sr); y += ((Math.random() * 2 - 1) - y) * a; d[i] = y / Math.sqrt(a) * Math.exp(-6.9 * t / m.sn) * Math.min(1, t / .004) * .3; }
    for (const [g, v] of m.ilk) { const j = Math.round((g + k * .0017) * sr); if (j < n) d[j] += v; }
  }
  return b;
}
const IZ = new Map();   // yankı bir kez hesaplanır; sayfadan sayfaya geçince yeniden üretilmez
const DUZEY = { efekt: .62, ortam: .62, ses: .9, muzik: .62 }, GONDER = { efekt: .8, ortam: .35, ses: .75, muzik: 1 };
export function miksKur(ac, acik) {
  const ana = ac.createGain(), sinir = ac.createDynamicsCompressor(), yanki = ac.createGain();
  ana.gain.value = acik ? 1 : 0; sinir.threshold.value = -9; sinir.knee.value = 8; sinir.ratio.value = 12; sinir.attack.value = .002; sinir.release.value = .17;
  yanki.connect(ana); ana.connect(sinir); sinir.connect(ac.destination);
  M = { ac, ana, sinir, yanki, mek: "", yk: null, gonder: ac.createGain() };
  for (const k in DUZEY) { const g = ac.createGain(), s = ac.createGain(); g.gain.value = DUZEY[k]; s.gain.value = GONDER[k]; g.connect(ana); g.connect(s); s.connect(M.gonder); M[k] = g; }
  miksYer("oda"); return M;
}
export const miks = () => M;
export function miksSes(on) { if (M) M.ana.gain.setTargetAtTime(on ? 1 : 0, M.ac.currentTime, .05); }
export function kanalAc(ad, on) { if (M && M[ad]) M[ad].gain.setTargetAtTime(on ? DUZEY[ad] : 0, M.ac.currentTime, .12); }
// biri konuşurken ortam ve müzik biraz geri çekilir, söz anlaşılsın
export function kis(on, k = .5) { if (!M) return; const t = M.ac.currentTime; for (const ad of ["ortam", "muzik"]) if (M[ad + "_"] !== false) M[ad].gain.setTargetAtTime(DUZEY[ad] * (on ? k : 1), t, on ? .12 : .5); }
export function kanalKapali(ad, kapali) { if (!M) return; M[ad + "_"] = !kapali; kanalAc(ad, !kapali); }
// bulunulan yer değişince yankı yumuşakça değişir
export function miksYer(yer) {
  if (!M) return; const ad = MEKAN[yer] ? yer : YERI[yer] || "oda"; if (ad === M.mek) return; M.mek = ad;
  const { ac } = M, m = MEKAN[ad], c = ac.createConvolver(), g = ac.createGain(), t = ac.currentTime; c.normalize = true; c.buffer = IZ.get(ad) || IZ.set(ad, iz(ac, m)).get(ad); g.gain.value = 0; g.gain.setTargetAtTime(m.pay * 2.2, t, .12);
  M.gonder.connect(c); c.connect(g); g.connect(M.yanki);
  const e = M.yk; M.yk = { c, g }; if (e) { e.g.gain.setTargetAtTime(0, t, .15); setTimeout(() => { try { M.gonder.disconnect(e.c); e.c.disconnect(); e.g.disconnect(); } catch (_) { /* zaten ayrılmış */ } }, 1500); }
}
