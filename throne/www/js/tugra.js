// tugra.js (2.71): padişah tuğrası. Üç tuğ ve zülfeleri, iç içe iki beyze, sağa uzanan kollar, altta istifli yazı (el-muzaffer dâimâ); istenirse beyzelerin içi tezhiple dolar.
// Kalem izi eğri boyunca kalınlaşıp incelir. Ölçü: birim boyda eni 330, yüksekliği 190; başlangıç noktası yazının (serenin) ortası.
import { oval } from "./mimari.js";
import { hat } from "./hat.js";
const TAU = Math.PI * 2;
// B: [[x, y], [a, b, c, d, x, y] …] kübik parçalar; en(u): u boyunca kalem eni
function noktalar(B, n = 26) { const L = []; let [x, y] = B[0]; for (const [a, b, d, e, p, q] of B.slice(1)) { for (let i = L.length ? 1 : 0; i <= n; i++) { const t = i / n, s = 1 - t; L.push([s * s * s * x + 3 * s * s * t * a + 3 * s * t * t * d + t * t * t * p, s * s * s * y + 3 * s * s * t * b + 3 * s * t * t * e + t * t * t * q]); } x = p; y = q; } return L; }
function kalem(c, r, L, en, ek = 0) { const n = L.length, A = [], B = []; for (let i = 0; i < n; i++) { const p = L[Math.max(0, i - 1)], q = L[Math.min(n - 1, i + 1)], dx = q[0] - p[0], dy = q[1] - p[1], D = Math.hypot(dx, dy) || 1, e = en(i / (n - 1)) / 2 + ek; A.push([L[i][0] - dy / D * e, L[i][1] + dx / D * e]); B.push([L[i][0] + dy / D * e, L[i][1] - dx / D * e]); } c.fillStyle = r; c.beginPath(); A.concat(B.reverse()).forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](x, y)); c.closePath(); c.fill(); }
const dolgun = (a, b) => u => a + (b - a) * Math.sin(Math.min(1, u * 1.06) * Math.PI) ** 0.7;
const DIS = noktalar([[60, -3], [20, 26, -112, 34, -132, -36], [-146, -96, -66, -112, -8, -78], [34, -54, 76, -50, 108, -52], [146, -54, 176, -34, 190, 6]]), IC = noktalar([[54, -14], [16, 10, -78, 12, -90, -36], [-98, -76, -46, -84, -6, -60], [30, -40, 66, -34, 94, -35], [126, -36, 150, -20, 160, 12]]);
const TUG = [[0, -152], [21, -161], [42, -152]].map(([x, y]) => noktalar([[x + 6, -16], [x + 5, -60, x + 3, -110, x, y]])), ZULFE = [[0, -152], [21, -161], [42, -152]].map(([x, y]) => noktalar([[x - 1, y + 3], [x + 16, y - 12, x + 25, y + 12, x + 17, y + 38], [x + 10, y + 62, x + 7, y + 74, x + 22, y + 92]]));
const CIZ = [[DIS, dolgun(3, 8.6)], [IC, dolgun(2.6, 7)], ...TUG.map(L => [L, u => 5 + u * 3.4]), ...ZULFE.map(L => [L, u => 6.4 * (1 - u) ** 0.8 + 1])];
function sarmal(c, x, y, r, d, a0, al) {      // ince altın dal, ucunda ve kıvrımında küçük çiçekler
  c.strokeStyle = al; c.lineWidth = 1.1; c.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40, a = a0 + d * u * TAU * 1.5, q = r * (1 - u * 0.86); c[i ? "lineTo" : "moveTo"](x + Math.cos(a) * q, y + Math.sin(a) * q); } c.stroke();
  for (let i = 0; i < 7; i++) { const u = i / 7, a = a0 + d * u * TAU * 1.5, q = r * (1 - u * 0.86), X = x + Math.cos(a) * q, Y = y + Math.sin(a) * q; if (i % 2) for (let k = 0; k < 5; k++) oval(c, i % 4 === 1 ? "#a8242e" : "#2d5fa8", X + Math.cos(k / 5 * TAU) * 1.9, Y + Math.sin(k / 5 * TAU) * 1.9, 1.35, 1.35); else oval(c, al, X + 2 * d, Y - 2, 2.6, 1.2, a); }
  oval(c, "#a8242e", x, y, 2.3, 2.3); oval(c, "#ffe9b0", x, y, 1, 1);
}
const yolu = (c, L) => { c.beginPath(); L.forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](x, y)); c.closePath(); };
export function tugra(c, x, y, s, o = {}) {
  const r = o.renk || "#1f3f86", al = o.altin || "#b98a2c"; c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = c.lineCap = "round";
  if (o.tezhip !== false) {
    c.save(); yolu(c, DIS.slice(0, 70)); c.clip(); c.fillStyle = "rgba(236,206,130,.4)"; c.fillRect(-150, -120, 230, 160); for (const [a, b, q, d, z] of [[-112, -62, 14, 1, 0.4], [-116, -22, 14, -1, 2], [-94, 8, 11, 1, 4], [-60, 14, 9, -1, 1], [-72, -88, 12, -1, 3], [-30, -80, 9, 1, 5]]) sarmal(c, a, b, q, d, z, al); c.restore();
    c.save(); yolu(c, IC.slice(0, 66)); c.clip(); c.fillStyle = "rgba(46,86,160,.16)"; c.fillRect(-150, -120, 230, 160); for (const [a, b, q, d, z] of [[-62, -44, 19, 1, 0], [-28, -30, 15, -1, 2], [-58, -10, 14, -1, 4], [-26, -4, 9, 1, 1], [8, -26, 12, 1, 3]]) sarmal(c, a, b, q, d, z, al); c.restore();
    for (const q of TUG) { const [X, Y] = q[q.length - 1]; for (let i = -2; i <= 2; i++) { c.strokeStyle = al; c.lineWidth = 0.9; c.beginPath(); c.moveTo(X + i * 3.4, Y - 5 + Math.abs(i) * 1.6); c.lineTo(X + i * 4.6, Y - 15 + Math.abs(i) * 4); c.stroke(); } oval(c, "#a8242e", X, Y - 18, 1.8, 1.8); }
  }
  for (const [L, en] of CIZ) kalem(c, al, L, en, 1.15); for (const [L, en] of CIZ) kalem(c, r, L, en);
  hat(c, "muzaffer", 28, -8, 98, 34, al); c.save(); c.translate(-0.8, -0.8); hat(c, "muzaffer", 28, -8, 98, 34, r); c.restore(); kalem(c, r, noktalar([[74, 6], [44, 13, 6, 14, -30, 4]]), dolgun(2, 5)); for (const [a, b] of [[74, -30], [80, -24], [-14, -20]]) oval(c, r, a, b, 2.4, 2.4, 0.6);
  c.restore();
}
