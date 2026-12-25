// Tını (1.79): cisimlerin sesi. Tahta, çakıl, maden, deri ve tel nasıl titreşirse öyle hesaplanır; dosya yoktur.
// Bu dosya yalnız sayı üretir (tarayıcıya bağlı değil); çalan yer seslendir.js'tir. Her üretici Float32Array döndürür.
export const SR = 32000;
const TAU = Math.PI * 2;
let tohum = 12345; export const rnd = () => { tohum = (Math.imul(tohum, 1664525) + 1013904223) >>> 0; return tohum / 4294967296; };
export const ara = (a, b) => a + rnd() * (b - a);
export const yeni = sn => new Float32Array(Math.ceil(sn * SR));
// sönen titreşimler: [[frekans, güç, sönme süresi (sn)], …]; vurus: ilk anın sertliği (ms)
export function kip(d, t0, L, g = 1, vurus = .6) {
  const b = Math.round(t0 * SR);
  for (const [f, a, sn] of L) {
    if (f > SR * .46) continue; const w = TAU * f / SR, r = Math.exp(-6.9 / (sn * SR)), c = 2 * r * Math.cos(w), r2 = r * r, n = Math.min(d.length - b, Math.ceil(sn * SR * 1.1)), v = Math.max(1, vurus / 1000 * SR);
    let y1 = 0, y2 = -Math.sin(w) * a * g; for (let i = 0; i < n; i++) { const y = c * y1 - r2 * y2; y2 = y1; y1 = y; d[b + i] += y * (i < v ? i / v : 1); }
  }
  return d;
}
// süzgeçten geçmiş hışırtı: f → f2 kayar; tip: bp, lp, hp; zarf: açılış ve sönme (sn)
export function his(d, t0, sn, { f = 1000, f2 = 0, q = 1, a = .2, tip = "bp", ac = .002, egri = 1 } = {}) {
  const b = Math.round(t0 * SR), n = Math.min(d.length - b, Math.round(sn * SR)), k = 1 / q; let s1 = 0, s2 = 0, g = 0, a1 = 0, a2 = 0, a3 = 0;
  for (let i = 0; i < n; i++) {
    const u = i / n; if (i === 0 || (f2 && i % 16 === 0)) { g = Math.tan(Math.PI * Math.min(.45, (f2 ? f * Math.pow(f2 / f, u) : f) / SR)); a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2; }
    const x = rnd() * 2 - 1, v3 = x - s2, v1 = a1 * s1 + a2 * v3, v2 = s2 + a2 * s1 + a3 * v3; s1 = 2 * v1 - s1; s2 = 2 * v2 - s2;
    d[b + i] += (tip === "lp" ? v2 : tip === "hp" ? x - k * v1 - v2 : v1 * k) * a * Math.min(1, i / (ac * SR + 1)) * Math.pow(1 - u, 2 * egri) * Math.exp(-3 * egri * u);
  }
  return d;
}
// kısacık bir hışırtıyla vurulan gövde: aynı titreşimler ama her vuruşta biraz başka; ağaç, taş ve toynak böyle duyulur
export function govde(d, t0, L, g = 1, ms = 3) {
  const b = Math.round(t0 * SR), m = Math.max(2, Math.round(ms / 1000 * SR)), vur = new Float32Array(m); for (let i = 0; i < m; i++) vur[i] = (rnd() * 2 - 1) * (1 - i / m);
  for (const [f, a, sn] of L) {
    const w = TAU * f / SR, r = Math.exp(-6.9 / (sn * SR)), c = 2 * r * Math.cos(w), r2 = r * r, n = Math.min(d.length - b, Math.ceil(sn * SR * 1.1) + m), k = a * g * Math.sin(w) * 2.2 / Math.sqrt(m) * 1.8; let y1 = 0, y2 = 0;
    for (let i = 0; i < n; i++) { const y = (i < m ? vur[i] * k : 0) + c * y1 - r2 * y2; y2 = y1; y1 = y; d[b + i] += y; }
  }
  return d;
}
// tel (ut, kanun): çekilen telin gecikme hattı; parlak 0–1, sn sönme
export function tel(d, t0, f, sn, g = .5, parlak = .5, pena = .13) {
  const b = Math.round(t0 * SR), per = SR / f, N = Math.floor(per - .5), kes = per - .5 - N, h = new Float32Array(N + 1), p = Math.max(1, Math.round(N * pena)); let y = 0;
  for (let i = 0; i < N; i++) { y += ((rnd() * 2 - 1) - y) * (.25 + .7 * parlak); h[i] = y; } const h0 = h.slice(); for (let i = 0; i < N; i++) h[i] = h0[i] - h0[(i + N - p) % N] * .9;
  const son = Math.pow(.001, 1 / (sn * f)), n = Math.min(d.length - b, Math.ceil(sn * SR)), s = .5 + .5 * parlak * .82; let j = 0, on = 0, ap = 0, apx = 0; const c = (1 - kes) / (1 + kes);
  for (let i = 0; i < n; i++) { const x = h[j], lp = (s * x + (1 - s) * on) * son; on = x; const z = c * (lp - ap) + apx; apx = lp; ap = z; h[j] = z; j = (j + 1) % N; d[b + i] += x * g; }
  return d;
}
// çalgının gövdesi: telin sesi tahta kutuda çınlar. L: [[frekans, genişlik, güç], …]; kuru: telin kendi sesinden kalan
export function kutu(d, L, kuru = .7) {
  const x = d.slice(); for (let i = 0; i < d.length; i++) d[i] *= kuru;
  for (const [f, bw, g] of L) { const r = Math.exp(-Math.PI * bw / SR), c = 2 * r * Math.cos(TAU * f / SR), r2 = r * r, k = g * (1 - r) * 2; let y1 = 0, y2 = 0; for (let i = 0; i < d.length; i++) { const y = x[i] * k + c * y1 - r2 * y2; y2 = y1; y1 = y; d[i] += y; } }
  return d;
}
// kayan ıslık: [[t, frekans, güç], …] noktalarından geçen saf ses; üst: üst perdeler [oran, güç]; tit: titreme [Hz, oran]
export function islik(d, t0, L, { ust = [], tit = null, nefes = 0, g = 1 } = {}) {
  const b = Math.round(t0 * SR), n = Math.min(d.length - b, Math.ceil(L[L.length - 1][0] * SR)); let j = 0, faz = 0, lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR; while (j < L.length - 2 && L[j + 1][0] <= t) j++; const p = L[j], q = L[j + 1], u = Math.min(1, (t - p[0]) / Math.max(1e-4, q[0] - p[0])), e = u * u * (3 - 2 * u);
    const f = p[1] * Math.pow(q[1] / p[1], e) * (tit ? 1 + Math.sin(TAU * tit[0] * t) * tit[1] : 1), a = p[2] + (q[2] - p[2]) * e; faz += TAU * f / SR; let y = Math.sin(faz); for (const [k, v] of ust) y += Math.sin(faz * k) * v;
    if (nefes) { lp += ((rnd() * 2 - 1) - lp) * .35; y = y * (1 - nefes * .4) + lp * nefes * 1.6; } d[b + i] += y * a * g;
  }
  return d;
}
// gırtlak: bol üst perdeli titreşim ve üstünde ağız boşluğu; hayvan sesleri, zurna ve boru böyle çıkar
export function girtlak(d, t0, L, { form = [[1200, 200, 1]], hava = .1, puruz = 0, tit = null, ac = .5, g = 1 } = {}) {
  const b = Math.round(t0 * SR), n = Math.min(d.length - b, Math.ceil(L[L.length - 1][0] * SR)), S = form.map(([f, bw]) => { const r = Math.exp(-Math.PI * bw / SR); return { c: 2 * r * Math.cos(TAU * f / SR), r2: r * r, k: 1 - r, y1: 0, y2: 0 }; }); let j = 0, faz = rnd(), sar = 1, y0 = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR; while (j < L.length - 2 && L[j + 1][0] <= t) j++; const p = L[j], q = L[j + 1], u = Math.min(1, (t - p[0]) / Math.max(1e-4, q[0] - p[0])), e = u * u * (3 - 2 * u); let f = p[1] * Math.pow(q[1] / p[1], e), a = p[2] + (q[2] - p[2]) * e;
    if (tit) { const z = Math.sin(TAU * tit[0] * t); f *= 1 + z * tit[1]; a *= 1 - (tit[2] || 0) * (.5 - .5 * z); }
    faz += f / SR; if (faz >= 1) { faz -= 1; sar = 1 + (rnd() * 2 - 1) * puruz; } const s = faz < ac ? Math.pow(Math.sin(Math.PI * faz / ac), 2) : 0, x = ((s - y0) * 9 * sar + (rnd() * 2 - 1) * hava) * a; y0 = s;
    let y = 0; for (let k = 0; k < S.length; k++) { const Z = S[k], v = x * Z.k * 6 + Z.c * Z.y1 - Z.r2 * Z.y2; Z.y2 = Z.y1; Z.y1 = v; y += v * form[k][2]; } d[b + i] += y * g;
  }
  return d;
}
// bir kişinin gülüşü: her "ha" nefesle başlar, sesi önce yükselir sonra iner, gülüş sonuna doğru kısılır. Sayılar ölçülerek bulundu.
// f0 ses [en az, en çok] · boy ağız boyu · n "ha" sayısı · sn bir "ha"nın süresi · in perdenin inişi · oy oynaması · z zarf [ses çarpanları, tepe, yarı, son] · F ağız boşluğu · h nefes · q hava, pürüz, açıklık
const GUL = {
  kad: [{ f0: [345, 410], boy: 1.121, n: [6, 3], sn: [.217, .33], in: [1.084, .4175], oy: [.903, 1.3], uz: .206, kis: .383, z: [.81, 1.175, .96, .66, .0213, .2926, 1.209], F: [[635, 76, 1], [1631, 158, 1.229], [4925, 392, .3], [2858, 398, .205]], h: [.0455, 1265, .563, .243], q: [.1765, .1817, .458] }],
  er: [{ f0: [150, 210], boy: 1.05, n: [7, 5], sn: [.144, .216], in: [1.813, .338], oy: [1.045, 1.151], uz: .235, kis: .412, z: [.764, 1.126, 1.193, .741, .0249, .351, 1.319], F: [[607, 92, 1], [2073, 240, .998], [5280, 285, .375], [2860, 446, .226]], h: [.044, 945, .66, .775], q: [.1765, .0924, .434] },
    { f0: [170, 240], boy: 1.123, n: [6, 4], sn: [.205, .3], in: [1.7, .42], oy: [.887, 1.066], uz: .436, kis: .341, z: [.955, 1.4, 1.073, .697, .0206, .3635, 1.193], F: [[778, 72, 1], [1694, 230, .876], [4791, 468, .312], [2753, 439, .222]], h: [.043, 1371, .54, .344], q: [.1755, .1544, .472] }],
};
export function gulus(kad = false) {
  const K = kad ? GUL.kad : GUL.er, G = K[Math.floor(rnd() * K.length)], n = G.n[0] + Math.floor(rnd() * G.n[1]), f0 = ara(...G.f0), sn = ara(...G.sn), z = G.z, d = yeni(.5 + n * sn * (1.35 + G.uz * .5)); let t = .04;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), f = f0 * (G.in[0] - G.in[1] * u) * ara(...G.oy), s = sn * (1 + G.uz * u), v = 1 - G.kis * u; his(d, t - .013, G.h[0], { f: G.h[1] * G.boy, q: G.h[2], a: v * G.h[3] });
    girtlak(d, t, [[0, f * z[0], 0], [z[4], f * z[1], v], [s * z[5], f * z[2], v], [s * z[6], f * z[3], 0]], { form: G.F.map(([a, b, c]) => [a * G.boy, b, c]), hava: G.q[0], puruz: G.q[1], ac: G.q[2] }); t += s;
  }
  his(d, t, .3, { f: 900 * G.boy, q: .5, a: .08, ac: .25 }); return duzey(d, .8);
}
export function duzey(d, tepe = .8, kes = .004) { let m = 1e-6; for (const v of d) { const a = Math.abs(v); if (a > m) m = a; } const k = tepe / m, n = Math.min(d.length, Math.round(kes * SR)); for (let i = 0; i < d.length; i++) d[i] *= k; for (let i = 0; i < n; i++) d[d.length - 1 - i] *= i / n; return d; }
// küçük hoparlör kalın sesi çalamaz: kalın sesin üst perdeleri eklenir, kulak eksik kalın sesi yine duyar (davul, kapı, yürek)
export function dolgun(d, k = 1) {
  const n = d.length, a = 1 - Math.exp(-TAU * 240 / SR), L = new Float32Array(n); let p = 0, q = 0, m = 1e-6, z = 1e-6;
  for (let i = 0; i < n; i++) { p += (d[i] - p) * a; q += (p - q) * a; L[i] = q; const v = Math.abs(q), w = Math.abs(d[i]); if (v > m) m = v; if (w > z) z = w; }
  if (m < z * .12) return d; const g = Math.tan(Math.PI * 430 / SR), a1 = 1 / (1 + g * (g + 1.2)), a2 = g * a1, a3 = g * a2, b = 1 - Math.exp(-TAU * 2300 / SR); let s1 = 0, s2 = 0, e = 0, u = 0;
  for (let i = 0; i < n; i++) {
    const x = L[i] / m; e = Math.max(Math.abs(x), e * .9994); const y = Math.tanh(x / (e + .02) * 2.6 + .5) * Math.pow(e, 1.15), v3 = y - s2, v1 = a1 * s1 + a2 * v3, v2 = s2 + a2 * s1 + a3 * v3; s1 = 2 * v1 - s1; s2 = 2 * v2 - s2; const h = y - 1.2 * v1 - v2;
    u += (h - u) * b; d[i] += u * m * k;
  }
  return d;
}
const DOKUM = 1.4;
const o = (v, k = .05) => v * (1 + (rnd() * 2 - 1) * k), kay = (L, k) => L.map(([f, a, s]) => [f * k, a * ara(.8, 1.2), s * ara(.85, 1.15)]);

// ---------- cisimler
const CEVIZ = [[186, .5, .07], [342, .6, .06], [575, .9, .05], [930, .9, .04], [1480, .8, .03], [2280, .6, .022], [3400, .45, .015], [5100, .3, .009]];
const CAKIL = [[2450, .55, .02], [3380, .7, .026], [4720, .5, .02], [6350, .34, .014], [8100, .2, .01]];
const KEMIK = [[1180, .5, .028], [2420, .7, .03], [3900, .5, .022], [5600, .34, .015]];
const tahta = (d, t, g = 1, k = 1) => { his(d, t, .005, { f: 4200 * k, q: .6, a: .7 * g, ac: .0002 }); return govde(d, t, kay(CEVIZ, o(k)), .8 * g, 1.4); };
const cakil = (d, t, g = 1, k = 1) => { his(d, t, .003, { f: 6500, q: .7, a: .5 * g, ac: .0002 }); return govde(d, t, kay(CAKIL, o(k, .16)), .7 * g, .6); };
// gerilmiş deri (davul, def, kös): zarın kendi titreşim oranları, vurunca gerilip inen perde, tokmağın hışırtısı. f: ana perde, sn: sönme
const ZAR = [1, 1.593, 2.136, 2.296, 2.653, 2.918, 3.156, 3.5, 3.6, 4.06, 4.15, 4.6, 4.9, 5.13, 5.55, 6.15];
function deri(d, t0, f, g = 1, sn = .5, u = {}) {
  const a = Math.max(0, Math.min(1, Math.log2(f / 74) / 1.75)), tl = u.tl ?? .72 - .3 * a, p = u.p ?? .84 + .3 * a, tau = sn * .5, kay_ = .24 - .12 * a, dt = .055 - .025 * a, b = Math.round(t0 * SR), G = g * .42;
  for (const r of ZAR) {
    const hz = f * r; if (hz > 9000) break; const am = G * Math.pow(r, -tl), T = tau / Math.pow(r, p), n = Math.min(d.length - b, Math.ceil(T * SR * 6)), sonu = Math.exp(-32 / (T * SR));
    let x = 0, y = am, cs = 1, sn_ = 0;
    for (let i = 0; i < n; i++) { if (i % 32 === 0) { const w = TAU * hz * (1 + kay_ * Math.exp(-i / SR / dt)) / SR; cs = Math.cos(w); sn_ = Math.sin(w); if (i) { x *= sonu; y *= sonu; } } const X = x * cs + y * sn_; y = y * cs - x * sn_; x = X; d[b + i] += x * (i < 16 ? i / 16 : 1); }
  }
  his(d, t0, .13 - .05 * a, { f: u.nf || 1250 + 1500 * a, q: .55, a: (u.n ?? .62 + .1 * a) * g, ac: .0004, egri: 1.4 }); return d;
}
const maden = (d, t, f, g, sn, L = [1, 2.76, 5.4, 8.93]) => { his(d, t, .004, { f: f * 4, q: .8, a: .2 * g, ac: .0003 }); return kip(d, t, L.map((k, i) => [f * k, 1 / (1 + i * .8), sn / (1 + i * .75)]), .45 * g, .3); };
const CAN = [.5, 1, 1.19, 1.5, 2, 2.74, 3, 4.1, 5.4];
const zil = (d, t, sn, g) => { his(d, t, sn, { f: 7600, q: .9, a: .3 * g, ac: .001 }); return kip(d, t, [3100, 4270, 5480, 6620, 8010, 9340].map((f, i) => [o(f, .03), .22 / (1 + i * .3), sn * ara(.5, 1)]), g, .3); };
// kanun: her perdede üç tel, mızrap ve gövde; ut: çift tel, daha yumuşak ve kalın; ney: ikinci perdesi gür, nefesi duyulur. Sayılar ölçülerek bulundu.
const KANUN = [[518, 51, 1.32], [561, 35, 1], [1208, 99, 1.13], [1391, 279, .49]], UT = [[92, 57, 4.43], [212, 42, .68], [532, 210, .48], [3251, 264, .71]];
const kan = (d, t, f, s, g = 1) => { for (const [k, v] of [[1, 1], [1.0016, .85], [.9986, .49]]) tel(d, t + rnd() * .0011, f * k, s, .56 * g * v, 1, .112); return his(d, t, .0053, { f: 6000, q: .66, a: .11 * g, ac: .0003 }); };
const utt = (d, t, f, s, g = 1) => { for (const [k, v] of [[1, 1], [1.0012, 1.43]]) tel(d, t + rnd() * .0034, f * k, s, .64 * g * v, .21, .108); return his(d, t, .0112, { f: 2267, q: 2.2, a: .041 * g, ac: .0002 }); };
const kanunla = d => duzey(kutu(d, KANUN, .53), 1), utla = d => duzey(kutu(d, UT, .31), 1);
// tek nota: ses uzadıkça tel kendi kendine söner; sonu yumuşak kesilir
export const CALGI = {
  kanun: (f, s) => { const d = yeni(s + .02); kan(d, .001, f, Math.max(2.4, s * 1.4)); return bitir(kanunla(d), .12); },
  ut: (f, s) => { const d = yeni(s + .02); utt(d, .001, f, Math.max(3, s * 1.6)); return bitir(utla(d), .14); },
  ney: (f, s) => { const d = yeni(s + .02); islik(d, .001, [[0, f * 1.05, 0], [.068, f * .992, 1.27], [Math.max(.1, s * .115), f, .33], [s * .46, f * 1.001, .38], [s, f * .955, 0]], { ust: [[2, 1.44], [3, .163], [4, .248], [5, .106], [7, .047]], tit: [6.2, .0026], nefes: .222 }); his(d, .001, s, { f: f * 3.9, q: .86, a: .15, ac: .09, egri: .062 }); his(d, .001, .117, { f: 3341, q: .72, a: .04, ac: .008 }); return bitir(d, .05); },
};
const bitir = (d, sn) => { const n = Math.min(d.length, Math.round(sn * SR)); duzey(d, .8); for (let i = 0; i < n; i++) d[d.length - 1 - i] *= i / n; return d; };
const PERDE = { rast: [0, 2, 3.86, 5, 7, 9, 10.86, 12], hicaz: [0, 1.1, 3.9, 5, 7, 8.2, 10, 12], ussak: [0, 1.5, 3, 5, 7, 8, 10, 12] };
export const perde = (kok, makam, i) => { const P = PERDE[makam], n = P.length - 1, k = Math.floor(i / n); return kok * Math.pow(2, (P[((i % n) + n) % n] + 12 * k) / 12); };

// ad: [kaç çeşit üretilsin, gürlük, üretici(arg)]
export const SES = {
  // satranç
  wood: [4, .62, () => { const d = yeni(.249); tahta(d, .00202, 1); tahta(d, ara(.0155, .0155), .717, .482); return d; }],
  wood2: [3, .72, () => { const d = yeni(.572); his(d, 0, .00494, { f: 1722, q: 1.24, a: 1.44, ac: .000165 }); kip(d, .000888, kay(KEMIK, o(1)), .197, .626); his(d, .026, .492, { f: 234, f2: 502, q: .713, a: .0896, ac: .00905 }); tahta(d, .0799, .529, .421); tahta(d, .0736, .0562, 1.18); return d; }],
  pick: [4, .5, () => { const d = yeni(.14); his(d, .0009, .0023, { f: 4469, q: .8, a: .21, ac: .0005 }); return govde(d, .0002, kay(CEVIZ.slice(5, 8), o(.868)), .82, 1); }],
  rok: [2, .62, () => { const d = yeni(.55); tahta(d, .002, .95, 1.03); his(d, .06, .15, { f: 1400, f2: 2000, q: .8, a: .08, ac: .04 }); tahta(d, .24, 1.05, .92); tahta(d, .262, .3, 1.05); return d; }],
  olmaz: [2, .4, () => { const d = yeni(.26); for (const t of [.002, .1]) { kip(d, t, [[210, .9, .07], [365, .6, .05], [610, .35, .03]], .6, 2); his(d, t, .012, { f: 900, tip: "lp", a: .25 }); } return d; }],
  // bize şah: kös, ardından iki çan vuruşu; ikincisi yarım ses aşağıda, huzursuz
  sahcek: [1, .95, () => { const d = yeni(1.5); deri(d, .001, 92, 1.1, .7); deri(d, .001, 184, .5, .3); maden(d, .012, 932, .8, .9, CAN); zil(d, .012, .5, .4); maden(d, .19, 880, .95, 1.1, CAN); maden(d, .19, 1245, .35, .8, CAN); deri(d, .19, 104, .7, .5); return d; }],
  sahver: [1, .4, () => { const d = yeni(1.2); kan(d, .002, 440, 2, .9); kan(d, .11, 587, 2.2, 1); return kanunla(d); }],
  satkazan: [1, .68, () => { const d = yeni(2.8); [0, 2, 4, 5, 7, 9, 11, 14].forEach((i, k) => kan(d, .02 + k * .088 + rnd() * .012, perde(293.66, "rast", i), 2.4, .6 + k * .05)); for (const i of [0, 4, 7]) kan(d, .8 + i * .004, perde(293.66, "rast", i), 2.6, .8); kanunla(d); deri(d, .02, 120, .35, .3); deri(d, .8, 96, .5, .6); zil(d, .8, .8, .3); return d; }],
  satkaybet: [1, .7, () => { const d = yeni(2.6); [7, 6, 5, 4, 2, 1, 0].forEach((i, k) => utt(d, .02 + k * .15 + k * k * .012, perde(220, "hicaz", i), 2.6, .9 - k * .05)); utt(d, 1.46, 110, 2.4, .9); utla(d); return deri(d, 1.42, 70, .3, .9); }],
  // mangala: çakıl oyma ağaca düşer; kuyuda taş varsa onlara da çarpar
  stone: [0, .6, n => { const d = yeni(.2), k = Math.min(6, Math.max(0, (n || 1) - 1)); kip(d, .001, [[o(410 - k * 14), .8, .055], [o(690), .55, .04], [o(1120), .4, .028]], .45, .4); cakil(d, .001, .7); for (let i = 0; i < Math.min(3, k); i++) cakil(d, .012 + i * .02 + rnd() * .014, .5 / (i + 1), ara(.85, 1.25)); if (k > 1) cakil(d, ara(.06, .09), .14, 1.1); return d; }],
  hazbir: [4, .55, () => { const d = yeni(.34); kip(d, .001, [[o(205), 1, .15], [o(352), .7, .1], [o(585), .5, .07], [o(980), .3, .04]], .5, .5); cakil(d, .001, .6, .92); cakil(d, ara(.03, .05), .25); cakil(d, ara(.07, .1), .1); return d; }],
  hazine: [2, .72, n => { const k = Math.min(33, Math.max(2, n || 8)), d = yeni(.357 + k * .0136); let t = .00205; for (let i = 0; i < k; i++) { cakil(d, t, ara(.545, 1.21), ara(1.23, 3.26)); if (i % 2 === 0) kip(d, t, [[o(1336), .327, .338], [o(408), .235, .0319], [o(876), .484, .041]], .0916, 1.29); t += ara(.0305, .00983); } return d; }],
  avuc: [3, .46, () => { const d = yeni(.24); for (let i = 0; i < 7; i++) cakil(d, ara(0, .15), ara(.2, .6), ara(.9, 1.3)); his(d, 0, .16, { f: 3200, q: .6, a: .06, ac: .05 }); return d; }],
  birdaha: [1, .38, () => { const d = yeni(1.4); kan(d, .002, 440, 2.2, .8); kan(d, .1, 587, 2.2, .9); kan(d, .21, 880, 2.4, 1); return kanunla(d); }],
  // zar ve kutu
  zar: [3, .55, () => { const d = yeni(.199); let t = .00473, g = 1; for (let i = 0; i < 42; i++) { kip(d, t, kay(KEMIK, o(1, .0985)), .557 * g, .277); his(d, t, .00388, { f: 7179, q: .467, a: .0733 * g, ac: .000331 }); govde(d, t, [[o(2217), .809, .0341], [o(7025), .241, .0256], [o(5009), .34, .0471]], .631 * g, 3.69); t += ara(.00671, .0348) * (1 - i * .102); g *= 1.08; } return d; }],
  // eşya ve yer
  page: [4, .34, () => { const d = yeni(.36), n = Math.round(.295 * SR), f1 = ara(14, 54), f2 = ara(5, 24); let s1 = 0, s2 = 0; for (let i = 0; i < n; i++) { const t = i / SR, u = t / .5244; s1 += (rnd() * 2 - 1 - s1) * (.147 + .853 * Math.sin(Math.PI * u)); s2 += (s1 - s2) * .0227; d[i] = (s1 - s2) * Math.pow(Math.sin(Math.PI * Math.pow(u, .6835)), 5.89) * (1.26 + .133 * Math.sin(TAU * f1 * t + Math.sin(TAU * f2 * t) * 3.72) + .26 * (rnd() - .3)) * Math.min(1, (n - i) / 900); } for (let i = 0; i < 9; i++) his(d, ara(.06, .3), ara(.002, .006), { f: ara(2600, 7200), q: .6, a: ara(.05, .16), ac: .0006 }); return d; }],
  kalem: [3, .32, () => { const d = yeni(.8); let t = .01; while (t < .68) { const s = ara(.04, .11), b = Math.round(t * SR), n = Math.round(s * SR); let y = 0, h = 0; for (let i = 0; i < n; i++) { const x = rnd() * 2 - 1; y += (x - y) * .55; h += (y - h) * .3; d[b + i] += (y - h) * Math.sin(Math.PI * i / n) * (.7 + .5 * (rnd() - .5)) * .5; } t += s + ara(.012, .06); } return d; }],
  coin: [3, .5, () => { const d = yeni(.464); maden(d, .00075, o(1526), 3.42, .278, [1, 1.31, 1.22, 1.25]); maden(d, ara(.0564, .0574), o(7651), .559, .357, [1, 6.29, 1.57]); return d; }],
  chime: [1, .42, () => { const d = yeni(1.4); maden(d, .001, 784, .6, 1, [1, 2.76, 5.4]); maden(d, .09, 1175, .55, 1.2, [1, 2.76, 5.4]); return d; }],
  clang: [3, .55, () => { const d = yeni(.9), k = o(1, .08); his(d, 0, .05, { f: 5200, f2: 7600, q: 1.2, a: .5, ac: .0004 }); kip(d, .001, [[812, .3, .3], [1430, .6, .55], [2210, .8, .6], [3090, .7, .5], [4150, .55, .4], [5480, .4, .3], [7020, .3, .2], [8800, .2, .15]].map(([f, a, s]) => [f * k * ara(.985, 1.015), a, s]), .32, .2); his(d, .03, .16, { f: 6800, f2: 4200, q: 2, a: .12, ac: .01 }); return d; }],
  bow: [2, .5, () => { const d = yeni(.42); tel(d, .001, o(148), .16, .7, .35); kip(d, .001, [[330, .4, .05], [720, .3, .03]], .5, .5); his(d, .012, .26, { f: 900, f2: 2600, q: 1.1, a: .4, ac: .03, egri: .7 }); return d; }],
  hit: [2, .75, () => { const d = yeni(.53); his(d, 0, .0118, { f: 1469, q: .356, a: 1, ac: .000527 }); his(d, 0, .127, { f: 293, q: 1.31, a: .666, ac: .00189 }); return govde(d, .00105, [[205, 1, .0158], [355, .704, .029], [588, .703, .0603], [875, 1.5, .0958], [1092, 1.14, .0302]], .609, 15); }],
  nal: [3, .55, () => { const d = yeni(.304); let i = 0; for (const t of [.0078, .0548, .142, .18]) { const g = [1, .577, .952, 5.75][i++], k = i % 2 ? 1 : .74; his(d, t, .00965, { f: 2189, q: 2.14, a: 1.78 * g, ac: .000314 }); govde(d, t, [[o(449 * k), .112, .0324], [o(546 * k), 1, .0105], [o(264 * k), 1, .0229], [o(1705 * k), .467, .00245], [o(4558 * k), .304, .00616]], .136 * g, .248); govde(d, t, [[o(568), 5.39, .0113]], 2.71 * g, 24); } return d; }],
  adimtas: [5, .6, () => { const d = yeni(.226); his(d, .00221, .0093, { f: 1585, q: .73, a: .167, ac: .000471 }); govde(d, .000682, [[o(175), .396, .0108], [o(234), .182, .0468], [o(278), .996, .0187], [o(13153), 1, .0162], [o(843), 1.76, .00814]], 1.34, 2); his(d, ara(.0824, .027), .0619, { f: 799, f2: 577, q: .51, a: .169, ac: .0448, egri: .96 }); his(d, ara(.129, .0788), .214, { f: 865, q: 2.71, a: .0617, ac: .00628 }); return d; }],
  adimtahta: [5, .46, () => { const d = yeni(.177); his(d, .000121, .0189, { f: 861, q: .599, a: .454, ac: .00208 }); govde(d, .000986, [[o(67), 1, .0567], [o(192), 1.27, .0354], [o(302), .229, .0861], [o(278), .315, .0227], [o(948), .71, .00493]], 2.08, 2); his(d, ara(.0385, .0177), .142, { f: 463, q: 1.29, a: .316, ac: .0139, egri: .657 }); govde(d, ara(.0302, .00839), [[o(98), 1.26, .0265], [o(1082), 3.62, .0177]], .457, 8); return d; }],
  adimcimen: [4, .36, () => { const d = yeni(.0606); for (let i = 0; i < 5; i++) his(d, ara(0, .0673), ara(.0163, .0326), { f: ara(1318, 17786), q: .388, a: ara(.113, .488), ac: .00439 }); his(d, .00642, .0416, { f: 376, q: .138, a: .275, ac: .00228 }); kip(d, .00782, [[o(62), .12, .0244]], .344, 2); return d; }],
  // düğme, kilit, saat, yürek
  tus: [5, .46, () => { const d = yeni(.09); his(d, 0, .004, { f: 2600, q: .6, a: .35, ac: .0004 }); return govde(d, .0005, [[o(410), .8, .032], [o(820), 1, .026], [o(1420), .7, .018], [o(2300), .35, .01]], .7, 1.6); }],
  tik: [4, .52, () => { const d = yeni(.07); his(d, 0, .003, { f: 4200, q: .8, a: .5, ac: .0002 }); return govde(d, .0004, [[o(1250), .8, .02], [o(2150), 1, .016], [o(3600), .6, .01]], .6, .8); }],
  kilitdon: [4, .5, () => { const d = yeni(.24); for (const [t, g] of [[.0028, .21], [.088, 1], [.099, .74]]) { his(d, t, .0039, { f: 12100, q: .95, a: 1.9 * g, ac: .0001 }); kip(d, t, [[o(2250), .98, .0152], [o(4188), 1, .0178], [o(4048), 1.1, .0222]], 4.15 * g, .07); govde(d, t, [[o(210), .45, .06], [o(1567), .31, .061]], .24 * g, 2.7); } return d; }],
  kalp: [2, .95, () => { const d = yeni(1.1); for (const [t, f, g] of [[.002, 49, 1], [.27, 57, .7]]) deri(d, t, f, g, .32, { tl: .2, p: .37, n: .04, nf: 465 }); return d; }],
  nefes: [3, .3, () => { const d = yeni(.95); his(d, 0, .36, { f: 1500, f2: 2300, q: .7, a: .4, ac: .13, egri: .45 }); his(d, .42, .5, { f: 1500, f2: 720, q: .7, a: .55, ac: .07, egri: .55 }); his(d, .42, .4, { f: 520, q: 1, a: .22, ac: .07, egri: .5 }); return d; }],
  // su dökülür: kap doldukça ses incelir
  pour: [3, .48, () => { const S = DOKUM, d = yeni(S), n = d.length; for (let i = 0; i < 33; i++) { const t = Math.pow(rnd(), .28) * (S - .172), f = ara(856, 1455) * (1 + t * .85), b = Math.round(t * SR), s = .13 * f + .00881 * Math.pow(f, 1.17), a = .543 * Math.pow(rnd(), 4.98) + .00545; let z = 0; for (let j = 0; b + j < n && j < 6 / s * SR; j++) { z += TAU * f * (1 + .0856 * s * j / SR) / SR; d[b + j] += Math.sin(z) * a * Math.exp(-s * j / SR); } } his(d, 0, S - .0134, { f: 305, f2: 782, q: .568, a: 1.38, ac: .0433, egri: .103 }); return d; }],
  esinti: [3, .34, () => { const d = yeni(3.2), n = d.length, k = ara(.8, 1.2); let y1 = 0, y2 = 0, z = 0; for (let i = 0; i < n; i++) { const u = i / n, x = rnd() * 2 - 1, f = (330 + 420 * Math.sin(Math.PI * Math.pow(u, .7)) + 60 * Math.sin(u * 23)) * k, r = .985, c = 2 * r * Math.cos(TAU * f / SR), y = x * .05 + c * y1 - r * r * y2; y2 = y1; y1 = y; z += (x - z) * .06; d[i] = (y + z * .5) * Math.pow(Math.sin(Math.PI * Math.pow(u, .62)), 1.6) * (.8 + .2 * Math.sin(u * 41)); } return d; }],
  citirti: [3, .4, () => { const d = yeni(2); his(d, 0, 2.43, { f: 306, tip: "lp", a: .0983, ac: .117, egri: .257 }); for (let i = 0; i < 102; i++) { const t = ara(0, 2.11), a = .711 * Math.pow(rnd(), 5) + .0664; his(d, t, ara(.00194, .011), { f: ara(1309, 8302), q: .719, a, ac: .000185 }); if (a > .208) govde(d, t, [[o(349, .515), .326, .00958], [o(1911, .146), .547, .00657]], a * .235, 1); } return d; }],
  toll: [1, .95, () => { const d = yeni(4.6); for (const [t, g] of [[.002, 1], [2.1, .8]]) deri(d, t, 76, g, 1.9); return d; }],
  boru: [1, .42, () => { const d = yeni(2.1), P = { form: [[520, 160, 1], [1050, 240, .8], [1900, 400, .4]], hava: .05, ac: .55 }; girtlak(d, .01, [[0, 196, 0], [.06, 218, .8], [.42, 220, .8], [.5, 220, .1]], P); girtlak(d, .52, [[0, 300, 0], [.07, 329, 1], [1.05, 330, .9], [1.45, 322, 0]], P); return d; }],
  // kısa haberler: kanun telleriyle. Artı olan yükselir, eksi olan alçalır
  story: [1, .42, () => { const d = yeni(2.6); [[0, 0], [.13, 2], [.26, 4], [.42, 7]].forEach(([t, i]) => utt(d, .002 + t, perde(293.66, "ussak", i), 3, .8)); utt(d, .43, 146.83, 3, .8); return utla(d); }],
  gorev: [1, .4, () => { const d = yeni(1.3); kan(d, .002, 440, 2.2, .9); kan(d, .12, 659, 2.4, 1); return kanunla(d); }],
  tamam: [1, .44, () => { const d = yeni(1.7); [[0, 392], [.1, 494], [.21, 587], [.33, 784]].forEach(([t, f], k) => kan(d, .002 + t, f, 2.4, .75 + k * .08)); return kanunla(d); }],
  yuksel: [2, .36, () => { const d = yeni(1.1); kan(d, .002, 392, 2, .8); kan(d, .09, 587, 2.2, 1); return kanunla(d); }],
  dus: [2, .4, () => { const d = yeni(1.2); utt(d, .002, 392, 2.6, .9); utt(d, .14, 294, 2.8, 1); return utla(d); }],
  altin: [2, .5, () => { const d = yeni(2.2); [0, 2, 4, 7].forEach((i, k) => kan(d, .03 + k * .1 + rnd() * .02, perde(293.66, "rast", i), 2.2, .55 + k * .1)); kanunla(d); let t = .001; for (let i = 0; i < 7; i++) { maden(d, t, o(5200, .3), .34 * (1 - i * .08), .24, [1, 1.31, 1.62]); t += ara(.04, .11); } return d; }],
  kese: [3, .5, n => { const k = Math.min(9, 2 + Math.floor(Math.log10(Math.max(1, n || 20)) * 1.9)), d = yeni(.5 + k * .06); let t = .002; for (let i = 0; i < k; i++) { maden(d, t, ara(2700, 3900), ara(.3, .7), ara(.12, .3), [1, 1.51, 2.3, 2.87]); t += ara(.025, .07); } his(d, 0, .1, { f: 1300, q: .6, a: .12, ac: .02 }); return d; }],
  harca: [3, .46, () => { const d = yeni(.6); his(d, 0, .16, { f: 1900, f2: 1000, q: .6, a: .2, ac: .03 }); for (const [t, f] of [[.05, 3300], [.1, 2900], [.17, 2500]]) maden(d, t, o(f), .4, .16, [1, 1.51, 2.3]); govde(d, .22, [[o(240), .8, .06], [o(460), .7, .045], [o(900), .4, .025]], .5, 3); return d; }],
  kos: [1, .95, () => { const d = yeni(2.7); for (const [t, g] of [[0, 1], [.3, .6], [.45, .7], [.6, 1], [.9, .6], [1.05, .7], [1.2, 1.1]]) deri(d, .002 + t, g > .9 ? 80 : 118, g, .7); return d; }],
  zafer: [1, .6, () => { const d = yeni(3), P = { form: [[984, 482, 1], [1031, 340, 1], [1483, 671, 3.795]], hava: .032, puruz: .034, ac: .264, tit: [7, .0067] }; for (const [t, f, g] of [[0, 72, 1], [.24, 110, .6], [.36, 110, .6], [.48, 72, 1], [.96, 72, 1.1], [1.2, 110, .6], [1.44, 72, 1.1]]) deri(d, .002 + t, f, g * .8, .6); for (const t of [0, .48, .96, 1.44]) zil(d, .002 + t, .3, .25); let on = 0; for (const [t, s, i] of [[.02, .22, 4], [.25, .11, 5], [.37, .11, 6], [.49, .42, 7], [.97, .2, 9], [1.2, .2, 8], [1.44, .95, 7]]) { const f = perde(440, "rast", i); girtlak(d, t, [[0, on || f * .62, 0], [.035, f, .9], [s * .57, f, .8], [s, f, 0]], { ...P, g: .03 }); on = f; } return d; }],
  bozgun: [1, .6, () => { const d = yeni(2.8); [[.25, 5], [.6, 4], [.95, 2], [1.35, 0]].forEach(([t, i]) => utt(d, t, perde(146.83, "hicaz", i), 3, 1)); utla(d); deri(d, .002, 62, .55, 1); return deri(d, 1.35, 58, .45, 1); }],
  // çalgılar ve seyirci
  dum: [2, .75, () => { const d = yeni(.95); deri(d, .001, o(150, .02), 1, .4); zil(d, .004, .12, .12); return d; }],
  def: [2, .6, () => { const d = yeni(.9); deri(d, .001, o(205, .03), 1, .42); zil(d, .003, .2, .5); deri(d, .24, o(330, .03), .6, .22); zil(d, .243, .16, .4); return d; }],
  tek: [3, .5, () => { const d = yeni(.24); deri(d, .001, o(286, .03), .7, .1); his(d, 0, .014, { f: 3400, q: .7, a: .5, ac: .0004 }); zil(d, .003, .16, .35); return d; }],
  davul: [2, .95, () => { const d = yeni(1.7); return deri(d, .001, o(92, .03), 1, .9); }],
  nareke: [2, .4, () => { const d = yeni(.62), k = o(1, .06), P = { ust: [[2, .75], [3, .6], [4, .42], [5, .34], [6, .22], [7, .16]], tit: [31, .03] }; islik(d, 0, [[0, 520 * k, 0], [.02, 600 * k, .4], [.2, 820 * k, .5], [.25, 780 * k, 0]], P); islik(d, .27, [[0, 760 * k, 0], [.02, 900 * k, .45], [.12, 1080 * k, .5], [.3, 640 * k, .34], [.34, 600 * k, 0]], P); return d; }],
  alkis: [2, .62, () => { const S = 3.42, d = yeni(S); for (let k = 0; k < 153; k++) { let t = ara(0, .649), hz = ara(.13, .28), f = ara(1102, 1535), g = ara(.119, .225), b = ara(S * .911, S - .0466), q = ara(1.29, 1.6); while (t < b) { const v = g * Math.min(1, (b - t) * .763) * ara(1.03, .943); his(d, t, ara(.00941, .0188), { f: o(f, .0799), q, a: v, ac: .000539, egri: .623 }); his(d, t + ara(.00562, .0152), .0518, { f: f * .447, q: .557, a: v * .152, ac: .00127 }); t += o(hz, .139); } } return d; }],
};
SES.taskoy = SES.wood;
// küçük hoparlör için üst perde katılan kalın sesler ve ne kadar
export const KALIN = { adimtahta: .9, kapikapan: 1.3, havan: 1.1, gok: .9, top: 1.1, kurek: .4, wood2: .5, hazbir: .6, davul: .5, kos: .5, toll: .7 };
// yankı: sönen, giderek koyulaşan hışırtı; sağ ve sol ayrı olunca ses genişler. m: { sn sönme, tiz parlaklık (Hz), ilk [[sn, güç]] }
export function yanki(sr, m) {
  const n = Math.ceil(sr * (m.sn + .05)), L = [];
  for (let k = 0; k < 2; k++) {
    const d = new Float32Array(n); let y = 0, a = 0, s = 0, kok = 1; const son = Math.exp(-6.9 / m.sn / sr); let e = 1;
    for (let i = 0; i < n; i++) { if ((i & 31) === 0) { a = 1 - Math.exp(-2 * Math.PI * m.tiz * Math.exp(-1.6 * i / sr / m.sn) / sr); kok = Math.sqrt(a); } y += ((Math.random() * 2 - 1) - y) * a; s = i / sr / .004; d[i] = y / kok * e * (s < 1 ? s : 1) * .3; e *= son; }
    for (const [g, v] of m.ilk) { const j = Math.round((g + k * .0017) * sr); if (j < n) d[j] += v; }
    L.push(d);
  }
  return L;
}
