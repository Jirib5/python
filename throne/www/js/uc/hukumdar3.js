// Yabancı hükümdarlar (2.81): 16. yüzyıl kılıkları. Frenk kralı, Rus çarı, Safevi şahı, bozkır hanı, Fas sultanı.
import * as T from "./three.js";
import { Kalip } from "./kalip.js";
import { sar, yuz, kol, govde, baslik, kilicCiz, koyult, top, ALT, BEY, CEL } from "./figur3.js";
const TAU = Math.PI * 2;
function frenk(K, M, q, o) {
  const n = q ? 22 : 10, c = o.renk, koyu = koyult(c, 0.55), cz = "#efe6d2";
  for (const x of [-1, 1]) {
    sar(K, [[x * 0.1, 0.62, 0.01, 0.084, 0.09], [x * 0.115, 0.46, 0.004, 0.066, 0.074], [x * 0.12, 0.34, -0.01, 0.062, 0.07], [x * 0.125, 0.16, -0.004, 0.042, 0.047], [x * 0.125, 0.06, 0, 0.04, 0.05]], cz, { n: q ? 14 : 7 }); M.ekle(new T.TorusGeometry(0.075, 0.009, 5, 18), ALT, { x: x * 0.114, y: 0.48, rx: Math.PI / 2 }); sar(K, [[x * 0.125, 0.03, -0.06, 0.036, 0.028], [x * 0.128, 0.045, 0.0, 0.046, 0.042], [x * 0.135, 0.034, 0.1, 0.048, 0.03], [x * 0.14, 0.028, 0.18, 0.026, 0.017]], "#241a16", { n: 12 });
    sar(K, [[x * 0.08, 0.98, 0, 0.1, 0.12], [x * 0.13, 0.9, 0, 0.145, 0.155], [x * 0.15, 0.78, 0, 0.15, 0.16], [x * 0.13, 0.66, 0, 0.11, 0.12], [x * 0.115, 0.61, 0, 0.085, 0.092]], u => Math.floor(u * 20) % 2 ? c : koyu, { n: q ? 40 : 14, kiv: 0.03, kat: 10 });
  }
  sar(K, [[0, 0.93, 0.01, 0.17, 0.14], [0, 1.0, 0.004, 0.155, 0.125], [0, 1.1, 0.012, 0.172, 0.142], [0, 1.25, 0.012, 0.198, 0.152], [0, 1.37, 0, 0.19, 0.122], [0, 1.45, -0.006, 0.11, 0.085]], (u, v) => Math.abs(((u * 10) % 1) - 0.5) < 0.1 ? ALT : c, { n: q ? 40 : 14 });
  for (let i = 0; i < (q ? 8 : 4); i++) M.kure(0.011, ALT, { y: 1.02 + i * (q ? 0.05 : 0.1), z: 0.15 + Math.sin(i / 7 * 2.8) * 0.016, n: 8, m: 6 }); sar(M, [[0, 0.975, 0, 0.165, 0.136], [0, 1.0, 0, 0.165, 0.136]], ALT, { n, acik: 1 });
  // kırmalı yaka
  K.yuzey((u, v) => { const a = u * TAU, k = Math.sin(u * TAU * 22) * 0.016 * v, r = 0.07 + v * 0.105; return [Math.sin(a) * r, 1.515 + k - v * 0.012, Math.cos(a) * r]; }, q ? 176 : 48, 3, (u, v) => v > 0.8 ? "#fffdf6" : "#efe9dc");
  K.yuzey((u, v) => { const a = u * TAU, k = Math.sin(u * TAU * 22 + 1.5) * 0.016 * v, r = 0.07 + v * 0.1; return [Math.sin(a) * r, 1.487 + k, Math.cos(a) * r]; }, q ? 176 : 48, 2, "#e2dac8");
  // kısa pelerin, kürk kenarlı
  for (const ic of [0, 1]) K.yuzey((u, v) => { const a = Math.PI + ((ic ? 1 - u : u) - 0.5) * 3.3, r = 0.2 + v * 0.14 + Math.sin(u * 30) * 0.008 * v - ic * 0.008; return [Math.sin(a) * r * 1.16, 1.43 - v * 0.62, Math.cos(a) * r]; }, 44, 10, (u, v) => ic ? "#e9dcc0" : v > 0.94 || u < 0.03 || u > 0.97 ? "#f3ecdb" : koyu);
  Object.assign(o, { kol: u => Math.floor(u * 10) % 2 ? c : koyult(c, 1.2) }); kol(K, M, [0.2, 1.37, 0], [0.33, 1.13, -0.02], [0.3, 1.12, 0.24], q, o); kol(K, M, [-0.2, 1.37, 0], [-0.34, 1.12, 0], [-0.2, 1.02, 0.12], q, o); for (const [x, y, z] of [[0.3, 1.12, 0.215], [-0.215, 1.03, 0.105]]) K.kure(0.05, "#fffdf6", { x, y, z, sy: 0.8, sz: 0.5, n: 14, m: 7 });
  for (const x of [-1, 1]) K.kure(0.088, u_(c), { x: x * 0.205, y: 1.37, sy: 0.85, n: 16, m: 10 });
  M.ekle(new T.TorusGeometry(0.125, 0.008, 5, 30), ALT, { y: 1.33, z: 0.035, rx: 0.95 }); M.kure(0.024, ALT, { y: 1.225, z: 0.17, sz: 0.5, n: 12, m: 8 });
  if (o.tac) { const y = 1.72; M.boru(0.104, 0.1, 0.045, ALT, { y, n: 28, sz: 1.1, acik: 0 }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; M.cubuk([Math.sin(a) * 0.102, y + 0.02, Math.cos(a) * 0.112], [Math.sin(a) * 0.112, y + 0.095, Math.cos(a) * 0.123], 0.012, ALT, { n: 6, r2: 0.004 }); M.kure(0.012, i % 2 ? "#c8323c" : "#2f6fa8", { x: Math.sin(a) * 0.108, y, z: Math.cos(a) * 0.118, n: 8, m: 6 }); } K.kure(0.095, koyu, { y: y + 0.02, sy: 0.75, n: 16, m: 10 }); }
  else if (o.papa) { K.torna([[0.1, 0], [0.108, 0.07], [0.1, 0.17], [0.07, 0.25], [0.02, 0.3], [0, 0.3]], "#f6f0e0", { y: 1.69, n: 24, sz: 1.08 }); for (let i = 0; i < 3; i++) M.ekle(new T.TorusGeometry(0.109 - i * i * 0.006, 0.01, 6, 26), ALT, { y: 1.715 + i * 0.075, rx: Math.PI / 2, sy: 1.08 }); }
  else if (o.doj) { K.torna([[0.1, 0], [0.11, 0.06], [0.1, 0.12], [0.06, 0.17], [0, 0.18]], "#c9a23c", { y: 1.69, n: 22, sz: 1.1 }); K.kure(0.07, "#c9a23c", { y: 1.85, z: -0.05, sy: 1.25, n: 14, m: 9 }); M.boru(0.11, 0.108, 0.03, ALT, { y: 1.71, n: 24, sz: 1.1 }); }
  else { K.boru(0.17, 0.17, 0.014, "#231a1c", { y: 1.715, n: 26, sz: 1.08 }); K.torna([[0.1, 0], [0.112, 0.05], [0.1, 0.1], [0, 0.115]], "#2c2124", { y: 1.718, n: 22, sz: 1.06 }); M.boru(0.104, 0.104, 0.014, ALT, { y: 1.735, n: 22, sz: 1.06 }); K.yuzey((u, v) => [0.09 + Math.sin(v * 2.4) * 0.05 + (u - 0.5) * 0.05 * Math.sin(v * 3), 1.75 + v * 0.13, 0.05 - v * 0.17], 3, 10, v_ => "#fbf6ea"); }
  kilicCiz(M, K, [-0.21, 1.0, 0.1], Math.PI + 0.5, 0.8, "#2c1a10"); M.cubuk([0.3, 0.98, 0.26], [0.3, 1.36, 0.3], 0.011, ALT, { n: 8 }); M.kure(0.026, ALT, { x: 0.3, y: 1.38, z: 0.3, n: 12, m: 8 });
}
const u_ = c => koyult(c, 0.85);
// o: { id, cult, col, sakal, boy }
export function hukumdar(o, q = 1) {
  const K = new Kalip(), M = new Kalip(), t = o.cult, c = o.renk || o.col, yz = { ten: t === "fas" ? "#b57a50" : t === "eu" || t === "rus" ? "#dcae8a" : "#d09a70", sakal: o.sakal || "#3a2416", sakalBoy: o.boy == null ? 0.4 : o.boy };
  if (t === "eu") { frenk(K, M, q, { renk: c, tac: !["pap", "ven", "fel", "alm", "ita"].includes(o.id), papa: o.id === "pap", doj: o.id === "ven" }); yuz(K, q, yz); return { K, M }; }
  const G = { rus: { kaftan: c, kurk: "#5a3c26", etek: "uzun", sus: 2 }, saf: { kaftan: c, kurk: 0, etek: "uzun", sus: 2 }, tatar: { kaftan: c, kurk: "#7a5434", etek: "uzun", sus: 1, zirh: 1 }, fas: { kaftan: "#f1ead8", kurk: 0, etek: "uzun", sus: 1, pelerin: c }, reb: { kaftan: "#6e5a40", kurk: 0, etek: "kisa", sus: 0 } }[t] || { kaftan: c, etek: "uzun", sus: 1 };
  const p = { ic: BEY, salvar: "#5a3a2a", cizme: "#7a3a1e", kusak: t === "saf" ? "#d9a552" : "#a2263f", ...yz, ...G }; p.kol = koyult(p.kaftan, 0.92); govde(K, M, q, p); yuz(K, q, p);
  if (t === "rus") { K.torna([[0.112, 0], [0.126, 0.04], [0.122, 0.085], [0.1, 0.09]], "#4a3020", { y: 1.69, n: 24, sz: 1.08 }); M.torna([[0.1, 0], [0.09, 0.07], [0.05, 0.14], [0.012, 0.17], [0, 0.175]], ALT, { y: 1.77, n: 20, sz: 1.06 }); M.kutu(0.012, 0.07, 0.012, ALT, { y: 1.975 }); M.kutu(0.045, 0.012, 0.012, ALT, { y: 1.985 }); }
  else if (t === "saf") { baslik(K, M, "sarik", q, { sus: 2, kulah: "#a8222c", sarik: "#f6f0e2" }); K.torna([[0.026, 0], [0.02, 0.16], [0.016, 0.26], [0, 0.28]], "#a8222c", { y: 1.86, n: 12 }); }
  else if (t === "tatar") baslik(K, M, "kalpak", q, { sus: 1, kulah: c, kurk: "#4b3423" }); else baslik(K, M, "sarik", q, { sus: t === "reb" ? 0 : 1, kulah: c });
  kol(K, M, [0.2, 1.37, 0], [0.31, 1.12, 0.03], [0.25, 1.08, 0.27], q, p); kol(K, M, [-0.2, 1.37, 0], [-0.33, 1.13, 0], [-0.235, 1.05, 0.15], q, p); kilicCiz(M, K, [-0.235, 1.03, 0.16], Math.PI + 0.55, 0.78, "#3a1f14");
  if (t === "rus") { M.cubuk([0.25, 0.02, 0.3], [0.25, 1.62, 0.3], 0.013, ALT, { n: 8 }); M.kure(0.034, ALT, { x: 0.25, y: 1.64, z: 0.3, n: 12, m: 8 }); } else if (t !== "reb") { K.cubuk([0.25, 0.96, 0.27], [0.25, 1.22, 0.34], 0.018, "#f3ecdb", { n: 10 }); M.boru(0.023, 0.023, 0.02, ALT, { x: 0.25, y: 1.2, z: 0.335, rx: 0.26, n: 10 }); } return { K, M };
}
