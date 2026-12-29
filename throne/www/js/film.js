// Ara sahneler 2 (1.44): kuşatma (hücum, lağım, aman), kazan kaldırma, çöküş. toren.js FILM tablosuna eklenir.
// Kuşatmada işareti oyuncu verir: hücum düğmesi mehteri, fitil düğmesi patlamayı başlatır.
import { _t } from "./i18n.js";
import { castle } from "./zengin.js";
import { cannon } from "./battle.js";
import { person } from "./life.js";
import { tahtCiz, TAHT_BOS } from "./tahtodasi.js";
import { k01, yumusak, cik } from "./canli.js";
import { rs } from "./istanbul.js";
import { golge, halk } from "./acilis.js";

const TAU = Math.PI * 2;
const gok = (c, w, h, a, b, d) => { const g = c.createLinearGradient(0, 0, 0, h * 0.75); g.addColorStop(0, a); g.addColorStop(0.6, b); g.addColorStop(1, d); c.fillStyle = g; c.fillRect(0, 0, w, h); };
const duman = (c, x, y, r, a, renk = "225,214,196") => { if (a <= 0 || r <= 0) return; for (let i = 0; i < 6; i++) { c.fillStyle = `rgba(${renk},${a * 0.5})`; c.beginPath(); c.arc(x + Math.cos(i * 1.9) * r * 0.5, y + Math.sin(i * 2.3) * r * 0.35, r * (0.5 + rs(i) * 0.3), 0, TAU); c.fill(); } };
const isik = (c, x, y, r, renk, a) => { c.save(); c.globalCompositeOperation = "screen"; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${renk},${a})`); g.addColorStop(1, `rgba(${renk},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); };
const yer = (c, w, h, y, r1, r2) => { const g = c.createLinearGradient(0, y, 0, h); g.addColorStop(0, r1); g.addColorStop(1, r2); c.fillStyle = g; c.beginPath(); c.moveTo(0, y + h * 0.02); c.quadraticCurveTo(w * 0.5, y - h * 0.03, w, y + h * 0.015); c.lineTo(w, h); c.lineTo(0, h); c.fill(); };
const boy = (w, h) => Math.min(w * 0.95, h * 0.92);
// gedik: 0 sağlam, 1 surun ortası çökmüş
function kale(c, w, h, t, gedik = 0) {
  const s = boy(w, h), x = w * 0.6, y = h * 0.66, gx = x - s * 0.25, gw = s * 0.11 * gedik;
  c.save(); if (gedik > 0) { c.beginPath(); c.rect(0, 0, w, h); c.moveTo(gx - gw * 1.25, 0); c.lineTo(gx - gw, y - s * 0.18); c.lineTo(gx - gw * 0.4, y - s * 0.05); c.lineTo(gx + gw * 0.5, y - s * 0.06); c.lineTo(gx + gw * 0.9, y - s * 0.2); c.lineTo(gx + gw * 1.3, 0); c.closePath(); c.clip("evenodd"); }
  castle(c, x, y, s, t, false, null, false); c.restore();
  if (gedik > 0) for (let i = 0; i < 26; i++) { const k = s * (0.01 + rs(i) * 0.02) * gedik; c.fillStyle = i % 3 ? "#a08c66" : "#7d6846"; c.save(); c.translate(gx + (rs(i + 4) - 0.5) * s * 0.3, y - rs(i + 9) * s * 0.05 * gedik + s * 0.012); c.rotate(i); c.fillRect(-k, -k * 0.7, k * 2, k * 1.4); c.restore(); }
  return { s, x, y, gx };
}
const yeniceri = (c, x, y, s, t, i, o = {}) => person(c, x, y, s, { t: t + i * 0.37, act: "walk", amp: 1, dir: 1, robe: ["#7a1f2b", "#2a4a7a", "#8c5a1c"][i % 3], hat: "bork", sash: "#c9a24a", seed: i * 1.7, mustache: true, beard: "#2a1a10", beardLen: 0.1, ...o });
const cadir = (c, x, y, s, r) => { c.fillStyle = r; c.beginPath(); c.moveTo(x, y - s); c.quadraticCurveTo(x + s * 0.2, y - s * 0.5, x + s * 0.75, y - s * 0.35); c.lineTo(x + s * 0.68, y); c.lineTo(x - s * 0.68, y); c.lineTo(x - s * 0.75, y - s * 0.35); c.quadraticCurveTo(x - s * 0.2, y - s * 0.5, x, y - s); c.fill(); c.fillStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.moveTo(x, y - s * 0.4); c.lineTo(x + s * 0.13, y); c.lineTo(x - s * 0.13, y); c.fill(); c.fillStyle = "#e8c27a"; c.beginPath(); c.arc(x, y - s * 1.04, s * 0.05, 0, TAU); c.fill(); };
const kazanCiz = (c, x, y, s, aci) => { c.save(); c.translate(x, y); c.rotate(aci); c.fillStyle = "#2c2a2a"; c.beginPath(); c.ellipse(0, -s * 0.42, s * 0.55, s * 0.46, 0, 0, TAU); c.fill(); c.fillStyle = "#b87a3a"; c.beginPath(); c.ellipse(0, -s * 0.78, s * 0.5, s * 0.13, 0, 0, TAU); c.fill(); c.fillStyle = "#140c0a"; c.beginPath(); c.ellipse(0, -s * 0.78, s * 0.4, s * 0.085, 0, 0, TAU); c.fill(); c.strokeStyle = "#b87a3a"; c.lineWidth = s * 0.06; for (const q of [-1, 1]) { c.beginPath(); c.arc(q * s * 0.56, -s * 0.5, s * 0.12, 0, TAU); c.stroke(); } c.strokeStyle = "rgba(255,200,120,.35)"; c.lineWidth = s * 0.05; c.beginPath(); c.arc(-s * 0.05, -s * 0.42, s * 0.4, Math.PI * 0.85, Math.PI * 1.25); c.stroke(); c.restore(); };
const mesale = (c, x, y, s, t, i) => { c.strokeStyle = "#4a2c14"; c.lineWidth = s * 0.07; c.beginPath(); c.moveTo(x, y); c.lineTo(x + s * 0.06, y - s * 0.8); c.stroke(); const f = 1 + 0.18 * Math.sin(t * 13 + i * 2); isik(c, x + s * 0.06, y - s, s * 1.5, "255,140,50", 0.55); for (const [r, k] of [["#e8541c", 1], ["#ffb23a", 0.68], ["#fff0b0", 0.34]]) { c.fillStyle = r; c.beginPath(); c.moveTo(x + s * 0.06 - s * 0.15 * k, y - s * 0.82); c.quadraticCurveTo(x - s * 0.06 * k, y - s * (0.82 + 0.3 * k), x + s * 0.06 + Math.sin(t * 9 + i) * s * 0.06, y - s * (0.82 + 0.52 * k * f)); c.quadraticCurveTo(x + s * 0.24 * k, y - s * (0.82 + 0.25 * k), x + s * 0.06 + s * 0.15 * k, y - s * 0.82); c.fill(); } };

// kuşatma ordugâhı: toplar sırayla ateşler
function ordugah(c, w, h, t) {
  gok(c, w, h, "#3a4a6e", "#d98a5a", "#f6c98a"); isik(c, w * 0.12, h * 0.5, h * 0.7, "255,180,90", 0.5); yer(c, w, h, h * 0.62, "#8a8450", "#5a5230"); const K = kale(c, w, h, t);
  for (let i = 0; i < 4; i++) cadir(c, w * (0.05 + i * 0.085), h * (0.73 + (i % 2) * 0.03), h * 0.11, ["#b8322c", "#d8b45a", "#2f6a5a", "#7a2a4a"][i]);
  for (let i = 0; i < 3; i++) { const p = (t * 0.42 + i / 3) % 1, x = w * (0.12 + i * 0.12), y = h * (0.86 + i * 0.03), s = h * 0.17, a = p < 0.12 ? 1 - p / 0.12 : 0; cannon(c, x, y, s, 1, a); if (a) { isik(c, x + s * 0.7, y - s * 0.35, s * 1.4, "255,210,120", a); } duman(c, x + s * (0.75 + p), y - s * (0.35 + p * 0.5), s * (0.2 + p * 0.6), p < 0.7 ? 0.8 * (1 - p / 0.7) : 0);
    if (p > 0.05 && p < 0.3) { const u = (p - 0.05) / 0.25, bx = x + s * 0.7 + (K.x - K.s * (0.3 - i * 0.12) - x - s * 0.7) * u, by = y - s * 0.35 + (K.y - K.s * 0.16 - y + s * 0.35) * u - Math.sin(u * Math.PI) * h * 0.14; c.fillStyle = "#1c1410"; c.beginPath(); c.arc(bx, by, h * 0.012, 0, TAU); c.fill(); }
    if (p >= 0.3 && p < 0.65) duman(c, K.x - K.s * (0.3 - i * 0.12), K.y - K.s * 0.16, K.s * 0.05 * (1 + (p - 0.3) * 4), 1 - (p - 0.3) / 0.35, "205,184,146"); }
}
// sancak: çatal ağızlı Zülfikar ve üç hilal (o devrin yıldızsız sancağı)
function zulfikarCiz(c, s, y) {
  c.save(); c.translate(s * 0.09, y); c.fillStyle = "#f6e8c4"; c.strokeStyle = "#f6e8c4"; c.lineCap = "round";
  c.fillRect(0, -s * 0.014, s * 0.09, s * 0.028); c.fillRect(s * 0.085, -s * 0.05, s * 0.022, s * 0.1);
  c.beginPath(); c.moveTo(s * 0.107, -s * 0.026); c.lineTo(s * 0.32, -s * 0.034); c.quadraticCurveTo(s * 0.46, -s * 0.055, s * 0.56, -s * 0.12); c.quadraticCurveTo(s * 0.5, -s * 0.035, s * 0.39, 0); c.quadraticCurveTo(s * 0.5, s * 0.035, s * 0.56, s * 0.12); c.quadraticCurveTo(s * 0.46, s * 0.055, s * 0.32, s * 0.034); c.lineTo(s * 0.107, s * 0.026); c.fill();
  for (const [x, yy] of [[0.24, -0.1], [0.24, 0.1], [0.53, 0]]) { c.beginPath(); c.arc(x * s, yy * s, s * 0.036, 0.6, TAU - 0.6); c.arc(x * s + s * 0.013, yy * s, s * 0.028, TAU - 0.72, 0.72, true); c.fill(); }
  c.restore();
}
function hucumCiz(c, w, h, t) {
  gok(c, w, h, "#4a3a4e", "#c9664a", "#f0b070"); yer(c, w, h, h * 0.62, "#8a7a4a", "#4e4428"); const K = kale(c, w, h, t, 1); duman(c, K.gx, K.y - K.s * 0.1, K.s * 0.1, 0.35 + 0.1 * Math.sin(t * 2), "190,170,140"); isik(c, K.gx, K.y - K.s * 0.06, K.s * 0.28, "255,130,50", 0.45 + 0.15 * Math.sin(t * 9));
  for (let i = 0; i < 30; i++) { const der = rs(i + 2), v = 0.16 + rs(i) * 0.05, x = w * (-0.5 + rs(i + 8) * 0.85) + t * w * v, y = h * (0.75 + der * 0.22), s = h * (0.19 + der * 0.14), hedef = K.gx + (rs(i + 5) - 0.5) * K.s * 0.1, k = k01((x - w * 0.1) / Math.max(1, hedef - w * 0.1)); if (x > hedef) continue; yeniceri(c, x, y + (K.y - y) * k * k * 0.95, s * (1 - k * 0.45), t * 1.5, i, i % 4 === 0 ? { armTo: [0.2, -1.05] } : {}); }
  for (let i = 0; i < 9; i++) { const u = (t * 0.7 + rs(i)) % 1, x = K.x - K.s * 0.35 + rs(i + 3) * K.s * 0.3 - u * w * 0.4, y = K.y - K.s * 0.3 + u * h * 0.35 - Math.sin(u * Math.PI) * h * 0.12; c.strokeStyle = "#2a1a10"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + h * 0.045, y - h * 0.02 * (1 - u * 2)); c.stroke(); }
  const s = Math.min(h * 0.5, w * 0.42); c.save(); c.translate(w * 0.05, h * 1.02); c.fillStyle = "#4a2a14"; c.fillRect(-3, -s, 6, s); c.fillStyle = "#b8202c"; c.beginPath(); c.moveTo(0, -s); for (let q = 0; q <= 10; q++) c.lineTo(q / 10 * s * 0.75, -s + Math.sin(t * 5 + q * 0.7) * s * 0.03); for (let q = 10; q >= 0; q--) c.lineTo(q / 10 * s * 0.75, -s * 0.6 + Math.sin(t * 5 + q * 0.7) * s * 0.03); c.fill(); zulfikarCiz(c, s, -s * 0.79 + Math.sin(t * 5 + 3) * s * 0.02); c.restore();
}
// yerin altı kesit: lağımcı, barut fıçıları, fitil; p: fitilin yanan oranı (-1 yanmıyor)
function lagimCiz(c, w, h, t, p) {
  gok(c, w, h, "#1c2444", "#3a3f66", "#5a5078"); const s = boy(w, h) * 0.72, X = w * 0.68, U = h * 0.42; castle(c, X, U, s, t, false, null, false); c.fillStyle = "rgba(20,24,60,.45)"; c.fillRect(0, 0, w, U);
  const g = c.createLinearGradient(0, U, 0, h); g.addColorStop(0, "#5a4a2a"); g.addColorStop(0.12, "#6a4a2c"); g.addColorStop(1, "#2a180e"); c.fillStyle = g; c.fillRect(0, U, w, h - U);
  for (let i = 0; i < 60; i++) { c.fillStyle = i % 2 ? "rgba(255,220,170,.09)" : "rgba(0,0,0,.18)"; c.beginPath(); c.ellipse(rs(i) * w, U + rs(i + 70) * (h - U), h * 0.012 * (1 + rs(i + 3) * 2), h * 0.008, 0, 0, TAU); c.fill(); }
  const y1 = h * 0.88, y0 = h * 0.6; c.fillStyle = "#1a0f0a"; c.beginPath(); c.moveTo(-5, y0); c.lineTo(w * 0.83, y0 + h * 0.01); c.quadraticCurveTo(w * 0.87, y0 + h * 0.14, w * 0.83, y1); c.lineTo(-5, y1); c.fill();
  c.strokeStyle = "#7a5228"; c.lineWidth = h * 0.02; for (let i = 0; i < 6; i++) { const x = w * (0.06 + i * 0.145); c.beginPath(); c.moveTo(x, y1); c.lineTo(x, y0 + h * 0.012); c.lineTo(x + w * 0.05, y0 + h * 0.012); c.stroke(); }
  const fx = w * 0.7, bx = w * 0.32; for (let i = 0; i < 6; i++) { const x = fx + (i % 3) * h * 0.1 + (i > 2 ? h * 0.05 : 0), y = y1 - (i > 2 ? h * 0.1 : 0); c.fillStyle = "#7a4a22"; c.beginPath(); c.ellipse(x, y - h * 0.055, h * 0.046, h * 0.055, 0, 0, TAU); c.fill(); c.strokeStyle = "#2a1a10"; c.lineWidth = 2; for (const q of [-0.03, 0.03]) { c.beginPath(); c.moveTo(x - h * 0.04, y - h * 0.055 + q * h); c.lineTo(x + h * 0.04, y - h * 0.055 + q * h); c.stroke(); } }
  const yol = u => [bx + (fx - h * 0.04 - bx) * u, y1 - h * 0.012 - Math.abs(Math.sin(u * 7)) * h * 0.014]; c.strokeStyle = "#d8c49a"; c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i <= 30; i++) { const u = i / 30; if (u >= Math.max(0, p)) c.lineTo(...yol(u)); } c.stroke();
  if (p >= 0) { const [x, y] = yol(Math.min(1, p)); isik(c, x, y, h * 0.36, "255,170,70", 0.9); for (let i = 0; i < 10; i++) { const a = rs(i + Math.floor(t * 20)) * TAU, r = h * 0.04 * rs(i + 5 + Math.floor(t * 20)); c.fillStyle = "#ffe9a0"; c.fillRect(x + Math.cos(a) * r, y + Math.sin(a) * r, 2.5, 2.5); } }
  const kac = p >= 0 ? k01(p * 1.2) : 0; person(c, bx - h * 0.08 - kac * w * 0.45, y1, h * 0.25, { t, act: kac ? "walk" : "stand", amp: 1, dir: kac ? -1 : 1, robe: "#6a4a2a", hat: "takke", sash: "#b8923a", beard: "#2a1a10", beardLen: 0.3, mustache: true, seed: 3, armTo: kac ? undefined : [0.3, -0.35] }); isik(c, bx - h * 0.1 - kac * w * 0.45, y1 - h * 0.14, h * 0.4, "255,190,110", 0.42);
}
function patlama(c, w, h, t) {
  const k = k01((t - 0.35) / 0.5), sars = t > 0.3 && t < 1.5 ? (1.5 - t) * h * 0.012 : 0; c.save(); c.translate(Math.sin(t * 61) * sars, Math.cos(t * 53) * sars); gok(c, w, h, "#2a2c4a", "#8a4a42", "#d98a5a"); yer(c, w, h, h * 0.62, "#7a6a42", "#40371f"); const K = kale(c, w, h, t, k);
  const u = k01((t - 0.3) / 0.9); if (t > 0.3) { isik(c, K.gx, K.y - K.s * 0.08, K.s * (0.2 + u * 0.7), "255,190,90", 1 - k01((t - 0.6) / 1.4)); for (let i = 0; i < 34; i++) { const a = -Math.PI * (0.12 + rs(i) * 0.76), v = K.s * (0.3 + rs(i + 6) * 0.45), q = t - 0.3, x = K.gx + Math.cos(a) * v * q, y = K.y - K.s * 0.08 + Math.sin(a) * v * q + K.s * 0.32 * q * q; if (y > h * 0.98) continue; c.save(); c.translate(x, y); c.rotate(q * 6 + i); c.fillStyle = i % 3 ? "#8a7650" : "#4a3a28"; const z = K.s * (0.008 + rs(i + 2) * 0.018); c.fillRect(-z, -z, z * 2, z * 1.6); c.restore(); } duman(c, K.gx, K.y - K.s * (0.1 + u * 0.16), K.s * (0.08 + u * 0.16), 0.95 * (1 - k01((t - 1.4) / 2.4)), "120,100,84"); }
  c.restore(); if (t > 0.28 && t < 0.5) { c.fillStyle = `rgba(255,244,214,${1 - (t - 0.28) / 0.22})`; c.fillRect(0, 0, w, h); } for (let i = 0; i < 5; i++) yeniceri(c, w * (0.04 + i * 0.075), h * (0.96 + (i % 2) * 0.03), h * 0.3, t, i, { act: "stand", armTo: t > 1.3 ? [0.15, -1.05 - 0.05 * Math.sin(t * 8 + i)] : undefined }); golge(c, w, h);
}
function amanCiz(c, w, h, t, ok) {
  gok(c, w, h, ok ? "#7fb0cc" : "#4a4658", ok ? "#cfe0d4" : "#a87a6a", ok ? "#f8ecc4" : "#d8a47a"); yer(c, w, h, h * 0.62, "#93905a", "#5c5634"); const K = kale(c, w, h, t), a = yumusak(k01((t - 0.3) / 1.2)), bx = K.x, by = K.y - K.s * 0.3, H = K.s * 0.24;
  c.fillStyle = "#4a2a14"; c.fillRect(bx - 2, by - H, 4, H); c.fillStyle = ok ? "#fbf8ee" : "#2a3a6a"; const yy = by - H * (0.35 + 0.65 * a); c.beginPath(); c.moveTo(bx, yy); for (let q = 0; q <= 8; q++) c.lineTo(bx + q / 8 * H * 0.9, yy + Math.sin(t * 4 + q * 0.8) * H * 0.05); for (let q = 8; q >= 0; q--) c.lineTo(bx + q / 8 * H * 0.9, yy + H * 0.45 + Math.sin(t * 4 + q * 0.8) * H * 0.05); c.fill();
  if (ok) { const x = w * (0.62 - 0.16 * yumusak(k01(t / 3.6))), s = h * 0.42; for (const [d, r, i] of [[0.42, "#5a4a6a", 1], [0.8, "#4a5a4a", 2]]) halk(c, x + s * d, h * 0.9, s * 0.86, i, t, { dir: -1, act: "walk", amp: 0.45, robe: r }); person(c, x, h * 0.92, s, { t, act: "walk", amp: 0.45, dir: -1, robe: "#6a3a3a", hat: "takke", beard: "#d8d2c6", beardLen: 0.8, mustache: true, seed: 2, armTo: [0.3, -0.5] });
    const tx = x - s * 0.34, ty = h * 0.92 - s * 0.5; c.fillStyle = "#d9dfe6"; c.beginPath(); c.ellipse(tx, ty, s * 0.15, s * 0.035, 0, 0, TAU); c.fill(); c.strokeStyle = "#e3b54a"; c.lineWidth = s * 0.022; for (const q of [-0.04, 0.04]) { c.beginPath(); c.arc(tx + q * s - s * 0.03, ty - s * 0.05, s * 0.026, 0, TAU); c.moveTo(tx + q * s, ty - s * 0.05); c.lineTo(tx + q * s + s * 0.07, ty - s * 0.05); c.lineTo(tx + q * s + s * 0.07, ty - s * 0.02); c.stroke(); } isik(c, tx, ty - s * 0.04, s * 0.3, "255,240,190", 0.6); for (let i = 0; i < 3; i++) yeniceri(c, w * (0.05 + i * 0.08), h * 0.95, h * 0.38, t, i, { act: "stand" }); }
  else for (let i = 0; i < 12; i++) { const u = k01((t - 0.9 - rs(i) * 0.4) / 2.4); if (u <= 0) continue; c.save(); c.translate(K.x - K.s * 0.05 + (rs(i + 3) - 0.5) * K.s * 0.2 - u * w * 0.12 * rs(i + 8), K.y - K.s * 0.36 + u * h * 0.42 + Math.sin(t * 3 + i) * 6); c.rotate(t * 2 + i); c.fillStyle = "#f6ecd2"; const z = h * 0.02 * (0.7 + rs(i)); c.beginPath(); c.moveTo(-z, -z * 0.6); c.lineTo(z, -z); c.lineTo(z * 0.8, z * 0.7); c.lineTo(-z * 0.7, z); c.fill(); c.restore(); }
  golge(c, w, h);
}
function meydanCiz(c, w, h, t) {
  gok(c, w, h, "#120f24", "#3a2038", "#7a3a2a"); c.fillStyle = "#1c1424"; c.beginPath(); c.moveTo(0, h * 0.62); c.lineTo(w * 0.1, h * 0.62); c.arc(w * 0.24, h * 0.56, h * 0.15, Math.PI, 0); c.lineTo(w * 0.5, h * 0.6); c.lineTo(w * 0.72, h * 0.6); c.lineTo(w * 0.72, h * 0.2); c.lineTo(w * 0.735, h * 0.12); c.lineTo(w * 0.75, h * 0.2); c.lineTo(w * 0.75, h * 0.62); c.lineTo(w, h * 0.6); c.lineTo(w, h); c.lineTo(0, h); c.fill();
  yer(c, w, h, h * 0.62, "#4a3230", "#1e1214"); for (let i = 0; i < 14; i++) { const x = w * (0.03 + i * 0.073), s = Math.min(h * 0.27, w * 0.4); yeniceri(c, x, h * 0.65, s, t, i, { act: "stand", dir: i % 2 ? 1 : -1, armTo: i % 3 ? [0.14, -0.98 - 0.07 * Math.sin(t * 6 + i)] : undefined }); if (i % 3 === 1) mesale(c, x + s * 0.14, h * 0.65 - s * 0.92, s * 0.3, t, i); }
  const L = [[0.2, 0.8, 0.6], [0.72, 0.81, 1.7], [0.45, 0.85, 1.1]]; for (const [x, y, b] of L) { const k = k01((t - b) / 0.42), z = Math.min(h * 0.3, w * 0.26), a = cik(k) * 1.72; if (k > 0.75) { c.fillStyle = `rgba(214,170,96,${0.8 * k01((k - 0.7) * 4)})`; c.beginPath(); c.ellipse(w * x + z * 0.95, h * y, z * 0.55 * k01((t - b - 0.3) / 0.8), z * 0.08, 0, 0, TAU); c.fill(); } kazanCiz(c, w * x, h * y, z, a); }
  golge(c, w, h);
}
function kapiCiz(c, w, h, t) {
  c.fillStyle = "#0c0710"; c.fillRect(0, 0, w, h); const k = yumusak(k01((t - 1.7) / 0.5)), sars = [0.4, 1, 1.6].reduce((a, b) => a + (t > b && t < b + 0.25 ? 1 - (t - b) / 0.25 : 0), 0) * h * 0.012, W = Math.min(w * 0.5, h * 0.72), x = w / 2, y = h; c.save(); c.translate(0, Math.sin(t * 70) * sars);
  c.fillStyle = "#2a1c26"; c.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { c.strokeStyle = "rgba(0,0,0,.3)"; const r = Math.floor(i / 10); c.strokeRect((i % 10 + (r % 2) * 0.5 - 0.5) * w / 9, r * h / 7, w / 9, h / 7); }
  c.beginPath(); c.moveTo(x - W / 2, y); c.lineTo(x - W / 2, h * 0.36); c.quadraticCurveTo(x - W / 2, h * 0.1, x, h * 0.06); c.quadraticCurveTo(x + W / 2, h * 0.1, x + W / 2, h * 0.36); c.lineTo(x + W / 2, y); c.closePath(); c.strokeStyle = "#c9973c"; c.lineWidth = h * 0.02; c.stroke(); c.save(); c.clip(); gok(c, w, h, "#3a1620", "#a8402a", "#f0a04a"); if (k > 0) for (let i = 0; i < 9; i++) { const on = i > 3, s = Math.min(h * 0.46, W * 0.62) * (on ? 1 : 0.8) * (1 + k01((t - 1.7) / 2) * 0.15), px = x + (on ? (i - 6) * W * 0.23 : (i - 1.5) * W * 0.25), py = h * (on ? 0.99 : 0.86); yeniceri(c, px, py, s, t, i, { act: "stand", dir: i % 2 ? 1 : -1, armTo: i % 2 ? [0.14, -1] : undefined }); if (i % 2) mesale(c, px + s * 0.14, py - s * 0.94, s * 0.3, t, i); }
  for (const q of [-1, 1]) { const o = W / 2 * (1 - k * 0.86); c.fillStyle = "#4a2614"; c.fillRect(q < 0 ? x - W / 2 : x + W / 2 - o, 0, o, h); c.fillStyle = "#c9973c"; for (let i = 0; i < 12; i++) c.fillRect((q < 0 ? x - W / 2 : x + W / 2 - o) + (0.2 + (i % 3) * 0.28) * o, h * (0.3 + Math.floor(i / 3) * 0.18), o * 0.05, h * 0.012); }
  c.restore(); c.restore(); if (k > 0) isik(c, x, h * 0.6, W * 1.3, "255,140,60", 0.45 * k); golge(c, w, h);
}
export const FILM2 = {
  kus: () => [{ len: 5, yazi: [[0.4, _t("Toplar surları dövüyor.")]], ses: [[0.1, "gok"], [1.9, "gok"], [3.5, "gok"]], ciz(c, w, h, t) { ordugah(c, w, h, t); golge(c, w, h); } }],
  hucum: () => [
    { len: 0.9, ses: [[0.1, "davul"]], sec: () => [{ t: _t("⚔ Hücum!"), fn: () => null }], ciz(c, w, h, t) { gok(c, w, h, "#4a3a4e", "#c9664a", "#f0b070"); yer(c, w, h, h * 0.62, "#8a7a4a", "#4e4428"); kale(c, w, h, t, 1); for (let i = 0; i < 11; i++) yeniceri(c, w * (0.03 + i * 0.05), h * (0.86 + (i % 3) * 0.05), h * 0.32, t, i, { act: "stand" }); golge(c, w, h); } },
    { len: 5, yazi: [[0.6, _t("Gedikten içeri!")]], ses: [[0, "davul"], [0.9, "clang"], [1.8, "clang"], [2.6, "davul"], [3.6, "clang"]], ciz(c, w, h, t) { hucumCiz(c, w, h, t); golge(c, w, h); } }],
  lagim: () => [
    { len: 1.4, yazi: [[0.2, _t("Barut surun tam altında.")]], ses: [[0.2, "nefes"]], sec: () => [{ t: _t("🔥 Fitili yak"), fn: () => null }], ciz(c, w, h, t) { lagimCiz(c, w, h, t, -1); golge(c, w, h); } },
    { len: 2.4, ses: [[0, "nefes"], [0.8, "kalp"], [1.6, "kalp"]], ciz(c, w, h, t) { lagimCiz(c, w, h, t, t / 2.3); golge(c, w, h); } },
    { len: 4.2, yazi: [[1.6, _t("Sur çöktü.")]], ses: [[0.25, "gok"], [1.3, "kalabalik"]], ciz: patlama }],
  amanok: () => [{ len: 4.6, yazi: [[0.8, _t("Anahtarlar gümüş tepside.")]], ses: [[0.3, "kapi"], [1.6, "chime"]], ciz: (c, w, h, t) => amanCiz(c, w, h, t, true) }],
  amanyok: () => [{ len: 4, yazi: [[0.8, _t("“Gelin de alın!”")]], ses: [[0.6, "page"], [1.4, "davul"]], ciz: (c, w, h, t) => amanCiz(c, w, h, t, false) }],
  kazan: () => [{ len: 5, yazi: [[0.3, _t("Atmeydanı. Gece.")], [2.4, _t("Yeniçeri çorbanı içmiyor.")]], ses: [[0.1, "kalabalik"], [0.9, "clang"], [1.4, "clang"], [2, "clang"], [3.2, "davul"]], ciz: meydanCiz }],
  coktu: g => [
    { len: 4.4, yazi: [[0.3, _t("Kapı dayanmayacak.")]], ses: [[0.4, "stone"], [1, "stone"], [1.6, "kapi"], [2.2, "kalabalik"]], ciz: kapiCiz },
    { len: 4.2, yazi: [[0.6, _t("Taht boş kaldı.")]], ses: [[0.4, "nefes"], [2.2, "kalp"]], ciz(c, w, h, t) { const z = 1.04 + t * 0.015; c.save(); c.translate(w / 2, h / 2); c.scale(z, z); c.translate(-w / 2, -h / 2); TAHT_BOS.v = true; try { tahtCiz(c, w, h, t, g, undefined, 1250); } finally { TAHT_BOS.v = false; } c.restore(); c.save(); c.globalCompositeOperation = "multiply"; c.fillStyle = "#4a4468"; c.fillRect(0, 0, w, h); c.restore(); isik(c, w * 0.05, h * 0.6, h * 0.9, "255,110,40", 0.4 + 0.12 * Math.sin(t * 8)); for (let i = 0; i < 24; i++) { const u = (t * 0.12 + rs(i)) % 1; c.fillStyle = `rgba(255,170,80,${0.7 * (1 - u)})`; c.fillRect(rs(i + 4) * w + Math.sin(t + i) * 8, h * (1 - u), 2.5, 2.5); } golge(c, w, h); } }],
};
