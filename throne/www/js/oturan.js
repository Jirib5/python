// Oturan insan (2.71): minderde bağdaş kurmuş, diz çökmüş ya da bir dizini dikmiş. Oranlar yetişkin insanınki: gövde iki buçuk baş boyu, bel ince,
// omuz kalçadan geniş; bacaklar etekten seçilir (diz, baldır, mest). Kollar omuzdan gövdeyle tek parça iner (insan.js).
// o.dir: -1 sola, 1 sağa döner (gövde de döner), 0 karşıya bakar · o.pose: "lap" (eller kucakta), "talk" (bir el göğüs hizasında, ağır ağır),
// "read" (eller önündeki rahleye/işe uzanır), "sew" (elinde kasnak) · o.oturus: "bagdas" | "diz" | "dik" · o.el: "diz" | "kavus" | "kusak" | "tesbih" | "sakal"
// o.tut: [[x, y], [x, y], solEl, sağEl]: iki elin gideceği yer (s birimi; (0, 0) oturduğu yerin ortası) (o.agzina: sağ el yüzün önünde) · o.hat: sarik | yasmak … · o.big: iri kavuk · o.kal: SAHNE.bos olsa da çizilir
import { ortuArka, ortuGerdan, basortuFront } from "./basortu.js";
import { kol, kumas, dirsek } from "./insan.js";
import { drawFace } from "./face.js";
import { basCiz, basPx, YAKIN } from "./basciz.js";
import { baslikArkasi, VEZIR } from "./basliklar.js";
import { baslik, shadeHex as dk, RANK, SAHNE } from "./life.js";
import { drawSarik } from "./sarik.js";
import { kafa, figurYaka, kemer } from "./sehzadeciz.js";
import { kumasDeseni } from "./kumasdesen.js";

const TAU = Math.PI * 2;
const E = (c, f, x, y, rx, ry, q = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), q, 0, TAU); c.fill(); };
const kar = n => { const v = Math.sin(n * 91.7 + 13.1) * 43758.5453; return v - Math.floor(v); };
const HR = 0.0856, BAS = -0.7, UST = -0.583, OMUZ = -0.507, BEL = -0.262, OR = 0.047, JX = 0.139;   // baş yarıçapı, başın, ensenin, omuz ekleminin, kuşağın yeri; omuz yarıçapı ve açıklığı

// Minder: üstü görünen, köşesi püsküllü
export function minder(c, x, y, s, renk = "#7a1f2b", en = 0.36) {
  const w = s * en, u = y - s * 0.105, m = y - s * 0.052, a = y + s * 0.016, k = dk(renk, 0.55);
  E(c, "rgba(0,0,0,.2)", x, y + s * 0.014, w * 1.1, s * 0.04);
  c.lineJoin = "round"; c.beginPath(); c.moveTo(x - w * 0.88, u + s * 0.01); c.quadraticCurveTo(x, u - s * 0.012, x + w * 0.88, u + s * 0.01); c.bezierCurveTo(x + w * 1.02, u + s * 0.012, x + w * 1.05, a - s * 0.012, x + w * 0.97, a - s * 0.004); c.quadraticCurveTo(x, a + s * 0.016, x - w * 0.97, a - s * 0.004); c.bezierCurveTo(x - w * 1.05, a - s * 0.012, x - w * 1.02, u + s * 0.012, x - w * 0.88, u + s * 0.01); c.closePath();
  c.strokeStyle = k; c.lineWidth = Math.max(1.4, s * 0.012); c.stroke(); c.fillStyle = renk; c.fill(); c.save(); c.clip();
  const g = c.createLinearGradient(0, u, 0, a); g.addColorStop(0, "rgba(255,240,214,.22)"); g.addColorStop(0.44, "rgba(255,240,214,.06)"); g.addColorStop(0.5, "rgba(20,6,10,.1)"); g.addColorStop(1, "rgba(20,6,10,.36)"); c.fillStyle = g; c.fillRect(x - w * 1.1, u - s * 0.02, w * 2.2, s * 0.16); c.restore();
  c.strokeStyle = "rgba(232,194,122,.75)"; c.lineWidth = Math.max(0.8, s * 0.007); c.beginPath(); c.moveTo(x - w * 1.0, m); c.quadraticCurveTo(x, m + s * 0.018, x + w * 1.0, m); c.stroke();
  if (s > 60) for (const q of [-1, 1]) { E(c, "#c9a24a", x + q * w * 1.03, m + s * 0.004, s * 0.011, s * 0.013); c.strokeStyle = "#c9a24a"; c.lineWidth = Math.max(0.8, s * 0.006); for (const d of [-0.008, 0, 0.008]) { c.beginPath(); c.moveTo(x + q * w * 1.03, m + s * 0.01); c.lineTo(x + q * w * 1.035 + d * s, m + s * 0.045); c.stroke(); } }
}

export function seated(ctx, x, y, s, o = {}) {
  if (SAHNE.bos && !o.kal) return;
  const robe = o.robe || "#5a3a2a", t = o.t || 0, skin = o.skin || "#dcaa84", dir = o.dir || 0, line = dk(robe, 0.55), sd = o.seed || 0, h = kar(sd + (o.kim ? o.kim.length : 0));
  const inner = o.inner || "#efe3c8", sash = o.sash || o.trim || "#c9a24a", serit = o.trim || "#c9a24a", pose = o.pose || (o.talk ? "talk" : "lap"), kadin = o.hat === "yasmak", iri = s > 62;
  const nefes = Math.sin(t * 1.4 + sd) * 0.0035, talking = o.say ?? (pose === "talk" && Math.sin(t * 0.9 + sd) > 0);
  ctx.save(); ctx.lineJoin = "round"; ctx.lineCap = "round";
  if (o.cushion !== false) minder(ctx, x, y, s, o.cushion || "#7a1f2b", o.minderEn); else E(ctx, "rgba(0,0,0,.2)", x, y - s * 0.012, s * 0.33, s * 0.034);
  if (o.yalnizMinder || (o.kim && o.kim === SAHNE.kim)) { ctx.restore(); return; }   // yeri hazır, kendisi henüz gelmemiş (duyuru resimleri)
  if (o.cushion !== false) { E(ctx, "rgba(20,6,10,.28)", x, y - s * 0.052, s * 0.31, s * 0.022); y -= s * 0.026; }   // minderin üstünde, ortasında
  ctx.translate(x, y); if (o.gen) ctx.scale(o.gen, 1);   // omuz genişliği (şehzadeler); baş aşağıda kendi ölçüsüne döner
  const otr = o.oturus || (kadin ? "diz" : o.rank === "padisah" || o.big || pose === "read" || pose === "sew" ? "bagdas" : h < 0.58 ? "bagdas" : h < 0.84 || o.rank ? "diz" : "dik");
  // dönüş: gövde baktığı yana çevrilir; uzak yan daralır, göğsün önü o yana kayar
  const q = dir * 0.46, C = Math.cos(q), S = Math.sin(q), P = v => v * s, top = P(UST - nefes), wy = P(BEL), jy = P(OMUZ - nefes), ox = P(0.07) * S, bx = P(0.03) * S, KL = otr === "diz" ? 0.165 : 0.268, on = otr === "diz" ? 0.05 : 0.1;
  const diz = k => P(k * KL * C + on * S), kx = { [-1]: diz(-1), 1: diz(1) }, X = (k, v) => k * P(v) * (0.45 + 0.55 * C), hem = P(-0.026), dy = otr === "diz" ? P(-0.085) : P(-0.104);
  if (otr === "dik") kx[dir || (h > 0.92 ? 1 : -1)] *= 0.62;
  const yarim = k => {   // boyundan dize, sağ ya da sol yarı (k): [başlangıç, eğri parçaları…]
    const Y = [[X(k, 0.05), top]], B = (...v) => Y.push(v), Q = (a, b, c, d) => { const p = Y[Y.length - 1], x0 = p[p.length - 2], y0 = p[p.length - 1]; Y.push([x0 + (a - x0) * 2 / 3, y0 + (b - y0) * 2 / 3, c + (a - c) * 2 / 3, d + (b - d) * 2 / 3, c, d]); };
    B(X(k, 0.082), top + P(0.004), X(k, 0.108), jy - P(OR + 0.002), X(k, JX - 0.002), jy - P(OR - 0.001));   // eğimli omuz
    B(X(k, 0.172), jy - P(0.036), X(k, 0.163), jy + P(0.05), X(k, 0.136), jy + P(0.092));   // omuz başı, koltuk altı
    B(X(k, 0.126), jy + P(0.15), X(k, 0.107), wy - P(0.06), X(k, 0.107), wy);   // göğüsten bele daralır
    const K = kx[k], a = Math.sign(K) || k;
    if (otr === "diz") { B(X(k, 0.108), wy + P(0.03), X(k, 0.122), wy + P(0.05), X(k, 0.13), wy + P(0.078)); B(K - a * P(0.006), wy + P(0.1), K + a * P(0.026), dy - P(0.01), K + a * P(0.028), P(-0.06)); Q(K + a * P(0.028), hem + P(0.004), K - a * P(0.012), hem); }
    else { B(X(k, 0.108), wy + P(0.036), X(k, 0.12), wy + P(0.062), X(k, 0.142), wy + P(0.075)); B(X(k, 0.142) + (K - X(k, 0.142)) * 0.42, wy + P(0.088), K - a * P(0.05), dy - P(0.028), K - a * P(0.004), dy); B(K + a * P(0.026), dy + P(0.022), K + a * P(0.022), hem - P(0.006), K - a * P(0.03), hem - P(0.004)); }
    Q(K * 0.5, hem + P(0.01), 0, hem + P(0.004)); return Y; };
  const SAG = yarim(1), SOL = yarim(-1), uc = (Y, i) => Y[i].slice(-2);
  const sil = () => { ctx.beginPath(); ctx.moveTo(...SAG[0]); for (let i = 1; i < SAG.length; i++) ctx.bezierCurveTo(...SAG[i]); for (let i = SOL.length - 1; i > 0; i--) { const p = SOL[i], q = uc(SOL, i - 1); ctx.bezierCurveTo(p[2], p[3], p[0], p[1], q[0], q[1]); } ctx.closePath(); };
  const fill = kumas(ctx, robe, -P(0.2), P(0.24)), fx = P(0.026) * dir, hr = P(HR), ry = hr * 1.13, hy0 = P(BAS - nefes), lw = Math.max(0.8, s * 0.0062);
  if (kadin) ortuArka(ctx, bx, hy0, hr, ry, { color: o.veil || "#f3ece0", sh: P(0.17) * C, shY: top + P(0.02), drop: P(0.3), sway: Math.sin(t * 1.1 + sd) * P(0.004) });   // örtü sırttan iner
  sil(); ctx.strokeStyle = line; ctx.lineWidth = lw * 2; ctx.stroke(); ctx.fillStyle = fill; ctx.fill();
  ctx.save(); sil(); ctx.clip();
  if (o.des && s >= 110) kumasDeseni(ctx, o.des, [-P(0.32), top + P(0.02), P(0.32), hem], P(0.082), P(0.036), serit, px => Math.abs(px - ox) < P(o.yaka === "dik" ? 0.09 : 0.055));
  // kucak: kaftanın önü kuşaktan aşağı ikiye ayrılır, altından iç entari görünür; dizlerin arasında gerilen kumaş sarkar
  const ac = otr === "diz" ? 0.055 : 0.1, L = -P(ac) + ox * 1.5, R0 = P(ac) + ox * 1.5;
  const onAc = () => { ctx.beginPath(); ctx.moveTo(ox * 0.7 - P(0.026), wy); ctx.bezierCurveTo(ox - P(0.03), wy + P(0.07), L + P(0.03), P(-0.13), L, hem + P(0.012)); ctx.lineTo(R0, hem + P(0.012)); ctx.bezierCurveTo(R0 - P(0.03), P(-0.13), ox + P(0.03), wy + P(0.07), ox * 0.7 + P(0.026), wy); ctx.closePath(); };
  if (!o.arka) { onAc(); ctx.fillStyle = inner; ctx.fill(); ctx.save(); ctx.clip(); if (iri) { ctx.strokeStyle = dk(inner, 0.74); ctx.lineWidth = lw * 0.75; for (const [a, b] of [[-0.17, 0.02], [-0.125, 0.03], [-0.08, 0.026]]) { ctx.beginPath(); ctx.moveTo(L - P(0.02), P(a)); ctx.quadraticCurveTo(ox * 1.3, P(a + b), R0 + P(0.02), P(a)); ctx.stroke(); } } ctx.restore();
    onAc(); ctx.strokeStyle = serit; ctx.lineWidth = Math.max(1, s * 0.0115); ctx.stroke(); }
  // bacakların biçimi: dizden kasığa kıvrım, önde kavuşan baldırlar
  ctx.strokeStyle = dk(robe, 0.7); ctx.lineWidth = lw; for (const k of [-1, 1]) { const K = kx[k], a = Math.sign(K) || k;
    if (otr === "diz") { ctx.beginPath(); ctx.moveTo(K - a * P(0.02), P(-0.045)); ctx.quadraticCurveTo(K * 0.98, dy - P(0.03), K * 0.62, dy - P(0.05)); ctx.stroke(); if (iri) { ctx.beginPath(); ctx.moveTo(X(k, 0.092), wy + P(0.03)); ctx.quadraticCurveTo(X(k, 0.1), wy + P(0.08), K * 0.7, P(-0.075)); ctx.stroke(); } }
    else { ctx.beginPath(); ctx.moveTo(X(k, 0.088), wy + P(0.045)); ctx.bezierCurveTo(X(k, 0.12), wy + P(0.09), K * 0.72, dy - P(0.016), K * 0.9, dy + P(0.008)); ctx.stroke(); ctx.beginPath(); ctx.moveTo(K - a * P(0.018), P(-0.055)); ctx.quadraticCurveTo(K * 0.62, P(-0.066), (a < 0 ? L : R0) + a * P(0.004), P(-0.05)); ctx.stroke(); if (iri) { ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.moveTo(X(k, 0.12), wy + P(0.085)); ctx.quadraticCurveTo(K * 0.6, dy + P(0.014), K * 0.78, dy + P(0.034)); ctx.stroke(); ctx.globalAlpha = 1; } } }
  { const g = ctx.createLinearGradient(0, wy, 0, wy + P(0.075)); g.addColorStop(0, "rgba(20,8,14,.26)"); g.addColorStop(1, "rgba(20,8,14,0)"); ctx.fillStyle = g; ctx.fillRect(-P(0.16), wy, P(0.32), P(0.075)); const h2 = ctx.createLinearGradient(0, P(-0.075), 0, hem); h2.addColorStop(0, "rgba(20,8,14,0)"); h2.addColorStop(1, "rgba(20,8,14,.2)"); ctx.fillStyle = h2; ctx.fillRect(-P(0.34), P(-0.075), P(0.68), P(0.06)); }
  ctx.restore();
  // mestin burnu eteğin altından görünür
  if (iri && !kadin && otr !== "dik") for (const k of otr === "diz" ? [] : [-1, 1]) { const mx = ox * 1.4 + k * P(0.05); ctx.fillStyle = o.shoe || "#6a2a1a"; ctx.strokeStyle = dk(o.shoe || "#6a2a1a", 0.55); ctx.lineWidth = lw * 0.8; ctx.beginPath(); ctx.moveTo(mx - k * P(0.036), hem + P(0.004)); ctx.quadraticCurveTo(mx - k * P(0.03), hem - P(0.026), mx + k * P(0.006), hem - P(0.022)); ctx.quadraticCurveTo(mx + k * P(0.034), hem - P(0.014), mx + k * P(0.03), hem + P(0.005)); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  // iç entari (V yaka), kaftanın önü, kuşak
  const bs = s * 1.16;
  if (o.yaka) { ctx.save(); if (o.yaka !== "dik") { ctx.fillStyle = inner; ctx.beginPath(); ctx.moveTo(bx - P(0.052), top - P(0.004)); ctx.lineTo(bx + P(0.052), top - P(0.004)); ctx.lineTo(ox * 0.7 + P(0.03), wy); ctx.lineTo(ox * 0.7 - P(0.03), wy); ctx.closePath(); ctx.fill(); }
    if (o.yaka === "kol") { ctx.strokeStyle = serit; ctx.lineWidth = Math.max(1.2, s * 0.013); ctx.beginPath(); ctx.moveTo(bx - P(0.052), top); ctx.lineTo(ox * 0.7 - P(0.03), wy); ctx.moveTo(bx + P(0.052), top); ctx.lineTo(ox * 0.7 + P(0.03), wy); ctx.stroke(); }
    if (o.yaka !== "dik") for (let i = 0; i < 4; i++) E(ctx, serit, bx + (ox * 0.7 - bx) * i / 4, top + P(0.075 + i * 0.056), P(0.009), P(0.009));
    figurYaka(ctx, bs, { ...o, robe, fill, fx: fx * 0.6 }, { sh: top + P(0.02), wy, ox: ox * 0.45, gogus: () => { ctx.beginPath(); ctx.rect(-P(0.16), top - P(0.02), P(0.32), wy - top + P(0.02)); }, lw: lw }); ctx.restore(); }
  else {
    ctx.fillStyle = inner; ctx.beginPath(); ctx.moveTo(bx - P(0.06), top - P(0.002)); ctx.lineTo(bx + P(0.06), top - P(0.002)); ctx.lineTo(ox * 0.8, top + P(0.17)); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = serit; ctx.lineWidth = Math.max(1.2, s * 0.0125); ctx.beginPath(); ctx.moveTo(bx - P(0.06), top); ctx.quadraticCurveTo(ox * 0.6 - P(0.034), top + P(0.1), ox * 0.8, top + P(0.17)); ctx.lineTo(ox * 0.7, wy); ctx.moveTo(ox * 0.8, top + P(0.17)); ctx.quadraticCurveTo(ox * 0.6 + P(0.04), top + P(0.09), bx + P(0.06), top); ctx.stroke(); }
  // kuşak: bele sarılı, kenarları gövdenin eğrisini izler
  const kw = X(1, 0.109); ctx.fillStyle = sash; ctx.beginPath(); ctx.moveTo(-kw, wy - P(0.034)); ctx.quadraticCurveTo(0, wy - P(0.016), kw, wy - P(0.034)); ctx.lineTo(kw, wy + P(0.014)); ctx.quadraticCurveTo(0, wy + P(0.032), -kw, wy + P(0.014)); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = dk(sash, 0.66); ctx.lineWidth = lw * 0.8; ctx.stroke(); if (iri) for (const d of [-0.018, -0.002]) { ctx.beginPath(); ctx.moveTo(-kw, wy + P(d)); ctx.quadraticCurveTo(0, wy + P(d + 0.018), kw, wy + P(d)); ctx.stroke(); }
  if (o.kemer) kemer(ctx, bs, kw * 0.96, wy - P(0.006), lw);
  if (kadin) ortuGerdan(ctx, bx, hy0, hr, ry, { shY: top + P(0.012), w: P(0.058), d: P(0.085), lw });
  // bir dizi dikili oturuş: dikili bacak gövdenin önünde, ayağı yere basar
  const dk1 = otr === "dik" ? (dir || (h > 0.92 ? 1 : -1)) : 0, DK = dk1 && [dk1 * P(0.15) + ox * 0.5, P(-0.29)];
  if (dk1) { const [dx, dY] = DK, d = dk1, ax = dx - d * P(0.012), U = (a, b) => [d * P(a), P(b)];
    const by = () => { ctx.beginPath(); ctx.moveTo(d * P(0.02), wy + P(0.05)); ctx.bezierCurveTo(d * P(0.06), wy + P(0.03), dx - d * P(0.075), dY + P(0.012), dx - d * P(0.03), dY - P(0.026)); ctx.bezierCurveTo(dx - d * P(0.008), dY - P(0.046), dx + d * P(0.042), dY - P(0.036), dx + d * P(0.047), dY + P(0.014)); ctx.bezierCurveTo(dx + d * P(0.052), dY + P(0.08), ax + d * P(0.05), P(-0.13), ax + d * P(0.046), hem - P(0.022)); ctx.quadraticCurveTo(ax + d * P(0.01), hem - P(0.006), ax - d * P(0.05), hem - P(0.016)); ctx.bezierCurveTo(ax - d * P(0.07), P(-0.085), d * P(0.085), P(-0.11), d * P(0.05), P(-0.16)); ctx.closePath(); };
    const A2 = [ax + d * P(0.006), hem]; ctx.fillStyle = o.shoe || "#6a2a1a"; ctx.strokeStyle = dk(o.shoe || "#6a2a1a", 0.55); ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(A2[0] - d * P(0.034), hem + P(0.004)); ctx.quadraticCurveTo(A2[0] - d * P(0.03), hem - P(0.036), A2[0] + d * P(0.02), hem - P(0.034)); ctx.quadraticCurveTo(A2[0] + d * P(0.078), hem - P(0.02), A2[0] + d * P(0.08), hem + P(0.006)); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.save(); by(); ctx.clip(); ctx.fillStyle = fill; ctx.fillRect(-P(0.4), -P(0.6), P(0.8), P(0.7)); const g = ctx.createLinearGradient(dx - d * P(0.09), 0, dx + d * P(0.06), 0); g.addColorStop(0, "rgba(20,8,14,.2)"); g.addColorStop(0.45, "rgba(255,240,214,.08)"); g.addColorStop(1, "rgba(20,8,14,.1)"); ctx.fillStyle = g; ctx.fillRect(-P(0.4), -P(0.6), P(0.8), P(0.7)); ctx.restore();
    ctx.strokeStyle = line; ctx.lineWidth = lw * 1.2; ctx.beginPath(); ctx.moveTo(d * P(0.045), wy + P(0.036)); ctx.bezierCurveTo(d * P(0.07), wy + P(0.02), dx - d * P(0.075), dY + P(0.012), dx - d * P(0.03), dY - P(0.026)); ctx.bezierCurveTo(dx - d * P(0.008), dY - P(0.046), dx + d * P(0.042), dY - P(0.036), dx + d * P(0.047), dY + P(0.014)); ctx.bezierCurveTo(dx + d * P(0.052), dY + P(0.08), ax + d * P(0.05), P(-0.13), ax + d * P(0.046), hem - P(0.022)); ctx.quadraticCurveTo(ax + d * P(0.01), hem - P(0.006), ax - d * P(0.05), hem - P(0.016)); ctx.stroke();
    ctx.strokeStyle = serit; ctx.lineWidth = Math.max(1, s * 0.0115); ctx.beginPath(); ctx.moveTo(ax + d * P(0.044), hem - P(0.03)); ctx.quadraticCurveTo(ax + d * P(0.01), hem - P(0.014), ax - d * P(0.048), hem - P(0.024)); ctx.stroke();
    ctx.strokeStyle = dk(robe, 0.68); ctx.lineWidth = lw * 0.9; for (const [a, b] of [[0.0, 0.048], [0.022, 0.09], [0.05, 0.13]]) { ctx.beginPath(); ctx.moveTo(dx - d * P(0.012 + a), dY + P(0.012 + a * 0.4)); ctx.quadraticCurveTo(dx - d * P(0.03 + a * 1.4), dY + P(0.11), ax - d * P(b * 0.9 - 0.02), P(-0.055)); ctx.stroke(); } }
  // kollar: omuzdan gövdeyle tek parça iner, dirsek belli, el yenin içinden çıkar (insan.js)
  const LU = P(0.195), LF = P(0.18), sL = [X(-1, JX), jy], sR = [X(1, JX), jy];
  const el = o.el || (kadin ? "kavus" : dk1 ? "diz" : pose !== "lap" ? "diz" : h < 0.34 ? "diz" : h < 0.62 ? "kavus" : o.rank === "alim" || h > 0.86 ? "tesbih" : "kusak");
  const arm = (k, hx, hy, p = "rest", e) => { const J = k < 0 ? sL : sR, D = e ? [...e, hx, hy] : dirsek(...J, hx, hy, LU * (el === "kusak" && k < 0 && pose === "lap" ? 0.88 : 1), LF * (el === "kusak" && k < 0 && pose === "lap" ? 0.82 : 1), k); return kol(ctx, [...J, ...D], [P(OR), P(0.037), P(0.033)], { fill, line, lw, trim: iri ? serit : null, yen: o.yaka === "kol" ? o.yen : null, kolcak: o.yaka === "kol" ? "#5a3420" : null, des: o.des && s >= 110 ? o.des : null, desR: serit, fuse: sil, shade: s > 40, hand: { skin, len: P(0.122), pose: p, side: k, simple: s < 40 } }); };
  const dizEl = k => dk1 === k ? [DK[0] - k * P(0.004), DK[1] - P(0.026)] : otr === "diz" ? [kx[k] * 0.78 + k * P(0.012), P(-0.17)] : [kx[k] * 0.62 + k * P(0.012), P(-0.178)];
  if (o.tut) {   // elleri belli bir yerde: kalem, kürek, çekiç, defter
    arm(-1, P(o.tut[0][0]), P(o.tut[0][1]), o.tut[2] || "fist"); if (!o.agzina) arm(1, P(o.tut[1][0]), P(o.tut[1][1]), o.tut[3] || "fist");
  } else if (pose === "read" || pose === "sew") {
    const f = dir || 1, k = Math.sin(t * 1.1 + sd) * P(0.006);
    arm(-1, f * P(0.06) - P(0.055), P(-0.315) + k); arm(1, f * P(0.06) + P(0.055), P(-0.315) - k);
    if (pose === "sew") { ctx.strokeStyle = "#a8763a"; ctx.lineWidth = P(0.014); ctx.beginPath(); ctx.ellipse(f * P(0.06), P(-0.35), P(0.075), P(0.05), 0, 0, TAU); ctx.stroke(); E(ctx, "#f4ecd8", f * P(0.06), P(-0.35), P(0.065), P(0.042)); E(ctx, "#b8323a", f * P(0.05), P(-0.355), P(0.02), P(0.014)); }
  } else {
    // sol el dizde ya da kucakta; sağ el konuşurken göğüs hizasına kalkar, ağır ağır iner
    const g = pose !== "talk" || o.say === false ? 0 : o.say ? 0.55 + 0.45 * Math.sin(t * 1.7 + sd) : Math.max(0, Math.sin(t * 0.9 + sd)), gg = g * g * (3 - 2 * g), beat = talking ? Math.sin(t * 6 + sd) * P(0.012) * gg : 0;
    const sol = el === "kavus" ? [ox - P(0.064), P(-0.172)] : el === "kusak" && pose === "lap" ? [ox * 0.7 - P(0.094), wy + P(0.012)] : dizEl(-1), sag0 = el === "kavus" ? [ox + P(0.07), P(-0.164)] : el === "tesbih" ? [ox + P(0.075), P(-0.222) + Math.sin(t * 0.8 + sd) * P(0.004)] : el === "sakal" ? [fx + P(0.034), P(-0.53)] : dizEl(1);
    const sag1 = [P(0.135) + dir * P(0.035), P(-0.46)], hx = sag0[0] + (sag1[0] - sag0[0]) * gg, hy = sag0[1] + (sag1[1] - sag0[1]) * gg + beat;
    const dkE = k => dk1 === k && (k < 0 || gg < 0.15) ? [DK[0] + k * P(0.066), DK[1] - P(0.062)] : null;   // dikili dizin üstünde duran ön kol bize doğru uzanır, kısa görünür
    arm(-1, ...sol, "rest", dkE(-1)); arm(1, hx, hy, gg > 0.35 ? "open" : el === "tesbih" ? "fist" : "rest", dkE(1));
    if (el === "tesbih" && gg < 0.2) { ctx.fillStyle = "#4a2a16"; const n = 13, k = Math.sin(t * 0.9 + sd) * 0.12; for (let i = 0; i <= n; i++) { const a = Math.PI * i / n; E(ctx, i % 4 ? "#6a3a1c" : "#b88a3a", hx - P(0.012) + Math.cos(a) * P(0.02) + Math.sin(a) * P(0.012) * k, hy + P(0.03) + Math.sin(a) * P(0.066), P(0.0062), P(0.0062)); } }
  }
  // boyun, yüz
  if (!kadin) { ctx.fillStyle = dk(skin, 0.86); ctx.beginPath(); ctx.moveTo(fx - P(0.036), top - P(0.07)); ctx.lineTo(fx + P(0.036), top - P(0.07)); ctx.quadraticCurveTo(bx + P(0.037), top - P(0.02), bx + P(0.05), top + P(0.002)); ctx.quadraticCurveTo(bx, top + P(0.026), bx - P(0.05), top + P(0.002)); ctx.quadraticCurveTo(bx - P(0.037), top - P(0.02), fx - P(0.036), top - P(0.07)); ctx.fill(); if (o.yaka === "dik") { ctx.save(); figurYaka(ctx, bs, { ...o, robe, fill, fx: fx * 0.6 }, { sh: top + P(0.02), wy: top, ox: ox * 0.45, gogus: () => { ctx.beginPath(); ctx.rect(0, 0, 0, 0); }, lw }); ctx.restore(); } }
  const nod = talking ? Math.sin(t * 2.1 + sd) * P(0.003) : o.say === false ? Math.pow(Math.max(0, Math.sin(t * 1.5 + sd)), 6) * P(0.012) : 0;
  ctx.save(); ctx.translate(0, nod); if (o.gen) { ctx.translate(fx, 0); ctx.scale(1 / o.gen, 1); ctx.translate(-fx, 0); }
  if (o.hat === "bork" || o.hat === "barata") baslikArkasi(ctx, o.hat, fx, hy0, hr, { cap: o.hatColor });
  if (!(basPx(ctx, hr) >= YAKIN && basCiz(ctx, fx, hy0, hr, { ...o, skin, beardLen: o.beardLen ?? (o.big ? 1.6 : 1) }, dir * 0.24 + (o.don || 0), { t, talk: talking ? 1 : 0, sd, expr: o.expr }))) {
    if (o.yuz) { for (const k of [-1, 1]) E(ctx, dk(skin, 0.9), fx + k * hr * o.yuz.g * 0.98, hy0 + hr * 0.08, hr * 0.15, hr * 0.24); kafa(ctx, fx, hy0, hr, ry * o.yuz.y, o.yuz); ctx.fillStyle = skin; ctx.fill(); ctx.strokeStyle = dk(skin, 0.74); ctx.lineWidth = Math.max(0.6, s * 0.0035); ctx.stroke(); }
    else E(ctx, skin, fx, hy0, hr, ry);
    drawFace(ctx, { eye: o.eye, fx, hc: hy0, s: s * 1.19, hr, ry, ex: dir * P(0.021), skin, beard: o.beard, beardLen: o.beardLen ?? (o.big ? 1.6 : 1), brow: o.brow, ks: o.ks, gz: o.gz, yuz: o.yuz, dd: o.dd, cil: o.cil, al: o.al, yara: o.yara, t, sd, talking, female: kadin, gozluk: o.gozluk });
  }
  // başlık
  if (kadin) basortuFront(ctx, fx, hy0, hr, ry, { color: o.veil || "#f3ece0", cap: o.hotoz === false ? false : (o.hotoz || dk(robe, 0.85)) });
  else if (o.rank === "vezir" || VEZIR[o.hat]) baslik(ctx, VEZIR[o.hat] ? o.hat : "kallavi", fx, hy0, hr, { yuz: o.yuz, hatColor: o.hatColor });
  else if (o.hat && o.hat !== "sarik" && o.hat !== "kavuk") baslik(ctx, o.hat, fx, hy0, hr, o);
  else { const rk = RANK[o.rank]; drawSarik(ctx, fx, hy0, hr, { cap: o.cap === false ? false : (o.cap || (rk && rk.cap) || "#a8452f"), w: rk ? rk.w : o.big ? 1.2 : 1, h: rk ? rk.h : o.big ? 1.25 : 0.95, en: o.yuz ? o.yuz.g : 1, ...(o.sr || null), plume: o.plume || (rk && rk.plume), t, ry }); }
  if (o.plume && kadin) { E(ctx, o.plume, fx + P(0.045), hy0 - P(0.23), P(0.022), P(0.08)); E(ctx, "#E8C27A", fx + P(0.045), hy0 - P(0.15), P(0.016), P(0.016)); }
  ctx.restore();   // baş
  if (el === "sakal" && pose === "lap" && !o.tut) arm(1, fx + P(0.034), P(-0.53));   // sakalını sıvazlar: el başın önünde
  if (o.tut && o.agzina) arm(1, P(o.tut[1][0]), P(o.tut[1][1]), o.tut[3] || "fist");   // ağzına götürür: el yüzün önünde
  ctx.restore();
}
