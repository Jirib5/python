// Kütahya sarayından görünen manzara: arkada Yellice Dağı'nın sırtları, yamaca yaslanmış ahşap evler, bahçeler, ortada Ulu Cami.
// Saray içinden kale görünmez; kale yalnız şehrin dışından bakınca tepededir.
// (Sarayın 16. yüzyıldaki tam yeri belgelenemedi; manzara şehrin bugünkü yerleşimine göre kuruldu.)
// Resim mevsim başına bir kez boyanır; gece yanan pencerelerin yeri saklanır, gece perdesinden sonra parlatılır (flat.js geceCani).
import { SEAS } from "./flat.js";
import { CAMLAR } from "./zengin.js";
import { kut, oval, dusey, koyu, acik, kat, rs, selvi, agac, tasDuvar } from "./mimari.js";
import { KIR, mvs, sirt } from "./acikart.js";
import { ev } from "./evler.js";
import { cami } from "./cami.js";

export const mevsimAdi = () => SEAS.snowy ? "kis" : SEAS.bloom > 0.3 ? "bahar" : SEAS.bare || SEAS.fall > 0.4 ? "guz" : "yaz";
// sırttan inen burunlar: bir yüzü gölgede (a), öbürü aydınlık (b)
export function burun(c, f, n, x0, x1, boy, T, a, b, guc = 1) {
  for (let i = 0; i < n; i++) for (const [d, r, k] of [[1, a, guc], [-1, b, 0.7 * guc]]) { const z = i * 7 + d * 3 + T, x = x0 + (i + rs(z * 3)) * (x1 - x0) / n, v = f(x) + boy * 0.004, h = boy * (0.1 + rs(z * 7) * 0.24), w = h * (0.25 + rs(z * 5) * 0.95), e = 0.1 + rs(z * 11) * 0.5, q = c.createLinearGradient(0, v, 0, v + h); q.addColorStop(0, `rgba(${r},${(0.08 + rs(z) * 0.1) * k})`); q.addColorStop(1, `rgba(${r},0)`); c.fillStyle = q; c.beginPath(); c.moveTo(x, v); c.bezierCurveTo(x + d * w * 0.3, v + h * 0.3, x + d * w * 0.9, v + h * 0.36, x + d * w, v + h); c.lineTo(x + d * w * e, v + h); c.bezierCurveTo(x + d * w * e * 0.9, v + h * 0.6, x + d * w * e * 0.3, v + h * 0.4, x, v); c.fill(); }
}
// x0, x1 yatay sınırlar · y: öndeki evlerin yere bastığı çizgi · tepe: dağın üst çizgisi · ev: öndeki evin eni · sira: ev sırası · cami: Ulu Cami'nin x'i · s: mevsim
// cam: yanabilecek pencereler buraya yazılır [x, y, w, h, k]; öne gelen ev arkadakinin penceresini siler
export function kasaba(c, o, cam = []) {
  const { x0, x1, y, tepe, ev: E, sira, cami: cx, s } = o, kar = s === "kis", mv = mvs(s), boy = y - tepe, R = KIR[s], T = o.toh || 1;
  const d1 = x => y - boy * (0.82 + 0.11 * Math.sin(x * 0.0052 + T) + 0.05 * Math.sin(x * 0.0171 + 2 * T) + 0.018 * Math.sin(x * 0.049)), d2 = x => y - boy * (0.62 + 0.08 * Math.sin(x * 0.0079 + 3.4 * T) + 0.04 * Math.sin(x * 0.022 + 1) + 0.014 * Math.sin(x * 0.063));
  const yam = x => y - boy * (0.46 + 0.045 * Math.sin(x * 0.0068 + T) + 0.018 * Math.sin(x * 0.021)), et = (f, n, a, b) => burun(c, f, n, x0, x1, boy, T, a, b);
  // dağ: geniş, basık iki sırt; dere yatakları koyu, sırtlar aydınlık; eteği pusla ovaya karışır
  sirt(c, d1, x0, x1, y, dusey(c, tepe, y, kat(R.uzak, "#7f90a8", 0.4), acik(R.uzak, 0.36))); et(d1, Math.round((x1 - x0) / (boy * 0.17)), "52,64,92", "255,250,232");
  sirt(c, d2, x0, x1, y, dusey(c, y - boy * 0.72, y, kat(R.uzak, R.orta, 0.55), acik(R.orta, 0.24))); et(d2, Math.round((x1 - x0) / (boy * 0.15)), "44,60,48", "255,250,226");
  for (let i = 0, n = Math.round((x1 - x0) / (boy * 0.035)); i < n; i++) { const x = x0 + rs(i * 3 + 9) * (x1 - x0), k = Math.sin(x * 0.03 + T) + Math.sin(x * 0.011); if (k < 0.1) continue; const v = d2(x) + boy * (0.03 + rs(i * 7) * 0.2), r = boy * (0.008 + rs(i) * 0.01); oval(c, kar ? "rgba(150,168,184,.6)" : s === "guz" ? "rgba(112,98,56,.45)" : "rgba(66,96,62,.45)", x, v, r * 1.2, r); }   // çam korulukları
  kut(c, dusey(c, y - boy * 0.66, y - boy * 0.36, `rgba(${R.pus},0)`, `rgba(${R.pus},.42)`), x0, y - boy * 0.66, x1 - x0, boy * 0.3 + 1);
  if (o.ara) o.ara(c);   // dağla yamacın arasına girecek şey (giriş ekranında kale tepesi)
  // yamaç: arkadan öne sıra sıra evler, aralarda bahçe duvarı, selvi, çınar
  sirt(c, yam, x0, x1, y + 6, dusey(c, y - boy * 0.52, y, kat(R.cayir[0], R.uzak, 0.42), kat(R.cayir[1], R.toprak[0], 0.3)));
  const ort = (a, b, u, v) => { for (let i = cam.length - 1; i >= 0; i--) { const p = cam[i]; if (p[0] + p[2] > a && p[0] < b && p[1] + p[3] > u && p[1] < v) cam.splice(i, 1); } };
  const cs = E * 2.7, cy = y - boy * 0.09;
  for (let r = 0; r < sira; r++) {
    const u = sira > 1 ? r / (sira - 1) : 1, q = E * (0.5 + 0.5 * u), son = r === sira - 1;
    if (son && cx != null) {   // Ulu Cami, iki yanında selviler, önünde avlu duvarı
      for (const [d, h] of [[-0.56, 0.62], [-0.64, 0.48], [0.7, 0.56]]) selvi(c, cx + d * cs, cy, cs * h, mv, 5); cami(c, cx, cy, cs, { kar }); ort(cx - cs * 0.44, cx + cs * 0.58, cy - cs * 0.7, cy); 
      for (const k of [-0.32, 0, 0.16]) cam.push([cx + k * cs - cs * 0.02, cy - cs * 0.322, cs * 0.04, cs * 0.062, k * 40 | 0]); cam.push([cx + cs * 0.43, cy - cs * 0.872, cs * 0.14, cs * 0.014, 4]);
      kut(c, dusey(c, cy, y + 6, kar ? "#e6ecf1" : "#cdbd98", kar ? "#dbe3ea" : "#b7a57e"), cx - E * 1.46, cy, E * 2.92, y + 6 - cy); for (const [a, b] of [[-1.46, -0.17], [0.17, 1.46]]) { tasDuvar(c, cx + a * E, y - E * 0.17, (b - a) * E, E * 0.17, "#cbb994", E * 0.055, 7, { derz: 0.2 }); kut(c, kar ? "#f4f7fa" : "#a8573c", cx + a * E, y - E * 0.2, (b - a) * E, E * 0.035); } }
    let i = 0; for (let X = x0 - q * rs(r * 7 + T); X < x1 + q * 0.4; i++) {
      const id = r * 41 + i * 7 + T, z = rs(id * 3), w = q * (0.84 + rs(id) * 0.3), h = w * (0.76 + rs(id * 5) * 0.26), Y = yam(X + w / 2) + (y - yam(X + w / 2)) * (0.1 + 0.9 * u) + (rs(id * 11) - 0.5) * boy * 0.05 * (1 - u), adim = w * (1.08 + rs(id * 13) * (0.12 + 0.3 * u)), orta = cx == null ? 1e9 : Math.abs(X + w / 2 - cx);
      if ((son && orta < E * 1.5) || (r === sira - 2 && orta < E * 1.05)) { X += adim; continue; }
      if (z < 0.1) { selvi(c, X + w * 0.3, Y, h * 1.7, mv, id); selvi(c, X + w * 0.62, Y + h * 0.05, h * 1.35, mv, id + 1); X += w * 0.9; continue; }
      if (z < 0.24) { const a = h * 1.35; agac(c, X + w * 0.45, Y, a, mv, id); ort(X + w * 0.45 - a * 0.36, X + w * 0.45 + a * 0.36, Y - a * 0.95, Y - a * 0.3); tasDuvar(c, X, Y - h * 0.3, w * 0.95, h * 0.3, "#c4b08a", h * 0.09, id, { derz: 0.22 }); kut(c, kar ? "#f2f5f8" : "#a55a3e", X - w * 0.01, Y - h * 0.34, w * 0.97, h * 0.05); X += w * 1.02; continue; }   // bahçe duvarı, ardında ağaç
      ort(X - w * 0.18, X + w * 1.18, Y - h * 1.26, Y); const on = cam.length; ev(c, X, Y, w, h, { toh: id, kar, mv, isik: o.isik ? k => rs(id * 17 + k * 5) > 0.66 : null, cam: (a, b, p, g, k) => { if (rs(id * 17 + k * 5) > 0.66) cam.push([a, b, p, g, id + k]); } }); if (cam.length - on > 3) cam.length = on + 3;
      X += adim;
    }
    if (!son) kut(c, dusey(c, y - boy * 0.66, y, `rgba(${R.pus},0)`, [0.3, `rgba(${R.pus},${0.13 * (1 - u)})`], [1, `rgba(${R.pus},0)`]), x0, y - boy * 0.66, x1 - x0, boy * 0.66);   // uzaktaki sıralar puslu
  }
  return cam;
}
const onbellek = new Map();
export function kutahya(ctx, o) {
  const a = { sira: 3, ev: 70, cami: 600, x0: 0, x1: 1200, isik: false, ...o, s: mevsimAdi() }, pay = 6, T0 = ctx.getTransform(), q = Math.abs(T0.a) || 1, Q = q > 1.4 ? 2 : q > 1 ? 1.4 : 1;
  const key = [a.x0, a.x1, a.y, a.tepe, a.ev, a.sira, a.cami, a.isik, a.s, a.toh, Q].join("|"), ust = Math.min(a.tepe - 10, a.y - (a.y - a.tepe) * 0.09 - a.ev * 3.9), hh = a.y + pay - ust, ww = a.x1 - a.x0;
  let k = onbellek.get(key);
  if (!k) {
    k = document.createElement("canvas"); k.width = Math.ceil(ww * Q); k.height = Math.ceil(hh * Q); const c = k.getContext("2d"); c.scale(Q, Q); c.translate(-a.x0, -ust); c.lineJoin = c.lineCap = "round"; k.cam = kasaba(c, a);
    if (onbellek.size > 5) onbellek.delete(onbellek.keys().next().value); onbellek.set(key, k);
  }
  ctx.drawImage(k, a.x0, ust, ww, hh);
  if (CAMLAR.q) { const [c0, c1] = a.camX || [a.x0, a.x1]; for (const [x, y, w, h, n] of k.cam) if (x > c0 && x + w < c1) CAMLAR.q.push([T0.a * x + T0.e, T0.d * y + T0.f, T0.a * w, T0.d * h, Math.abs(n)]); }
}
