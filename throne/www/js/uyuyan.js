// Uyuyan insan: sağ yanına yatmış, sağ eli yanağının altında, sol kolu yorganın üstünde, dizleri hafif bükülü.
// Yüz, yakından konuşmadaki yüzün aynısıdır (talker.js); gözler o.goz ile kapanır (1 açık … 0 kapalı).
// Ölçüler yatak odası sahnesinindir: döşeğin üstü y 560, yastık x 250–430, ayak ucu x 880 (sahne2.js "yatak").
import { yuzCiz } from "./talker.js";
import { kafa } from "./sehzadeciz.js";
import { drawHand } from "./el.js";
import { kol, ton } from "./insan.js";

const TAU = Math.PI * 2, ler = (a, b, k) => a + (b - a) * k, sin01 = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
const G = (x, m, w) => Math.exp(-(((x - m) / w) ** 2));
const BAS = [346, 509], AC = -Math.PI / 2 + 0.24, HR = 41;

// Yan yatan bedenin üst çizgisi: omuz yüksek, bel çukur, kalça yüksek, bacaklar alçalır, ayak ucu hafif kalkar
const sirt = (x, n) => 566 - 112 * G(x, 452, 62) - 52 * G(x, 545, 60) - 92 * G(x, 632, 66) - 58 * G(x, 730, 66) - 44 * G(x, 836, 40) - n * G(x, 480, 120);
const DIP = 607;

// Kabarık yastık: başın altında çöker, iki yanında yükselir
function yastik(c) {
  const g = c.createLinearGradient(0, 500, 0, 575); g.addColorStop(0, "#fffaf0"); g.addColorStop(0.6, "#efe6d4"); g.addColorStop(1, "#cbbd9e");
  c.beginPath(); c.moveTo(252, 562); c.bezierCurveTo(240, 536, 250, 508, 272, 506); c.bezierCurveTo(292, 503, 300, 520, 330, 526); c.bezierCurveTo(366, 532, 396, 524, 420, 520); c.bezierCurveTo(440, 520, 446, 548, 436, 566); c.bezierCurveTo(400, 578, 290, 578, 252, 562); c.closePath();
  c.fillStyle = g; c.fill(); c.strokeStyle = "#b8a47e"; c.lineWidth = 1.8; c.stroke();
  c.strokeStyle = "#6f9ab4"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(262, 516); c.bezierCurveTo(254, 530, 256, 548, 264, 560); c.stroke();   // işlemeli kenar
  c.strokeStyle = "#b8323a"; c.setLineDash([2.5, 4]); c.beginPath(); c.moveTo(268, 514); c.bezierCurveTo(260, 530, 262, 548, 270, 561); c.stroke(); c.setLineDash([]);
  c.strokeStyle = "rgba(120,98,60,.35)"; c.lineWidth = 1.6; c.lineCap = "round";
  for (const [a, b, d, e, f, h] of [[288, 512, 298, 526, 316, 532], [276, 540, 296, 552, 322, 554], [424, 528, 412, 540, 392, 544]]) { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(d, e, f, h); c.stroke(); }
}
// Yastığın öne taşan kabarığı: yanak buna gömülür
function yastikOn(c) {
  const g = c.createLinearGradient(0, 540, 0, 574); g.addColorStop(0, "#fbf4e6"); g.addColorStop(1, "#d3c6a8");
  c.beginPath(); c.moveTo(274, 548); c.bezierCurveTo(296, 540, 318, 545, 344, 551); c.bezierCurveTo(372, 556, 402, 550, 432, 548); c.quadraticCurveTo(438, 560, 432, 567); c.bezierCurveTo(396, 577, 304, 577, 264, 564); c.closePath(); c.fillStyle = g; c.fill();
  c.strokeStyle = "rgba(120,98,60,.42)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(280, 546); c.bezierCurveTo(300, 541, 320, 545, 344, 551); c.bezierCurveTo(372, 556, 400, 551, 426, 548); c.stroke();
}

function gomlek(c, n, renk) {
  const cz = ton(renk, 0.72);
  const yol = () => { c.beginPath(); c.moveTo(398, 484); c.bezierCurveTo(398, 468, 414, sirt(452, n) + 5, 450, sirt(452, n) + 5); for (let x = 454; x <= 872; x += 8) c.lineTo(x, sirt(x, n) + 5); c.quadraticCurveTo(884, 556, 872, 596); c.lineTo(440, 596); c.bezierCurveTo(414, 590, 402, 572, 402, 548); c.closePath(); };
  const g = c.createLinearGradient(0, 450, 0, 598); g.addColorStop(0, ton(renk, 1.04)); g.addColorStop(0.55, renk); g.addColorStop(1, ton(renk, 0.78));
  yol(); c.fillStyle = g; c.fill(); c.strokeStyle = cz; c.lineWidth = 2; c.stroke();
  c.save(); yol(); c.clip(); c.lineCap = "round"; c.strokeStyle = "rgba(110,90,56,.3)"; c.lineWidth = 2.2;   // kumaşın kıvrımları: koltuk altından ve belden
  for (const [a, b, d, e, f, h] of [[452, 500, 476, 520, 470, 566], [500, 500, 520, 528, 508, 580], [566, 512, 552, 540, 566, 584], [612, 486, 640, 520, 690, 536], [700, 520, 720, 548, 760, 560], [640, 560, 700, 566, 780, 580]]) { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(d, e, f, h); c.stroke(); }
  c.restore();
}
function yaka(c, renk) {   // boynun dibinde ince yaka ve göğse inen yırtmaç, iki bağcık
  c.lineCap = "round"; c.strokeStyle = ton(renk, 0.68); c.lineWidth = 5.4; c.beginPath(); c.moveTo(399, 484); c.quadraticCurveTo(418, 512, 403, 548); c.stroke();
  c.strokeStyle = ton(renk, 1.05); c.lineWidth = 3; c.stroke();
  c.strokeStyle = ton(renk, 0.66); c.lineWidth = 1.7; c.beginPath(); c.moveTo(411, 519); c.quadraticCurveTo(432, 524, 456, 540); c.stroke();
  c.lineWidth = 1.5; for (const y of [530, 538]) { c.beginPath(); c.moveTo(412, 520); c.quadraticCurveTo(420, y, 432, y + 3); c.stroke(); }
}

// Baş: kendi eksenine göre dik çizilir, sonra yastığa yatırılır
function bas(c, L, o, n) {
  const r = HR, Y = L.yuz, kw = r * (Y ? Y.g : 1), kh = r * 1.14 * (Y ? Y.y : 1), sk = L.skin, lw = r * 0.045, gz = o.goz ?? 0;
  // boyun: çenenin altından omuzların arasına; altı gölgede
  c.save(); c.translate(BAS[0], BAS[1] - n * 0.3); c.rotate(AC + (o.egim || 0));
  const kal = L.gen > 1.05 ? 1.14 : 1;
  c.fillStyle = ton(sk, 0.88); c.beginPath(); c.moveTo(-r * 0.46 * kal, r * 0.6); c.bezierCurveTo(-r * 0.42 * kal, r * 1.2, -r * 0.5 * kal, r * 1.4, -r * 0.62, r * 1.75); c.lineTo(r * 0.8, r * 1.68); c.bezierCurveTo(r * 0.5, r * 1.4, r * 0.42 * kal, r * 1.2, r * 0.48 * kal, r * 0.6); c.closePath(); c.fill();
  c.fillStyle = "rgba(80,34,16,.2)"; c.beginPath(); c.ellipse(0, r * 1.06, r * 0.56, r * 0.26, 0, 0, TAU); c.fill();
  c.strokeStyle = "rgba(90,44,24,.32)"; c.lineWidth = lw; c.lineCap = "round"; c.beginPath(); c.moveTo(r * 0.3, r * 1.02); c.quadraticCurveTo(r * 0.24, r * 1.3, r * 0.04, r * 1.56); c.stroke();
  // üstte kalan kulak
  c.fillStyle = ton(sk, 0.94); c.strokeStyle = ton(sk, 0.68); c.lineWidth = lw; c.beginPath(); c.ellipse(kw * 1.0, r * 0.06, r * 0.17, r * 0.27, 0.12, 0, TAU); c.fill(); c.stroke();
  c.beginPath(); c.arc(kw * 1.03, r * 0.05, r * 0.1, -1.9, 1.4); c.stroke();
  kafa(c, 0, 0, r, kh, Y || { g: 1, y: 1, c: 0, e: 0, u: 0.4 }); c.fillStyle = sk; c.fill(); c.strokeStyle = ton(sk, 0.68); c.stroke();
  // yüz: uyurken gözler kapalı; dalarken kapaklar ağır ağır iner
  yuzCiz(c, 0, 0, r, { ...L, woman: false, dd: { ...(L.dd || { w: 1, alt: 0.4 }), w: (L.dd ? L.dd.w : 1) * 0.76, gul: 0, yan: 0 } }, gz > 0.75 ? "sakin" : "dusunceli", 0.6, 0, 0, gz > 0.06 ? { gaze: 0, exprT: 0.2 * gz } : { goz: "kapali" });
  const kapali = gz <= 0.06, gw = r * 0.17 * (L.gz ? L.gz.w : 1), ex = r * 0.38 * (Y ? 0.4 + Y.g * 0.6 : 1), ey = -r * 0.08;
  if (kapali) for (const k of [-1, 1]) {   // kirpikler ve göz kapağının yumuşak gölgesi
    c.strokeStyle = ton(L.brow || "#3a2214", 0.8); c.lineWidth = r * 0.024; for (let i = 0; i < 5; i++) { const a = Math.PI * (0.16 + i * 0.17), x = k * ex + Math.cos(a) * gw, y = ey + Math.sin(a) * r * 0.085; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r * 0.045, y + r * 0.055); c.stroke(); }
    c.fillStyle = "rgba(120,60,40,.1)"; c.beginPath(); c.ellipse(k * ex, ey + r * 0.13, gw * 1.1, r * 0.06, 0, 0, TAU); c.fill();
  }
  // yüzün ışığı: üstteki yanak aydınlık, yastığa gelen yan gölgeli ve al
  c.save(); kafa(c, 0, 0, r, kh, Y || { g: 1, y: 1, c: 0, e: 0, u: 0.4 }); c.clip();
  const g = c.createLinearGradient(-kw, 0, kw, 0); g.addColorStop(0, "rgba(70,26,16,.4)"); g.addColorStop(0.34, "rgba(90,36,20,.12)"); g.addColorStop(0.62, "rgba(255,240,214,0)"); g.addColorStop(1, "rgba(255,240,214,.24)"); c.fillStyle = g; c.fillRect(-r * 1.2, -r * 1.3, r * 2.4, r * 2.7);
  for (const k of [-1, 1]) { const q = c.createRadialGradient(k * r * 0.52, r * 0.26, 0, k * r * 0.52, r * 0.26, r * 0.32); q.addColorStop(0, "rgba(214,92,74,.24)"); q.addColorStop(1, "rgba(214,92,74,0)"); c.fillStyle = q; c.fillRect(-r * 1.2, -r * 0.2, r * 2.4, r * 0.9); }
  c.restore();
  // gece takkesi: dikişli ak bez, altından alna düşen iki tel saç
  if (L.sac || L.beard) { const h = L.sac || L.beard; c.fillStyle = h; c.strokeStyle = ton(h, 0.62); c.lineWidth = lw * 0.6; c.beginPath(); c.moveTo(-kw * 0.97, -r * 0.4); c.bezierCurveTo(-kw * 0.72, -r * 0.52, -kw * 0.6, -r * 0.5, -kw * 0.46, -r * 0.52); c.bezierCurveTo(-kw * 0.2, -r * 0.6, kw * 0.05, -r * 0.66, kw * 0.22, -r * 0.5); c.bezierCurveTo(kw * 0.42, -r * 0.58, kw * 0.7, -r * 0.5, kw * 0.97, -r * 0.36); c.lineTo(kw * 0.8, -r * 0.8); c.lineTo(-kw * 0.8, -r * 0.8); c.closePath(); c.fill(); c.stroke(); }
  const T = L.takke || "#f7f2e6", tk = () => { c.beginPath(); c.moveTo(-kw * 1.05, -r * 0.5); c.bezierCurveTo(-kw * 1.12, -r * 1.02, -kw * 0.66, -r * 1.42, 0, -r * 1.42); c.bezierCurveTo(kw * 0.66, -r * 1.42, kw * 1.12, -r * 1.02, kw * 1.05, -r * 0.46); c.bezierCurveTo(kw * 0.5, -r * 0.74, -kw * 0.5, -r * 0.78, -kw * 1.05, -r * 0.5); c.closePath(); };
  const tg = c.createLinearGradient(-kw, 0, kw, 0); tg.addColorStop(0, ton(T, 0.74)); tg.addColorStop(0.5, ton(T, 0.96)); tg.addColorStop(1, ton(T, 1.04)); tk(); c.fillStyle = tg; c.fill(); c.strokeStyle = ton(T, 0.62); c.lineWidth = lw; c.stroke();
  c.save(); tk(); c.clip(); c.strokeStyle = ton(T, 0.78); c.lineWidth = lw * 0.7; for (const k of [-0.62, -0.22, 0.22, 0.62]) { c.beginPath(); c.moveTo(kw * k * 1.35, -r * 0.4); c.quadraticCurveTo(kw * k * 1.2, -r * 1.1, 0, -r * 1.42); c.stroke(); }
  c.strokeStyle = "#8f7a4a"; c.lineWidth = lw * 0.8; c.setLineDash([r * 0.07, r * 0.07]); c.beginPath(); c.moveTo(-kw * 1.08, -r * 0.62); c.bezierCurveTo(-kw * 0.5, -r * 0.9, kw * 0.5, -r * 0.86, kw * 1.08, -r * 0.58); c.stroke(); c.setLineDash([]); c.restore();
  c.restore();
}

// Dikişli yorgan: x0'dan ayak ucuna; bedenin kıvrımını izler, ak çarşafın kenarı üstüne katlanır
function yorgan(c, x0, n, renk, motif) {
  const xs = 884, u = x => sirt(x, n) + 3 - 11 * sin01((x - x0 + 4) / 70), on = x => -9 * G(x, 712, 58) - 6 * G(x, 505, 60), kose = sin01((x0 - 470) / 120);
  const kenar = dx => { c.moveTo(x0 + dx, u(x0 + dx) - 1); c.quadraticCurveTo(x0 + dx - 26 + kose * 14, 540, x0 + dx - 10, DIP); };
  const yol = () => { c.beginPath(); c.moveTo(x0, u(x0)); for (let x = x0 + 6; x <= xs - 10; x += 6) c.lineTo(x, u(x)); c.bezierCurveTo(xs + 8, u(xs - 10) + 8, xs + 14, 570, xs + 8, DIP); c.lineTo(x0 - 10, DIP); c.quadraticCurveTo(x0 - 26 + kose * 14, 540, x0, u(x0)); c.closePath(); };
  c.save(); c.lineJoin = c.lineCap = "round"; c.beginPath(); c.moveTo(x0 + 30, u(x0 + 30)); for (let x = x0 + 36; x <= xs - 10; x += 6) c.lineTo(x, u(x)); c.bezierCurveTo(xs + 8, u(xs - 10) + 8, xs + 14, 570, xs + 8, DIP); c.lineTo(x0 + 20, DIP); c.strokeStyle = ton(renk, 0.45); c.lineWidth = 4; c.stroke();
  c.beginPath(); c.moveTo(x0 + 30, u(x0 + 30)); for (let x = x0 + 24; x >= x0; x -= 6) c.lineTo(x, u(x)); kenar(0); c.lineTo(x0 + 20, DIP); c.strokeStyle = "#a8956c"; c.lineWidth = 3; c.stroke(); yol();
  const g = c.createLinearGradient(0, 446, 0, DIP); g.addColorStop(0, ton(renk, 1.22)); g.addColorStop(0.4, renk); g.addColorStop(1, ton(renk, 0.58)); c.fillStyle = g; c.fill();
  yol(); c.clip();
  const Y = (x, k) => u(x) + (DIP - u(x)) * k + on(x) * Math.sin(k * Math.PI) * 2, SUT = 46, KAT = [0, 0.3, 0.62, 1.04];
  for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) {   // her gözün kabarığı ve motifi
    const x = 452 + i * SUT + (j % 2) * SUT / 2, y = (Y(x, KAT[j]) + Y(x, KAT[j + 1])) / 2, h = (Y(x, KAT[j + 1]) - Y(x, KAT[j])) / 2; if (x < x0 - 30) continue;
    const q = c.createRadialGradient(x - 3, y - h * 0.35, 1, x, y, SUT * 0.62); q.addColorStop(0, "rgba(255,196,170,.2)"); q.addColorStop(0.6, "rgba(255,196,170,0)"); q.addColorStop(1, "rgba(30,2,8,.24)"); c.fillStyle = q; c.beginPath(); c.ellipse(x, y, SUT * 0.52, h * 1.04, 0, 0, TAU); c.fill();
    if (motif !== false) for (const [a, b] of [[0, -5], [-5.4, 3.6], [5.4, 3.6]]) { c.fillStyle = j > 1 ? "#b8934f" : "#e2bd74"; c.beginPath(); c.arc(x + a, y + b * Math.min(1, h / 15), 3.7, 0, TAU); c.fill(); c.fillStyle = ton(renk, 0.9); c.beginPath(); c.arc(x + a + 1, y + b * Math.min(1, h / 15) - 0.4, 1.7, 0, TAU); c.fill(); }
  }
  for (const [renkC, d, w] of [["rgba(28,2,8,.5)", 0, 1.8], ["rgba(255,190,160,.18)", 1.8, 1]]) {   // dikişler
    c.strokeStyle = renkC; c.lineWidth = w; for (const k of [KAT[1], KAT[2]]) { c.beginPath(); for (let x = x0 - 20; x <= xs + 10; x += 8) c[x === x0 - 20 ? "moveTo" : "lineTo"](x, Y(x, k) + d); c.stroke(); }
    for (let i = 0; i < 13; i++) for (let j = 0; j < 3; j++) { const x = 452 - SUT / 2 + i * SUT + (j % 2) * SUT / 2 + d; c.beginPath(); c.moveTo(x, Y(x, KAT[j])); c.quadraticCurveTo(x - 4, (Y(x, KAT[j]) + Y(x, KAT[j + 1])) / 2, x, Y(x, KAT[j + 1])); c.stroke(); }
  }
  // bükülü dizin ve kalçanın hacmi
  for (const [x, y, r, a] of [[706, 536, 62, 0.2], [632, 486, 50, 0.13], [500, 480, 46, 0.1]]) { const q = c.createRadialGradient(x, y - r * 0.3, 2, x, y, r); q.addColorStop(0, `rgba(255,206,180,${a})`); q.addColorStop(1, "rgba(255,206,180,0)"); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); }
  for (const [ka, kl] of [[".09", 13], [".12", 6]]) { c.strokeStyle = `rgba(24,2,8,${ka})`; c.lineWidth = kl; for (const [a, b, d, e, f, h] of [[566, 498, 584, 530, 640, 568], [664, 580, 716, 598, 776, 566], [790, 530, 806, 556, 800, 596]]) if (a > x0) { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(d, e, f, h); c.stroke(); } }
  // katlanmış çarşaf
  c.beginPath(); kenar(-2); c.lineTo(x0 + 22, DIP); c.quadraticCurveTo(x0 + 6 + kose * 14, 540, x0 + 32, u(x0 + 32) - 2); for (let x = x0 + 26; x >= x0 - 2; x -= 6) c.lineTo(x, u(x) - 2); c.closePath(); const s = c.createLinearGradient(x0 - 20, 0, x0 + 34, 0); s.addColorStop(0, "#fffaf0"); s.addColorStop(0.7, "#ece2cd"); s.addColorStop(1, "#c4b594"); c.fillStyle = s; c.fill();
  c.strokeStyle = "rgba(40,6,10,.4)"; c.lineWidth = 3; c.beginPath(); kenar(33); c.stroke(); c.strokeStyle = "#c9a24a"; c.lineWidth = 2; c.beginPath(); kenar(26); c.stroke(); c.strokeStyle = "rgba(130,108,70,.32)"; c.lineWidth = 1.4; c.beginPath(); kenar(10); c.stroke();
  c.restore();
}

// o: { L yüz (talker.js LOOKS biçimi), t, goz 1…0, ort yorgan 0 ayakucunda … 1 omuzda, dog doğruluk 1 oturur gibi … 0 yatık, renk yorgan, gomlek, motif, bos: yalnız yastık ve yorgan }
export function uyuyan(c, o) {
  const L = o.L, t = o.t || 0, n = Math.sin(t * 1.55) * 2.6 * (o.nefes ?? 1), gm = o.gomlek || "#f4eee0", ort = o.ort ?? 1, dog = o.dog || 0, sk = L.skin;
  c.save(); c.lineJoin = "round";
  yastik(c); if (o.bos) { yorgan(c, 702, 0, o.renk || "#8a1f2a", o.motif); c.restore(); return; }   // henüz yatılmamış yatak
  c.save(); if (dog > 0) { c.beginPath(); c.rect(100, 0, 900, 602); c.clip(); c.translate(600, 560); c.rotate(dog * 0.5); c.translate(-600, -560); }   // uzanırken gövde kalçadan yastığa iner
  c.fillStyle = "rgba(60,30,14,.22)"; c.beginPath(); c.ellipse(352, 546, 58, 11, 0.06, 0, TAU); c.fill();   // başın yastıktaki gölgesi
  c.save(); if (dog > 0) { c.beginPath(); c.rect(200, 200, 440, 420); c.clip(); } gomlek(c, n, gm); c.restore();
  bas(c, L, o, n); yaka(c, gm);
  // sağ el yanağın altında: avuç yastıkta, parmaklar elmacığa doğru
  kol(c, [500, 566, 454, 578, 409, 562], [17, 16, 13], { fill: ton(gm, 0.93), line: ton(gm, 0.68), lw: 1, alt: false }); drawHand(c, 407, 561, Math.PI + 0.26, 47, "rest", { skin: ton(sk, 0.98), side: 1, line: ton(sk, 0.62) });
  c.restore();
  if (dog < 0.5) yastikOn(c);
  if (dog > 0) gomlekBacak(c, n, gm);
  const x0 = ler(702, 470, ort); yorgan(c, x0, n, o.renk || "#8a1f2a", o.motif);
  // sol kol: omuzdan yorganın üstüne; yorganı çekerken kenarını kavrar, sonra gevşeyip karnının önüne düşer
  if (dog < 0.12) {
    const cek = o.cek || 0, sx = 442, sy = 494 - n, wx = ler(ler(560, 574, ort), x0 + 12, cek), wy = ler(540, 500, cek) - n * 0.6, ex = ler(528, (sx + wx) / 2 + 6, cek), ey = ler(497, 520, cek) - n;
    c.globalAlpha *= 1 - dog / 0.12; const om = () => { c.beginPath(); c.moveTo(398, 484); c.bezierCurveTo(398, 468, 414, sirt(452, n) + 6, 450, sirt(452, n) + 6); c.lineTo(x0 - 10, sirt(x0 - 10, n) + 5); c.lineTo(x0 - 16, 590); c.lineTo(410, 590); c.closePath(); };
    const kg = c.createLinearGradient(0, 466, 0, 566); kg.addColorStop(0, ton(gm, 1.04)); kg.addColorStop(0.45, gm); kg.addColorStop(1, ton(gm, 0.74));
    kol(c, [sx, sy, ex, ey, wx, wy], [27, 20, 15], { fill: kg, line: ton(gm, 0.66), lw: 1.2, fuse: om, fuseR: 1.16, alt: false, trim: ton(gm, 0.84), hand: { skin: sk, len: 46, pose: cek > 0.5 ? "fist" : "rest", side: -1 } });
  }
  c.restore();
}
// Uzanırken bacaklar yerinde durur, yalnız gövde iner
function gomlekBacak(c, n, gm) { c.save(); c.beginPath(); c.rect(590, 400, 320, 210); c.clip(); gomlek(c, n, gm); c.restore(); }
