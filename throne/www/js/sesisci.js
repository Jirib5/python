// Ses işçisi (2.14.0): sesleri ayrı bir iş parçacığında hesaplar; oyunun ekranı hiç beklemez. İsteyen yer isci.js'tir.
import { CALGI, yanki, rnd } from "./tini.js";
import { sesYap, dokuYap } from "./doku.js";
for (let i = Math.random() * 999 | 0; i > 0; i--) rnd();   // her açılışta başka çeşitler çıksın
const YAP = {
  ses: ad => sesYap(ad), nota: (c, f, s) => CALGI[c](f, s), yanki,
  doku: (ad, en) => { const g = dokuYap(ad, en); let r; do r = g.next(); while (!r.done); return r.value; },
};
self.onmessage = e => {
  const [no, tur, ...a] = e.data; let r = null; try { r = YAP[tur](...a); } catch (x) { /* boş döner, oyun kendisi üretir */ }
  self.postMessage([no, r], r ? (Array.isArray(r) ? r : [r]).map(d => d.buffer) : []);
};
self.postMessage([0]);
