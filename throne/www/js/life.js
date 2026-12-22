// Akan hayat: mekânlarda arka planda hep bir şeyler olur. İnsanlar yürür, konuşur, çalışır;
// kuşlar uçar, su halkalanır. Burada figürler ve konuşma balonları var; mekânlar flat.js'te.
import { bakis, kumas } from "./canli.js";
import { basortuBack, basortuFront } from "./basortu.js";
import { drawFace } from "./face.js";
import { drawHand, sleeve } from "./el.js";
import { _t } from "./i18n.js";
import { drawSarik, drawBork } from "./sarik.js";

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
// Oyuncunun kendisi: hep aynı yüz, aynı kısa sakal, şehzade sarığı. Bütün sahnelerde bu kullanılır.
export const ME = { rank: "sehzade", hat: "kavuk", beard: "#6a3a1e", beardLen: 0, brow: "#5a3018", eye: "#4a3020", seed: 4.2 };
// Ayakta bir insan: omuzlu kaftan, iç entari, kuşak, dirsekli iki kol, eller, pabuçlar, yüz ve başlık.
// o.act: stand | walk | talk | carry | bend · o.dir: 1 sağa, -1 sola · o.hat: sarik | bork | yasmak | takke | kavuk | none
// o.backTo: [x, y] arka elin gideceği yer (s birimi) · o.beard: sakal rengi · o.trim: kaftan şeridi · o.sash: kuşak · o.inner: iç entari · o.armTo: [x, y] sağ elin gideceği yer (s birimi)
// Büyük konuşma sahnesinde arka plandaki küçük kişiler çizilmez (konuşanlar önde duruyor)
export const SAHNE = { bos: false };
export function person(ctx, x, y, s, o = {}) {
  if (SAHNE.bos && !o.kal) return;
  const t = o.t || 0, robe = o.robe || "#5a3a2a", skin = o.skin || "#d9a882", sd = o.seed || 0, line = shadeHex(robe, 0.55);
  const inner = o.inner || "#efe3c8", detail = s >= 46;
  ctx.save(); ctx.translate(x, y); ctx.scale(o.dir || 1, 1); ctx.lineCap = "round"; ctx.lineJoin = "round";
  E(ctx, "rgba(0,0,0,.22)", 0, 0, s * 0.2, s * 0.035);
  const amp = o.amp ?? 1, moving = o.act === "walk" || o.act === "carry";
  // o.say: true konuşuyor, false dinliyor (balonla eşzamanlı); yoksa act "talk" kendi temposunda konuşur
  const talking = o.say ?? (o.act === "talk" && Math.sin(t * 0.9 + sd) > 0), listening = o.say === false;
  const ph = t * 6.5, walk = moving ? Math.sin(ph) * amp : 0;
  const bob = moving ? (1 - Math.cos(ph * 2)) * 0.5 * s * 0.016 * amp : Math.sin(t * 1.3 + sd) * s * 0.003;
  // bacaklar ve pabuçlar (eteğin altından görünür)
  const pabuc = o.shoe || "#7a2a1e", leg = shadeHex(inner, 0.8);
  const foot = (side, p) => {
    const sw = moving ? Math.sin(p) * amp : 0, lift = moving ? Math.max(0, Math.cos(p)) * amp : 0, run = o.run ? 1.35 : 1;
    const fx = side * s * (moving ? 0.018 : 0.045) + sw * s * 0.115 * run, fy = -lift * s * 0.05 * run;
    if (moving) {   // kalça sabit, diz öne bükülür, ayak yere topukla basar
      const hipX = side * s * 0.012, hipY = -s * 0.34 - bob, kx = (hipX + fx) / 2 + s * (0.02 + lift * 0.055), ky = -s * 0.185 - lift * s * 0.03;
      ctx.strokeStyle = leg; ctx.lineWidth = s * 0.058; ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.lineTo(kx, ky); ctx.stroke(); ctx.lineWidth = s * 0.044; ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(fx, fy - s * 0.026); ctx.stroke();
      if (detail) { ctx.strokeStyle = shadeHex(leg, 0.8); ctx.lineWidth = Math.max(1, s * 0.006); ctx.beginPath(); ctx.moveTo(kx - s * 0.02, ky + s * 0.01); ctx.lineTo(kx + s * 0.018, ky + s * 0.012); ctx.stroke(); }
      ctx.save(); ctx.translate(fx, fy - s * 0.01); ctx.rotate(-Math.max(-0.35, Math.min(0.45, sw * 0.35 - lift * 0.5)) * (lift > 0.02 || sw > 0.5 ? 1 : 0)); ctx.translate(-fx, -(fy - s * 0.01));
    } else { ctx.save(); ctx.strokeStyle = leg; ctx.lineWidth = s * 0.042; ctx.beginPath(); ctx.moveTo(side * s * 0.04, -s * 0.12 - bob); ctx.lineTo(fx, fy - s * 0.026); ctx.stroke(); }
    // sade pabuç: yuvarlak topuk, düz taban, ucu hafifçe kalkık; üstte tek çizgi ağız
    if (!detail) { ctx.fillStyle = pabuc; ctx.beginPath(); ctx.ellipse(fx + s * 0.022, fy - s * 0.012, s * 0.042, s * 0.017, 0, 0, TAU); ctx.fill(); ctx.restore(); return; }
    ctx.fillStyle = pabuc; ctx.strokeStyle = shadeHex(pabuc, 0.6); ctx.lineWidth = Math.max(1, s * 0.006);
    ctx.beginPath(); ctx.moveTo(fx - s * 0.022, fy - s * 0.002);
    ctx.quadraticCurveTo(fx + s * 0.02, fy + s * 0.004, fx + s * 0.052, fy - s * 0.002);
    ctx.quadraticCurveTo(fx + s * 0.068, fy - s * 0.006, fx + s * 0.07, fy - s * 0.016);
    ctx.quadraticCurveTo(fx + s * 0.04, fy - s * 0.018, fx + s * 0.018, fy - s * 0.03);
    ctx.lineTo(fx - s * 0.016, fy - s * 0.032);
    ctx.quadraticCurveTo(fx - s * 0.032, fy - s * 0.026, fx - s * 0.03, fy - s * 0.012);
    ctx.quadraticCurveTo(fx - s * 0.03, fy - s * 0.003, fx - s * 0.022, fy - s * 0.002); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,.18)"; ctx.beginPath(); ctx.moveTo(fx - s * 0.018, fy - s * 0.026); ctx.quadraticCurveTo(fx + s * 0.02, fy - s * 0.024, fx + s * 0.045, fy - s * 0.012); ctx.stroke(); ctx.restore();
  };
  foot(-1, ph); foot(1, ph + Math.PI);
  ctx.translate(0, -bob); if (moving) ctx.rotate((o.run ? 0.1 : 0.035) * amp + Math.sin(ph * 2 + 0.6) * 0.01 * amp);
  // ayakta: ağırlık bir bacaktan ötekine geçer, gövde kalçadan hafifçe salınır (eli bir yere değenler kımıldamaz)
  else if (!o.armTo && !o.backTo && o.act !== "bend") { const q = Math.sin(t * 0.42 + sd * 1.7), k = q * (1.5 - 0.5 * q * q); ctx.translate(k * s * 0.007, -s * 0.3); ctx.rotate(k * 0.011); ctx.translate(0, s * 0.3); }
  if (o.act === "bend") { ctx.translate(0, -s * 0.42); ctx.rotate(0.24 + Math.sin(t * 2.2) * 0.05); ctx.translate(0, s * 0.42); }   // belden eğilir
  const sh = -s * 0.8, hem = moving ? -s * 0.15 : -s * 0.1, TX = moving ? 0.86 : 1, SHX = moving ? 0.075 : 0.12;   // omuz ve etek hizası
  // kol: omuzdan dirseğe, dirsekten ele; geniş yen, el
  const arm = (sx, sy, ex, ey, hx, hy, back, p = "rest") => {
    const c = back ? shadeHex(robe, 0.82) : robe, sk = back ? shadeHex(skin, 0.9) : skin;
    if (!detail) { for (const [w, col] of [[s * 0.075, line], [s * 0.06, c]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy); ctx.stroke(); } E(ctx, sk, hx, hy, s * 0.026, s * 0.024); return; }
    const w = sleeve(ctx, [sx, sy, ex, ey, hx, hy], s * 0.07, s * 0.078, { robe: c, line, trim: back ? null : (o.trim || null), lw: Math.max(1, s * 0.01) }), L = s * 0.088;
    drawHand(ctx, hx - Math.cos(w.a) * L * 0.14, hy - Math.sin(w.a) * L * 0.14, w.a, L, p, { skin: sk, side: back ? -1 : 1 });
  };

  // Kol iki kemikli: omuzdan sarkaç gibi döner, dirsek yalnız öne bükülür (asla geriye ya da 180°).
  // a: üst kolun dikeyle açısı (+ öne), b: dirseğin bükümü (0 düz, + ön kol öne/yukarı kalkar)
  const LU = s * 0.165, LF = s * 0.155;
  const pose = (sx, sy, a, b) => { const ex = sx + Math.sin(a) * LU, ey = sy + Math.cos(a) * LU, f = a + Math.max(0, b); return [ex, ey, ex + Math.sin(f) * LF, ey + Math.cos(f) * LF]; };
  // hedefe uzanan kol (ters kinematik): dirsek aşağıda kalır, ön kol öne bükülür
  const reach = (sx, sy, hx, hy) => {
    let dx = hx - sx, dy = hy - sy, d = Math.hypot(dx, dy); const max = (LU + LF) * 0.995;
    if (d > max) { dx *= max / d; dy *= max / d; d = max; }
    const phi = Math.atan2(dx, dy), al = Math.acos(Math.max(-1, Math.min(1, (LU * LU + d * d - LF * LF) / (2 * LU * d || 1))));
    const a = phi - al, ex = sx + Math.sin(a) * LU, ey = sy + Math.cos(a) * LU; return [ex, ey, sx + dx, sy + dy];
  };
  // arka kol (gövdenin arkasında): yürürken öndeki kolun tersine sallanır
  { const a = moving ? -walk * (o.run ? 0.75 : 0.5) * amp + 0.05 : 0.04 + Math.sin(t * 0.8 + sd) * 0.03, b = moving ? (o.run ? 1.35 : 0.24) + Math.max(0, -walk) * 0.4 : 0.18;
    const [ex, ey, hx, hy] = o.backTo ? reach(-s * SHX, sh + s * 0.04, o.backTo[0] * s, o.backTo[1] * s) : pose(-s * (moving ? 0.03 : SHX), sh + s * 0.04, a, b); arm(-s * (moving && !o.backTo ? 0.03 : SHX), sh + s * 0.04, ex, ey, hx, hy, true, o.backPose || "rest"); }
  // kaftan: omuzlar yuvarlak, etek genişler
  ctx.fillStyle = robe; ctx.strokeStyle = line; ctx.lineWidth = Math.max(1, s * 0.012);
  // kaftan: boyundan omza eğim, yuvarlak omuz, bele hafif daralır, kuşaktan eteğe açılır
  const wy = -s * 0.48, wx = s * 0.128, hw = s * 0.19 + Math.abs(walk) * s * 0.01, sw = walk * s * 0.02;
  // etek gövdeyi geriden izler: yürürken arkaya savrulur, dururken hafif dalgalanır
  const sav = moving ? (0.016 + 0.014 * Math.sin(ph * 2 - 1.1)) * s * amp * (o.run ? 1.9 : 1) : Math.sin(t * 0.9 + sd) * s * 0.002, dal = moving ? Math.sin(ph * 2 - 0.4) * s * 0.008 * amp : 0;
  const body = () => {
    ctx.beginPath(); ctx.moveTo(-s * 0.045, sh - s * 0.025);
    ctx.quadraticCurveTo(-s * 0.1, sh - s * 0.012, -s * 0.135, sh + s * 0.01); ctx.quadraticCurveTo(-s * 0.16, sh + s * 0.03, -s * 0.152, sh + s * 0.1);
    ctx.quadraticCurveTo(-s * 0.142, sh + s * 0.22, -wx, wy); ctx.quadraticCurveTo(-s * 0.15 - sav * 0.5, -s * 0.3, -hw - sw - sav, hem - sav * 0.35);
    ctx.quadraticCurveTo(-sav, hem + s * 0.025 + dal, hw - sw - sav * 0.4, hem);
    ctx.quadraticCurveTo(s * 0.15, -s * 0.3, wx, wy); ctx.quadraticCurveTo(s * 0.142, sh + s * 0.22, s * 0.152, sh + s * 0.1);
    ctx.quadraticCurveTo(s * 0.16, sh + s * 0.03, s * 0.135, sh + s * 0.01); ctx.quadraticCurveTo(s * 0.1, sh - s * 0.012, s * 0.045, sh - s * 0.025); ctx.closePath();
  };
  ctx.save(); ctx.scale(TX, 1);   // yürüyen yandan görünür: gövde daralır, ön şerit gittiği yöne kayar
  body(); ctx.fill(); ctx.stroke();
  // gölge: bir yanı koyu, belde içe kıvrım
  ctx.save(); body(); ctx.clip();
  ctx.fillStyle = "rgba(0,0,0,.12)"; ctx.beginPath(); ctx.moveTo(s * 0.08, sh - s * 0.02); ctx.lineTo(s * 0.2, sh); ctx.lineTo(hw + s * 0.02, hem + s * 0.03); ctx.lineTo(s * 0.11, hem + s * 0.03); ctx.quadraticCurveTo(s * 0.1, -s * 0.3, s * 0.095, wy); ctx.closePath(); ctx.fill();
  if (detail) { ctx.strokeStyle = "rgba(0,0,0,.13)"; ctx.lineWidth = Math.max(1, s * 0.008); ctx.beginPath(); ctx.moveTo(-s * 0.09, wy + s * 0.05); ctx.quadraticCurveTo(-s * 0.11, -s * 0.28, -s * 0.13, hem + s * 0.01); ctx.moveTo(s * 0.07, wy + s * 0.05); ctx.quadraticCurveTo(s * 0.08, -s * 0.28, s * 0.09, hem + s * 0.01); ctx.stroke(); }   // etek kıvrımları
  ctx.restore();
  if (moving) ctx.translate(s * 0.05, 0);
  // iç entari (V yaka ve önden görünen şerit), ön şeritler, kuşak
  ctx.fillStyle = inner; ctx.beginPath(); ctx.moveTo(-s * 0.045, sh - s * 0.015); ctx.lineTo(s * 0.045, sh - s * 0.015); ctx.lineTo(s * 0.028, wy); ctx.lineTo(s * 0.036, hem + s * 0.01); ctx.lineTo(-s * 0.036, hem + s * 0.01); ctx.lineTo(-s * 0.028, wy); ctx.closePath(); ctx.fill();
  const tr = o.trim || shadeHex(robe, 1.35);
  ctx.strokeStyle = tr; ctx.lineWidth = Math.max(1, s * 0.012);
  ctx.beginPath(); ctx.moveTo(-s * 0.045, sh - s * 0.015); ctx.lineTo(-s * 0.028, wy); ctx.lineTo(-s * 0.036, hem + s * 0.01); ctx.moveTo(s * 0.045, sh - s * 0.015); ctx.lineTo(s * 0.028, wy); ctx.lineTo(s * 0.036, hem + s * 0.01); ctx.stroke();
  if (detail) for (let i = 0; i < 4; i++) E(ctx, tr, 0, sh + s * (0.07 + i * 0.07), s * 0.01, s * 0.01);
  if (moving) ctx.translate(-s * 0.05, 0);
  const sash = o.sash || shadeHex(robe, 0.7);
  ctx.fillStyle = sash; ctx.strokeStyle = shadeHex(sash, 0.6); ctx.lineWidth = Math.max(1, s * 0.006);
  ctx.beginPath(); ctx.moveTo(-wx - s * 0.006, wy - s * 0.022); ctx.quadraticCurveTo(0, wy - s * 0.008, wx + s * 0.006, wy - s * 0.022);
  ctx.lineTo(wx + s * 0.008, wy + s * 0.02); ctx.quadraticCurveTo(0, wy + s * 0.036, -wx - s * 0.008, wy + s * 0.02); ctx.closePath(); ctx.fill(); if (detail) ctx.stroke();
  if (detail) {   // kuşağın düğümü ve sarkan ucu
    ctx.strokeStyle = shadeHex(sash, 0.72); ctx.beginPath(); ctx.moveTo(-wx, wy + s * 0.002); ctx.quadraticCurveTo(0, wy + s * 0.016, wx, wy + s * 0.002); ctx.stroke();
    ctx.save(); ctx.translate(-s * 0.058, wy + s * 0.02); ctx.rotate(kumas(t, sd, moving ? ph * 2 : null, amp)); ctx.translate(s * 0.058, -wy - s * 0.02);
    ctx.fillStyle = shadeHex(sash, 0.9); ctx.beginPath(); ctx.moveTo(-s * 0.07, wy + s * 0.02); ctx.lineTo(-s * 0.045, wy + s * 0.022); ctx.lineTo(-s * 0.05, wy + s * 0.1); ctx.lineTo(-s * 0.078, wy + s * 0.095); ctx.closePath(); ctx.fill(); ctx.strokeStyle = shadeHex(sash, 0.6); ctx.stroke(); ctx.restore();
  }
  ctx.restore();
  // ön kol: duruma göre
  let hx, hy, ex, ey;
  const SX = s * (moving && !o.armTo ? 0.04 : SHX), SY = sh + s * 0.04;
  if (o.armTo) { if (o.elbowTo) { ex = o.elbowTo[0] * s; ey = o.elbowTo[1] * s; hx = o.armTo[0] * s; hy = o.armTo[1] * s; } else [ex, ey, hx, hy] = reach(SX, SY, o.armTo[0] * s, o.armTo[1] * s); }
  else if (o.act === "talk" && (talking || o.say === undefined)) {   // el göğüs hizasına kalkar; konuşurken sözü vurgular, sonra iner
    const g = o.say ? 0.55 + 0.45 * Math.sin(t * 1.7 + sd) : Math.max(0, Math.sin(t * 0.9 + sd)), gg = g * g * (3 - 2 * g), beat = talking ? Math.sin(t * 6 + sd) * 0.12 * gg : 0;
    [ex, ey, hx, hy] = pose(SX, SY, 0.1 + gg * 0.16, 0.3 + gg * 1.55 + beat);
  } else if (o.act === "carry") [ex, ey, hx, hy] = pose(SX, SY, 0.1, 1.05);
  else if (o.act === "bend") { const k = Math.sin(t * 4) * 0.5; [ex, ey, hx, hy] = pose(SX, SY, 0.45 + k * 0.2, 0.25); }
  else [ex, ey, hx, hy] = pose(SX, SY, moving ? walk * (o.run ? 0.75 : 0.5) * amp + 0.05 : 0.05 + Math.sin(t * 0.8 + sd + 1) * 0.03, moving ? (o.run ? 1.35 : 0.24) + Math.max(0, walk) * 0.4 : 0.16);
  if (o.act === "carry") { // testi ya da sepet, elin altında
    ctx.fillStyle = o.item || "#9a6a3a"; ctx.beginPath(); ctx.ellipse(hx + s * 0.03, hy + s * 0.07, s * 0.07, s * 0.085, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = shadeHex(o.item || "#9a6a3a", 0.6); ctx.lineWidth = Math.max(1, s * 0.01); ctx.stroke();
  }
  if (o.teber) {   // teber: sap gövdenin önünde, el sapı kavrar; ağız yukarıda
    const px = hx, top = -s * 1.25;
    ctx.strokeStyle = "#3a2412"; ctx.lineWidth = Math.max(2, s * 0.022); ctx.beginPath(); ctx.moveTo(px, -s * 0.02); ctx.lineTo(px, top); ctx.stroke();
    ctx.strokeStyle = "#6a4426"; ctx.lineWidth = Math.max(1, s * 0.012); ctx.beginPath(); ctx.moveTo(px - s * 0.003, -s * 0.04); ctx.lineTo(px - s * 0.003, top); ctx.stroke();
    ctx.fillStyle = "#c9a24a"; ctx.fillRect(px - s * 0.016, top + s * 0.02, s * 0.032, s * 0.02);
    ctx.fillStyle = "#cfd6dc"; ctx.strokeStyle = "#7a8088"; ctx.lineWidth = Math.max(1, s * 0.006);
    ctx.beginPath(); ctx.moveTo(px, top - s * 0.09); ctx.quadraticCurveTo(px + s * 0.11, top - s * 0.01, px + s * 0.09, top + s * 0.11); ctx.quadraticCurveTo(px + s * 0.04, top + s * 0.05, px, top + s * 0.07); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(px, top - s * 0.02); ctx.lineTo(px - s * 0.05, top + s * 0.01); ctx.lineTo(px, top + s * 0.03); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  const frontArm = () => arm(SX, SY, ex, ey, hx, hy, false, o.act === "carry" || o.sword || o.teber ? "fist" : o.act === "talk" && hy < sh + s * 0.3 ? "open" : "rest");
  frontArm();   // başörtülüde de kol önce çizilir: tülbent omzu ve üst kolu örter, el altından çıkar
  if (o.sword) { const a = -1.2 + (o.act === "talk" ? Math.sin(t * 3 + sd) * 0.7 : 0); ctx.strokeStyle = "#dfe4ea"; ctx.lineWidth = Math.max(1, s * 0.022); ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + Math.cos(a) * s * 0.45, hy + Math.sin(a) * s * 0.45); ctx.stroke(); ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = Math.max(1, s * 0.02); ctx.beginPath(); ctx.moveTo(hx - s * 0.03, hy + s * 0.02); ctx.lineTo(hx + s * 0.03, hy - s * 0.02); ctx.stroke(); }
  // boyun ve baş
  const hc = -s * 0.905, hr = s * 0.072, fx = s * (moving ? 0.022 : 0.01);
  ctx.fillStyle = shadeHex(skin, 0.88); ctx.fillRect(-s * 0.025, sh - s * 0.05, s * 0.05, s * 0.05);
  const hat = o.hat || "sarik";
  if (hat === "yasmak") { basortuBack(ctx, fx, hc, hr, hr * 1.13, { color: o.veil || "#efe6d6", sh: s * 0.19, shY: sh + s * 0.005, drop: s * 0.12, lw: detail ? undefined : 0.6 }); if (hy < sh + s * 0.26) frontArm(); }   // tülbent omuzlardan göğse iner; el göğse kalkınca önde görünür
  // baş: konuşan hafifçe sallanır, dinleyen arada bir başını onaylar gibi eğer
  const nod = talking ? Math.sin(t * 2.1 + sd) * 0.035 : listening ? Math.pow(Math.max(0, Math.sin(t * 1.5 + sd)), 6) * 0.09 : 0;
  ctx.save(); if (nod) { ctx.translate(fx, hc + hr * 1.1); ctx.rotate(nod); ctx.translate(-fx, -(hc + hr * 1.1)); }
  E(ctx, skin, fx, hc, hr, hr * 1.13);
  let look = o.look ?? (moving ? 0.55 : listening || talking ? 0 : bakis(t, sd, 3.1) * 0.6);   // boş duran arada bir çevresine bakar
  if (o.scan) { const q = ((t * 0.11 + sd * 0.37) % 1 + 1) % 1, bump = (a, b) => q > a && q < b ? Math.sin((q - a) / (b - a) * Math.PI) : 0; look = Math.min(1, 1.6 * bump(0.1, 0.26)) - Math.min(1, 1.6 * bump(0.55, 0.7)); }
  drawFace(ctx, { eye: o.eye, fx, hc, s, hr, ry: hr * 1.13, ex: s * (0.016 + look * 0.022), skin, beard: o.beard, beardLen: o.beardLen ?? (0.8 + 0.5 * ((sd * 0.618) % 1)), brow: o.brow, t, sd, talking, female: hat === "yasmak", detail });
  // başlık
  if (hat === "sarik" || hat === "kavuk") {
    // Rütbeye göre sarık: padişahın kallavisi en büyük, şehzadeninki sorguçlu; vezir yüksek kallavi, âlim geniş örfi, halk küçük sarık.
    const RK = RANK[o.rank] || { w: 1, h: hat === "kavuk" ? 1 : 0.85 };
    drawSarik(ctx, fx, hc, hr, { cap: o.hatColor === "none" ? false : (o.hatColor || RK.cap || "#a8452f"), w: RK.w, h: RK.h, plume: o.plume || RK.plume, t, ry: hr * 1.13 });
  } else if (hat === "bork") {   // yeniçeri börkü: ak keçe, altın alınlık ve kaşıklık, arkaya sarkan yatırma
    drawBork(ctx, fx, hc, hr, { plume: o.plume });
  } else if (hat === "yasmak") {
    basortuFront(ctx, fx, hc, hr, hr * 1.13, { color: o.veil || "#efe6d6", cap: detail && o.hotoz !== false ? (o.hotoz || "#a8452f") : false, lw: detail ? undefined : 0.6 });
  } else if (hat === "takke") {
    ctx.fillStyle = o.hatColor || "#6a4a2a"; ctx.beginPath(); ctx.ellipse(fx, hc - s * 0.055, hr * 1.02, s * 0.05, 0, Math.PI, TAU); ctx.fill();
  }
  if (o.plume && hat !== "bork" && hat !== "sarik" && hat !== "kavuk") { E(ctx, o.plume, fx + s * 0.035, hc - s * 0.2, s * 0.016, s * 0.055); E(ctx, "#E8C27A", fx + s * 0.035, hc - s * 0.15, s * 0.011, s * 0.011); }
  ctx.restore();   // baş
  ctx.restore();
}

export function bubble(ctx, x, y, text, a, fs) {
  if (a <= 0 || !text) return;
  ctx.save(); ctx.globalAlpha = a;
  ctx.font = _t`italic 500 ${fs}px Spectral, Georgia, serif`;
  const tw = ctx.measureText(text).width, pw = tw + fs * 1.1, ph = fs * 1.7;
  const M = ctx.getTransform(), x0 = (0 - M.e) / M.a, x1 = (ctx.canvas.width - M.e) / M.a, pad = fs * 0.4;
  const bx = Math.max(x0 + pad, Math.min(x1 - pw - pad, x - pw / 2)), by = y - ph - fs * 0.5;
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
  bubble(ctx, who[0], who[1], pair[n % 2], al, fs);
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

