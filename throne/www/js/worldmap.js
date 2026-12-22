// Cihan haritası: portolan üslubunda düz, sıcak renkli dünya; ordular, donanmalar, kuşatmalar ve hareket animasyonları.
import { _t, LOC } from "./i18n.js";
import { WW, WH, P, COUNTRIES, CID, PROV, PIDS, LAND, HOLES, RIVERS, MTN, FORESTS, DESERT } from "./world.js";
import { GEO, tracePoly, pxy, nodeXY, fmtN } from "./realm.js";

const TAU = Math.PI * 2;
const hx = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
const rgb = a => "rgb(" + a.join(",") + ")";
export const dark = (h, k = 0.6) => rgb(hx(h).map(v => Math.round(v * k)));
const PARCH = [232, 218, 178], SEA = [122, 160, 158];

// ============================================================ temel katman
let base = null, terr = null, terrSig = "", provGrid = null, edgeA = null, gw = 0, gh = 0;
const TS = 2;
export const cam = { x: 760, y: 620, z: 0.7, tx: null };

function buildBase() {
  base = document.createElement("canvas"); base.width = WW; base.height = WH;
  const c = base.getContext("2d");
  // deniz
  const sg = c.createLinearGradient(0, 0, WW, WH);
  sg.addColorStop(0, "#a9bcae"); sg.addColorStop(1, "#8fa597");
  c.fillStyle = sg; c.fillRect(0, 0, WW, WH);
  // portolan pusula hatları
  const roses = [P(-10, 46), P(4, 35), P(20, 34), P(31, 43.5), P(-10, 31), P(52, 41), P(60, 18), P(6, 58)];
  c.lineWidth = 0.8;
  for (const [x, y] of roses) for (let i = 0; i < 16; i++) {
    const a = i * TAU / 16;
    c.strokeStyle = i % 4 === 0 ? "rgba(120,40,30,.22)" : i % 2 ? "rgba(40,70,60,.14)" : "rgba(60,90,40,.16)";
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 2200, y + Math.sin(a) * 2200); c.stroke();
  }
  // kıyı yansıması
  const landPath = () => { c.beginPath(); tracePoly(c, LAND[0]); for (const h of HOLES) tracePoly(c, h); };
  const isl = () => { c.beginPath(); for (let i = 1; i < LAND.length; i++) tracePoly(c, LAND[i]); };
  c.lineJoin = "round";
  for (const [w, col] of [[18, "rgba(70,95,90,.10)"], [11, "rgba(214,222,204,.45)"], [5, "rgba(70,95,90,.16)"]]) {
    c.strokeStyle = col; c.lineWidth = w; landPath(); c.stroke(); isl(); c.stroke();
  }
  // kara
  c.fillStyle = rgb(PARCH); landPath(); c.fill("evenodd"); isl(); c.fill();
  // kâğıt dokusu
  const rs = (n => () => (n = (n * 16807) % 2147483647) / 2147483647)(7);
  for (let i = 0; i < 9000; i++) { c.fillStyle = rs() < 0.5 ? "rgba(120,90,40,.05)" : "rgba(255,255,240,.06)"; c.fillRect(rs() * WW, rs() * WH, 2 + rs() * 3, 1 + rs() * 2); }
  // Cebelitarık
  c.strokeStyle = "#86aba5"; c.lineWidth = 3; c.beginPath(); const g1 = P(-5.75, 36.05), g2 = P(-5.45, 35.92); c.moveTo(g1[0] - 4, g1[1]); c.lineTo(g2[0] + 4, g2[1]); c.stroke();
}
function decorate(c) {
  // çöl noktaları
  const rs = (n => () => (n = (n * 48271) % 2147483647) / 2147483647)(3);
  c.fillStyle = "rgba(170,120,60,.35)";
  for (const [x, y] of DESERT) for (let i = 0; i < 26; i++) { const a = rs() * TAU, r = rs() * 60; c.fillRect(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.6, 1.6, 1.6); }
  // ormanlar
  for (const [x, y] of FORESTS) for (let i = 0; i < 7; i++) {
    const tx = x + (rs() - 0.5) * 70, ty = y + (rs() - 0.5) * 34;
    c.fillStyle = "rgba(70,100,50,.45)"; c.beginPath(); c.moveTo(tx, ty - 9); c.lineTo(tx + 5, ty + 2); c.lineTo(tx - 5, ty + 2); c.closePath(); c.fill();
    c.fillStyle = "rgba(80,50,30,.4)"; c.fillRect(tx - 0.6, ty + 2, 1.2, 3);
  }
  // nehirler
  c.strokeStyle = "rgba(80,130,140,.75)"; c.lineCap = "round"; c.lineJoin = "round";
  for (const r of RIVERS) { c.lineWidth = 2; c.beginPath(); c.moveTo(r[0][0], r[0][1]); for (let i = 1; i < r.length - 1; i++) c.quadraticCurveTo(r[i][0], r[i][1], (r[i][0] + r[i + 1][0]) / 2, (r[i][1] + r[i + 1][1]) / 2); c.lineTo(r[r.length - 1][0], r[r.length - 1][1]); c.stroke(); }
  // dağlar
  for (const [x, y] of MTN) for (let i = 0; i < 3; i++) {
    const mx = x + (i - 1) * 13 + (rs() - 0.5) * 4, my = y + (i === 1 ? -3 : 2), s = i === 1 ? 13 : 10;
    c.fillStyle = "rgba(150,110,70,.55)"; c.beginPath(); c.moveTo(mx - s, my + s * 0.45); c.lineTo(mx, my - s * 0.7); c.lineTo(mx + s, my + s * 0.45); c.closePath(); c.fill();
    c.fillStyle = "rgba(100,70,40,.45)"; c.beginPath(); c.moveTo(mx, my - s * 0.7); c.lineTo(mx + s, my + s * 0.45); c.lineTo(mx + s * 0.25, my + s * 0.45); c.closePath(); c.fill();
  }
}

// Bölge ızgarası: her karenin en yakın şehri (yarıçap sınırlı)
function buildGrid() {
  gw = Math.ceil(WW / TS); gh = Math.ceil(WH / TS);
  const cv = document.createElement("canvas"); cv.width = gw; cv.height = gh;
  const c = cv.getContext("2d");
  c.fillStyle = "#000"; c.fillRect(0, 0, gw, gh); c.fillStyle = "#fff";
  c.beginPath(); tracePoly(c, LAND[0], 1 / TS); for (const h of HOLES) tracePoly(c, h, 1 / TS); c.fill("evenodd");
  c.beginPath(); for (let i = 1; i < LAND.length; i++) tracePoly(c, LAND[i], 1 / TS); c.fill();
  const d = c.getImageData(0, 0, gw, gh).data;
  provGrid = new Int16Array(gw * gh).fill(-1); edgeA = new Uint8Array(gw * gh);
  const R = 230, FADE = 26, B = 24, bw = Math.ceil(gw / B), bh = Math.ceil(gh / B), cand = [];
  const pts = PIDS.map(pxy);
  for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) {
    const cx = (i + 0.5) * B * TS, cy = (j + 0.5) * B * TS, lim = R + B * TS;
    cand[j * bw + i] = pts.map((p, k) => [k, Math.hypot(p[0] - cx, p[1] - cy)]).filter(v => v[1] < lim).map(v => v[0]);
  }
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
    if (d[(y * gw + x) * 4] < 128) continue;
    const wx = x * TS, wy = y * TS, L = cand[Math.floor(y / B) * bw + Math.floor(x / B)];
    let best = -1, bd = R * R;
    for (const k of L) { const dx = pts[k][0] - wx, dy = (pts[k][1] - wy) * 1.15, dd = dx * dx + dy * dy; if (dd < bd) { bd = dd; best = k; } }
    const wob = Math.sin(wx * 0.047 + wy * 0.013) * 16 + Math.sin(wx * 0.011 - wy * 0.052) * 12 + Math.sin((wx + wy) * 0.15) * 4;
    provGrid[y * gw + x] = best; edgeA[y * gw + x] = Math.round(Math.max(0, Math.min(1, (R - Math.sqrt(bd) + wob - 10) / FADE)) * 255);
  }
}
export function provAt(wx, wy) {
  if (!provGrid) return null;
  const x = Math.floor(wx / TS), y = Math.floor(wy / TS);
  if (x < 0 || y < 0 || x >= gw || y >= gh) return null;
  const k = provGrid[y * gw + x]; return k >= 0 ? PIDS[k] : null;
}
function buildTerr(G, hi) {
  if (!base) { buildBase(); decorate(base.getContext("2d")); }
  if (!provGrid) buildGrid();
  const img = new ImageData(gw, gh), D = img.data;
  const oi = PIDS.map(p => G.owner[p]);
  const colOf = {}; for (const c of CID) { const v = hx(COUNTRIES[c].col), g = (v[0] + v[1] + v[2]) / 3; colOf[c] = mix(v, [g, g * .96, g * .86], 0.28); }
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
    const i = y * gw + x, k = provGrid[i];
    if (k < 0) continue;
    const o = oi[k], col = colOf[o] || [150, 140, 120];
    const kr = provGrid[i + 1], kd = provGrid[i + gw];
    const or = kr >= 0 ? oi[kr] : null, od = kd >= 0 ? oi[kd] : null;
    const kl = x > 0 ? provGrid[i - 1] : -1, ku = y > 0 ? provGrid[i - gw] : -1;
    const ol = kl >= 0 ? oi[kl] : null, ou = ku >= 0 ? oi[ku] : null;
    let c, a = 255;
    const border = (or && or !== o) || (od && od !== o) || (ol && ol !== o) || (ou && ou !== o);
    const pb = (kr >= 0 && kr !== k && or === o) || (kd >= 0 && kd !== k && od === o);
    const dim = hi && o !== hi ? dimK : 0;
    const mine = G.player && o === G.player;
    if (border) c = mine ? [112, 28, 22] : mix(col, [46, 28, 16], 0.62);
    else if (pb) c = mix(mix(col, PARCH, 0.5), [60, 40, 20], dimK > 0.4 && o === hi ? 0.42 : 0.14);
    else c = mix(col, PARCH, (mine ? 0.4 : 0.5) + dim);
    if (hi && o === hi && !border) c = mix(col, [255, 240, 200], 0.18);
    if (!border && edgeA[i] < 255) c = mix(c, mix(col, [46, 28, 16], 0.5), 0.5 * (1 - edgeA[i] / 255));   // boyanın kenarı koyulaşır
    D[i * 4] = c[0]; D[i * 4 + 1] = c[1]; D[i * 4 + 2] = c[2]; D[i * 4 + 3] = border ? Math.max(edgeA[i], 140) : edgeA[i]; void a;
  }
  const small = document.createElement("canvas"); small.width = gw; small.height = gh; small.getContext("2d").putImageData(img, 0, 0);
  terr = document.createElement("canvas"); terr.width = WW; terr.height = WH;
  const c = terr.getContext("2d");
  c.drawImage(base, 0, 0);
  c.save();
  c.beginPath(); tracePoly(c, LAND[0]); for (const h of HOLES) tracePoly(c, h); for (let i = 1; i < LAND.length; i++) tracePoly(c, LAND[i]);
  c.clip("evenodd");
  c.globalAlpha = 0.82; c.imageSmoothingEnabled = true; c.drawImage(small, 0, 0, WW, WH);
  c.restore();
  decorate(c);
  // kıyı çizgisi
  c.strokeStyle = "rgba(70,45,25,.85)"; c.lineWidth = 1.6; c.lineJoin = "round";
  c.beginPath(); tracePoly(c, LAND[0]); for (const h of HOLES) tracePoly(c, h); c.stroke();
  c.beginPath(); for (let i = 1; i < LAND.length; i++) tracePoly(c, LAND[i]); c.stroke();
  // deniz adları
  c.fillStyle = "rgba(40,70,70,.5)"; c.textAlign = "center"; c.font = "italic 22px Georgia, serif";
  for (const [t, lo, la, s] of [[_t("Akdeniz"), 17.5, 35.2, 26], [_t("Karadeniz"), 34, 43.3, 22], [_t("Bahr-i Muhit"), -12, 41, 20], [_t("Hazar Denizi"), 51, 42.2, 16], [_t("Kızıldeniz"), 38, 21.5, 15], [_t("Basra Körfezi"), 51.5, 27.4, 14], [_t("Baltık"), 19, 57.3, 16], [_t("Adalar Denizi"), 25.2, 38.8, 13], [_t("Bahr-i Umman"), 60, 16, 18], [_t("Kuzey Denizi"), 3.5, 55.6, 15]]) {
    const [x, y] = P(lo, la); c.font = "italic " + s + _t("px Georgia, serif"); c.fillText(t, x, y);
  }
  // pusula gülü
  rose(c, ...P(-9.5, 31.5), 46); rose(c, ...P(57, 17.5), 36);
}
function rose(c, x, y, r) {
  c.save(); c.translate(x, y);
  for (let i = 0; i < 8; i++) {
    c.rotate(TAU / 8);
    c.fillStyle = i % 2 ? "rgba(140,40,30,.75)" : "rgba(60,50,40,.75)";
    c.beginPath(); c.moveTo(0, -r * (i % 2 ? 0.6 : 1)); c.lineTo(r * 0.12, 0); c.lineTo(-r * 0.12, 0); c.closePath(); c.fill();
  }
  c.fillStyle = "#d9b26a"; c.beginPath(); c.arc(0, 0, r * 0.1, 0, TAU); c.fill();
  c.restore();
}
let dimK = 0.25;   // vurgulanmayan devletlerin solukluğu; İmar Dairesi'nde daha soluk
export function refreshTerr(G, hi = null, dk = 0.25) {
  const sig = PIDS.map(p => G.owner[p]).join(",") + "|" + hi + "|" + dk;
  if (sig === terrSig && terr) return;
  terrSig = sig; dimK = dk; buildTerr(G, hi);
  labelCache = null;
}

// Ülke adlarının yeri (toprakların ağırlık merkezi)
let labelCache = null;
// Yapı simgesi: kubbe, minare, çapa, top…
function bldIcon(ctx, x, y, r, id) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = "rgba(250,240,215,.92)"; ctx.strokeStyle = "#5a3a1a"; ctx.lineWidth = Math.max(0.8, r * 0.2);
  ctx.beginPath(); ctx.arc(0, 0, r * 1.15, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#5a3a1a"; ctx.strokeStyle = "#5a3a1a";
  if (id === "cami" || id === "medrese" || id === "imaret") { ctx.beginPath(); ctx.arc(0, r * 0.25, r * 0.55, Math.PI, 0); ctx.fill(); ctx.fillRect(-r * 0.6, r * 0.25, r * 1.2, r * 0.35); if (id === "cami") ctx.fillRect(r * 0.55, -r * 0.7, r * 0.16, r * 1.3); if (id === "medrese") ctx.fillRect(-r * 0.7, -r * 0.5, r * 0.16, r * 1.1); }
  else if (id === "tersane") { ctx.lineWidth = r * 0.22; ctx.beginPath(); ctx.moveTo(0, -r * 0.65); ctx.lineTo(0, r * 0.6); ctx.moveTo(-r * 0.4, -r * 0.35); ctx.lineTo(r * 0.4, -r * 0.35); ctx.moveTo(-r * 0.6, r * 0.15); ctx.quadraticCurveTo(0, r * 0.95, r * 0.6, r * 0.15); ctx.stroke(); }
  else if (id === "tophane") { ctx.beginPath(); ctx.arc(-r * 0.3, r * 0.35, r * 0.3, 0, TAU); ctx.fill(); ctx.save(); ctx.rotate(-0.4); ctx.fillRect(-r * 0.3, -r * 0.2, r * 1.0, r * 0.36); ctx.restore(); }
  else if (id === "kisla") { ctx.beginPath(); ctx.moveTo(-r * 0.6, r * 0.5); ctx.lineTo(0, -r * 0.6); ctx.lineTo(r * 0.6, r * 0.5); ctx.closePath(); ctx.fill(); }
  else if (id === "kopru") { ctx.lineWidth = r * 0.25; ctx.beginPath(); ctx.arc(0, r * 0.5, r * 0.6, Math.PI, 0); ctx.stroke(); }
  else { ctx.fillRect(-r * 0.6, -r * 0.2, r * 1.2, r * 0.75); ctx.beginPath(); ctx.moveTo(-r * 0.7, -r * 0.2); ctx.lineTo(0, -r * 0.7); ctx.lineTo(r * 0.7, -r * 0.2); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
function labels(G) {
  if (labelCache) return labelCache;
  const L = [];
  for (const c of CID) {
    const ps = PIDS.filter(p => G.owner[p] === c); if (!ps.length || c === "reb") continue;
    // en büyük kümeyi bul: başkente/en zengin şehre yakın olanlar
    const core = ps.sort((a, b) => PROV[b].inc - PROV[a].inc)[0];
    const near = ps.filter(p => Math.hypot(PROV[p].x - PROV[core].x, PROV[p].y - PROV[core].y) < 420);
    let sx = 0, sy = 0, sw = 0; for (const p of near) { const w = 1 + PROV[p].inc * 0.1; sx += PROV[p].x * w; sy += PROV[p].y * w; sw += w; }
    L.push({ c, x: sx / sw, y: sy / sw + 18, s: Math.min(34, 11 + Math.sqrt(near.length) * 4.2), n: near.length });
  }
  return (labelCache = L);
}

// ============================================================ çizim
export function screenToWorld(w, h, sx, sy) { return [(sx - w / 2) / cam.z + cam.x, (sy - h / 2) / cam.z + cam.y]; }
export function clampCam(w, h) {
  cam.z = Math.max(Math.max(w / WW, h / WH) * 1.0, Math.min(3.2, cam.z));
  const hw = w / 2 / cam.z, hh = h / 2 / cam.z;
  cam.x = Math.max(hw, Math.min(WW - hw, cam.x)); cam.y = Math.max(hh, Math.min(WH - hh, cam.y));
}

// Ordu figürü (düz, küçük): kültüre göre başlık
export function soldier(ctx, x, y, s, col, cult, t = 0, walk = 0) {
  const sw = Math.sin(t * 9) * walk;
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = "rgba(30,20,12,.9)"; ctx.lineWidth = s * 0.09; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-s * 0.06, -s * 0.35); ctx.lineTo(-s * 0.08 + sw * s * 0.12, 0); ctx.moveTo(s * 0.06, -s * 0.35); ctx.lineTo(s * 0.08 - sw * s * 0.12, 0); ctx.stroke();
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-s * 0.16, -s * 0.3); ctx.lineTo(-s * 0.12, -s * 0.78); ctx.lineTo(s * 0.12, -s * 0.78); ctx.lineTo(s * 0.16, -s * 0.3); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(30,20,12,.7)"; ctx.lineWidth = s * 0.03; ctx.stroke();
  ctx.fillStyle = "#e0b48a"; ctx.beginPath(); ctx.arc(0, -s * 0.88, s * 0.1, 0, TAU); ctx.fill();
  // başlık
  if (cult === "osm") { ctx.fillStyle = "#f2ece0"; ctx.beginPath(); ctx.moveTo(-s * 0.1, -s * 0.94); ctx.lineTo(s * 0.1, -s * 0.94); ctx.lineTo(s * 0.06, -s * 1.18); ctx.quadraticCurveTo(-s * 0.04, -s * 1.22, -s * 0.16, -s * 1.12); ctx.closePath(); ctx.fill(); }
  else if (cult === "saf") { ctx.fillStyle = "#c0302a"; ctx.fillRect(-s * 0.04, -s * 1.2, s * 0.08, s * 0.24); ctx.fillStyle = "#f2ece0"; ctx.beginPath(); ctx.ellipse(0, -s * 0.97, s * 0.13, s * 0.06, 0, 0, TAU); ctx.fill(); }
  else if (cult === "tatar") { ctx.fillStyle = "#6a4a2a"; ctx.beginPath(); ctx.moveTo(-s * 0.12, -s * 0.94); ctx.lineTo(0, -s * 1.15); ctx.lineTo(s * 0.12, -s * 0.94); ctx.closePath(); ctx.fill(); }
  else if (cult === "rus") { ctx.fillStyle = "#9aa2aa"; ctx.beginPath(); ctx.moveTo(-s * 0.11, -s * 0.93); ctx.quadraticCurveTo(0, -s * 1.08, 0, -s * 1.2); ctx.quadraticCurveTo(0, -s * 1.08, s * 0.11, -s * 0.93); ctx.closePath(); ctx.fill(); }
  else if (cult === "fas") { ctx.fillStyle = "#f2ece0"; ctx.beginPath(); ctx.ellipse(0, -s * 0.96, s * 0.12, s * 0.07, 0, 0, TAU); ctx.fill(); }
  else if (cult === "reb") { ctx.fillStyle = "#5a4a3a"; ctx.beginPath(); ctx.ellipse(0, -s * 0.96, s * 0.11, s * 0.05, 0, 0, TAU); ctx.fill(); }
  else { ctx.fillStyle = "#b9c0c6"; ctx.beginPath(); ctx.ellipse(0, -s * 0.97, s * 0.15, s * 0.05, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(0, -s * 0.98, s * 0.08, Math.PI, 0); ctx.fill(); }
  // mızrak/tüfek
  ctx.strokeStyle = "#5a4028"; ctx.lineWidth = s * 0.04; ctx.beginPath(); ctx.moveTo(s * 0.2, -s * 0.2); ctx.lineTo(s * 0.26, -s * 1.3); ctx.stroke();
  if (cult === "eu" || cult === "rus") { ctx.fillStyle = "#d8dde2"; ctx.beginPath(); ctx.moveTo(s * 0.26, -s * 1.42); ctx.lineTo(s * 0.3, -s * 1.28); ctx.lineTo(s * 0.22, -s * 1.29); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
export function banner(ctx, x, y, s, col, t, cult) {
  ctx.strokeStyle = "#3a2614"; ctx.lineWidth = Math.max(1, s * 0.05); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - s * 1.6); ctx.stroke();
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y - s * 1.6);
  for (let i = 0; i <= 6; i++) { const u = i / 6; ctx.lineTo(x + u * s * 0.9, y - s * 1.6 + Math.sin(t * 5 + u * 4) * s * 0.06 * u); }
  for (let i = 6; i >= 0; i--) { const u = i / 6; ctx.lineTo(x + u * s * 0.9 - (i === 6 ? s * 0.15 : 0), y - s * 1.12 + Math.sin(t * 5 + u * 4) * s * 0.06 * u); }
  ctx.closePath(); ctx.fill(); ctx.strokeStyle = "rgba(30,15,10,.6)"; ctx.lineWidth = Math.max(0.6, s * 0.025); ctx.stroke();
  if (cult === "osm" || cult === "kir" || cult === "fas" || cult === "saf" || cult === "tatar") { ctx.fillStyle = "rgba(255,245,220,.9)"; ctx.beginPath(); ctx.arc(x + s * 0.4, y - s * 1.36, s * 0.13, 0.6, TAU - 0.6); ctx.arc(x + s * 0.44, y - s * 1.36, s * 0.1, TAU - 0.6, 0.6, true); ctx.fill(); }
  else if (cult === "eu" || cult === "rus") { ctx.fillStyle = "rgba(255,245,220,.9)"; ctx.fillRect(x + s * 0.38, y - s * 1.52, s * 0.07, s * 0.32); ctx.fillRect(x + s * 0.28, y - s * 1.4, s * 0.27, s * 0.07); }
}
export function galley(ctx, x, y, s, col, t, dir = 1, o = {}) {
  const ince = s > 26, T = t * (o.tempo || 1), yat = Math.sin(t * 1.3 + x * 0.02) * 0.035;   // yakından ayrıntı artar
  ctx.save(); ctx.translate(x, y + Math.sin(t * 2 + x) * s * 0.03); ctx.scale(dir, 1); ctx.rotate(yat + (o.sink || 0) * 0.5);
  ctx.globalAlpha = o.alpha == null ? 1 : o.alpha; ctx.lineJoin = "round"; ctx.lineCap = "round";
  const hiz = o.sink ? 0 : 1;
  // dümen suyu: geriye doğru açılan iki köpük çizgisi
  if (hiz) { ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = s * 0.03; for (const k of [0, 1]) { const u = (t * 0.8 + k * 0.5) % 1; ctx.globalAlpha = (o.alpha ?? 1) * (1 - u) * 0.8; ctx.beginPath(); ctx.moveTo(-s * (0.66 + u * 0.5), s * (0.1 + u * 0.08)); ctx.quadraticCurveTo(-s * (0.9 + u * 0.5), s * (0.16 + u * 0.1), -s * (1.1 + u * 0.5), s * (0.1 + u * 0.14)); ctx.stroke(); } ctx.globalAlpha = o.alpha == null ? 1 : o.alpha; }
  // kürek: suya dalar, geri çeker, havadan öne döner; dalga hâlinde baştan kıça yayılır
  const kurek = uzak => { const n = ince ? 11 : 6, P = T * 3.4; for (let i = 0; i < n; i++) { const f = P - i * 0.16, sx = Math.cos(f) * 0.1, kalk = Math.max(0, Math.sin(f)) * 0.09, ox = -s * 0.46 + i * s * 0.92 / (n - 1), ex = ox - s * 0.06 + sx * s, ey = s * ((uzak ? 0.15 : 0.23) - kalk);
    ctx.strokeStyle = uzak ? "#6a5030" : "#c49a62"; ctx.lineWidth = s * (uzak ? 0.014 : 0.02); ctx.beginPath(); ctx.moveTo(ox, uzak ? -s * 0.02 : s * 0.02); ctx.lineTo(ex, ey); ctx.stroke();
    if (!uzak && ince) { ctx.lineWidth = s * 0.04; ctx.beginPath(); ctx.moveTo(ox + (ex - ox) * 0.8, s * 0.02 + (ey - s * 0.02) * 0.8); ctx.lineTo(ex, ey); ctx.stroke(); if (kalk < 0.01 && hiz) { ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = s * 0.012; ctx.beginPath(); ctx.ellipse(ex, ey + s * 0.01, s * 0.045, s * 0.014, 0, 0, TAU); ctx.stroke(); } } } };
  kurek(true);
  // gövde: mahmuz, karina, renk kuşağı, kıç köşkü ve feneri
  ctx.fillStyle = "#6a4426"; ctx.strokeStyle = "#2e180a"; ctx.lineWidth = s * 0.014; ctx.beginPath(); ctx.moveTo(-s * 0.7, -s * 0.16); ctx.quadraticCurveTo(-s * 0.62, -s * 0.05, -s * 0.44, -s * 0.05); ctx.lineTo(s * 0.6, -s * 0.07); ctx.lineTo(s * 0.92, -s * 0.12); ctx.quadraticCurveTo(s * 0.7, s * 0.07, s * 0.46, s * 0.1); ctx.lineTo(-s * 0.48, s * 0.1); ctx.quadraticCurveTo(-s * 0.66, s * 0.06, -s * 0.7, -s * 0.16); ctx.closePath(); ctx.fill(); if (ince) ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = s * 0.05; ctx.beginPath(); ctx.moveTo(-s * 0.6, -s * 0.03); ctx.lineTo(s * 0.66, -s * 0.05); ctx.stroke();
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-s * 0.72, -s * 0.12); ctx.quadraticCurveTo(-s * 0.68, -s * 0.31, -s * 0.52, -s * 0.29); ctx.quadraticCurveTo(-s * 0.43, -s * 0.26, -s * 0.43, -s * 0.05); ctx.closePath(); ctx.fill();
  if (ince) { ctx.strokeStyle = "#e3b84c"; ctx.lineWidth = s * 0.014; ctx.stroke(); ctx.beginPath(); ctx.moveTo(-s * 0.62, s * 0.01); ctx.lineTo(s * 0.7, -s * 0.02); ctx.stroke(); ctx.fillStyle = "#f6d070"; ctx.beginPath(); ctx.arc(-s * 0.75, -s * 0.2, s * 0.028, 0, TAU); ctx.fill(); }
  // direkler ve latin yelken: rüzgâr dolup boşalır, serenin ucu hafifçe oynar
  const yelken = (mx, k, fz) => { const r = 0.5 + 0.5 * Math.sin(t * 1.5 + fz) * 0.6 + 0.18 * Math.sin(t * 3.7 + fz), q = s * k, m = mx * s;
    ctx.strokeStyle = "#3a2614"; ctx.lineWidth = s * 0.032; ctx.beginPath(); ctx.moveTo(m, -s * 0.06); ctx.lineTo(m, -q * 0.78); ctx.stroke();
    const ax = m - q * 0.36, ay = -q * 0.2, bx = m + q * 0.3, by = -q * 0.92;
    ctx.fillStyle = "#f1e6cc"; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.quadraticCurveTo(m + q * (0.3 + r * 0.16), -q * 0.48, m + q * 0.22, -q * 0.15); ctx.quadraticCurveTo(m - q * 0.04, -q * (0.1 + r * 0.05), ax, ay); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(90,64,30,.55)"; ctx.lineWidth = s * 0.014; ctx.stroke();
    if (ince) { ctx.strokeStyle = "rgba(150,120,70,.4)"; for (const u of [0.35, 0.65]) { ctx.beginPath(); ctx.moveTo(ax + (bx - ax) * u, ay + (by - ay) * u); ctx.quadraticCurveTo(m + q * (0.12 + r * 0.1), -q * 0.35, ax + (m + q * 0.22 - ax) * u, -q * 0.15); ctx.stroke(); } }
    ctx.strokeStyle = "#4a3018"; ctx.lineWidth = s * 0.026; ctx.beginPath(); ctx.moveTo(ax - q * 0.04, ay + q * 0.05); ctx.lineTo(bx + q * 0.03, by - q * 0.05); ctx.stroke();
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(m, -q * 0.8); for (let i = 1; i <= 4; i++) ctx.lineTo(m - i * q * 0.07, -q * 0.8 + i * q * 0.012 + Math.sin(t * 6 - i * 0.9 + fz) * q * 0.018); for (let i = 3; i >= 0; i--) ctx.lineTo(m - i * q * 0.07, -q * 0.7 - i * q * 0.012 + Math.sin(t * 6 - i * 0.9 + fz) * q * 0.018); ctx.closePath(); ctx.fill(); };
  if (o.capa !== false) { yelken(0.04, 1, 0); if (ince) yelken(0.44, 0.62, 1.4); }
  kurek(false);
  // pruvada köpük
  if (hiz) { const f = 0.5 + 0.5 * Math.sin(T * 3.4); ctx.fillStyle = `rgba(255,255,255,${0.45 + 0.3 * f})`; ctx.beginPath(); ctx.ellipse(s * 0.66, s * 0.09, s * (0.1 + f * 0.05), s * 0.026, -0.1, 0, TAU); ctx.fill(); }
  if (o.fire) for (let i = 0; i < 5; i++) { const f = Math.abs(Math.sin(t * 9 + i * 1.7)); ctx.fillStyle = i % 2 ? "rgba(255,170,40,.85)" : "rgba(220,70,20,.8)"; ctx.beginPath(); ctx.ellipse(-s * 0.24 + i * s * 0.12, -s * 0.18 - f * s * 0.2, s * 0.06, s * (0.1 + f * 0.07), 0, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function fortIcon(ctx, x, y, s, col, cap) {
  ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fillRect(x - s * 0.55, y - s * 0.1, s * 1.2, s * 0.25);
  ctx.fillStyle = "#e8dcc0"; ctx.strokeStyle = "rgba(50,30,15,.9)"; ctx.lineWidth = Math.max(0.8, s * 0.07);
  ctx.beginPath(); ctx.rect(x - s * 0.5, y - s * 0.55, s, s * 0.6); ctx.fill(); ctx.stroke();
  for (const dx of [-0.5, 0.25]) { ctx.beginPath(); ctx.rect(x + dx * s, y - s * 0.85, s * 0.25, s * 0.35); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = col; ctx.fillRect(x - s * 0.12, y - s * 0.3, s * 0.24, s * 0.35);
  if (cap) { ctx.fillStyle = "#d9b26a"; ctx.strokeStyle = "rgba(60,30,10,.9)"; star(ctx, x, y - s * 1.2, s * 0.32); }
}
function star(ctx, x, y, r) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke(); }
function badge(ctx, x, y, text, col, fs, sel) {
  ctx.font = "700 " + fs + _t("px Georgia, serif");
  const w = ctx.measureText(text).width + fs * 0.7, h = fs * 1.3;
  ctx.fillStyle = sel ? "#f4e0a8" : "rgba(30,14,10,.82)";
  ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - w / 2, y - h / 2, w, h, h / 2) : ctx.rect(x - w / 2, y - h / 2, w, h); ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = sel ? "#2a1408" : "#f4e7cc"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(text, x, y + 0.5);
  ctx.textBaseline = "alphabetic";
}
export const kfmt = n => n >= 1000 ? (n >= 10000 ? Math.round(n / 1000) : (n / 1000).toFixed(1).replace(".", _t(","))) + _t("B") : String(Math.round(n));   // B: bin (İngilizcede k)

// Ana çizim. st: { t, anim: {k (0..1), moves, battles, conquests}, sel, hover, preview }
export function drawWorld(ctx, w, h, G, st) {
  refreshTerr(G);
  clampCam(w, h);
  const z = cam.z, t = st.t;
  ctx.fillStyle = "#8fa597"; ctx.fillRect(0, 0, w, h);
  ctx.save();
  ctx.translate(w / 2, h / 2); ctx.scale(z, z); ctx.translate(-cam.x, -cam.y);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(terr, 0, 0);
  // dalgacıklar
  ctx.strokeStyle = "rgba(240,250,245,.35)"; ctx.lineWidth = 1.2 / z;
  for (let i = 0; i < 140; i++) {
    const x = (i * 211.7) % WW, y = (i * 97.3 + 40) % WH;
    if (GEO.ready && landAtSafe(x, y)) continue;
    const ph = (t * 0.6 + i * 0.37) % 1, a = Math.sin(ph * Math.PI);
    ctx.globalAlpha = a * 0.8; ctx.beginPath(); ctx.arc(x + ph * 14, y, 7, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const S = 1 / Math.max(0.45, Math.min(z, 1.6));   // ekran boyutunu sabit tut
  // yazı çakışması: konan yazıların kutuları (dünya koordinatı)
  const boxes = [];
  const free = (x0, y0, x1, y1) => !boxes.some(b => x0 < b[2] && x1 > b[0] && y0 < b[3] && y1 > b[1]);
  // ülke adları: ordu rozetlerinin, şehirlerin ve denizin üstüne düşmesin diye birkaç yer denenir, en az çakışanı seçilir
  if (!st.noLabels) {
    const obs = [];
    for (const a of G.armies) { if (a.ship) continue; const [x, y] = pxy(a.p); obs.push([x - 4 * S, y - 26 * S, x + 30 * S, y + 14 * S]); }
    for (const f of G.fleets) { const [x, y] = f.path ? nodeXY(f.path.nodes[f.path.done]) : portOffset(f.p); obs.push([x - 16 * S, y - 14 * S, x + 16 * S, y + 20 * S]); }
    for (const p of PIDS) { const pr = PROV[p]; obs.push([pr.x - 6 * S, pr.y - 6 * S, pr.x + 6 * S, pr.y + 6 * S]); }
    const ov = (b, c) => Math.max(0, Math.min(b[2], c[2]) - Math.max(b[0], c[0])) * Math.max(0, Math.min(b[3], c[3]) - Math.max(b[1], c[1]));
    for (const L of labels(G)) {
      const k = COUNTRIES[L.c];
      ctx.save(); ctx.textAlign = "center";
      const fs = L.s * (z < 0.6 ? 1.15 : 1);
      ctx.font = "600 " + fs + _t("px Georgia, serif");
      const txt = k.short.toLocaleUpperCase(LOC).split("").join(" "), tw = ctx.measureText(txt).width;
      let best = null;
      for (const [dx, dy] of [[0, 0], [0, -0.9], [0, 0.9], [-0.25, 0], [0.25, 0], [0, -1.8], [0, 1.8], [-0.25, -0.9], [0.25, -0.9], [-0.25, 0.9], [0.25, 0.9]]) {
        const x = L.x + dx * tw, y = L.y + dy * fs, bx = [x - tw / 2, y - fs * .8, x + tw / 2, y + fs * .2];
        if (!free(...bx)) continue;
        let sc = (Math.abs(dx) * 4 + Math.abs(dy)) * fs * 2;
        for (const o of obs) sc += ov(bx, o);
        if (GEO.ready) for (let i = 0; i <= 6; i++) if (!landAtSafe(bx[0] + (bx[2] - bx[0]) * i / 6, y - fs * .3)) sc += fs * fs * 0.8;
        if (!best || sc < best[0]) best = [sc, x, y, bx];
      }
      if (!best) { ctx.restore(); continue; }
      const [, x, y, bx] = best; boxes.push(bx);
      ctx.fillStyle = "rgba(255,248,230,.55)"; ctx.strokeStyle = "rgba(255,248,230,.55)"; ctx.lineWidth = 4;
      ctx.strokeText(txt, x, y); ctx.fillStyle = dark(k.col, 0.4); ctx.fillText(txt, x, y);
      ctx.restore();
    }
  }
  // şehirler
  const showNames = z > 0.95, names = [];
  for (const p of PIDS) {
    const pr = PROV[p], o = G.owner[p], col = COUNTRIES[o] ? COUNTRIES[o].col : "#888";
    const isCap = COUNTRIES[o] && COUNTRIES[o].cap === p;
    if (G.fort[p] >= 2 || isCap) fortIcon(ctx, pr.x, pr.y, 9 * S, col, isCap);
    else { ctx.fillStyle = "#f4ead0"; ctx.strokeStyle = dark(col, 0.5); ctx.lineWidth = 1.4 * S; ctx.beginPath(); ctx.arc(pr.x, pr.y, 3.2 * S, 0, TAU); ctx.fill(); ctx.stroke(); }
    // padişahın imar ettiği yapılar: küçük simgeler
    const bl = G.court && G.court.bld[p] && o === G.player ? Object.keys(G.court.bld[p]) : null;
    if (bl && z > 0.7) bl.slice(0, 5).forEach((id, i) => bldIcon(ctx, pr.x - (bl.length - 1) * 5.5 * S + i * 11 * S, pr.y - 15 * S, 4.6 * S, id));
    const selP = st.sel && st.sel.p === p;
    if (showNames || isCap || selP) names.push([selP ? 3 : isCap ? 2 : 0, pr.inc || 0, p, isCap]);
    // kuşatma
    const sg = G.siege[p];
    if (sg) {
      const sc = COUNTRIES[sg.by].col;
      for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + 0.3, r = 15 * S; tent(ctx, pr.x + Math.cos(a) * r, pr.y + Math.sin(a) * r * 0.6 + 2 * S, 4 * S, sc); }
      for (let i = 0; i < 3; i++) { const ph = (t * 0.5 + i / 3) % 1; ctx.fillStyle = "rgba(240,235,225," + (0.6 * (1 - ph)) + ")"; ctx.beginPath(); ctx.arc(pr.x + (i - 1) * 7 * S + ph * 6 * S, pr.y - 8 * S - ph * 18 * S, (3 + ph * 7) * S, 0, TAU); ctx.fill(); }
      // ilerleme
      ctx.fillStyle = "rgba(20,10,5,.7)"; ctx.fillRect(pr.x - 12 * S, pr.y + 20 * S, 24 * S, 4 * S);
      ctx.fillStyle = sc; ctx.fillRect(pr.x - 12 * S, pr.y + 20 * S, 24 * S * Math.min(1, sg.prog), 4 * S);
    }
  }
  // şehir adları: önce seçili ve başkentler, sonra zenginler; yer yoksa küçük şehrin adı yazılmaz
  names.sort((a, b) => b[0] - a[0] || b[1] - a[1]);
  ctx.textAlign = "center";
  for (const [pri, , p, isCap] of names) {
    const pr = PROV[p], fs = (isCap ? 12 : 10.5) * S;
    ctx.font = (isCap ? "700 " : "600 ") + fs + _t("px Georgia, serif");
    const tw = ctx.measureText(pr.name).width, y = pr.y + 15 * S, bx = [pr.x - tw / 2 - 2 * S, y - fs, pr.x + tw / 2 + 2 * S, y + fs * .3];
    if (pri < 3 && !free(...bx)) continue;
    boxes.push(bx);
    ctx.lineWidth = 3 * S; ctx.strokeStyle = "rgba(240,228,196,.88)"; ctx.strokeText(pr.name, pr.x, y);
    ctx.fillStyle = "#2a1a10"; ctx.fillText(pr.name, pr.x, y);
  }
  // seçili ordunun yolu / önizleme
  const pathLine = (pts, col) => {
    if (!pts || pts.length < 2) return;
    ctx.strokeStyle = col; ctx.lineWidth = 3 * S; ctx.setLineDash([8 * S, 6 * S]); ctx.lineDashOffset = -t * 30;
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const q of pts.slice(1)) ctx.lineTo(q[0], q[1]); ctx.stroke(); ctx.setLineDash([]);
    const a = pts[pts.length - 1], b = pts[pts.length - 2], ang = Math.atan2(a[1] - b[1], a[0] - b[0]);
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(a[0] - Math.cos(ang - 0.4) * 12 * S, a[1] - Math.sin(ang - 0.4) * 12 * S); ctx.lineTo(a[0] - Math.cos(ang + 0.4) * 12 * S, a[1] - Math.sin(ang + 0.4) * 12 * S); ctx.closePath(); ctx.fill();
  };
  for (const a of G.armies) if (a.o === G.player && a.path.length && !st.anim) pathLine([pxy(a.p), ...a.path.map(pxy)], "rgba(120,30,20,.55)");
  for (const f of G.fleets) if (f.o === G.player && f.path && !st.anim) pathLine(f.path.nodes.slice(f.path.done).map(nodeXY), "rgba(20,50,90,.55)");
  if (st.preview) pathLine(st.preview, "rgba(170,40,20,.9)");
  // donanmalar
  const A = st.anim;
  const along = (pts, k) => {
    if (pts.length < 2) return [pts[0][0], pts[0][1], 1];
    let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
    let r = L * Math.max(0, Math.min(1, k));
    for (let i = 0; i < seg.length; i++) { if (r <= seg[i] || i === seg.length - 1) { const u = seg[i] ? Math.min(1, r / seg[i]) : 1; const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u; return [x, y, pts[i + 1][0] >= pts[i][0] ? 1 : -1]; } r -= seg[i]; }
    return [pts[pts.length - 1][0], pts[pts.length - 1][1], 1];
  };
  const moveOf = (kind, id) => A && A.moves.find(m => m.kind === kind && m.id === id);
  const fleetPos = f => {
    const m = moveOf("fleet", f.id);
    if (m) return along(m.pts, ease(A.k));
    if (f.path) { const q = nodeXY(f.path.nodes[f.path.done]); return [q[0], q[1], 1]; }
    const o = portOffset(f.p); return [o[0], o[1], o[0] >= PROV[f.p].x ? 1 : -1];
  };
  const stackF = {};
  for (const f of G.fleets) {
    const [x, y, dir] = fleetPos(f), key = Math.round(x) + "," + Math.round(y), k = (stackF[key] = (stackF[key] || 0) + 1) - 1;
    const col = COUNTRIES[f.o].col, sel = st.sel && st.sel.f === f.id, sz = 15 * S;
    if (sel) { ctx.strokeStyle = "#f4d58a"; ctx.lineWidth = 2.5 * S; ctx.beginPath(); ctx.ellipse(x, y + k * 10 * S, sz * 1.1, sz * 0.5, 0, 0, TAU); ctx.stroke(); }
    galley(ctx, x, y + k * 10 * S, sz, col, t, dir);
    if (f.n > 40) galley(ctx, x - 12 * S * dir, y + k * 10 * S + 6 * S, sz * 0.75, col, t + 0.5, dir);
    badge(ctx, x, y + k * 10 * S + 12 * S, f.n + (f.carry && f.carry.length ? " ⚑" : ""), col, 10 * S, sel);
  }
  // ordular
  const stackA = {};
  for (const a of G.armies) {
    if (a.ship) continue;
    const m = moveOf("army", a.id);
    let x, y, walk = 0;
    if (m) { [x, y] = along(m.pts, ease(A.k)); walk = A.k < 1 ? 1 : 0; } else { [x, y] = pxy(a.p); }
    const key = a.p + (m ? "m" + a.id : ""), k = (stackA[key] = (stackA[key] || 0) + 1) - 1;
    x += 10 * S + k * 9 * S; y += -4 * S - k * 3 * S;
    const col = COUNTRIES[a.o].col, cult = COUNTRIES[a.o].cult, sel = st.sel && st.sel.a === a.id, sz = 13 * S;
    if (sel) { ctx.fillStyle = "rgba(244,213,138,.35)"; ctx.strokeStyle = "#f4d58a"; ctx.lineWidth = 2 * S; ctx.beginPath(); ctx.ellipse(x, y, sz * 1.1, sz * 0.45, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(x, y, sz * 0.7, sz * 0.2, 0, 0, TAU); ctx.fill();
    banner(ctx, x - sz * 0.45, y, sz * 0.9, col, t + a.id, cult);
    soldier(ctx, x, y, sz, col, cult, t + a.id * 0.3, walk);
    if (a.n >= 15000) soldier(ctx, x + sz * 0.4, y + sz * 0.1, sz * 0.85, col, cult, t + a.id * 0.3 + 0.4, walk);
    badge(ctx, x + sz * 0.1, y + sz * 0.42, kfmt(a.n), col, 10 * S, sel);
  }
  // fetih ve savaş işaretleri
  if (A) {
    for (const b of A.battles || []) {
      const [x, y] = b.kind === "naval" ? portOffset(b.p) : pxy(b.p);
      const k = Math.max(0, Math.min(1, (A.k - 0.55) / 0.45));
      if (k <= 0) continue;
      for (let i = 0; i < 6; i++) { const ph = (k * 2 + i / 6) % 1, a2 = i * 1.1; ctx.fillStyle = "rgba(245,240,230," + (0.7 * (1 - ph)) + ")"; ctx.beginPath(); ctx.arc(x + Math.cos(a2) * ph * 22 * S, y - 6 * S + Math.sin(a2) * ph * 12 * S, (4 + ph * 9) * S, 0, TAU); ctx.fill(); }
      swords(ctx, x, y - 22 * S, 11 * S * (0.8 + 0.2 * Math.sin(t * 8)));
    }
    for (const c of A.conquests || []) {
      const [x, y] = pxy(c.p), k = Math.max(0, Math.min(1, (A.k - 0.6) / 0.4));
      if (k <= 0) continue;
      ctx.strokeStyle = COUNTRIES[c.to].col; ctx.lineWidth = 4 * S * (1 - k) + 1; ctx.beginPath(); ctx.arc(x, y, (10 + k * 40) * S, 0, TAU); ctx.stroke();
      banner(ctx, x + 2 * S, y - 6 * S, 12 * S * Math.min(1, k * 1.6), COUNTRIES[c.to].col, t, COUNTRIES[c.to].cult);
    }
  }
  // sürekli savaş işareti: düşman orduları komşuysa değil; aktif kuşatma ve son savaşlar
  if (st.hover) { const pr = PROV[st.hover]; if (pr) { ctx.strokeStyle = "rgba(255,240,200,.9)"; ctx.lineWidth = 2 * S; ctx.beginPath(); ctx.arc(pr.x, pr.y, 14 * S, 0, TAU); ctx.stroke(); } }
  if (st.sel && st.sel.p && PROV[st.sel.p]) { const pr = PROV[st.sel.p]; ctx.strokeStyle = "#f4d58a"; ctx.lineWidth = 2.5 * S; ctx.setLineDash([5 * S, 4 * S]); ctx.lineDashOffset = t * 10; ctx.beginPath(); ctx.arc(pr.x, pr.y, 18 * S, 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
  ctx.restore();
  // kenar: arayüzün bordo çerçevesine yumuşakça kararır
  const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.42, w / 2, h / 2, Math.hypot(w, h) * 0.62);
  vg.addColorStop(0, "rgba(42,16,18,0)"); vg.addColorStop(1, "rgba(42,16,18,.5)");
  ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "rgba(201,163,90,.55)"; ctx.lineWidth = 1.5; ctx.strokeRect(4.5, 4.5, w - 9, h - 9);
}
const ease = k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
function landAtSafe(x, y) { const i = Math.floor(x / 4), j = Math.floor(y / 4); return GEO.mask[j * GEO.mw + i] === 1; }
function tent(ctx, x, y, s, col) {
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - s, y); ctx.lineTo(x, y - s * 1.2); ctx.lineTo(x + s, y); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(40,20,10,.7)"; ctx.lineWidth = s * 0.15; ctx.stroke();
}
function swords(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = "#f6efe0"; ctx.lineWidth = s * 0.18; ctx.lineCap = "round";
  ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 4;
  ctx.beginPath(); ctx.moveTo(-s, s); ctx.lineTo(s, -s); ctx.moveTo(s, s); ctx.lineTo(-s, -s); ctx.stroke();
  ctx.strokeStyle = "#c9a24a"; ctx.beginPath(); ctx.moveTo(-s * 0.75, s * 0.35); ctx.lineTo(-s * 0.35, s * 0.75); ctx.moveTo(s * 0.75, s * 0.35); ctx.lineTo(s * 0.35, s * 0.75); ctx.stroke();
  ctx.restore();
}
// Limandaki gemiler denize doğru biraz kaydırılır
const offCache = {};
export function portOffset(p) {
  if (offCache[p]) return offCache[p];
  const pr = PROV[p]; if (!pr) return [0, 0];
  const n = GEO.portNode[p];
  let best = null;
  if (n != null) for (const [v] of GEO.seaAdj[n]) { const q = nodeXY(v); const d = Math.hypot(q[0] - pr.x, q[1] - pr.y); if (!best || d < best[2]) best = [q[0], q[1], d]; }
  if (!best) return (offCache[p] = [pr.x, pr.y + 14]);
  const k = Math.min(1, 30 / best[2]);
  return (offCache[p] = [pr.x + (best[0] - pr.x) * k, pr.y + (best[1] - pr.y) * k]);
}

// Tıklama: önce ordu/donanma, sonra şehir
export function hitTest(w, h, G, sx, sy) {
  const [wx, wy] = screenToWorld(w, h, sx, sy), z = cam.z, S = 1 / Math.max(0.45, Math.min(z, 1.6));
  const r = 16 * S;
  let best = null, bd = r;
  const stackA = {};
  for (const a of G.armies) { if (a.ship) continue; const k = (stackA[a.p] = (stackA[a.p] || 0) + 1) - 1; const [x, y] = pxy(a.p); const d = Math.hypot(wx - (x + 10 * S + k * 9 * S), wy - (y - 10 * S - k * 3 * S)); if (d < bd) { bd = d; best = { a: a.id }; } }
  for (const f of G.fleets) { const q = f.path ? nodeXY(f.path.nodes[f.path.done]) : portOffset(f.p); const d = Math.hypot(wx - q[0], wy - q[1] + 4 * S); if (d < bd) { bd = d; best = { f: f.id }; } }
  if (best) return best;
  let bp = null, bpd = 18 * S;
  for (const p of PIDS) { const d = Math.hypot(wx - PROV[p].x, wy - PROV[p].y); if (d < bpd) { bpd = d; bp = p; } }
  const p = bp || provAt(wx, wy);
  return p ? { p } : null;
}
export function focusOn(x, y, z) { cam.x = x; cam.y = y; if (z) cam.z = z; }
export { fmtN };
// İmar Dairesi (imar.js): yalnız kendi toprağını vurgulayan harita katmanı
export function terrFor(G, hi) { refreshTerr(G, hi, hi ? 0.62 : 0.25); return terr; }
// İmar Dairesi: kendi şehirlerinin sınırları ayrı bir katmanda, kesik çizgi gibi koyu noktalarla
let edgeC = null, edgeSig = "";
export function ownEdges(G) {
  const sig = PIDS.map(p => G.owner[p] === G.player ? 1 : 0).join("");
  if (edgeC && sig === edgeSig) return edgeC;
  if (!provGrid) buildGrid();
  edgeSig = sig; edgeC = document.createElement("canvas"); edgeC.width = WW; edgeC.height = WH;
  const c = edgeC.getContext("2d"), mine = PIDS.map(p => G.owner[p] === G.player);
  c.fillStyle = "rgba(70,20,14,.8)";
  for (let y = 0; y < gh - 1; y++) for (let x = 0; x < gw - 1; x++) {
    const i = y * gw + x, k = provGrid[i]; if (k < 0 || !mine[k] || edgeA[i] < 140) continue;
    const kr = provGrid[i + 1], kd = provGrid[i + gw];
    if ((kr >= 0 && kr !== k && mine[kr]) || (kd >= 0 && kd !== k && mine[kd])) { if ((x + y) % 4 < 3) c.fillRect(x * TS - 0.5, y * TS - 0.5, TS + 1, TS + 1); }
  }
  return edgeC;
}
