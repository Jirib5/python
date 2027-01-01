// Akan hayat: mekânlarda arka planda hep bir şeyler olur. İnsanlar yürür, konuşur, çalışır;
// kuşlar uçar, su halkalanır. Burada figürler ve konuşma balonları var; mekânlar flat.js'te.
import { seyrek } from "./katman.js";
import { ortuArka, ortuGerdan, basortuFront } from "./basortu.js";
import { kol, kapsul, dirsek, ayakOn, kumas, KOL, ense } from "./insan.js";
import { bakis, kumas as sarkma } from "./canli.js";
import { drawFace } from "./face.js";
import { basCiz, basPx, YAKIN } from "./basciz.js";
import { _t } from "./i18n.js";
import { drawSarik } from "./sarik.js";
import { drawBork, baslikCiz, baslikArkasi, VEZIR } from "./basliklar.js";
import { ME } from "./sehzadeler.js";
import { kafa, figurYaka, kemer } from "./sehzadeciz.js";
import { kumasDeseni } from "./kumasdesen.js";
import { cesit, YUK, yukCiz, giysiCiz, salvarCiz, halkBaslik, asaCiz, biyikCiz } from "./halk.js";

const TAU = Math.PI * 2;
const E = (ctx, c, x, y, rx, ry) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), 0, 0, TAU); ctx.fill(); };
const wrap = (v, a, b) => a + (((v - a) % (b - a)) + (b - a)) % (b - a);
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const pingpong = (t, a, b) => { const k = (t % 2 < 1 ? t % 2 : 2 - t % 2); return a + (b - a) * k; };

// Rütbeye göre başlık ölçüsü (drawSarik w/h) ve sorguç
export const RANK = {
  padisah: { w: 1.28, h: 1.55, plume: "#fbf7ee", cap: "#b8202a" },
  sehzade: { w: 1.16, h: 1.28, plume: "#fbf7ee", cap: "#a8202a" },
  vezir: { w: 1.22, h: 1.45, cap: "#7a1424" },
  alim: { w: 1.2, h: 1.08, cap: "#2a5a3a" },
  aga: { w: 1.05, h: 1.0, cap: "#7a2a1e" },
};
// Oyuncunun kendisi: seçilen şehzadenin yüzü, sarığı ve üstündeki kaftan (sehzadeler.js). Bütün sahnelerde { ...ME, … } kullanılır.
export { ME };
const basTepe = (hat, hc, hr) => hc - hr * (hat === "takke" ? 1.42 : hat === "kulah" ? 2.1 : hat === "yasmak" ? 1.35 : 1.75);   // başta taşınan tablanın oturduğu yer: başlığın tepesi
// Ayakta bir insan: omuzlu kaftan, iç entari, kuşak, dirsekli iki kol, eller, pabuçlar, yüz ve başlık.
// o.act: stand | walk | talk | carry | bend · o.dir: 1 sağa, -1 sola · o.hat: sarik | bork | yasmak | takke | kavuk | none
// o.backTo: [x, y] arka elin gideceği yer (s birimi) · o.beard: sakal rengi · o.trim: kaftan şeridi · o.sash: kuşak · o.inner: iç entari · o.armTo: [x, y] sağ elin gideceği yer (s birimi)
// Büyük konuşma sahnesinde arka plandaki küçük kişiler çizilmez (konuşanlar önde duruyor)
export const SAHNE = { bos: false, sus: false, kenar: 0, kim: null };   // kim: resmin önünde duran kişi; arkada küçük hâli bir daha çizilmez (o.kim); sus: arka plan balonu çıkmaz; kenar: önde duran kişinin sağ kenarı; gelip geçenin balonu onun arkasına girmez
// Küçük kişiler hazır kalıptan çizilir (2.14.0): yürüyüş 16 kare, duruş tek kare. Büyük, konuşan ya da iş gören kişi eskisi gibi baştan çizilir; o.kare: büyük de olsa kalıptan (gelip geçenler).
const KALIP = new Map(), KSN = { walk: 16, carry: 16, stand: 1 };
export const kalipSay = () => KALIP.size;
const kolYuvarla = (g, ad) => { for (const e of ["armTo", "backTo"]) if (g[e]) g[e] = [Math.round(g[e][0] / ad) * ad, Math.round(g[e][1] / ad) * ad]; };   // kıpırdayan kol küçük adımlarla: kalıp her karede baştan çizilmesin
function kalip(ctx, x, y, s, o) {
  const n = KSN[o.act || "stand"]; if (!n || (s > 48 && !o.kare) || o.say != null || SAHNE.kalipsiz) return false;
  const m = ctx.getTransform(), k0 = Math.hypot(m.a, m.b), h = s * k0; if (h < 4 || h > (o.kare ? 260 : 170)) return false;
  const { t = 0, ...g } = o; kolYuvarla(g, Math.max(0.016, 0.7 / h)); const f = n > 1 ? Math.floor((((t * 6.5 / TAU) % 1 + 1) % 1) * n) : 0, k = Math.ceil(k0 * 4) / 4, an = `${s}|${k}|${f}|${JSON.stringify(g)}`; let q = KALIP.get(an);
  if (!q) {
    q = document.createElement("canvas"); q.width = Math.ceil(s * 2 * k); q.height = Math.ceil(s * 1.75 * k); const c = q.getContext("2d"); c.scale(k, k); kisiCiz(c, s, s * 1.55, s, { ...g, t: n > 1 ? (f + 0.5) / n * TAU / 6.5 : 0 });
    if (KALIP.size > 520) { let i = 0; for (const a of KALIP.keys()) { KALIP.delete(a); if (++i > 120) break; } } KALIP.set(an, q);
  }
  ctx.drawImage(q, x - s, y - s * 1.55, q.width / k, q.height / k); return true;
}
export function person(ctx, x, y, s, o = {}) {
  if ((SAHNE.bos && !o.kal) || (o.kim && o.kim === SAHNE.kim)) return;
  if (o.yav && !SAHNE.kalipsiz) { const { t, ...g } = o; kolYuvarla(g, 0.016); seyrek(ctx, o.yav, x, y, [s, s * 1.55, s, s * 0.2], s + JSON.stringify(g), c => kisiCiz(c, 0, 0, s, o), o.act === "walk" ? 44 : 80); return; }   // kalabalıkta duran büyük kişi
  if (!kalip(ctx, x, y, s, o)) kisiCiz(ctx, x, y, s, o);
}
function kisiCiz(ctx, x, y, s, o) {
  o = cesit(o); if (o.boy) s *= o.boy; const yuk = o.act === "carry" ? YUK[o.yuk] : null, cep = o.kilik === "cepken" && o.hat !== "yasmak";
  const t = o.t || 0, robe = o.robe || "#5a3a2a", skin = o.skin || "#d9a882", sd = o.seed || 0, line = shadeHex(robe, 0.55);
  const inner = o.inner || "#efe3c8", detail = s >= 46;
  ctx.save(); ctx.translate(x, y); ctx.scale((o.dir || 1) * (o.gen || 1), 1); ctx.lineCap = "round"; ctx.lineJoin = "round";
  if (o.golge !== false) E(ctx, "rgba(0,0,0,.22)", 0, 0, s * 0.2, s * 0.035);
  const amp = o.amp ?? 1, moving = o.act === "walk" || o.act === "carry", W = moving ? 0.86 : 1;
  // o.say: true konuşuyor, false dinliyor (balonla eşzamanlı); yoksa act "talk" kendi temposunda konuşur
  const talking = o.say ?? (o.act === "talk" && Math.sin(t * 0.9 + sd) > 0), listening = o.say === false;
  const ph = t * 6.5, walk = moving ? Math.sin(ph) * amp : 0;
  const bob = moving ? (1 - Math.cos(ph * 2)) * 0.5 * s * 0.016 * amp : Math.sin(t * 1.3 + sd) * s * 0.003;
  const pabuc = o.shoe || "#7a2a1e", salvar = o.salvar || shadeHex(inner, 0.84), lw = Math.max(0.7, s * 0.0075), hat = o.hat || "sarik", kadin = hat === "yasmak";
  // yandan görünen bacak: kalçadan dize, dizden bileğe dolgun şalvar; ayak topukla basar, burunla kalkar
  const foot = (side, p, far) => {
    const sw = Math.sin(p) * amp, lift = Math.max(0, Math.cos(p)) * amp, run = o.run ? 1.35 : 1, col = far ? shadeHex(salvar, 0.8) : salvar, pc = far ? shadeHex(pabuc, 0.8) : pabuc;
    const fx = side * s * 0.014 + sw * s * 0.115 * run, fy = -lift * s * 0.05 * run;
    const hipX = side * s * 0.012, hipY = -s * 0.36 - bob, kx = (hipX + fx) / 2 + s * (0.02 + lift * 0.055), ky = -s * 0.195 - lift * s * 0.03;
    ctx.beginPath(); kapsul(ctx, hipX, hipY, s * 0.056, kx, ky, s * 0.043); kapsul(ctx, kx, ky, s * 0.043, fx - s * 0.004, fy - s * 0.038, s * 0.025);
    ctx.strokeStyle = shadeHex(salvar, 0.55); ctx.lineWidth = lw * 2; ctx.stroke(); ctx.fillStyle = col; ctx.fill();
    ctx.save(); ctx.translate(fx, fy - s * 0.01); ctx.rotate(-Math.max(-0.35, Math.min(0.45, sw * 0.35 - lift * 0.5)) * (lift > 0.02 || sw > 0.5 ? 1 : 0)); ctx.translate(-fx, -(fy - s * 0.01));
    if (!detail) { ctx.fillStyle = pc; ctx.beginPath(); ctx.ellipse(fx + s * 0.022, fy - s * 0.012, s * 0.042, s * 0.017, 0, 0, TAU); ctx.fill(); ctx.restore(); return; }
    ctx.fillStyle = pc; ctx.strokeStyle = shadeHex(pabuc, 0.55); ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(fx - s * 0.022, fy - s * 0.002);
    ctx.quadraticCurveTo(fx + s * 0.02, fy + s * 0.004, fx + s * 0.052, fy - s * 0.002);
    ctx.quadraticCurveTo(fx + s * 0.07, fy - s * 0.008, fx + s * 0.07, fy - s * 0.02);
    ctx.quadraticCurveTo(fx + s * 0.044, fy - s * 0.022, fx + s * 0.022, fy - s * 0.044);
    ctx.lineTo(fx - s * 0.022, fy - s * 0.044);
    ctx.quadraticCurveTo(fx - s * 0.036, fy - s * 0.026, fx - s * 0.03, fy - s * 0.012);
    ctx.quadraticCurveTo(fx - s * 0.03, fy - s * 0.003, fx - s * 0.022, fy - s * 0.002); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  };
  if (moving) { foot(1, ph + Math.PI, true); foot(-1, ph, false); }
  else { for (const k of [-1, 1]) ayakOn(ctx, k * s * 0.05, -s * 0.004, s, k, pabuc, salvar, detail); if (cep) salvarCiz(ctx, s, salvar, -s * 0.48); }
  ctx.translate(0, -bob); if (moving) ctx.rotate((o.run ? 0.1 : 0.03) * amp + Math.sin(ph * 2 + 0.6) * 0.01 * amp);
  // ayakta: ağırlık bir bacaktan ötekine geçer, gövde kalçadan hafifçe salınır (eli bir yere değenler kımıldamaz)
  else if (!o.armTo && !o.backTo && o.act !== "bend") { const q = Math.sin(t * 0.42 + sd * 1.7), k = q * (1.5 - 0.5 * q * q); ctx.translate(k * s * 0.006, -s * 0.3); ctx.rotate(k * 0.011); ctx.translate(0, s * 0.3); }
  const sh = -s * 0.8, wy = -s * 0.48, wx = s * 0.113 * W, hem = cep ? -s * 0.3 : moving ? -s * 0.115 : -s * 0.045, hw = s * (cep ? 0.15 : 0.172) * W, st = Math.abs(walk) * s * 0.03, fill = kumas(ctx, robe, -s * 0.18, s * 0.2);
  const egil = o.act === "bend" ? 0.42 + Math.sin(t * 2.2) * 0.05 : yuk && yuk.egim ? yuk.egim : 0;   // belden eğilir: etek yerinde kalır, gövde öne iner
  // etek ve göğüs ayrı yollar, aynı kumaş; dış çizgi ikisinin çevresini dolaşır
  // etek gövdeyi geriden izler: yürürken arkaya savrulur, dururken hafif dalgalanır
  const sav = moving ? (0.012 + 0.012 * Math.sin(ph * 2 - 1.1)) * s * amp * (o.run ? 1.9 : 1) : Math.sin(t * 0.9 + sd) * s * 0.002, dal = moving ? Math.sin(ph * 2 - 0.4) * s * 0.008 * amp : 0;
  const etek = () => { ctx.beginPath(); ctx.moveTo(-wx, wy - s * 0.02); ctx.bezierCurveTo(-wx * 1.12, -s * 0.36, -hw * 0.92 - sav * 0.5, cep ? -s * 0.34 : -s * 0.22, -hw - st - sav, hem - sav * 0.35);
    ctx.quadraticCurveTo(-sav, hem + s * 0.03 + dal, hw + st - sav * 0.4, hem); ctx.bezierCurveTo(hw * 0.92, cep ? -s * 0.34 : -s * 0.22, wx * 1.12, -s * 0.36, wx, wy - s * 0.02); ctx.closePath(); };
  const X = v => v * s * W, gogus = () => { ctx.beginPath(); ctx.moveTo(X(-0.04), sh - s * 0.03);
    ctx.bezierCurveTo(X(-0.06), sh - s * 0.012, X(-0.09), sh - s * 0.004, X(-0.116), sh + s * 0.003); ctx.bezierCurveTo(X(-0.142), sh + s * 0.02, X(-0.136), sh + s * 0.1, X(-0.132), sh + s * 0.15);
    ctx.quadraticCurveTo(X(-0.126), sh + s * 0.25, -wx, wy + s * 0.012); ctx.quadraticCurveTo(0, wy + s * 0.03, wx, wy + s * 0.012); ctx.quadraticCurveTo(X(0.126), sh + s * 0.25, X(0.132), sh + s * 0.15);
    ctx.bezierCurveTo(X(0.136), sh + s * 0.1, X(0.142), sh + s * 0.02, X(0.116), sh + s * 0.003); ctx.bezierCurveTo(X(0.09), sh - s * 0.004, X(0.06), sh - s * 0.012, X(0.04), sh - s * 0.03); ctx.closePath(); };
  const boya = yol => { yol(); ctx.strokeStyle = line; ctx.lineWidth = lw * 2; ctx.stroke(); ctx.fillStyle = fill; ctx.fill(); };
  const ust = f => { ctx.save(); if (egil) { ctx.translate(0, wy); ctx.rotate(egil); ctx.translate(0, -wy); } f(); ctx.restore(); };
  const hc = -s * (o.cocuk ? 0.888 : 0.905), hr = s * (o.cocuk ? 0.09 : 0.072), fx = s * (moving ? 0.022 : 0.01), LU = KOL.ust * s, LF = KOL.on * s, SY = KOL.y * s;
  const NX = -s * 0.052, FX = s * 0.08;   // yürürken: yakın omuz ve uzak omuz
  // a: üst kolun dikeyle açısı (+ öne), b: dirseğin bükümü (dirsek yalnız öne bükülür)
  const pose = (sx, a, b, m = 1) => { const ex = sx + Math.sin(a) * LU * m, ey = SY + Math.cos(a) * LU, f = a + Math.max(0, b); return [ex, ey, ex + Math.sin(f) * LF * m, ey + Math.cos(f) * LF]; };
  const reach = (sx, q, side) => { let x = q[0] * s, y = q[1] * s; if (egil) { const c = Math.cos(egil), n = Math.sin(egil), Y = y - wy; [x, y] = [x * c + Y * n, Y * c - x * n + wy]; } return dirsek(sx, SY, x, y, LU, LF, side); };
  const arm = (sx, e, p, far, side) => kol(ctx, [sx, SY, ...e], [s * 0.046, s * 0.036, s * 0.032], { fill: kolR ? (far ? shadeHex(kolR, 0.76) : kolR) : far ? shadeHex(robe, 0.76) : fill, line: kolR ? shadeHex(kolR, 0.55) : line, lw, trim: o.trim && detail ? (far ? shadeHex(o.trim, 0.8) : o.trim) : null, fuse: far ? null : gogus, shade: detail,
    yen: o.yaka === "kol" && o.yen ? (far ? shadeHex(o.yen, 0.82) : o.yen) : null, kolcak: o.yaka === "kol" && detail ? "#5a3420" : null, des: o.des && s >= 110 ? o.des : null, desR: far ? shadeHex(o.trim || "#e8c27a", 0.8) : o.trim,
    hand: { skin: far ? shadeHex(skin, 0.86) : skin, len: s * 0.1, pose: p, side, simple: !detail } });
  const kolR = o.kilik === "cubbe" || o.kilik === "ferace" ? o.ustRenk : o.kilik === "yelek" ? shadeHex(inner, 0.94) : null;   // cübbenin kolu üstlüğün renginde; yeleğin altından gömlek kolu çıkar
  // iki kolun duruşu
  let ea, eb, pa = o.frontPose || "rest", pb = o.backPose || "rest", ax, bx;
  if (moving) {   // yandan: yakın kol gövdenin önünde, uzak kol arkasında; ikisi ters sallanır
    ax = NX; bx = FX; const k = o.run ? 0.75 : 0.5, f = o.run ? 1.35 : 0.26, far = o.armTo && o.armTo[0] > 0.17;
    const sal = Math.sin(ph * 2 - 0.5) * 0.004, A = yuk ? yuk.on && [yuk.on[0], yuk.on[1] + (yuk.yer === "kucak" ? sal : 0)] : o.asa ? [0.135, -0.5 + Math.cos(ph) * 0.012] : o.armTo && !far ? o.armTo : null, B = yuk ? yuk.ar && [yuk.ar[0], yuk.ar[1] + (yuk.yer === "kucak" ? sal : 0)] : o.backTo || (far ? o.armTo : null);
    ea = A && yuk && yuk.yer === "bas" ? dirsek(-ax, SY, -A[0] * s, basTepe(hat, hc, hr) + s * 0.042, LU, LF, 0).map((v, i) => i % 2 ? v : -v) : A ? reach(ax, A, 0) : yuk ? pose(ax, 0.04 + walk * 0.06, 0.05) : o.act === "carry" ? pose(ax, 0.12, 1.1) : pose(ax, -walk * k + 0.04, f + Math.max(0, -walk) * 0.4);
    eb = B ? reach(bx, B, 0) : pose(bx, walk * k + 0.04, f + Math.max(0, walk) * 0.4); if (o.act === "carry" || o.asa) pa = "fist"; if (yuk && yuk.ar) pb = "fist";
  } else {
    ax = KOL.x * s; bx = -KOL.x * s;
    eb = o.backTo ? reach(bx, o.backTo, -1) : pose(bx, 0.075 + Math.sin(t * 0.8 + sd) * 0.02, -0.06, -1); eb = o.backTo ? eb : [eb[0], eb[1], bx - s * 0.018, SY + LU + LF - s * 0.004];
    if (o.armTo) ea = reach(ax, o.armTo, 1);
    else if (o.act === "talk" && (talking || o.say === undefined)) {   // el göğüs hizasına kalkar; konuşurken sözü vurgular, sonra iner
      const g = o.say ? 0.55 + 0.45 * Math.sin(t * 1.7 + sd) : Math.max(0, Math.sin(t * 0.9 + sd)), gg = g * g * (3 - 2 * g), beat = talking ? Math.sin(t * 6 + sd) * 0.12 * gg : 0;
      ea = pose(ax, 0.075 + gg * 0.05, gg * 1.95 + beat); if (gg > 0.45) pa = "open";
    } else if (egil) { const k = Math.sin(t * 4) * 0.5; ea = pose(ax, egil + 0.12 + k * 0.16, 0.3); eb = pose(bx, -egil - 0.02 - k * 0.12, 0, -1); eb[2] += s * 0.06; }
    else ea = [ax + Math.sin(0.075) * LU, SY + LU, ax + s * (0.018 + Math.sin(t * 0.8 + sd + 1) * 0.004), SY + LU + LF - s * 0.004];
  }
  const sil = !moving && !o.arka && o.sil, SQ = sil ? Math.sin(t * 4.4 + sd) * s * 0.008 : 0;   // sil: "goz" gözünü, "ter" alnını mendille siler; kolu yüzünün önünde
  if (sil) ea = sil === "ter" ? [s * 0.196, -s * 0.7, s * 0.092 + SQ, -s * 0.89] : [s * 0.176, -s * 0.648, s * 0.082 + SQ, -s * 0.836];
  if (o.sword || o.teber) pa = "fist";
  if (o.agla) { ea = [s * 0.142, -s * 0.61, s * 0.064, -s * 0.812]; eb = [-s * 0.134, -s * 0.61, -s * 0.044, -s * 0.812]; }   // dirsekler önde aşağıda, iki eli yüzünü örter
  if (kadin) ust(() => ortuArka(ctx, fx, hc, hr, hr * 1.13, { color: o.veil || "#efe6d6", sh: s * 0.148 * W, shY: sh, drop: s * 0.34, lean: moving ? s * 0.05 : 0, on: moving ? 0.72 : 1, sway: Math.sin(t * (moving ? 6.5 : 1.1) + sd) * s * 0.008, lw }));
  if (yuk) ust(() => yukCiz(ctx, s, o, "arka"));
  if (moving) arm(bx, eb, pb, true, -1);
  const gizli = e => o.arka && !moving && !o.agla && Math.abs(e[2]) < s * 0.15 && e[3] > -s * 0.72, GA = gizli(ea), GB = gizli(eb);   // sırtı dönük: önde kavuşan eller gövdenin ardında kalır, yalnız dirsekler görünür
  if (GA || GB) ust(() => { if (GB) arm(bx, eb, pb, false, -1); if (GA) arm(ax, ea, pa, false, 1); });
  boya(etek); const desenli = o.des && s >= 110, ox = moving ? s * 0.05 : 0, GY = { etek, gogus, wy, sh, hem, ox, W };
  if (desenli) { ctx.save(); etek(); ctx.clip(); kumasDeseni(ctx, o.des, [-hw * 1.1, wy + s * 0.02, hw * 1.1, hem + s * 0.03], s * 0.072, s * 0.032, o.trim, o.arka ? null : px => Math.abs(px - ox) < s * 0.052); ctx.restore(); }
  if (detail) { ctx.save(); etek(); ctx.clip(); ctx.strokeStyle = "rgba(0,0,0,.15)"; ctx.lineWidth = Math.max(1, s * 0.007); ctx.beginPath();   // etek kıvrımları
    for (const [a, b] of [[-0.075, -0.125], [-0.105, -0.165], [0.07, 0.1], [0.1, 0.15]]) { ctx.moveTo(X(a), wy + s * 0.05); ctx.quadraticCurveTo(X(a * 1.15), -s * 0.28, X(b) + walk * s * 0.02, hem + s * 0.01); } ctx.stroke(); ctx.restore(); }
  // iç entari: önden görünen şerit (yürürken gittiği yöne kayar), yanlarında kaftanın şeritleri
  const tr = o.trim || shadeHex(robe, 1.35);
  const onu = (y0, w0, y1, w1) => { ctx.fillStyle = inner; ctx.beginPath(); ctx.moveTo(ox - w0, y0); ctx.lineTo(ox + w0, y0); ctx.lineTo(ox + w1, y1); ctx.lineTo(ox - w1, y1); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = tr; ctx.lineWidth = Math.max(1, s * 0.012); ctx.beginPath(); ctx.moveTo(ox - w0, y0); ctx.lineTo(ox - w1, y1); ctx.moveTo(ox + w0, y0); ctx.lineTo(ox + w1, y1); ctx.stroke(); };
  const dikis = (y0, y1) => { ctx.strokeStyle = "rgba(0,0,0,.22)"; ctx.lineWidth = Math.max(1, s * 0.007); ctx.beginPath(); ctx.moveTo(0, y0); ctx.lineTo(0, y1); ctx.stroke(); };   // o.arka: sırtı dönük; önü değil sırt dikişi görünür
  if (o.arka) dikis(wy + s * 0.03, hem); else onu(wy, s * 0.026, hem + s * 0.016, s * 0.04); if (o.kilik) giysiCiz(ctx, s, o, "etek", GY);
  ust(() => {
    boya(gogus); if (desenli) { ctx.save(); gogus(); ctx.clip(); kumasDeseni(ctx, o.des, [-s * 0.15, sh + s * 0.01, s * 0.15, wy], s * 0.072, s * 0.032, o.trim, o.arka ? null : px => Math.abs(px - ox) < s * (o.yaka === "dik" ? 0.085 : 0.056)); ctx.restore(); }
    // boyun, sonra yaka: kaftanın yakası boynu sarar
    ctx.fillStyle = shadeHex(skin, 0.88); ctx.beginPath(); ctx.moveTo(fx - s * 0.028, sh - s * 0.055); ctx.lineTo(fx + s * 0.028, sh - s * 0.055); ctx.lineTo(X(0.042), sh - s * 0.014); ctx.lineTo(X(-0.042), sh - s * 0.014); ctx.closePath(); if (!kadin) ctx.fill();
    if (o.arka) dikis(sh, wy); else { ctx.save(); gogus(); ctx.clip(); onu(sh - s * 0.03, s * 0.042, wy + s * 0.03, s * 0.026); ctx.restore(); }
    if (o.kilik) giysiCiz(ctx, s, o, "gogus", GY);
    if (detail && !o.arka && o.kilik !== "aba") for (let i = 0; i < 4; i++) E(ctx, tr, ox, sh + s * (0.07 + i * 0.065), s * 0.009, s * 0.009);
    if (o.yaka && !o.arka) figurYaka(ctx, s, { ...o, robe, fill, fx: moving ? fx : 0 }, { sh, wy, ox, gogus, lw });
    if (kadin) ortuGerdan(ctx, moving ? fx + s * 0.012 : fx, hc, hr, hr * 1.13, { shY: sh - s * 0.008, w: s * 0.05, d: s * 0.075, lw: Math.max(0.6, s * 0.004) });
    // kuşak, düğümü ve sarkan ucu
    const sash = o.sash || shadeHex(robe, 0.7);
    ctx.fillStyle = sash; ctx.strokeStyle = shadeHex(sash, 0.6); ctx.lineWidth = Math.max(1, s * 0.006);
    ctx.beginPath(); ctx.moveTo(-wx - s * 0.006, wy - s * 0.024); ctx.quadraticCurveTo(0, wy - s * 0.008, wx + s * 0.006, wy - s * 0.024);
    ctx.lineTo(wx + s * 0.007, wy + s * 0.02); ctx.quadraticCurveTo(0, wy + s * 0.038, -wx - s * 0.007, wy + s * 0.02); ctx.closePath(); ctx.fill(); if (detail) ctx.stroke();
    if (o.kemer && detail && !o.arka) kemer(ctx, s, wx, wy, lw);
    else if (detail && !o.arka) { ctx.strokeStyle = shadeHex(sash, 0.72); ctx.beginPath(); ctx.moveTo(-wx, wy); ctx.quadraticCurveTo(0, wy + s * 0.016, wx, wy); ctx.stroke();
      ctx.save(); ctx.translate(-s * 0.058, wy + s * 0.02); ctx.rotate(sarkma(t, sd, moving ? ph * 2 : null, amp)); ctx.translate(s * 0.058, -wy - s * 0.02);
      ctx.fillStyle = shadeHex(sash, 0.9); ctx.beginPath(); ctx.moveTo(-s * 0.07, wy + s * 0.02); ctx.lineTo(-s * 0.045, wy + s * 0.022); ctx.lineTo(-s * 0.05, wy + s * 0.1); ctx.lineTo(-s * 0.078, wy + s * 0.095); ctx.closePath(); ctx.fill(); ctx.strokeStyle = shadeHex(sash, 0.6); ctx.stroke(); ctx.restore(); }
    if (!moving && !o.agla && !GB) arm(bx, eb, pb, false, -1);
    const hx = ea[2], hy = ea[3];
  if (o.act === "carry" && o.kitap) o.kitap.forEach((c, i) => {   // kolunda üst üste yazmalar: kapak, sırt, sayfa kenarı
    const w = s * (0.17 - i * 0.022), kh = s * 0.042, bx0 = hx - s * 0.055 + i * s * 0.008, by = hy - s * 0.022 - (i + 1) * kh;
    ctx.fillStyle = "#f0e4c6"; ctx.fillRect(bx0, by, w, kh); ctx.fillStyle = c; ctx.fillRect(bx0, by, w, kh * 0.24); ctx.fillRect(bx0, by + kh * 0.76, w, kh * 0.24); ctx.fillRect(bx0, by, s * 0.018, kh);
    ctx.strokeStyle = shadeHex(c, 0.55); ctx.lineWidth = Math.max(0.8, s * 0.005); ctx.strokeRect(bx0, by, w, kh); });
  if (o.asa) asaCiz(ctx, s, hx, hy, t, o.asaR);
  if (yuk) { yukCiz(ctx, s, o, "ip"); yukCiz(ctx, s, o, "kucak"); yukCiz(ctx, s, o, "el", [hx, hy + s * 0.03]); }
  if (o.teber) {   // teber: sap gövdenin önünde, el sapı kavrar; ağız yukarıda
    const px = hx, top = -s * 1.25;
    ctx.strokeStyle = "#3a2412"; ctx.lineWidth = Math.max(2, s * 0.022); ctx.beginPath(); ctx.moveTo(px, -s * 0.02); ctx.lineTo(px, top); ctx.stroke();
    ctx.strokeStyle = "#6a4426"; ctx.lineWidth = Math.max(1, s * 0.012); ctx.beginPath(); ctx.moveTo(px - s * 0.003, -s * 0.04); ctx.lineTo(px - s * 0.003, top); ctx.stroke();
    ctx.fillStyle = "#c9a24a"; ctx.fillRect(px - s * 0.016, top + s * 0.02, s * 0.032, s * 0.02);
    ctx.fillStyle = "#cfd6dc"; ctx.strokeStyle = "#7a8088"; ctx.lineWidth = Math.max(1, s * 0.006);
    ctx.beginPath(); ctx.moveTo(px, top - s * 0.09); ctx.quadraticCurveTo(px + s * 0.11, top - s * 0.01, px + s * 0.09, top + s * 0.11); ctx.quadraticCurveTo(px + s * 0.04, top + s * 0.05, px, top + s * 0.07); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(px, top - s * 0.02); ctx.lineTo(px - s * 0.05, top + s * 0.01); ctx.lineTo(px, top + s * 0.03); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
    if (yuk && yuk.yer !== "bas") yukCiz(ctx, s, o, "omuz");
    if (!o.agla && !sil && !GA && !(yuk && yuk.yer === "bas")) arm(ax, ea, pa, false, pa === "open" ? -1 : 1);
    if (yuk && yuk.dirsek) yukCiz(ctx, s, o, "kol", ea);
  if (o.sword) { const a = -1.2 + (o.act === "talk" ? Math.sin(t * 3 + sd) * 0.7 : 0); ctx.strokeStyle = "#dfe4ea"; ctx.lineWidth = Math.max(1, s * 0.022); ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + Math.cos(a) * s * 0.45, hy + Math.sin(a) * s * 0.45); ctx.stroke(); ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = Math.max(1, s * 0.02); ctx.beginPath(); ctx.moveTo(hx - s * 0.03, hy + s * 0.02); ctx.lineTo(hx + s * 0.03, hy - s * 0.02); ctx.stroke(); }
  });
  // baş: konuşan hafifçe sallanır, dinleyen arada bir başını onaylar gibi eğer
  const nod = talking ? Math.sin(t * 2.1 + sd) * 0.035 : listening ? Math.pow(Math.max(0, Math.sin(t * 1.5 + sd)), 6) * 0.09 : 0;
  ctx.save(); if (egil) { ctx.translate(0, wy); ctx.rotate(egil); ctx.translate(0, -wy); }
  if (o.gen) { ctx.translate(fx, 0); ctx.scale(1 / o.gen, 1); ctx.translate(-fx, 0); }   // omuzlar geniş ya da dar; baş kendi ölçüsünde
  if (nod) { ctx.translate(fx, hc + hr * 1.1); ctx.rotate(nod); ctx.translate(-fx, -(hc + hr * 1.1)); }
  if (!o.arka) baslikArkasi(ctx, hat, fx, hc, hr, { cap: o.hatColor });
  let look = o.look ?? (moving ? 0.55 : listening || talking ? 0 : bakis(t, sd, 3.1) * 0.6);   // boş duran arada bir çevresine bakar
  if (o.scan) { const q = ((t * 0.11 + sd * 0.37) % 1 + 1) % 1, bump = (a, b) => q > a && q < b ? Math.sin((q - a) / (b - a) * Math.PI) : 0; look = Math.min(1, 1.6 * bump(0.1, 0.26)) - Math.min(1, 1.6 * bump(0.55, 0.7)); }
  const yakin = !o.arka && basPx(ctx, hr) >= YAKIN && basCiz(ctx, fx, hc, hr, { ...o, skin, hat, brow: o.brow }, 0.12 + look * 0.32, { t, talk: talking ? 1 : 0, sd, expr: o.expr });   // yakından: konuşma ekranındaki gibi ayrıntılı baş
  if (!yakin) {
  if (o.arka) ense(ctx, fx, hc, hr, hr * 1.13, skin, typeof o.beard === "string" && o.beard ? o.beard : "#2a1a10");   // ense: ten, kısa tıraşlı saç, kulaklar
  else if (o.yuz) { for (const k of [-1, 1]) E(ctx, shadeHex(skin, 0.9), fx + k * hr * o.yuz.g * 0.98, hc + hr * 0.08, hr * 0.15, hr * 0.24); kafa(ctx, fx, hc, hr, hr * 1.13 * o.yuz.y, o.yuz); ctx.fillStyle = skin; ctx.fill(); if (detail) { ctx.strokeStyle = shadeHex(skin, 0.74); ctx.lineWidth = Math.max(0.6, s * 0.0035); ctx.stroke(); } }
  else E(ctx, skin, fx, hc, hr, hr * 1.13);
  if (!o.arka) drawFace(ctx, { eye: o.eye, fx, hc, s, hr, ry: hr * 1.13, ex: s * (0.016 + look * 0.022), skin, beard: o.beard, beardLen: o.beardLen ?? (0.8 + 0.5 * ((sd * 0.618) % 1)), brow: o.brow, ks: o.ks, gz: o.gz, yuz: o.yuz, dd: o.dd, cil: o.cil, al: o.al, yara: o.yara, t, sd, talking, female: hat === "yasmak", detail, gozluk: o.gozluk });
  if (o.biyik && detail && !o.arka) biyikCiz(ctx, s, o.biyik, fx + s * (0.016 + look * 0.022) * 0.9, hc);
  }
  // başlık
  const bo = { cap: o.hatColor, en: o.yuz ? o.yuz.g : 1, ry: hr * 1.13, arka: o.arka, plume: o.plume, h: o.hatH, egik: o.egik, dol: o.dol };
  if ((o.rank === "vezir" || VEZIR[hat]) && hat !== "yasmak") baslikCiz(ctx, VEZIR[hat] ? hat : "kallavi", fx, hc, hr, bo);
  else if (hat === "sarik" || hat === "kavuk") {
    // Rütbeye göre sarık: padişahın kallavisi en büyük, şehzadeninki sorguçlu; vezir yüksek kallavi, âlim geniş örfi, halk küçük sarık.
    const RK = RANK[o.rank] || { w: 1, h: hat === "kavuk" ? 1 : 0.85 };
    drawSarik(ctx, fx, hc, hr, { cap: o.hatColor === "none" ? false : (o.hatColor || RK.cap || "#a8452f"), w: RK.w, h: RK.h, en: o.yuz ? o.yuz.g : 1, ...(o.sr || null), ...(o.arka ? { kalem: false, cicek: null } : null), plume: o.arka ? null : o.plume || RK.plume, t, ry: hr * 1.13 });
  } else if (hat === "bork") {   // yeniçeri börkü: ak keçe, altın alınlık ve kaşıklık, arkaya sarkan yatırma
    if (o.arka) drawBork(ctx, fx, hc, hr, { arka: true }); else baslikCiz(ctx, "bork", fx, hc, hr, bo);
  } else if (hat === "yasmak" && o.arka) {   // arkadan: başörtüsü başı ve omuzları örter, sırta iner
    const v = o.veil || "#efe6d6"; ctx.fillStyle = v; ctx.strokeStyle = shadeHex(v, 0.72); ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(fx, hc - hr * 1.3); ctx.bezierCurveTo(fx - hr * 1.05, hc - hr * 1.3, fx - hr * 1.3, hc - hr * 0.4, fx - hr * 1.2, hc + hr * 0.6); ctx.bezierCurveTo(fx - hr * 1.4, hc + hr * 1.9, fx - hr * 2, hc + hr * 3, fx - hr * 1.7, hc + hr * 5.2); ctx.quadraticCurveTo(fx, hc + hr * 5.8, fx + hr * 1.7, hc + hr * 5.2); ctx.bezierCurveTo(fx + hr * 2, hc + hr * 3, fx + hr * 1.4, hc + hr * 1.9, fx + hr * 1.2, hc + hr * 0.6); ctx.bezierCurveTo(fx + hr * 1.3, hc - hr * 0.4, fx + hr * 1.05, hc - hr * 1.3, fx, hc - hr * 1.3); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); for (const [a, b] of [[-0.5, -0.9], [0.15, 0.1], [0.7, 1.05]]) { ctx.moveTo(fx + a * hr, hc + hr * 0.7); ctx.quadraticCurveTo(fx + (a + b) / 2 * hr, hc + hr * 3, fx + b * hr, hc + hr * 5); } ctx.stroke();
  } else if (hat === "yasmak") {
    basortuFront(ctx, fx, hc, hr, hr * 1.13, { color: o.veil || "#efe6d6", cap: o.hotoz === false ? false : (o.hotoz || shadeHex(robe, 0.85)), lw: detail ? undefined : 0.6 });
  } else if (!(hat !== "sarik" && baslikCiz(ctx, hat, fx, hc, hr, bo))) halkBaslik(ctx, hat, fx, hc, hr, o);
  if (yuk && yuk.yer === "bas") yukCiz(ctx, s, o, "bas", [fx, basTepe(hat, hc, hr)]);
  if (o.plume && hat !== "bork" && hat !== "sarik" && hat !== "kavuk") { E(ctx, o.plume, fx + s * 0.035, hc - s * 0.2, s * 0.016, s * 0.055); E(ctx, "#E8C27A", fx + s * 0.035, hc - s * 0.15, s * 0.011, s * 0.011); }
  ctx.restore();   // baş
  if (yuk && yuk.yer === "bas") ust(() => arm(ax, ea, "fist", false, 1));   // tablayı başının yanından tutar
  if (o.agla) { arm(bx, eb, pb, false, -1); arm(ax, ea, pa, false, 1); }   // ağlayan: elleri yüzünün önünde
  if (sil) {   // yanağından yaş, şakağından ter damlar; mendil elinde
    for (let i = 0; i < 3; i++) { const u = (t * 0.55 + i / 3 + sd * 0.1) % 1, dx = sil === "ter" ? -s * 0.058 : i % 2 ? -s * 0.034 : -s * 0.026, dy = sil === "ter" ? -s * (0.95 - u * 0.09) : -s * (0.888 - u * 0.075), q = s * 0.0085 * Math.sin(Math.min(1, u * 1.6 + 0.2) * 2.4); if (q > 0) { E(ctx, "#5f9cc4", fx + dx, dy, q * 1.25, q * 1.6); E(ctx, "#d8f0fb", fx + dx - q * 0.2, dy - q * 0.3, q * 0.7, q * 0.95); } }
    const [ex, ey, wx1, wy1] = ea, L = Math.hypot(wx1 - ex, wy1 - ey) || 1, hx1 = wx1 + (wx1 - ex) / L * s * 0.062, hy1 = wy1 + (wy1 - ey) / L * s * 0.062, m = (a, b) => [hx1 + a * s, hy1 + b * s]; arm(ax, ea, "fist", false, 1);
    ctx.beginPath(); ctx.moveTo(...m(-0.03, -0.026)); ctx.quadraticCurveTo(...m(0.002, -0.04), ...m(0.03, -0.016)); ctx.quadraticCurveTo(...m(0.034, 0.018), ...m(0.022, 0.058)); ctx.quadraticCurveTo(...m(0.004, 0.046), ...m(-0.012, 0.07)); ctx.quadraticCurveTo(...m(-0.03, 0.03), ...m(-0.03, -0.026)); ctx.closePath(); ctx.fillStyle = "#fbf7ec"; ctx.fill(); ctx.strokeStyle = "#b9ab8a"; ctx.lineWidth = Math.max(0.7, s * 0.004); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(...m(0.006, -0.02)); ctx.quadraticCurveTo(...m(0.012, 0.012), ...m(0.004, 0.044)); ctx.moveTo(...m(-0.014, -0.014)); ctx.quadraticCurveTo(...m(-0.012, 0.02), ...m(-0.014, 0.054)); ctx.stroke(); }
  ctx.restore();
}
// sarık, börk ve başörtüsü dışındaki başlıklar; ayakta ve oturan insan aynısını giyer (basliklar.js)
export function baslik(ctx, hat, fx, hc, hr, o = {}) { baslikCiz(ctx, hat, fx, hc, hr, { cap: o.hatColor, en: o.yuz ? o.yuz.g : 1, ry: hr * 1.13, h: o.hatH, egik: o.egik, dol: o.dol }); }

export function bubble(ctx, x, y, text, a, fs, sol = 0) {
  if (a <= 0 || !text) return;
  ctx.save(); ctx.globalAlpha = a;
  ctx.font = _t`italic 500 ${fs}px Spectral, Georgia, serif`;
  const tw = ctx.measureText(text).width, pw = tw + fs * 1.1, ph = fs * 1.7;
  const M = ctx.getTransform(), x0 = (0 - M.e) / M.a, x1 = (ctx.canvas.width - M.e) / M.a, pad = fs * 0.4;
  const bx = Math.max(x0 + pad, sol && sol + pad, Math.min(x1 - pw - pad, x - pw / 2)), by = Math.max((0 - M.f) / M.d + pad, y - ph - fs * 0.5);   // yanlardan ve üstten taşmaz
  ctx.fillStyle = "rgba(251,246,234,.95)"; ctx.strokeStyle = "rgba(90,60,30,.5)"; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx, by, pw, ph, fs * 0.5) : ctx.rect(bx, by, pw, ph); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - fs * 0.3, by + ph); ctx.lineTo(x, by + ph + fs * 0.5); ctx.lineTo(x + fs * 0.3, by + ph); ctx.fill();
  ctx.fillStyle = "#3a2414"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(text, bx + fs * 0.55, by + ph / 2);
  ctx.restore();
}
// Şehzadenin adı duyuldukça arka plandaki insanlar onu konuşur (soylenti.js doldurur).
export const fame = { pairs: [] };
// İki kişi sırayla konuşur: her cümle ~3,5 sn. Söylenti varsa her ikinci konuşma şehzade hakkındadır.
export function chat(ctx, t, pairs, a, b, fs, seed = 0) {
  const n = Math.floor((t + seed) / 3.6), k = ((t + seed) % 3.6) / 3.6, al = k < 0.1 ? k / 0.1 : k > 0.88 ? (1 - k) / 0.12 : 1;
  const ci = Math.floor(n / 2), F = fame.pairs;
  const pair = F.length && ci % 2 ? F[Math.floor(ci / 2 + seed) % F.length] : pairs[ci % pairs.length], who = n % 2 ? b : a;
  if (SAHNE.kenar && who[0] < SAHNE.kenar) return;   // önde duranın arkasında kaldı
  bubble(ctx, who[0], who[1], pair[n % 2], al, fs, SAHNE.kenar);
}
export function birds(ctx, x0, y0, n, s, t, dir = 1) {
  ctx.strokeStyle = "rgba(30,24,20,.6)"; ctx.lineWidth = Math.max(1, s * 0.12); ctx.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const x = x0 - i * s * 2.4 * dir, y = y0 + Math.sin(i * 1.7) * s * 1.6, f = Math.sin(t * 9 + i) * s * 0.5;
    ctx.beginPath(); ctx.moveTo(x - s, y - f); ctx.quadraticCurveTo(x - s * 0.4, y - s * 0.2, x, y); ctx.quadraticCurveTo(x + s * 0.4, y - s * 0.2, x + s, y - f); ctx.stroke();
  }
}
export function shadeHex(hex, k) {
  const c = v => Math.max(0, Math.min(255, Math.round(v * k)));
  if (hex[0] !== "#") return `rgb(${(hex.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(v => c(+v)).join(",")})`;   // zaten koyulaştırılmış renk
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
}
export const flicker = (t, i = 0) => 0.8 + 0.2 * Math.sin(t * 7 + i) * Math.sin(t * 3.3 + i * 2);

export const GARDEN_TALK = [
  [_t("Güller bu yıl geç açtı."), _t("Yusuf Usta'nın eli değdi mi açar.")],
  [_t("Valide hanım bahçeye inecek mi?"), _t("İkindiden sonra, dediler.")],
  [_t("Ulak geldi diyorlar…"), _t("Sus, duyan olur!")],
  [_t("Havuzun suyu ne serin."), _t("Dağdan gelir, kardeşim.")],
  [_t("Şehzademiz büyümüş maşallah."), _t("Babasına çekmiş.")],
];
export const HAMAM_TALK = [
  [_t("Fırına odun yetişmiyor usta."), _t("Bursa'nın çinileri beklesin.")],
  [_t("Su bugün pek sıcak."), _t("Külhancı odunu bol atmış.")],
  [_t("Yollar açık mı hemşerim?"), _t("Açık, kervan cumaya varır.")],
];
export const YARD_TALK = [
  [_t("Nöbet kaçta değişiyor?"), _t("Akşam ezanından sonra.")],
  [_t("Kılıcını bilemişsin."), _t("Ferhad Ağa görse beğenir mi?")],
  [_t("Bali yine yayını kırmış!"), _t("Hep fazla geriyor o.")],
];
export const GATE_TALK = [
  [_t("Hacı Ömer'in sandıkları geldi."), _t("Bursa ipeği var mı?")],
  [_t("Arzuhalim kabul olur mu?"), _t("Kâtip efendiye götür.")],
  [_t("Kervan Bursa'dan geliyor."), _t("Yollar kurumuş, iyi.")],
];

