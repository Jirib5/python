// Tatbikat (2.20): barışta otağdaki kum masası. Karşında bir paşa; üç yol, üç bölük. Mızrak atı, at tüfeği, tüfek mızrağı yener.
//  1. el: yalnız bir yol örtülü. 2. el: iki yol örtülü, izleri var. 3. el: üçü de örtülü ve ayrı; paşa ortadakini söyler, yalan söylerse terler.
//  Kayıt g.court.tat = { ay, ust, n, z }: ayda bir oynanır; ust (0–5) ustalık, meydanda ordunun gücüne %1'er katar (realm.js).
import { _t, yuzde } from "./i18n.js";
import { esc, clamp } from "./util.js";
import { monthIdx } from "./realm.js";
import { courtFx as fx, PASHAS, PASHA_LOOK, alivePashas } from "./court.js";
import { drawTalker } from "./talker.js";
import { person, bubble } from "./life.js";
import { atli } from "./valisayfa.js";
import { kut, oval, ciz, cokgen, kutu, dusey, isik } from "./mektepsayfa.js";
import { simgeSvg } from "./simge.js";
import { sound } from "./audio.js";
import { titre } from "./titresim.js";
import { azHareket, k01, cik, has } from "./canli.js";

const W = 400, H = 300, TUR = ["mizrak", "at", "tufek"], YENER = { mizrak: "at", at: "tufek", tufek: "mizrak" }, IC = { mizrak: "kalkan", at: "at", tufek: "ok" };
const AD = { mizrak: () => _t("Mızrak"), at: () => _t("At"), tufek: () => _t("Tüfek") }, YOL = [96, 146, 196], BENX = 96, ONX = 262, EL = [96, 178, 260], ELY = 272;
const U = { o: null, m: null, el: null, cv: null };
export const tatK = g => g.court.tat || (g.court.tat = { ay: null, ust: 0, n: 0, z: 0 });
export const tatOynanir = g => tatK(g).ay !== monthIdx(g);
export const tatOyunda = () => !!U.o;
export const tatTut = () => !!(U.el && U.el.mov);
const rakip = g => { const L = alivePashas(g); return L.length ? L[monthIdx(g) % L.length] : "lala"; };

function kur(o) {
  const r = () => TUR[Math.floor(Math.random() * 3)]; o.ben = [null, null, null]; o.e = "diz"; o.t = 0; o.sn = [0, 0, 0]; o.soz = null; o.iz = [1, 1, 1];
  if (o.tur === 0) { o.on = [r(), r(), r()]; o.ort = [0, 0, 0]; o.ort[Math.floor(Math.random() * 3)] = 1; }
  else if (o.tur === 1) { o.on = [r(), r(), r()]; o.ort = [1, 1, 1]; o.ort[Math.floor(Math.random() * 3)] = 0; }
  else { const K = TUR.slice().sort(() => Math.random() - 0.5); o.on = K; o.ort = [1, 1, 1]; o.iz = [1, 0, 0]; o.yalan = Math.random() < 0.5; o.de = o.yalan ? K[2] : K[1]; }
}
export function tatBasla(g) { if (!tatOynanir(g) || U.o) return; U.o = { g, r: rakip(g), tur: 0, k: 0, at: performance.now() }; kur(U.o); sound("davul"); }
export const tatBirak = () => { U.o = null; U.el = null; };

function arka() {
  if (U.cv) return U.cv; const cv = document.createElement("canvas"); cv.width = W * 3; cv.height = H * 3; const c = cv.getContext("2d"); c.scale(3, 3);
  kut(c, dusey(c, ["#7a1c24", "#4a0e16"], 0, 300), 0, 0, W, H); for (let i = 0; i < 13; i++) cokgen(c, i % 2 ? "rgba(232,194,122,.16)" : "rgba(30,4,8,.22)", [[i * 32 - 8, 0], [i * 32 + 24, 0], [i * 40 - 40, 300], [i * 40 - 80, 300]]);
  c.save(); c.shadowColor = "rgba(0,0,0,.6)"; c.shadowBlur = 16; c.shadowOffsetY = 5; kutu(c, "#8a5228", 14, 48, 300, 190, 8); c.restore(); kutu(c, "#b87a42", 14, 48, 300, 5, 3); c.save(); c.beginPath(); c.roundRect(24, 58, 280, 170, 5); c.clip(); kut(c, dusey(c, ["#e2c283", "#c89a56"], 58, 228), 24, 58, 280, 170);
  for (let i = 0; i < 260; i++) oval(c, has(i) > 0.5 ? "rgba(120,74,30,.28)" : "rgba(255,240,200,.35)", 24 + has(i * 3) * 280, 58 + has(i * 7) * 170, 0.9, 0.7);
  for (const y of YOL) { oval(c, "rgba(255,238,196,.4)", 164, y + 4, 150, 15); c.setLineDash([5, 6]); ciz(c, "rgba(130,80,34,.5)", 1.3, [[56, y + 13], [288, y + 13]]); c.setLineDash([]); }
  for (const [x, y] of [[178, 72], [40, 121], [290, 170], [170, 172], [150, 122]]) { cokgen(c, "#a87c42", [[x - 9, y + 5], [x - 2, y - 7], [x + 10, y + 5]]); cokgen(c, "#cfa262", [[x - 9, y + 5], [x - 2, y - 7], [x, y + 5]]); }
  c.restore(); kut(c, dusey(c, ["#6a3a1c", "#4a2612"], 240, 300), 0, 246, W, 54); kut(c, "#b87a42", 0, 244, W, 4); return (U.cv = cv);
}
// kurşun asker takımı: x, y ayak altı; d yön
function birlik(c, k, x, y, d, t, r, z = 1) {
  c.save(); c.translate(x, y); c.scale(z, z); oval(c, "rgba(60,30,8,.4)", 0, 3, 25, 6); oval(c, "#6a3a1c", 0, 1, 23, 5.4); oval(c, "#9a5a2c", 0, -0.6, 23, 5);
  if (k === "at") atli(c, 0, 1, 1.25, 0, d, null, r === "#2f5a86" ? "#f0e8dc" : "#5a3a28", r);
  else for (const [q, s] of [[-9, 32], [9, 32], [0, 35]]) { person(c, q, q ? -1 : 2, s, { act: "stand", t: 1, seed: q + 9, dir: d, robe: r, hat: k === "tufek" ? "bork" : "takke", hatColor: "#f4ecd8", kal: 1 }); const X = q + d * 6; if (k === "mizrak") { ciz(c, "#7a4a22", 1.7, [[X - d * 2, 0], [X + d * 7, -44]]); cokgen(c, "#e8eef4", [[X + d * 7 - 2.4, -43], [X + d * 9, -53], [X + d * 7 + 2.4, -43]]); } else { ciz(c, "#4a2a14", 3, [[X - d * 7, -13], [X + d * 3, -17]]); ciz(c, "#c8ccd4", 2, [[X + d * 2, -17], [X + d * 17, -22]]); } }
  c.restore();
}
function ortu(c, x, y, t, k, iz) {   // örtü ve altından sızan iz
  if (iz && k === "mizrak") for (const q of [-9, 0, 9]) { ciz(c, "#7a4a22", 1.7, [[x + q, y - 30], [x + q - 3, y - 47]]); cokgen(c, "#e8eef4", [[x + q - 5.6, y - 46], [x + q - 4, y - 56], [x + q - 0.6, y - 46]]); }
  if (iz && k === "tufek") for (let i = 0; i < 3; i++) { const u = (t * 0.35 + i / 3) % 1; oval(c, `rgba(120,112,108,${0.75 * (1 - u)})`, x - 8 + Math.sin(u * 5 + i) * 6, y - 34 - u * 26, 4 + u * 8); }
  if (iz && k === "at") for (let i = 0; i < 4; i++) { const X = x - 34 - i * 13, Y = y + (i % 2) * 6; c.strokeStyle = "rgba(96,52,18,.9)"; c.lineWidth = 2.3; c.beginPath(); c.arc(X, Y, 3.6, 0.7, Math.PI * 2 - 0.7); c.stroke(); }
  oval(c, "rgba(60,30,8,.4)", x, y + 3, 27, 6); c.fillStyle = dusey(c, ["#8a3a5a", "#4a1830"], y - 38, y + 4); c.beginPath(); c.moveTo(x - 27, y + 3); c.bezierCurveTo(x - 24, y - 20, x - 18, y - 38, x, y - 38 + Math.sin(t * 1.6 + y) * 0.8); c.bezierCurveTo(x + 18, y - 38, x + 24, y - 20, x + 27, y + 3); c.quadraticCurveTo(x + 13, y - 3, x, y + 4); c.quadraticCurveTo(x - 13, y - 3, x - 27, y + 3); c.fill(); for (const q of [-13, 0, 13]) ciz(c, "rgba(255,210,220,.22)", 1.6, [[x + q * 0.5, y - 32], [x + q, y - 1]]);
  if (iz && k === "at") oval(c, "rgba(150,104,56,.5)", x - 30, y + 1, 8, 4);
  c.font = "700 17px Spectral, Georgia, serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#ffe0a0"; c.fillText("?", x, y - 15);
}
const yazi = (c, s, x, y, f, r, k) => { c.font = `700 ${f}px Mulish, system-ui, sans-serif`; const w = c.measureText(s).width + 14; if (k) kutu(c, k, x - w / 2, y - f * 0.8, w, f * 1.6, f * 0.8); c.fillStyle = r; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(s, x, y + 0.6); };

function akis(o, dt, ac) {
  const once = o.t; o.t += dt; const gecti = s => once < s && o.t >= s;
  if (o.e === "carp") { for (let i = 0; i < 3; i++) if (gecti(0.5 + i * 0.9 + 0.45)) { const a = o.ben[i], b = o.on[i]; o.sn[i] = a === b ? 0 : YENER[a] === b ? 1 : -1; sound(a === b ? "kilit" : o.sn[i] > 0 ? "kilic" : "def"); titre(o.sn[i] > 0 ? 24 : 10); }
    if (o.t > 3.6) { const s = o.sn[0] + o.sn[1] + o.sn[2]; o.s = s; if (s > 0) o.k++; o.e = "son"; o.t = 0; sound(s > 0 ? "nareke" : s < 0 ? "bozgun" : "davul"); } }
  else if (o.e === "son" && o.t > 1.9) { if (o.tur < 2) { o.tur++; kur(o); sound("page"); } else { o.e = "bit"; o.t = 0; ac("tat-bit", String(o.k)); } }
  else if (o.e === "bit" && o.t > 3.4) { U.o = null; ac("tat-son", ""); }
}
export function tatCiz(cv, c, w, h, t, g, ac) {
  const az = azHareket(), s = Math.max(w / W, h / H), ox = (w - W * s) / 2, oy = h - H * s, o = U.o, now = performance.now(); if (az) t = 1.3; U.m = { s, ox, oy, g, ac };
  if (o) { if (o.g !== g) return tatBirak(); akis(o, Math.min(0.1, (now - o.at) / 1000), ac); o.at = now; } const O = U.o;
  c.save(); c.translate(ox, oy); c.scale(s, s); c.drawImage(arka(), 0, 0, W, H); const E = U.el, sur = E && E.mov, P = O ? O.r : rakip(g);
  // karşıdaki paşa
  const hal = !O ? "sakin" : O.e === "son" || O.e === "bit" ? ((O.e === "bit" ? O.k > 1 : O.s > 0) ? "saskin" : (O.e === "son" && !O.s) ? "supheli" : "mutlu") : O.tur === 2 ? (O.yalan ? "endiseli" : "gururlu") : "dusunceli"; c.save(); c.beginPath(); c.rect(306, 0, 94, 246); c.clip(); drawTalker(c, 358, 262, 214, "sen", { look: PASHA_LOOK(P), t, dir: -1, seed: 5, talk: O && O.tur === 2 && O.e === "diz" ? 0.7 : 0, expr: hal }); if (O && O.tur === 2 && O.e === "diz" && O.yalan) for (const [q, X] of [[0, 331], [0.45, 385], [0.75, 336]]) { const u = (t * 0.45 + q) % 1, Y = 84 + u * 30; c.globalAlpha = Math.sin(u * Math.PI); c.fillStyle = "#a8e0ff"; c.strokeStyle = "#2a6a96"; c.lineWidth = 0.9; c.beginPath(); c.moveTo(X, Y - 7); c.quadraticCurveTo(X + 5, Y + 1, X, Y + 4); c.quadraticCurveTo(X - 5, Y + 1, X, Y - 7); c.fill(); c.stroke(); } c.restore(); kut(c, "#b87a42", 314, 244, 86, 4);
  if (O) for (let i = 0; i < 3; i++) { const y = YOL[i], a = O.ben[i], b = O.on[i], bas = O.t - 0.5 - i * 0.9, c1 = O.e === "carp" ? k01(bas / 0.45) : O.e === "diz" ? 0 : 1, v = O.sn[i], son = O.e === "carp" ? k01((bas - 0.45) / 0.4) : O.e === "diz" ? 0 : 1, acik = !O.ort[i] || O.e !== "diz";
    if (!a && O.e === "diz") { const on = sur && Math.abs(E.y - y) < 27 && E.x < 230; isik(c, BENX, y - 10, 30, "255,240,170", on ? 0.9 : 0.3 + (sur ? 0.25 : 0.08) * Math.sin(t * 5)); c.setLineDash([4, 4]); c.strokeStyle = on ? "#7a1c24" : "rgba(120,60,24,.75)"; c.lineWidth = 1.8; c.beginPath(); c.ellipse(BENX, y, 25, 7, 0, 0, Math.PI * 2); c.stroke(); c.setLineDash([]); }
    const kos = cik(c1) * 58, dus = (q, x, r, d) => { c.save(); c.translate(x, y); if (q) { c.rotate(-d * son * 1.35); c.globalAlpha = 1 - son * 0.65; } const g2 = v === 0 && son ? -d * Math.sin(son * Math.PI * 0.5) * 16 : 0; birlik(c, r === 0 ? a : b, g2, 0, d, t, r === 0 ? "#a02a34" : "#2f5a86"); c.restore(); };
    if (b) acik ? dus(v > 0, ONX - kos, 1, -1) : ortu(c, ONX, y, t, b, O.iz[i]); if (a) dus(v < 0, BENX + kos, 0, 1);
    if (O.e === "carp" && bas > 0.3 && bas < 0.95) for (let k = 0; k < 6; k++) { const q = k01((bas - 0.35) / 0.6); oval(c, `rgba(226,196,140,${0.85 * (1 - q)})`, 179 + Math.cos(k) * q * 34, y - 6 - has(k + i) * q * 26, 5 + q * 9); }
    if (son && O.e !== "diz") yazi(c, v > 0 ? "✓" : v < 0 ? "✕" : "=", 44, y - 8, 13, "#fff", v > 0 ? "#2f7a48" : v < 0 ? "#a0282e" : "#8a6a34"); }
  // eldeki bölükler
  if (O) { TUR.forEach((k, i) => { if (!(sur && E.k === k)) birlik(c, k, EL[i], ELY + 4, 1, t, "#a02a34", 0.84); yazi(c, AD[k](), EL[i], 291, 10.5, "#ffe9b0"); });
    for (let i = 0; i < 3; i++) { oval(c, i < O.tur || O.e === "bit" ? "#e8c05a" : i === O.tur ? "#fff0c0" : "rgba(255,240,200,.25)", 66 + i * 20, 34, 5, 5); } yazi(c, _t`${O.tur + 1}. el · ${O.k} kazandın`, 86, 17, 12, "#ffe9b0", "rgba(30,4,8,.72)");
    if (O.e === "diz" && O.tur === 2) bubble(c, 262, 48, { mizrak: _t("Ortada mızrağım var."), at: _t("Ortada atlım var."), tufek: _t("Ortada tüfeğim var.") }[O.de], k01(O.t * 3), 15.5);
    if (O.e === "son" || O.e === "bit") { const m = O.e === "bit" ? (O.k > 1 ? _t("Masa senindir, hünkârım!") : _t("Bir ay daha çalışın, hünkârım.")) : O.s > 0 ? _t("Bu el senin!") : O.s < 0 ? _t("Bu el paşanın.") : _t("Berabere."), z = 0.8 + 0.2 * cik(k01(O.t * 4)); c.save(); c.translate(164, 146); c.scale(z, z); yazi(c, m, 0, 0, 17, "#fff4d0", "rgba(60,8,18,.95)"); c.restore(); }
    if (O.tur === 0 && O.e === "diz" && !O.ben.some(Boolean) && !E) { const u = (t * 0.4) % 1, q = k01(u * 1.4), i = O.ort.indexOf(0), x = EL[0] + (BENX - EL[0]) * q, y = ELY - 14 + (YOL[i] - ELY + 6) * q; c.globalAlpha = Math.sin(u * Math.PI); oval(c, "#fff6e0", x + 6, y + 8, 6, 7, -0.4); ciz(c, "#fff6e0", 5, [[x + 2, y + 5], [x - 2, y - 6]]); c.globalAlpha = 1; }
    if (sur) birlik(c, E.k, E.x, E.y + 12, 1, t, "#a02a34", 1.12);
  } else { YOL.forEach((y, i) => { birlik(c, TUR[i], BENX, y, 1, t, "#a02a34"); birlik(c, YENER[TUR[i]], ONX, y, -1, t, "#2f5a86"); }); const v = tatOynanir(g); yazi(c, v ? _t("Kum masası hazır") : _t("Masa gelecek ay yine kurulur"), 164, 272, 13, "#ffe9b0", "rgba(30,4,8,.7)"); }
  c.restore();
}
// ---------- dokunma: otagsayfa.js'in tuvali; x, y sahne ölçüsünde
export function tatBas(x, y) { const O = U.o; if (!O || O.e !== "diz") return; let k = null, yer = -1; if (y > 236) { const i = EL.findIndex(q => Math.abs(x - q) < 40); if (i >= 0) k = TUR[i]; } else if (x < 160) { yer = YOL.findIndex(q => y > q - 40 && y < q + 12); if (yer >= 0) k = O.ben[yer]; } if (k) U.el = { x, y, x0: x, y0: y, k, yer }; }
export function tatOyna(x, y) { const E = U.el; if (!E) return; E.x = x; E.y = y; if (!E.mov && Math.hypot(x - E.x0, y - E.y0) > 6) { E.mov = 1; if (E.yer >= 0 && U.o) U.o.ben[E.yer] = null; sound("wood"); } }
export function tatKoy(x, y) {
  const E = U.el, O = U.o; U.el = null; if (!O) { if (E === null && U.m && tatOynanir(U.m.g) && y < 240) U.m.ac("tat-bas", ""); return; } if (!E || O.e !== "diz") return;
  let i = -1; if (E.mov) { if (y < 240 && x < 236) i = YOL.map((q, j) => [Math.abs(y - q + 8), j]).sort((a, b) => a[0] - b[0])[0][1]; } else if (E.yer < 0) i = O.ben.indexOf(null); else { O.ben[E.yer] = null; return sound("wood"); }
  if (i < 0) return sound("wood"); O.ben[i] = E.k; sound("wood2"); titre(10); if (O.ben.every(Boolean)) { O.e = "carp"; O.t = 0; sound("davul"); }
}
export const tatIptal = () => { U.el = null; };
// ---------- sağ taraf
export function tatHtml(g) {
  const T = tatK(g), v = tatOynanir(g), ad = PASHAS[rakip(g)] ? PASHAS[rakip(g)].name : "", ok = (a, b) => `<span class="tat-k">${simgeSvg(IC[a])}<b>${esc(AD[a]())}</b><i>${esc(_t("yener"))}</i>${simgeSvg(IC[b])}<b>${esc(AD[b]())}</b></span>`;
  return `<div class="al-k tat"><b class="al-b">${esc(_t("Tatbikat"))} <small>${esc(U.o && PASHAS[U.o.r] ? PASHAS[U.o.r].name : ad)}</small></b>${TUR.map(k => ok(k, YENER[k])).join("")}<div class="ey-s">${simgeSvg("kilic")}<span>${esc(_t("Ustalık"))}</span><u>${"★".repeat(T.ust) + "☆".repeat(5 - T.ust)}</u></div>${U.o ? `<p class="cz-r">${esc(_t("Örtünün altından sızan ize bak. Terleyen paşa yalan söyler."))}</p>` : `<div class="al-ds"><button type="button" class="al-d ana" data-rw="tat-bas"${v ? "" : " disabled"}>${simgeSvg("kilic")}<b>${esc(v ? _t("Masaya geç") : _t("Gelecek ay yine"))}</b></button></div>`}</div>`;
}
// → ekranda gösterilecek söz
export function tatBitti(g, k) {
  const T = tatK(g); T.ay = monthIdx(g); T.n++; const kz = k > 1; if (kz) { T.z++; } const yeni = kz && T.ust < 5 && T.z >= [1, 2, 4, 6, 9][T.ust]; if (yeni) T.ust++;
  for (const a of g.armies) if (a.o === g.player) a.mor = clamp(a.mor + (kz ? 0.08 : 0.03), 0, 1); if (kz) { fx.pres(g, k > 2 ? 2 : 1); g.court.disiplin = clamp(g.court.disiplin + 1, 0, 100); }
  return yeni ? _t`Ustalık ${T.ust}/5: ordun meydanda ${yuzde(T.ust)} daha güçlü.` : kz ? _t("Askerin seni izledi: moral yükseldi.") : _t("Kaybettin; ama askerin bir şey öğrendi.");
}
window.__tat = { U, YOL, EL, TUR, YENER, BENX, ELY };
