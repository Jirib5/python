// Seslendirici (1.79): tini.js ve doku.js'in hesapladığı sesleri çalar. Her ses bir kez üretilir, birkaç çeşidi saklanır,
// çalarken perdesi azıcık oynar; böylece aynı ses üst üste gelince makine gibi duyulmaz.
import { SR } from "./tini.js";
import { DOKU, dokuYap, sesTarif as bul, sesYap as yap } from "./doku.js";
import { iste, isciVar } from "./isci.js";
import { miks } from "./miks.js";
import { isEN } from "./i18n.js";

const HAZ = new Map(), SON = new Map(); let acik = 0;
const tampon = (ac, d) => { const b = ac.createBuffer(1, d.length, SR); b.getChannelData(0).set(d); return b; };
function cesit(ac, ad, arg) {
  const L = bul(ad), kac = L[0]; if (!kac) return tampon(ac, yap(ad, arg));
  let H = HAZ.get(ad); if (!H) HAZ.set(ad, H = []); let i = Math.floor(Math.random() * kac); if (kac > 1 && i === SON.get(ad)) i = (i + 1) % kac; SON.set(ad, i);
  if (H.length < kac && !H[i]) { if (H.length && arg === undefined && isciVar()) { hazirla(ac, ad, H, kac); return H[i % H.length]; } i = H.length; H.push(tampon(ac, yap(ad, arg))); } return H[i];
}
// uzaktan gelen ses kısılır, tizini kaybeder, yankısı artar (uzak 0–1)
function gonder(M, b, g0, { hiz = 1, yan = 0, uzak = 0, kanal = "efekt", when = 0 }) {
  const { ac } = M, s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = hiz; g.gain.value = g0 * (1 - uzak * .72); let u = s;
  if (uzak > .05) { const f = ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 9000 * Math.pow(.075, uzak); f.Q.value = .4; u.connect(f); u = f; }
  u.connect(g); u = g; if (yan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, yan)); u.connect(p); u = p; }
  u.connect(M[kanal] || M.efekt); if (uzak > .2) { const e = ac.createGain(); e.gain.value = uzak * .5; u.connect(e); e.connect(M.gonder); }
  acik++; s.onended = () => { acik--; try { u.disconnect(); } catch (e) { /* bitti */ } }; s.start(ac.currentTime + when);
}
const hazirMi = M => acik <= 26 && M.ana.gain.value >= .01 && M.ac.state === "running";
export function cal(ad, { v = 1, hiz = 1, arg, oyn = .035, ...o } = {}) {
  const M = miks(), L = bul(ad); if (!M || !L) return false; if (!hazirMi(M)) return true;
  let b; try { b = cesit(M.ac, ad, arg); } catch (e) { return true; } gonder(M, b, L[1] * v, { ...o, hiz: hiz * (1 + (Math.random() * 2 - 1) * oyn) }); return true;
}
// hazır bir dalgayı (örneğin Karagöz seyircisinin gülüşü) çal
export function caldir(d, sr, { v = 1, ...o } = {}) { const M = miks(); if (!M || !hazirMi(M)) return; const b = M.ac.createBuffer(1, d.length, sr); b.getChannelData(0).set(d); gonder(M, b, v, o); }

// ---------- ağır üretimler küçük dilimlere bölünür; oyun takılmaz
const IS = []; let is_ = 0;
const adim = () => { const t = performance.now(); while (IS.length && performance.now() - t < 6) { let b = true; try { b = IS[0][0].next().done; } catch (e) { b = true; } if (b) IS.shift()[1](); } is_ = IS.length ? setTimeout(adim, document.hidden ? 200 : 20) : 0; };
export const dilimle = g => new Promise(r => { IS.push([g, r]); if (!is_) is_ = setTimeout(adim, 0); });
// eksik çeşitleri işçide üretip yerine koyar; aynı ses için iki kez iş açılmaz
const YOLDA = new Set();
async function hazirla(ac, ad, H, kac) { if (YOLDA.has(ad)) return; YOLDA.add(ad); try { while (H.length < kac) { const d = await iste("ses", ad); if (!d) break; if (H.length < kac) H.push(tampon(ac, d)); } } finally { YOLDA.delete(ad); } }
// gerekecek sesleri önceden hazırla
export function isit(...L) {
  const M = miks(); if (!M) return; const E = L.filter(ad => { const K = bul(ad); if (!K || !K[0]) return false; if (!HAZ.has(ad)) HAZ.set(ad, []); return HAZ.get(ad).length < K[0]; }); if (!E.length) return;
  if (isciVar()) { E.forEach(ad => hazirla(M.ac, ad, HAZ.get(ad), bul(ad)[0])); return; }
  dilimle((function* () { for (const ad of E) { const H = HAZ.get(ad), n = bul(ad)[0]; while (H.length < n) { H.push(tampon(M.ac, yap(ad))); yield; } } })());
}

const DON = new Map();
async function doku(ad) {
  const M = miks(), an = ad === "kalabalik" ? ad + isEN : ad; if (DON.has(an)) return DON.get(an);
  const p = (async () => { let d = await iste("doku", ad, isEN); if (!d) await dilimle((function* () { d = yield* dokuYap(ad, isEN); })()); return tampon(M.ac, d); })();
  DON.set(an, p); if (DON.size > 12) DON.delete(DON.keys().next().value); return p;
}
// dönen arka plan sesi: aynı doku iki kulağa ayrı yerinden verilir, geniş duyulur. Dönen nesne: { kis(v), dur(sn) }
export function dongu(ad, { v = 1, kanal = "ortam", alcak = 0, yuksek = 0, hiz = 1, ac_ = 1.4, ayri = .011 } = {}) {
  const M = miks(); if (!M || !DOKU[ad]) return { kis() {}, dur() {} }; const { ac } = M, g = ac.createGain(); g.gain.value = 0; let bitti = false; const L = [];
  let cik = g; if (alcak) { const f = ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = alcak; f.Q.value = .5; g.connect(f); cik = f; }
  if (yuksek) { const f = ac.createBiquadFilter(); f.type = "highpass"; f.frequency.value = yuksek; f.Q.value = .6; cik.connect(f); cik = f; } cik.connect(M[kanal]);
  doku(ad).then(b => { if (bitti) return; const iki = !!ac.createStereoPanner; for (let k = 0; k < (iki ? 2 : 1); k++) { const s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.playbackRate.value = hiz * (k ? 1 + ayri : 1 - ayri); if (iki) { const p = ac.createStereoPanner(); p.pan.value = k ? .7 : -.7; s.connect(p); p.connect(g); } else s.connect(g); s.start(ac.currentTime + .02, b.duration * (k ? .53 : .04)); L.push(s); } g.gain.setTargetAtTime(v, ac.currentTime + .03, ac_ / 3); });
  return { kis: y => { v = y; g.gain.setTargetAtTime(y, ac.currentTime, .4); }, dur: (sn = 1.2) => { bitti = true; g.gain.cancelScheduledValues(ac.currentTime); g.gain.setTargetAtTime(0, ac.currentTime, sn / 4); setTimeout(() => { for (const s of L) try { s.stop(); } catch (e) { /* durmuş */ } try { cik.disconnect(); } catch (e) { /* ayrılmış */ } }, sn * 1000 + 300); } };
}
