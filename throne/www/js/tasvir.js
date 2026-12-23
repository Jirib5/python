// Karagöz ile Hacivat tasvirleri: deveden kesilmiş, kök boyayla boyanmış, saydam deri. Yüz yandan, göz tam görünür;
// boyun, bel, diz ve (Karagöz'de) kol mafsallıdır. Değnekler perdeye dik durur: perdede yalnız gölgeleri görünür, uzaklaştıkça silinir.
const TAU = Math.PI * 2; export const INK = "#2a1206";
export const P = (c, col, d, lw = 2.2) => { const p = new Path2D(d); c.fillStyle = col; c.fill(p); if (lw) { c.strokeStyle = INK; c.lineWidth = lw; c.stroke(p); } };
export const dot = (c, col, pts, r = 2) => { c.fillStyle = col; for (const [x, y] of pts) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } };
export const LIGHT = "rgba(255,246,214,.92)";   // deriye açılmış ışık delikleri
export const cicek = (c, x, y, r, col) => { c.fillStyle = col; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - 1.57; c.beginPath(); c.ellipse(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.62, r * 0.62, 0, 0, TAU); c.fill(); } dot(c, LIGHT, [[x, y]], r * 0.5); };
const goz = (c, x, y, r) => { c.fillStyle = "#fffaf0"; c.strokeStyle = INK; c.lineWidth = 1.8; c.beginPath(); c.ellipse(x, y, r * 1.5, r, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = "#120a06"; c.beginPath(); c.arc(x + r * 0.35, y, r * 0.62, 0, TAU); c.fill(); };
const pim = (c, x, y, k) => { c.fillStyle = "#1a0c04"; c.beginPath(); c.arc(x, y, 4.2 * k, 0, TAU); c.fill(); dot(c, LIGHT, [[x, y]], 1.5 * k); };
function rod(c, x, y, tx, ty, k) { const g = c.createLinearGradient(x, y, tx, ty); g.addColorStop(0, "rgba(58,32,12,.62)"); g.addColorStop(.35, "rgba(70,42,18,.34)"); g.addColorStop(1, "rgba(90,58,28,0)"); c.save(); c.strokeStyle = g; c.lineWidth = 7 * k; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y); c.lineTo(tx, ty); c.stroke(); c.restore(); pim(c, x, y, k); }
const yer = (ctx, T, x, y) => { const p = ctx.getTransform().inverse().transformPoint(T.transformPoint(new DOMPoint(x, y))); return [p.x, p.y]; };

// Hacivat: uzun, ince; tilki yüzü, yukarı kıvrık sivri sakal; sivri külahı sarıklı. Sağa bakar. Boy 400 birim.
export function hacivat(ctx, x, y, s, Q) {
  const c = ctx, k = s / 400; c.save(); c.translate(x, y - Q.hop); c.rotate((Q.fall || 0) * -1.35 + (Q.rot || 0)); c.scale(k, k); c.lineJoin = "round"; c.lineCap = "round";
  const sway = Math.sin(Q.t * 1.7) * 0.02;
  // bacaklar ve kıvrık burunlu çedikler
  for (const [dx, a] of [[-18, Q.step], [16, -Q.step]]) { c.save(); c.translate(dx, -120); c.rotate(a * 0.3); P(c, "#c8502e", "M-13 0 L13 0 L10 104 L-9 104 Z"); dot(c, LIGHT, [[0, 30], [1, 55], [1, 80]], 2.6); P(c, "#e0a832", "M-12 100 L12 100 C22 104 34 108 44 98 C44 112 34 120 18 120 L-12 120 Z"); c.restore(); }
  // etek
  P(c, "#24788a", "M-34 -196 L36 -196 C46 -150 56 -110 66 -56 C30 -44 -24 -44 -58 -56 C-52 -110 -42 -150 -34 -196 Z"); P(c, "#e2b13a", "M66 -56 C30 -44 -24 -44 -58 -56 L-60 -70 C-24 -58 32 -58 64 -70 Z", 1.6); P(c, "#b83224", "M-6 -194 L16 -194 L24 -56 L-6 -52 Z", 1.6);
  for (const [a, b] of [[-32, -110], [42, -108], [-26, -152], [36, -150]]) cicek(c, a, b, 6, "#f0c24a"); dot(c, LIGHT, [[4, -170], [6, -145], [7, -120], [8, -95], [9, -72]], 3);
  // bel mafsalı
  c.translate(0, -196); c.rotate(Q.bow + Q.laugh * 0.5 + sway); const SIRT = c.getTransform();
  P(c, "#2f8f86", "M-36 4 C-40 -40 -40 -84 -24 -116 C-4 -126 20 -124 32 -112 C44 -80 42 -36 38 4 Z"); P(c, "#e2b13a", "M-38 6 L40 6 L40 -14 L-38 -14 Z", 1.8); dot(c, INK, [[-26, -4], [-10, -4], [6, -4], [22, -4]], 2); P(c, "#b83224", "M-2 -122 L18 -122 L16 -14 L0 -14 Z", 1.6);
  P(c, "#8a4a22", "M-28 -114 C-10 -100 -8 -60 -20 -14 L-36 -14 C-42 -60 -38 -96 -28 -114 Z", 1.6); dot(c, LIGHT, [[-26, -90], [-28, -66], [-29, -42]], 2.6); for (const [a, b] of [[28, -88], [30, -54]]) cicek(c, a, b, 6, "#f0c24a");
  if (Q.saz) { c.save(); c.translate(16, -34); c.rotate(-0.42 + Math.sin(Q.t * 2) * 0.03); P(c, "#a8622a", "M-52 -6 C-52 -34 -14 -40 18 -14 L150 -9 L150 5 L18 12 C-14 38 -52 24 -52 -6 Z", 2); dot(c, LIGHT, [[-24, 0]], 7); P(c, "#7a3a1e", "M146 -12 L176 -20 L180 -8 L150 8 Z", 1.6); c.strokeStyle = "rgba(255,240,200,.8)"; c.lineWidth = 1.1; for (const q of [-4, 0, 4]) { const z = Q.saz > 1 ? Math.sin(Q.t * 60 + q) * 1.6 : 0; c.beginPath(); c.moveTo(-40, q); c.quadraticCurveTo(50, q + z, 150, q * 0.6 - 2); c.stroke(); } c.restore(); }
  // kol: öne uzanan, konuşurken kalkar
  c.save(); c.translate(6, -100); c.rotate(-0.5 - Q.arm * 0.7); P(c, "#24788a", "M-13 -6 C6 -14 16 -4 15 10 L12 58 L-12 58 Z"); P(c, "#e2b13a", "M-13 50 L13 50 L13 60 L-13 60 Z", 1.4); c.translate(0, 56); c.rotate(-0.7 - Q.arm * 0.4); P(c, "#24788a", "M-11 -4 L11 -4 L9 38 L-8 38 Z"); P(c, "#edbd90", "M-8 36 L8 36 C14 44 14 56 6 62 L2 50 L0 64 L-6 62 L-5 50 L-10 56 Z", 1.6); const EL = c.getTransform(); c.restore();
  // boyun mafsalı, baş
  c.translate(4, -118); c.rotate(Q.laugh * 0.7 - Q.bow * 0.25 + Math.sin(Q.t * 2.3) * 0.02);
  P(c, "#edbd90", "M-20 2 L-24 -44 C-20 -66 20 -68 30 -54 L33 -44 L50 -30 C52 -24 44 -22 36 -23 L35 -14 L20 4 Z");
  c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(-14, -30); c.quadraticCurveTo(-22, -36, -18, -24); c.stroke(); dot(c, "rgba(216,90,60,.55)", [[14, -22]], 7);
  goz(c, 17, -40, 6.4); c.lineWidth = 3.4; c.beginPath(); c.moveTo(4, -53 - Q.talk * 2); c.quadraticCurveTo(18, -60, 30, -51); c.stroke();
  P(c, "#c8322a", `M26 -12 L38 -14 L36 ${-9 + Q.talk * 6} L26 ${-7 + Q.talk * 5} Z`, 1.4); P(c, "#241408", "M8 -20 C22 -24 32 -22 42 -18 C34 -14 24 -14 14 -12 Z", 1.2);
  { const d = Q.talk * 5; P(c, "#241408", `M-16 -20 C-12 0 4 ${6 + d} 26 ${-4 + d} C34 ${8 + d} 48 ${20 + d} 66 ${16 + d} C50 ${34 + d} 20 ${32 + d} 4 ${18 + d} C-10 ${8 + d} -20 -4 -16 -20 Z`, 1.6); dot(c, LIGHT, [[14, 12 + d], [28, 17 + d], [42, 20 + d]], 1.7); }
  // sarıklı sivri külah
  P(c, "#b83224", "M-20 -70 C-14 -104 2 -140 22 -156 C22 -128 28 -96 30 -68 Z"); dot(c, LIGHT, [[4, -96], [12, -116], [14, -90]], 2.8); P(c, "#f6efd8", "M-30 -58 C-36 -80 -16 -88 4 -86 C28 -86 44 -76 40 -60 C28 -50 -14 -46 -30 -58 Z"); c.strokeStyle = "rgba(60,30,10,.6)"; c.lineWidth = 1.6; for (const u of [-16, 0, 16]) { c.beginPath(); c.moveTo(u - 8, -54); c.quadraticCurveTo(u, -72, u + 14, -84); c.stroke(); } P(c, "#e2b13a", "M22 -156 l-5 -8 l5 -8 l5 8 Z", 1.4);
  c.restore();
  const [bx, by] = yer(ctx, SIRT, -14, -96), el = yer(ctx, EL, 4, 48); rod(ctx, bx, by, bx - s * 0.36, by + s * 0.2, k); return el;
}
// Karagöz: tıknaz; yuvarlak yüz, kara top sakal, koca göz; başında ışkırlak; uzun, mafsallı kolu. Sola bakar.
export function karagoz(ctx, x, y, s, Q) {
  const c = ctx, k = s / 400, ot = Q.otur || 0; c.save(); c.translate(x, y - Q.hop); c.rotate((Q.fall || 0) * 1.42 + (Q.rot || 0)); c.scale(-k, k); c.lineJoin = "round"; c.lineCap = "round";
  for (const [dx, a] of [[-20, Q.step], [18, -Q.step]]) { c.save(); c.translate(dx, -108); c.rotate(a * 0.35 - ot * (dx < 0 ? 1.12 : 0.96)); P(c, "#24788a", "M-20 0 L20 0 C24 30 20 48 12 60 L-10 60 C-20 48 -24 30 -20 0 Z"); P(c, "#f0e0b8", "M-10 58 L11 58 L9 94 L-8 94 Z", 1.8); dot(c, LIGHT, [[-6, 24], [6, 34], [0, 12]], 2.6); P(c, "#8a2a1a", "M-11 90 L11 90 C20 94 32 96 40 88 C40 102 30 109 16 109 L-11 109 Z"); c.restore(); }
  c.save(); if (ot) { c.translate(0, -176); c.transform(1, 0, ot * 0.3, 1 - ot * 0.36, 0, 0); c.translate(0, 176); }
  P(c, "#c8402a", "M-42 -176 L42 -176 C52 -140 56 -112 58 -82 C24 -70 -24 -70 -56 -82 C-54 -112 -50 -140 -42 -176 Z"); P(c, "#f0c24a", "M58 -82 C24 -70 -24 -70 -56 -82 L-55 -94 C-24 -82 24 -82 57 -94 Z", 1.6); for (const [a, b] of [[-30, -118], [0, -112], [30, -118], [-16, -148], [18, -148]]) cicek(c, a, b, 6, "#f6e2a0"); c.restore();
  c.translate(0, -176); c.rotate(Q.bow + Q.laugh * 0.8); const SIRT = c.getTransform();
  P(c, "#3f8a3a", "M-42 4 C-48 -34 -46 -72 -28 -98 C-6 -108 20 -106 34 -94 C48 -68 46 -30 42 4 Z"); P(c, "#f6efd8", "M-8 -102 L18 -102 L14 -10 L-4 -10 Z", 1.6); dot(c, INK, [[5, -84], [5, -64], [5, -44], [5, -24]], 2); P(c, "#7a2a8a", "M-44 8 L44 8 L43 -14 L-43 -14 Z", 1.8); c.strokeStyle = "#f0c24a"; c.lineWidth = 2; c.beginPath(); for (let u = -36; u < 40; u += 12) { c.moveTo(u, -12); c.lineTo(u + 8, 6); } c.stroke(); for (const [a, b] of [[-28, -74], [-32, -42], [30, -72], [32, -40]]) cicek(c, a, b, 5.5, "#f0c24a");
  // meşhur kol: üç mafsal, değneği eline bağlı
  c.save(); c.translate(8, -86); const a1 = -0.45 - Q.arm * 1.25, a2 = -0.45 - Q.arm * 0.75; c.rotate(a1); P(c, "#3f8a3a", "M-14 -8 C2 -16 16 -8 15 8 L12 62 L-12 62 Z"); dot(c, LIGHT, [[0, 14], [0, 30], [0, 46]], 2.6); c.translate(0, 60); c.rotate(a2); P(c, "#c8402a", "M-12 -5 L12 -5 L10 52 L-9 52 Z"); P(c, "#f0c24a", "M-11 44 L11 44 L10 53 L-10 53 Z", 1.4); c.translate(0, 52); c.rotate(-0.3 + Math.sin(Q.t * 9) * 0.18 * Q.arm); P(c, "#edbd90", "M-9 -2 L9 -2 C16 8 16 22 8 30 L4 16 L2 34 L-4 34 L-4 18 L-9 28 C-15 18 -14 6 -9 -2 Z", 1.7); const TM = c.getTransform(); c.restore();
  c.translate(2, -100); c.rotate(Q.laugh - Q.bow * 0.25 + Math.sin(Q.t * 2.9) * 0.025);
  P(c, "#edbd90", "M-26 6 C-42 -14 -38 -58 -8 -66 C22 -72 40 -56 41 -40 C52 -38 56 -28 48 -22 C44 -18 40 -19 38 -20 L36 -8 L18 8 Z"); c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(-20, -30); c.quadraticCurveTo(-31, -36, -26, -20); c.stroke(); dot(c, "rgba(216,80,50,.6)", [[14, -20]], 8);
  goz(c, 19, -40, 8.4); c.lineWidth = 5; c.beginPath(); c.moveTo(2, -56 - Q.talk * 3); c.quadraticCurveTo(18, -66, 34, -54); c.stroke();
  { const d = Q.talk * 8; P(c, "#8a1a14", `M20 -12 L40 -14 L36 ${-4 + d} L20 ${-4 + d} Z`, 1.4); P(c, "#140a06", `M-27 -22 C-20 -10 6 ${-6 + d} 38 ${-5 + d} C44 ${12 + d} 26 ${32 + d} 2 ${30 + d} C-22 ${28 + d} -38 6 -27 -22 Z`, 1.6); P(c, "#140a06", "M10 -18 C22 -24 34 -20 42 -15 C34 -11 22 -12 12 -11 Z", 1); dot(c, LIGHT, [[-12, 6 + d], [2, 12 + d], [16, 10 + d]], 1.8); }
  // ışkırlak: öne ve arkaya düşen iki kanatlı başlık
  P(c, "#e2902a", "M-30 -58 C-52 -84 -66 -84 -80 -64 C-84 -100 -56 -128 -20 -118 C-4 -140 34 -142 54 -112 C64 -98 62 -84 54 -74 C50 -92 40 -92 32 -64 Z"); P(c, "#b83224", "M-34 -52 C-34 -72 34 -78 40 -60 C40 -50 -30 -40 -34 -52 Z"); dot(c, LIGHT, [[-52, -96], [-32, -104], [-12, -102], [10, -114], [32, -110], [-22, -82], [6, -88]], 3); P(c, "#f0c24a", "M54 -74 l-5 9 l7 7 l5 -9 Z", 1.4); P(c, "#f0c24a", "M-80 -64 l-6 8 l6 8 l6 -8 Z", 1.4);
  // gelin duvağı: al, sırma saçaklı, ışığı geçirir
  if (Q.duvak) { c.save(); c.globalAlpha = 0.94 * Math.min(1, Q.duvak); c.translate(0, (1 - Math.min(1, Q.duvak)) * -130); P(c, "#cc2a2e", "M-84 -74 C-78 -138 -30 -152 6 -148 C48 -146 74 -116 72 -70 C80 -20 74 40 62 78 C20 92 -40 94 -78 78 C-92 30 -96 -26 -84 -74 Z", 2); P(c, "#f0c24a", "M62 78 C20 92 -40 94 -78 78 L-80 66 C-40 82 20 80 64 66 Z", 1.4); for (let u = -72; u < 60; u += 11) { c.strokeStyle = "#f0c24a"; c.lineWidth = 2.4; c.beginPath(); c.moveTo(u, 82 + (u < -40 || u > 30 ? -2 : 3)); c.lineTo(u + Math.sin(Q.t * 3 + u) * 2, 100); c.stroke(); } for (const [a, b] of [[-46, -40], [0, -52], [44, -36], [-52, 24], [-6, 14], [40, 26]]) cicek(c, a, b, 7, "#f6e2a0"); dot(c, LIGHT, [[-24, -10], [22, -14], [-28, 50], [18, 50], [-22, -92], [24, -94]], 3); P(c, "#f0c24a", "M-70 -92 C-30 -112 28 -110 62 -88 L60 -78 C28 -98 -30 -100 -70 -80 Z", 1.4); c.restore(); }
  c.restore();
  const el = yer(ctx, TM, 0, 14), [bx, by] = yer(ctx, SIRT, -10, -70); rod(ctx, el[0], el[1], el[0] + s * 0.1, el[1] + s * 0.42, k); rod(ctx, bx, by, bx + s * 0.38, by + s * 0.14, k); return el;
}
// Göstermelik: perdenin iki yanında konak ve selvi, saksıda çiçek
export function gostermelik(ctx, x, y, s, kind) {
  const c = ctx, k = s / 400; c.save(); c.globalAlpha = 0.72; c.translate(x, y); c.scale(k, k); c.lineJoin = "round";
  if (kind === "agac") { P(c, "#7a4a22", "M-9 0 L9 0 L6 -96 L-6 -96 Z"); P(c, "#3f7a3a", "M0 -330 C40 -250 56 -180 44 -100 C20 -78 -20 -78 -44 -100 C-56 -180 -40 -250 0 -330 Z"); for (let i = 0; i < 9; i++) cicek(c, ((i % 3) - 1) * 20, -120 - i * 17, 5.5, i % 2 ? "#e2b13a" : "#c8402a"); }
  else { P(c, "#d8b070", "M-70 0 L70 0 L70 -96 L-70 -96 Z"); P(c, "#f0dcae", "M-84 -96 L84 -96 L84 -190 L-84 -190 Z"); P(c, "#b84a2a", "M-104 -190 L104 -190 L66 -240 L-66 -240 Z"); for (const u of [-56, -10, 36]) { P(c, "#fff0b0", `M${u} -120 L${u + 24} -120 L${u + 24} -160 Q${u + 12} -174 ${u} -160 Z`, 1.6); c.strokeStyle = INK; c.lineWidth = 1.2; c.beginPath(); c.moveTo(u + 12, -120); c.lineTo(u + 12, -166); c.moveTo(u, -140); c.lineTo(u + 24, -140); c.stroke(); } P(c, "#7a3a1e", "M-16 0 L16 0 L16 -52 Q0 -72 -16 -52 Z"); dot(c, LIGHT, [[-50, -40], [-50, -60], [50, -40], [50, -60], [-40, -214], [0, -220], [40, -214]], 3.4); }
  c.restore();
}
