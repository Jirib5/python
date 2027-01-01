// Ata binmiş insan, yandan (2.71). Ölçüler yetişkin insanınki: uyluk ve baldır gerçek boyunda, diz eyerin önünde, çizme üzengide, ayak atın karnı hizasında.
// Kaftanın eteği uyluğu örtüp dizin altına iner, arkası sağrıya yayılır; kol omuzdan gövdeyle tek parçadır (insan.js) ve dizgini tutar.
// Duran, yürüyen (flat.js) ve koşan (anim.js) at aynı biniciyi taşır. (0,0) eyerin oturağı, birim atın boyu (s).
import { drawFace } from "./face.js";
import { drawSarik } from "./sarik.js";
import { baslikCiz, baslikArkasi, drawBork, VEZIR } from "./basliklar.js";
import { basCiz, basPx, YAKIN } from "./basciz.js";
import { kafa } from "./sehzadeciz.js";
import { kumasDeseni } from "./kumasdesen.js";
import { kol, dirsek, kumas } from "./insan.js";
import { alevGur } from "./mimari.js";
import { halkBaslik, biyikCiz } from "./halk.js";
import { RANK, shadeHex } from "./life.js";

const TAU = Math.PI * 2;
const E = (c, f, x, y, rx, ry, q = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), q, 0, TAU); c.fill(); };
export const EL = [0.2, -0.118];   // dizgini tutan elin yeri: dizgin buraya gelir
const hex6 = h => typeof h === "string" && /^#[0-9a-f]{6}$/i.test(h);

// Elde tutulan meşale: sap avuçtan geçer, ucunda sarılı bez ve alev (x, y: elin yeri)
export function elMesalesi(ctx, x, y, s, t, ten) {
  const ex = x + s * 0.045, ey = y - s * 0.27, f = 1 + 0.18 * Math.sin(t * 17) + 0.08 * Math.sin(t * 29);
  ctx.lineCap = "round"; ctx.strokeStyle = "#4a2c14"; ctx.lineWidth = s * 0.03; ctx.beginPath(); ctx.moveTo(x - s * 0.025, y + s * 0.13); ctx.lineTo(ex, ey); ctx.stroke();
  ctx.strokeStyle = "#8a6a3a"; ctx.lineWidth = s * 0.045; ctx.beginPath(); ctx.moveTo(ex - s * 0.008, ey + s * 0.045); ctx.lineTo(ex, ey); ctx.stroke();
  const g = ctx.createRadialGradient(ex, ey - s * 0.06, 1, ex, ey - s * 0.06, s * 0.8 * f); g.addColorStop(0, "rgba(255,176,84,.3)"); g.addColorStop(1, "rgba(255,176,84,0)"); ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = g; ctx.fillRect(ex - s, ey - s, s * 2, s * 2); ctx.restore();
  alevGur(ctx, ex, ey + s * 0.012, s * 0.03, s * 0.27 * f, t, { n: 3, egim: -0.3, kalin: 2.3 });
  E(ctx, ten, x, y, s * 0.032, s * 0.03);
  ctx.strokeStyle = ten; ctx.lineWidth = s * 0.016; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x - s * 0.024, y - s * (0.014 - i * 0.014)); ctx.lineTo(x + s * 0.024, y - s * (0.018 - i * 0.014)); ctx.stroke(); }
}
// r: { robe, trim, inner, skin, beard, beardLen, hat, rank, head: "sipahi"|"bork", cape, lance, mesale, mektup, uzat: 0 eli koynunda … 1 katlı kâğıdı ileri uzatmış, toz: yoldan tozlanmış, kilic, … }  ·  o: { t, k ışık, kos: dörtnal (0…1), ph: adım }
export function biniciCiz(c, s, r, o = {}) {
  const k = o.k ?? 1, t = o.t || 0, kos = o.kos || 0, ph = o.ph ?? t * 2, S = (h, q = 1) => shadeHex(hex6(h) ? h : "#5a3a2a", k * q), robe0 = r.robe || "#5a3a2a", robe = S(robe0), cizgi = S(robe0, 0.5), ten = r.skin || "#d9a882", skin = S(ten), trim = S(r.trim || "#e3c06a"), iri = s > 60;
  const lw = Math.max(0.7, s * 0.0052), M = (x, y) => c.moveTo(x * s, y * s), L = (x, y) => c.lineTo(x * s, y * s), Q = (a, b, x, y) => c.quadraticCurveTo(a * s, b * s, x * s, y * s), B = (a, b, d, e, x, y) => c.bezierCurveTo(a * s, b * s, d * s, e * s, x * s, y * s);
  const dol = (f, st = cizgi) => { if (st && s > 26) { c.strokeStyle = st; c.lineWidth = lw * 1.8; c.stroke(); } c.fillStyle = f; c.fill(); };
  c.save(); c.lineJoin = c.lineCap = "round";
  const w1 = Math.sin(ph) * 0.026 * (0.2 + kos), w2 = Math.sin(ph * 1.2 + 1) * 0.034 * (0.2 + kos), kumasi = kumas(c, robe, -s * 0.16, s * 0.2);
  // üstlük: koşarken arkaya açılır, dururken sırttan sağrıya iner
  if (r.cape || (r.cape !== false && kos > 0.5 && !r.lance && ((r.seed || 0) * 7 + robe0.length + (parseInt(robe0.slice(1, 3), 16) || 0)) % 2 < 1)) {
    const ur = r.cape || robe0, ucX = -0.17 - 0.29 * kos, ucY = 0.13 - 0.23 * kos;
    c.beginPath(); M(0.004, -0.352); B(-0.09 - 0.07 * kos, -0.34 + w1, -0.13 - 0.18 * kos, -0.22 + w1, ucX - 0.015, ucY - 0.035 + w2); Q(ucX + 0.012, ucY + 0.022 + w2, ucX + 0.07, ucY + 0.045 + w2 * 0.7); Q(-0.15 - 0.06 * kos, 0.07 - 0.1 * kos + w1, -0.075, 0.07); L(-0.06, -0.12); c.closePath(); dol(S(ur, 0.78), S(ur, 0.42));
    if (iri) { c.strokeStyle = S(ur, 0.55); c.lineWidth = lw; for (const [a, b] of [[0.2, 0.25], [0.5, 0.55], [0.8, 0.9]]) { c.beginPath(); M(-0.03 - a * 0.03, -0.3 + a * 0.08); Q(-0.1 - 0.09 * kos - a * 0.01, -0.19 + b * 0.1 + w1, ucX + 0.012 + a * 0.05, ucY + 0.004 + b * 0.034 + w2); c.stroke(); } }
  }
  // uzak kol: meşaleyi taşır ya da dizginin öteki ucunu tutar
  const LU = 0.158 * s, LF = 0.148 * s, uzR = S(robe0, 0.72);
  if (r.mesale) { const a = [0.045 * s, -0.295 * s], hd = [0.25 * s, -0.37 * s]; kol(c, [...a, ...dirsek(...a, ...hd, LU, LF, 0)], [s * 0.038, s * 0.03, s * 0.027], { fill: uzR, line: S(robe0, 0.42), lw, shade: false }); elMesalesi(c, hd[0] + s * 0.012, hd[1] - s * 0.03, s, t, skin); }
  else { const a = [0.045 * s, -0.295 * s], hd = [(EL[0] + 0.026) * s, (EL[1] - 0.016) * s]; kol(c, [...a, ...dirsek(...a, ...hd, LU, LF, 0)], [s * 0.038, s * 0.03, s * 0.026], { fill: uzR, line: S(robe0, 0.42), lw, shade: false, hand: { skin: S(ten, 0.84), len: s * 0.086, pose: "fist", side: 1, simple: !iri } }); }
  // gövde: sırt dik, göğüs dolgun, karın düz, bel ince
  const govde = () => { c.beginPath(); M(-0.08, -0.03); B(-0.092, -0.12, -0.098, -0.21, -0.07, -0.29); Q(-0.052, -0.338, 0.0, -0.352); L(0.046, -0.35); Q(0.082, -0.33, 0.09, -0.272); B(0.094, -0.2, 0.076, -0.13, 0.074, -0.07); L(0.078, -0.02); c.closePath(); };
  govde(); dol(kumasi);
  if (r.des && r.des !== "yok" && s >= 90) { c.save(); govde(); c.clip(); kumasDeseni(c, r.des, [-s * 0.1, -s * 0.36, s * 0.1, s * 0.0], s * 0.08, s * 0.036, r.trim); c.restore(); }
  // önü: iç entari ve şerit
  if (s > 30) { c.save(); govde(); c.clip(); c.fillStyle = S(r.inner || "#efe3c8"); c.beginPath(); M(0.042, -0.355); Q(0.074, -0.23, 0.056, -0.05); L(0.12, -0.05); L(0.12, -0.355); c.closePath(); c.fill(); c.restore(); c.strokeStyle = trim; c.lineWidth = Math.max(0.8, s * 0.0105); c.beginPath(); M(0.042, -0.352); Q(0.073, -0.23, 0.056, -0.06); c.stroke(); }
  // eteğin arkası: bacağın gerisinden sağrıya dökülür, koşarken savrulur
  const e1 = -0.16 - 0.1 * kos, e2 = 0.185 - 0.075 * kos + w2 * 0.6, kiv = (P, w = lw, a = 0.62) => { c.strokeStyle = cizgi; c.globalAlpha *= a; c.lineWidth = w; for (const [x0, y0, x1, y1, x2, y2] of P) { c.beginPath(); M(x0, y0); Q(x1, y1, x2, y2); c.stroke(); } c.globalAlpha /= a; };
  const arka = () => { c.beginPath(); M(0.06, -0.08); L(0.1, 0.09); Q(0.088, 0.16, 0.076, 0.2); B(0.03, 0.212, -0.05, 0.214, e1 + 0.06, e2 + 0.022); Q(e1, e2 + 0.006, e1 - 0.004, e2 - 0.04); B(e1 + 0.004, 0.05, -0.1, 0.0, -0.088, -0.09); c.closePath(); };
  arka(); dol(kumasi); c.save(); arka(); c.clip(); { const g = c.createLinearGradient(0, -s * 0.02, 0, s * 0.2); g.addColorStop(0, "rgba(20,8,14,.34)"); g.addColorStop(0.6, "rgba(20,8,14,.16)"); g.addColorStop(1, "rgba(20,8,14,.26)"); c.fillStyle = g; c.fillRect(-s * 0.4, -s * 0.1, s * 0.6, s * 0.36); if (s > 34) { kiv([[0.03, 0.08, 0.06, 0.12, 0.045, 0.21], [-0.02, 0.07, 0.0, 0.13, -0.03, 0.21], [-0.06, 0.04, -0.06, 0.12, e1 + 0.09, e2 + 0.03]]); c.strokeStyle = trim; c.lineWidth = Math.max(0.9, s * 0.012); c.beginPath(); M(0.078, 0.192); B(0.03, 0.204, -0.05, 0.206, e1 + 0.06, e2 + 0.014); Q(e1 + 0.006, e2, e1 + 0.003, e2 - 0.04); c.stroke(); } } c.restore();
  // baldır: diz altında şalvar, sonra çizme; topuk aşağıda, burun ileride, taban üzengide
  const cz = S(r.shoe || "#6a2a1a"), czK = S(r.shoe || "#6a2a1a", 0.52), sv0 = r.salvar || "#a8987a", sv = S(sv0, 0.92);
  c.beginPath(); M(0.226, 0.092); B(0.234, 0.13, 0.216, 0.165, 0.2, 0.2); L(0.12, 0.19); B(0.108, 0.15, 0.122, 0.12, 0.14, 0.085); c.closePath(); dol(sv, S(sv0, 0.5));
  c.beginPath(); M(0.207, 0.162); B(0.203, 0.215, 0.176, 0.262, 0.171, 0.306); Q(0.178, 0.322, 0.212, 0.329); Q(0.27, 0.338, 0.276, 0.352); Q(0.272, 0.364, 0.236, 0.363); L(0.152, 0.359); Q(0.148, 0.372, 0.128, 0.372); L(0.108, 0.37); Q(0.1, 0.346, 0.116, 0.312); B(0.11, 0.262, 0.098, 0.214, 0.114, 0.154); Q(0.16, 0.176, 0.207, 0.162); c.closePath(); dol(cz, czK);
  if (iri) { c.strokeStyle = S(r.trim || "#d8b050", 0.9); c.lineWidth = Math.max(0.8, s * 0.008); c.beginPath(); M(0.114, 0.162); Q(0.16, 0.184, 0.206, 0.17); c.stroke(); c.strokeStyle = "rgba(255,235,210,.22)"; c.lineWidth = s * 0.011; c.beginPath(); M(0.184, 0.2); Q(0.16, 0.255, 0.158, 0.302); c.stroke(); c.strokeStyle = czK; c.lineWidth = lw * 0.8; c.beginPath(); M(0.118, 0.316); Q(0.142, 0.306, 0.168, 0.31); c.stroke(); }
  // üzengi: kayışı bacağın önünden iner, geniş tabanı ayağın altında
  c.strokeStyle = S("#3a2414"); c.lineWidth = Math.max(0.8, s * 0.009); c.beginPath(); M(0.176, 0.15); L(0.206, 0.3); c.stroke(); c.strokeStyle = S(r.gold ? "#e8c050" : "#b9bcc2"); c.lineWidth = Math.max(0.9, s * 0.0095); c.beginPath(); M(0.182, 0.366); Q(0.186, 0.32, 0.207, 0.3); Q(0.232, 0.32, 0.24, 0.368); c.stroke(); c.lineWidth = Math.max(1.1, s * 0.014); c.beginPath(); M(0.172, 0.37); L(0.25, 0.372); c.stroke();
  // uyluk: kaftanın önü bacağın üstünden dize iner; bacağın biçimi etekten okunur
  const uy = () => { c.beginPath(); M(0.074, -0.09); B(0.106, -0.07, 0.176, -0.022, 0.215, 0.036); B(0.243, 0.07, 0.245, 0.112, 0.222, 0.15); Q(0.18, 0.166, 0.138, 0.146); B(0.09, 0.128, 0.02, 0.124, -0.042, 0.088); B(-0.086, 0.058, -0.096, -0.02, -0.088, -0.09); c.closePath(); };
  uy(); dol(kumasi);
  if (r.des && r.des !== "yok" && s >= 90) { c.save(); uy(); c.clip(); kumasDeseni(c, r.des, [-s * 0.1, -s * 0.06, s * 0.24, s * 0.16], s * 0.08, s * 0.036, r.trim); c.restore(); }
  if (s > 34) { c.save(); uy(); c.clip(); const g = c.createLinearGradient(s * 0.13, -s * 0.05, s * 0.06, s * 0.15); g.addColorStop(0, "rgba(255,240,214,.16)"); g.addColorStop(0.42, "rgba(255,240,214,0)"); g.addColorStop(1, "rgba(20,8,14,.32)"); c.fillStyle = g; c.fillRect(-s * 0.3, -s * 0.12, s * 0.6, s * 0.34);
    kiv([[0.05, -0.06, 0.14, 0.0, 0.196, 0.092], [0.01, -0.05, 0.08, 0.03, 0.162, 0.118], [-0.04, -0.04, 0.0, 0.05, 0.07, 0.112]]); kiv([[0.2, 0.046, 0.214, 0.084, 0.196, 0.13], [0.18, 0.034, 0.19, 0.08, 0.166, 0.12]], lw * 0.8, 0.42);
    c.strokeStyle = trim; c.lineWidth = Math.max(0.9, s * 0.0125); c.beginPath(); M(0.226, 0.141); Q(0.182, 0.158, 0.142, 0.139); c.stroke(); c.restore(); }
  // kuşak ve kemer tokası
  c.strokeStyle = S(r.sash || r.trim || "#e3c06a", r.sash ? 1 : 0.92); c.lineWidth = s * 0.04; c.lineCap = "butt"; c.beginPath(); M(-0.091, -0.088); Q(0, -0.07, 0.08, -0.092); c.stroke(); if (iri) { c.strokeStyle = S(r.sash || r.trim || "#e3c06a", 0.6); c.lineWidth = lw * 0.8; for (const d of [-0.009, 0.006]) { c.beginPath(); M(-0.091, -0.088 + d); Q(0, -0.07 + d, 0.08, -0.092 + d); c.stroke(); } } c.lineCap = "round";
  // belde kılıç: kını bacağın gerisinden aşağı iner
  if (r.kilic || r.head === "sipahi") { c.strokeStyle = S("#2a1a14"); c.lineWidth = s * 0.024; c.beginPath(); M(0.03, -0.07); Q(-0.1, 0.06, -0.24, 0.18); c.stroke(); c.strokeStyle = S("#d8b050"); c.beginPath(); M(-0.215, 0.16); L(-0.24, 0.18); c.stroke(); c.lineWidth = s * 0.013; c.beginPath(); M(0.055, -0.135); Q(0.085, -0.12, 0.034, -0.072); M(0.004, -0.076); L(0.056, -0.05); c.stroke(); }
  // yakın kol: omuzdan dirseğe, dirsekten dizgine; gövdeyle tek parça
  const uz = r.uzat == null ? -1 : Math.max(0, Math.min(1, r.uzat)), [ex, ey] = r.savur != null ? [0.1 + 0.2 * r.savur, -0.58 + 0.36 * r.savur] : uz < 0 ? EL : [0.075 + 0.215 * uz, -0.235 - 0.045 * uz], om = [-0.002 * s, -0.302 * s], fill = kumasi;
  if (r.toz) for (const p of [arka, uy, govde]) { c.save(); p(); c.clip(); const g = c.createLinearGradient(0, -s * 0.32, 0, s * 0.2); g.addColorStop(0, "rgba(208,184,142,.12)"); g.addColorStop(0.5, "rgba(208,184,142,.26)"); g.addColorStop(1, "rgba(208,184,142,.66)"); c.fillStyle = g; c.fillRect(-s * 0.4, -s * 0.38, s * 0.7, s * 0.64); if (iri) { c.fillStyle = "rgba(222,200,160,.5)"; for (let i = 0; i < 26; i++) { const u = Math.sin(i * 12.9) * 43758.5, v = Math.sin(i * 78.2) * 12345.6; c.fillRect((-0.24 + (u - Math.floor(u)) * 0.48) * s, (-0.32 + (v - Math.floor(v)) * 0.52) * s, s * 0.009, s * 0.006); } } c.restore(); }
  const kolu = () => kol(c, [...om, ...dirsek(...om, ex * s - s * 0.01, ey * s, LU, LF, 0)], [s * 0.044, s * 0.034, s * 0.029], { fill, line: cizgi, lw, trim: s > 40 ? trim : null, fuse: govde, shade: s > 40, yen: r.yaka === "kol" && r.yen ? S(r.yen) : null, des: r.des && r.des !== "yok" && s >= 110 ? r.des : null, desR: r.trim, hand: { skin, len: s * 0.09, pose: "fist", side: 1, simple: !iri } });
  // mızrak: dik, elin içinden geçer; ucunda flama
  if (r.lance) { c.strokeStyle = S("#6b4a2a"); c.lineWidth = Math.max(1, s * 0.018); c.beginPath(); M(ex - 0.035, ey + 0.42); L(ex + 0.085, ey - 0.8); c.stroke(); c.fillStyle = S("#c9ccd2"); c.beginPath(); M(ex + 0.07, ey - 0.79); L(ex + 0.094, ey - 0.89); L(ex + 0.1, ey - 0.79); c.closePath(); c.fill(); c.fillStyle = S("#a8122a"); c.beginPath(); M(ex + 0.082, ey - 0.77); Q(ex - 0.02, ey - 0.76 + w1, ex - 0.13, ey - 0.7 + w2); Q(ex - 0.03, ey - 0.68 + w1, ex + 0.07, ey - 0.66); c.closePath(); c.fill(); }
  if (r.mektup || uz > 0.08) {   // üçe katlanmış, uzun kâğıt: ortasında ipek bağı ve mührü; bir ucu avucun içinde
    const q = uz < 0 ? 1 : Math.min(1, (uz - 0.08) * 4); c.save(); c.translate((ex + 0.012) * s, (ey - 0.012) * s); c.rotate((uz < 0 ? -0.62 : -0.3) + Math.sin(ph) * 0.03); c.lineWidth = Math.max(0.8, s * 0.005); const u = s * 0.15 * q, h = s * 0.062; c.fillStyle = S("#d9c79c"); c.fillRect(-s * 0.02, -h * 0.5 + h * 0.2, u, h); c.fillStyle = S("#f6ecd2", 1.02); c.strokeStyle = "#8a7244"; c.fillRect(-s * 0.02, -h * 0.5, u, h); c.strokeRect(-s * 0.02, -h * 0.5, u, h);
    c.beginPath(); c.moveTo(-s * 0.02, -h * 0.17); c.lineTo(u - s * 0.02, -h * 0.17); c.stroke(); if (q > 0.8) { c.strokeStyle = "#a8242e"; c.lineWidth = Math.max(0.9, s * 0.008); c.beginPath(); c.moveTo(s * 0.062, -h * 0.5); c.lineTo(s * 0.062, h * 0.5); c.stroke(); E(c, "#b0222e", s * 0.062, 0, s * 0.015, s * 0.015); } c.restore(); }
  if (r.elde) { c.save(); c.translate(ex * s, ey * s); r.elde(c, s); c.restore(); }   // savur 0…1: kol havadan öne iner · elde(c, s): elin tuttuğu
  kolu();
  // boyun, baş, başlık: ayaktaki insanlarla aynı ölçüde
  const hx = 0.044 * s, hy = -0.452 * s, hr = s * 0.071, hat = r.hat || (r.head === "sipahi" ? "migfer" : r.head === "bork" ? "bork" : "sarik"), bo = { cap: r.hatColor, en: r.yuz ? r.yuz.g : 1, ry: hr * 1.13, plume: r.plume, t };
  c.beginPath(); M(0.006, -0.345); L(0.014, -0.41); L(0.078, -0.41); L(0.076, -0.342); Q(0.042, -0.328, 0.006, -0.345); c.fillStyle = S(ten, 0.84); c.fill();
  baslikArkasi(c, hat, hx, hy, hr, bo); const sakal = r.beard === null ? null : r.beard || "#3a2414";
  if (!(k > 0.97 && basPx(c, hr) >= YAKIN && basCiz(c, hx, hy, hr, { ...r, hat, skin: ten, beardLen: r.beardLen ?? 0.8, beard: sakal }, 0.3, { t, sd: r.seed || 0 }))) {
    if (r.yuz) { E(c, S(ten, 0.9), hx - hr * r.yuz.g * 0.9, hy + hr * 0.08, hr * 0.15, hr * 0.24); kafa(c, hx, hy, hr, hr * 1.13 * r.yuz.y, r.yuz); c.fillStyle = skin; c.fill(); } else { E(c, S(ten, 0.88), hx - hr * 0.72, hy + hr * 0.1, hr * 0.2, hr * 0.26); E(c, skin, hx, hy, hr, hr * 1.13); }
    drawFace(c, { eye: r.eye, ks: r.ks, gz: r.gz, yuz: r.yuz, dd: r.dd, cil: r.cil, al: r.al, yara: r.yara, fx: hx, hc: hy, s: s * 0.99, hr, ry: hr * 1.13, ex: s * 0.028, skin, beard: sakal && S(sakal), beardLen: r.beardLen ?? 0.8, brow: r.brow, t, sd: r.seed || 0, detail: iri }); if (r.biyik && !sakal && iri) biyikCiz(c, s * 0.99, S(r.biyik), hx + s * 0.025, hy);
  }
  if (r.rank === "vezir" || VEZIR[hat]) baslikCiz(c, VEZIR[hat] ? hat : "kallavi", hx, hy, hr, bo);
  else if (hat === "bork") drawBork(c, hx, hy, hr, { plume: r.plume, en: bo.en });
  else if (hat === "kalpak" || hat === "dolama" || hat === "keceli") halkBaslik(c, hat, hx, hy, hr, { hatColor: r.hatColor });
  else if (hat !== "sarik" && hat !== "kavuk" && baslikCiz(c, hat, hx, hy, hr, bo)) { /* külah, takke, miğfer, frenk… */ }
  else { const K = RANK[r.rank] || { w: 1, h: 0.95 }; drawSarik(c, hx, hy, hr, { cap: r.hatColor || K.cap || "#a8452f", w: K.w, h: K.h, en: bo.en, ...(r.sr || null), plume: r.plume ? "#fbf7ee" : K.plume, t, ry: hr * 1.13 }); }
  if (r.basta) { c.save(); c.translate(hx, hy); r.basta(c, hr); c.restore(); }   // başın üstüne çizilen (kukuleta, maske)
  c.restore();
}

// Osmanlı eyeri, yandan: önde ve arkada yüksek kaşı, altında sırma kenarlı şabrak, yanında tablası. (0,0) oturağın dibi; binici yoksa üzengi boşta sallanır
export function eyerCiz(c, s, e, o = {}) {
  const f = o.renk || (h => h), koy = q => f(shadeHex(e.col, q)), M = (x, y) => c.moveTo(x * s, y * s), Q = (a, b, x, y) => c.quadraticCurveTo(a * s, b * s, x * s, y * s), B = (a, b, d, g, x, y) => c.bezierCurveTo(a * s, b * s, d * s, g * s, x * s, y * s), lw = Math.max(0.8, s * 0.006), sal = o.sal || 0;
  c.save(); c.lineJoin = c.lineCap = "round";
  // kolan karnı sarar
  c.strokeStyle = f("#4a2e18"); c.lineWidth = Math.max(1, s * 0.022); c.beginPath(); M(0.03, 0.1); Q(0.04, 0.24, 0.035, o.karin || 0.37); c.stroke();
  // şabrak
  const al = e.gold ? 0.21 : 0.165; c.beginPath(); M(-0.215, -0.018); Q(-0.03, 0.022, 0.15, -0.022); B(0.168, 0.05, 0.166, al - 0.05, 0.15, al); Q(-0.03, al + 0.028, -0.225, al - 0.004); B(-0.246, al - 0.07, -0.236, 0.05, -0.215, -0.018); c.closePath(); c.fillStyle = koy(0.78); c.fill(); c.strokeStyle = f(e.trim); c.lineWidth = Math.max(1, s * 0.013); c.stroke();
  if (s > 60) { c.strokeStyle = f(shadeHex(e.trim, 0.8)); c.lineWidth = lw * 0.8; c.beginPath(); M(-0.196, 0.02); Q(-0.21, 0.08, -0.198, al - 0.032); Q(-0.03, al - 0.004, 0.128, al - 0.03); Q(0.142, 0.07, 0.132, 0.02); c.stroke(); if (e.gold) for (const [x, y] of [[-0.17, al - 0.056], [0.108, al - 0.056]]) { c.fillStyle = f(e.trim); c.beginPath(); c.arc(x * s, y * s, s * 0.013, 0, TAU); c.fill(); } }
  // tabla
  c.beginPath(); M(-0.1, -0.004); Q(0.0, 0.02, 0.09, -0.006); B(0.104, 0.04, 0.1, 0.09, 0.072, 0.118); Q(0.0, 0.136, -0.07, 0.112); B(-0.106, 0.08, -0.108, 0.04, -0.1, -0.004); c.closePath(); c.fillStyle = koy(1); c.fill(); c.strokeStyle = koy(0.5); c.lineWidth = lw; c.stroke();
  // oturak: ön kaş dik ve topuzlu, arka kaş geriye yatık
  c.beginPath(); M(-0.168, -0.078); Q(-0.178, -0.02, -0.142, 0.008); Q(-0.02, 0.03, 0.112, 0.004); Q(0.138, -0.03, 0.142, -0.088); Q(0.12, -0.1, 0.108, -0.082); Q(0.1, -0.036, 0.05, -0.022); Q(-0.04, -0.004, -0.108, -0.034); Q(-0.13, -0.05, -0.138, -0.084); Q(-0.156, -0.096, -0.168, -0.078); c.closePath(); c.fillStyle = koy(1.12); c.fill(); c.strokeStyle = f(e.trim); c.lineWidth = Math.max(1, s * 0.009); c.stroke(); c.fillStyle = f(e.trim); c.beginPath(); c.arc(0.126 * s, -0.096 * s, s * 0.015, 0, TAU); c.fill();
  if (!o.binili) { const x = 0.02 + sal; c.strokeStyle = f("#3a2a1a"); c.lineWidth = Math.max(1, s * 0.012); c.beginPath(); M(0.014, 0.06); c.lineTo(x * s, 0.235 * s); c.stroke(); c.strokeStyle = f(e.gold ? "#f0cf6a" : "#9aa0a8"); c.lineWidth = Math.max(1, s * 0.01); c.beginPath(); M(x - 0.03, 0.3); Q(x - 0.03, 0.25, x, 0.235); Q(x + 0.03, 0.25, x + 0.03, 0.3); c.stroke(); c.lineWidth = Math.max(1.2, s * 0.015); c.beginPath(); M(x - 0.037, 0.3); c.lineTo((x + 0.037) * s, 0.3 * s); c.stroke(); }
  c.restore();
}

// Binilen atın sade takımı: eyersiz, yularsız ata kimse binmez
export const SADE_TAKIM = { eyer: { col: "#6a2a1e", trim: "#c09a50" }, yular: { col: "#4a2616", metal: "#b89c60" } };
