// Jestler: sözün yanındaki kısa anlatım ("Hüseyin Usta önlüğüyle gözünü siliyor") resimde de görünür (2.71).
// jestBul(yazı) → { ad, bez } · jest(j, q, t) → çizime eklenecek kol, gözyaşı, omuz, eğilme · yasCiz: gözyaşı · bezCiz: eldeki bez · onlukCiz: aşçının önlüğü
// Ölçüler büste göre: s = büstün boyu, (0,0) alt orta; baş dörtte üç döner: yakın göz (0.01, −0.61), uzak göz (0.078, −0.61), ağız 0.05, çene (0.043, −0.47), göğüs −0.3 (talker.js)
const B = "(^|[^\\p{L}])", re = s => new RegExp(B + "(" + s + ")", "iu"), TAU = Math.PI * 2;
// Önce gelen kazanır. Türkçe | İngilizce; "ağlamıyor", "silmeyi unutup" sayılmaz
const JEST = [
  ["sil", re("göz(?:ünü|lerini|yaşını|yaşlarını) (?:\\p{L}+ ){0,2}(?:sil(?!me)|kurul)|wip(?:e|es|ed|ing) (?:his|her|your|their) (?:eyes?|tears)(?! and runs)|dr(?:y|ies|ying) (?:his|her|your) (?:eyes|tears)")],
  ["agla", re("ağlıyor|ağlamaya|ağlayarak|gözyaş(?!ını sil|larını sil)|hıçkır|weep(?!s? for joy)|sob(?:s|bing)?(?!\\p{L})|crying|starts to cry|begins to cry|in tears")],
  ["ter", re("aln(?:ını|ının terini) (?:\\p{L}+ )?sil|terini (?:\\p{L}+ )?sil|wip(?:e|es|ing) (?:the sweat|his brow|his sweat|his forehead|her brow)|mops his")],
  ["dol", re("gözleri (?:\\p{L}+ ){0,2}(?:dol|yaşar|nemlen|buğulan)|gözü (?:dol|yaşar)|eyes (?:\\p{L}+ )?(?:fill|well|(?:are|grow) (?:wet|moist|full))")],
  ["sakal", re("sakalını (?:\\p{L}+ )?(?:sıvaz|okş|karış)|strok(?:e|es|ing) his (?:\\p{L}+ )?beard")],
  ["gogus", re("elini (?:göğsüne|kalbine|yüreğine)|hand (?:on|to|over) (?:his|her) (?:heart|chest|breast)")],
  ["omuz", re("omuz(?:larını|unu)? silk|shrug")],
  ["ovus", re("ellerini (?:\\p{L}+ )?ovuş|rub(?:s|bing) (?:his|her) hands")],
  ["kaldir", re("iki elini (?:\\p{L}+ )?kaldır|(?:raises|throws up|lifts|holds up) (?:both|his) hands")],
  ["fisil", re("fısılda(?!ş)|fısıldı|kulağına eğil|whispers?(?!\\p{L}|ing together)|leans (?:to|into|towards?) your ear")],
  ["egil", re("(?:başını|boynunu) (?:\\p{L}+ )?eği(?:yor|p|di)|(?<!(?:üstüne|yere|suya|öne|masaya|deftere|haritaya|önüne) )eğili(?:yor|p)|bows(?! out)")],
  ["gul", re("gülüyor|gülüyorlar|kahkaha|laughs?(?!\\p{L})")],
];
const BEZ = [["onluk", re("önlüğ|apron")], ["yen", re("yeniyle|yeninin|koluyla|kolunun tersi|elinin tersi|sleeve|back of (?:his|her) (?:arm|hand)")], ["ortu", re("örtüsü|yaşmağ|scarf|veil")]];
export function jestBul(n) {
  if (n) for (const [ad, r] of JEST) if (r.test(n)) return { ad, bez: (BEZ.find(([, b]) => b.test(n)) || ["mendil"])[0] };
  return null;
}

const y01 = v => (v < 0 ? 0 : v > 1 ? 1 : v), yum = v => { v = y01(v); return v * v * (3 - 2 * v); }, ara = (a, b, k) => a + (b - a) * k;
// Uç noktası verilen el: ön kol dirsekten uca doğru uzanır, bilek ucun gerisinde kalır. e: kolun o anki yerinden bu duruşa geçiş 0…1 (talker.js karıştırır)
function uzan(tip, dir, e, poz, don = 0, boy = 0.12) {
  const d = Math.hypot(tip[0] - dir[0], tip[1] - dir[1]) || 1; return { w: [tip[0] - (tip[0] - dir[0]) / d * boy, tip[1] - (tip[1] - dir[1]) / d * boy], d: dir, e: yum(e), poz, don, boy };
}
// q: jestin başlamasından beri geçen saniye. Dönen: { eller:[sol,sağ], yas 0–1, ex: yüz, omuz, egil, sil: gözün üstündeki el, bez }
export function jest(j, q, t = 0) {
  if (!j || q < 0) return {};
  const ad = j.ad;
  if (ad === "agla") return { yas: yum(q / 0.5), ex: "uzgun", hick: 1 };
  if (ad === "dol") return { yas: 0.42 * yum(q / 0.6), ex: "duygulu" };
  if (ad === "sil" || ad === "ter") {   // el bezle kalkar, iki yeri kurular, iner; bir süre sonra yeniden
    const T = 5.6, u = q % T, kal = yum(u / 0.5) * (1 - yum((u - 2.7) / 0.6)), ov = u > 0.45 && u < 2.75, s2 = Math.sin(t * 15), yer = yum((u - 1.45) / 0.35);
    if (ad === "ter") { const x = ara(0.1, -0.02, yum((u - 0.5) / 1.1)) + (u > 1.6 ? ara(0, 0.1, yum((u - 1.6) / 0.8)) : 0); return { eller: [null, uzan([x, -0.655], [0.3, -0.2], kal, "fist")], bez: j.bez === "onluk" ? "onluk" : "mendil", bezK: kal, ter: 1 - yum((u - 0.6) / 1.4) * 0.8 }; }
    if (j.bez === "yen") return { eller: [null, uzan([ara(0.034, -0.05, yer) + (ov ? s2 * 0.006 : 0), -0.622], [0.32, -0.34], kal, "rest", -0.12, 0.15)], yas: ov ? 0.45 : 0.75, ex: "duygulu", kis: ov ? 0.35 : 0.8 };
    return { eller: [null, uzan([ara(0.085, 0.017, yer) + (ov ? s2 * 0.005 : 0), -0.6 + (ov ? Math.abs(Math.sin(t * 7)) * 0.007 : 0)], [0.295, -0.17], kal, "fist", 0, 0.085)], yas: ov ? 0.5 : 0.8, ex: "duygulu", kis: ov ? 0.32 : 0.82, bez: j.bez === "onluk" ? "onluk" : "mendil", bezK: kal, silen: ov ? (yer < 0.5 ? 1 : -1) : 0 };
  }
  const sur = { sakal: 3.4, gogus: 2.6, omuz: 1.5, ovus: 2.8, kaldir: 2.2, fisil: 3.2, egil: 2, gul: 1.9 }[ad] || 2, zarf = yum(q / 0.45) * (1 - yum((q - sur + 0.55) / 0.55));
  if (zarf <= 0) return {};
  if (ad === "sakal") { const v = (q * 0.62) % 1, y = ara(-0.5, -0.395, yum(v / 0.8)); return { eller: [null, uzan([0.046, y], [0.27, -0.1], zarf, "rest", -0.15, 0.13)] }; }
  if (ad === "gogus") return { eller: [uzan([0.075, -0.262], [-0.275, -0.085], zarf, "rest", 0, 0.15), null], egil: zarf * 0.55 };
  if (ad === "omuz") return { eller: [uzan([-0.36, -0.215], [-0.235, -0.02], zarf, "open", -0.35, 0.15), uzan([0.36, -0.215], [0.235, -0.02], zarf, "open", 0.35, 0.15)], omuz: zarf };
  if (ad === "ovus") { const v = Math.sin(t * 7) * 0.014; return { eller: [uzan([0.012, -0.155 + v], [-0.255, -0.03], zarf, "rest", 0.5, 0.12), uzan([-0.008, -0.17 - v], [0.255, -0.03], zarf, "rest", -0.5, 0.12)] }; }
  if (ad === "kaldir") return { eller: [uzan([-0.285, -0.53], [-0.29, -0.13], zarf, "open", 0, 0.17), uzan([0.285, -0.53], [0.29, -0.13], zarf, "open", 0, 0.17)] };
  if (ad === "fisil") return { eller: [null, uzan([0.136, -0.565], [0.295, -0.14], zarf, "open", 0.28, 0.16)], yan: zarf * 0.035 };
  if (ad === "egil") return { egil: zarf * 1.25 };
  if (ad === "gul") return { gul: zarf };
  return {};
}

// ---------- gözyaşı. Birim ölçek (başın yarıçapı 1); D: başın dönmüş düzeni (surat.js duzen), yerler D.q ile izdüşürülür.
// o: { ey: göz hizası, my: ağız hizası, t, mik 0–1, seed, R: ekrandaki yarıçap, silen: bu yandaki göz bezin altında (−1 | 1) }
const damla = (c, x, y, w, h) => { c.beginPath(); c.moveTo(x, y - h * 1.25); c.bezierCurveTo(x + w * 0.35, y - h * 0.55, x + w, y - h * 0.1, x + w, y + h * 0.3); c.bezierCurveTo(x + w, y + h * 0.95, x - w, y + h * 0.95, x - w, y + h * 0.3); c.bezierCurveTo(x - w, y - h * 0.1, x - w * 0.35, y - h * 0.55, x, y - h * 1.25); c.closePath(); };
export function yasCiz(c, D, o) {
  const { ey, my, t = 0, mik = 1, seed = 0, R = 40 } = o; if (mik < 0.02) return; const px = w => Math.max(w, 0.55 / R); c.save(); c.lineCap = "round"; c.lineJoin = "round";
  for (const k of [D.yon, -D.yon]) {   // önce uzak göz
    const G = 0.355 * (0.4 + D.Y.g * 0.6), m = o.silen === k ? mik * 0.35 : mik, Q = (u, v) => D.q(k * (G + u), v), dar = k === D.yon ? Math.max(0.45, D.co * (1 - D.A * 0.5)) : 1, [cx, cy] = Q(0, ey + 0.05);
    c.save(); c.translate(cx, cy); c.scale(dar, 0.74); const g = c.createRadialGradient(0, 0, 0.04, 0, 0, 0.34); g.addColorStop(0, `rgba(192,62,50,${(0.34 * mik).toFixed(3)})`); g.addColorStop(0.55, `rgba(192,62,50,${(0.17 * mik).toFixed(3)})`); g.addColorStop(1, "rgba(192,62,50,0)"); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 0.34, 0, TAU); c.fill(); c.restore();   // kızarmış göz çevresi
    if (o.silen === k) continue;
    // alt kapakta biriken su
    const su = y01(m * 1.6), dal = Math.sin(t * 2.4 + k + seed) * 0.004, w = 0.165; c.fillStyle = `rgba(214,234,248,${(0.8 * su).toFixed(3)})`; c.beginPath(); c.moveTo(...Q(-w * 0.9, ey + 0.03)); c.quadraticCurveTo(...Q(w * 0.1, ey + 0.125 + dal), ...Q(w * 0.92, ey + 0.018)); c.quadraticCurveTo(...Q(0, ey + 0.065 + dal), ...Q(-w * 0.9, ey + 0.03)); c.closePath(); c.fill();
    c.strokeStyle = `rgba(255,255,255,${(0.85 * su).toFixed(3)})`; c.lineWidth = px(0.014); c.beginPath(); c.moveTo(...Q(-w * 0.4, ey + 0.075 + dal)); c.quadraticCurveTo(...Q(0, ey + 0.095 + dal), ...Q(w * 0.4, ey + 0.07 + dal)); c.stroke();
    if (m < 0.55) continue;
    // yanaktan süzülen iz: gözden sakala ya da çeneye
    const a = y01((m - 0.55) / 0.4), P0 = Q(-0.01, ey + 0.09), P1 = Q(0.07, ey + 0.3), P2 = Q(0.03, my - 0.2), P3 = Q(-0.02, my + 0.18);
    const P = u => { const v = 1 - u, q = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u]; return [P0[0] * q[0] + P1[0] * q[1] + P2[0] * q[2] + P3[0] * q[3], P0[1] * q[0] + P1[1] * q[1] + P2[1] * q[2] + P3[1] * q[3]]; };
    const iz = (en, renk, dx) => { c.strokeStyle = renk; c.lineWidth = en; c.beginPath(); c.moveTo(P0[0] + dx, P0[1]); c.bezierCurveTo(P1[0] + dx, P1[1], P2[0] + dx, P2[1], P3[0] + dx, P3[1]); c.stroke(); };
    iz(0.062, `rgba(120,64,44,${(0.15 * a).toFixed(3)})`, 0.01); iz(0.046, `rgba(224,238,248,${(0.26 * a).toFixed(3)})`, 0); iz(px(0.011), `rgba(255,255,255,${(0.6 * a).toFixed(3)})`, -0.014);
    for (let i = 0; i < 2; i++) {   // damla kapakta büyür, bırakır, hızlanarak iner
      const u = (t * 0.36 + i * 0.5 + (k > 0 ? 0.23 : 0) + seed * 0.17) % 1, b = yum(u / 0.3), v = Math.pow(y01((u - 0.24) / 0.76), 1.7), [dx, dy] = P(v), al = a * (1 - yum((u - 0.86) / 0.14)), W = 0.039 * (0.45 + 0.55 * b), H = 0.055 * (0.5 + 0.5 * b) * (1 + v * 0.25); if (al < 0.03) continue;
      c.save(); c.globalAlpha *= al; const q = c.createLinearGradient(dx - W, dy - H, dx + W, dy + H); q.addColorStop(0, "#f4fbff"); q.addColorStop(0.5, "#cfe6f5"); q.addColorStop(1, "#8fb9d4"); damla(c, dx, dy, W, H); c.fillStyle = q; c.fill(); c.strokeStyle = "rgba(74,112,140,.55)"; c.lineWidth = px(0.01); c.stroke();
      c.fillStyle = "rgba(255,255,255,.95)"; c.beginPath(); c.ellipse(dx - W * 0.34, dy + H * 0.12, W * 0.22, H * 0.26, 0, 0, TAU); c.fill(); c.restore();
    }
  }
  c.restore();
}
// alında ve şakakta ter damlaları
export function terCiz(c, D, ey, m, t, R = 40) {
  if (m < 0.05) return; c.save(); for (const [a, b, f] of [[-0.56, -0.28, 0], [-0.2, -0.36, 0.4], [0.24, -0.35, 0.7], [0.58, -0.24, 0.2], [-0.68, 0.1, 0.55]]) { const u = (t * 0.22 + f) % 1, [x, y] = D.q(a * D.yon, ey + b + u * 0.1), W = 0.026, H = 0.036; c.save(); c.globalAlpha *= m * (0.4 + 0.6 * Math.sin(u * Math.PI)); damla(c, x, y, W, H); c.fillStyle = "#e4f2fb"; c.fill(); c.strokeStyle = "rgba(96,120,136,.5)"; c.lineWidth = Math.max(0.5 / R, 0.009); c.stroke(); c.restore(); } c.restore();
}

// ---------- eldeki bez. (x, y): parmakların ucu, s: büst boyu. "onluk": belden kalkan önlüğün ucu; "mendil": işlemeli çevre
const KETEN = "#efe6d2", MAVI = "#46668e";
export function bezCiz(c, tur, x, y, s, kal, t) {
  c.save(); c.lineJoin = "round"; c.lineCap = "round"; const dal = Math.sin(t * 2.2) * s * 0.004;
  if (tur === "onluk") {   // önlüğün eteği elden bele uzanır; kat çizgileri ele toplanır
    const L = [-0.12, -0.075, -0.03, 0.02, 0.07, 0.125], A = (i, u) => { const bx = L[i] * s, by = -s * 0.055, ux = x + (i - 2.5) * s * 0.012, uy = y + s * 0.045, v = u * u * (3 - 2 * u); return [ux + (bx - ux) * (u * 0.35 + v * 0.65) + dal * Math.sin(u * 3), uy + (by - uy) * u]; };
    const yol = (i, j) => { c.beginPath(); for (let u = 0; u <= 1.001; u += 0.1) c[u ? "lineTo" : "moveTo"](...A(i, u)); for (let u = 1; u >= -0.001; u -= 0.1) c.lineTo(...A(j, Math.max(0, u))); c.closePath(); };
    c.fillStyle = "rgba(40,20,12,.18)"; c.save(); c.translate(s * 0.012, s * 0.008); yol(0, 5); c.fill(); c.restore();
    for (let i = 0; i < 5; i++) { yol(i, i + 1); c.fillStyle = i % 2 ? "#ddd2ba" : KETEN; c.fill(); }
    c.strokeStyle = MAVI; c.lineWidth = s * 0.006; for (const i of [1, 4]) { c.beginPath(); for (let u = 0; u <= 1.001; u += 0.1) { const [a, b] = A(i, u); c[u ? "lineTo" : "moveTo"](a, b); } c.stroke(); }
    yol(0, 5); c.strokeStyle = "rgba(96,78,54,.75)"; c.lineWidth = Math.max(1, s * 0.0035); c.stroke();
  }
  // elin önündeki toplanmış bez
  const ip = tur === "onluk" ? KETEN : "#f8f3e6"; c.beginPath(); c.moveTo(x - s * 0.036, y + s * 0.004); c.bezierCurveTo(x - s * 0.045, y - s * 0.034, x - s * 0.014, y - s * 0.043, x + s * 0.004, y - s * 0.034); c.bezierCurveTo(x + s * 0.026, y - s * 0.046, x + s * 0.048, y - s * 0.022, x + s * 0.042, y + s * 0.006);
  if (tur === "mendil") { c.bezierCurveTo(x + s * 0.07, y + s * 0.05, x + s * 0.052, y + s * 0.1, x + s * 0.036 + dal, y + s * 0.135); c.lineTo(x + s * 0.008 + dal, y + s * 0.09); c.lineTo(x - s * 0.026 + dal, y + s * 0.118); c.bezierCurveTo(x - s * 0.03, y + s * 0.07, x - s * 0.026, y + s * 0.03, x - s * 0.036, y + s * 0.004); } else { c.quadraticCurveTo(x + s * 0.034, y + s * 0.05, x + s * 0.004, y + s * 0.056); c.quadraticCurveTo(x - s * 0.034, y + s * 0.044, x - s * 0.036, y + s * 0.004); }
  c.closePath(); c.fillStyle = ip; c.fill(); c.strokeStyle = "rgba(96,78,54,.75)"; c.lineWidth = Math.max(1, s * 0.0032); c.stroke();
  c.strokeStyle = "rgba(120,100,72,.5)"; c.lineWidth = Math.max(0.7, s * 0.0026); c.beginPath(); c.moveTo(x - s * 0.02, y - s * 0.026); c.quadraticCurveTo(x - s * 0.008, y - s * 0.004, x - s * 0.012, y + s * 0.026); c.moveTo(x + s * 0.02, y - s * 0.03); c.quadraticCurveTo(x + s * 0.012, y - s * 0.004, x + s * 0.02, y + s * 0.028); c.stroke();
  if (tur === "mendil") { c.strokeStyle = "#b0323a"; c.lineWidth = Math.max(0.8, s * 0.004); c.beginPath(); c.moveTo(x + s * 0.031 + dal, y + s * 0.122); c.lineTo(x + s * 0.007 + dal, y + s * 0.078); c.lineTo(x - s * 0.022 + dal, y + s * 0.104); c.stroke(); }   // işlemeli kenar
  c.restore();
}
// Aşçının önlüğü: göğüs altından bağlanan çizgili keten peştamal (kolların altında kalır)
export function onlukCiz(c, s, jx) {
  const y = -s * 0.155, w = jx * 0.86; c.save(); c.lineJoin = "round";
  c.beginPath(); c.moveTo(-w, y + s * 0.012); c.quadraticCurveTo(0, y - s * 0.012, w, y + s * 0.012); c.lineTo(w * 1.05, s * 0.03); c.lineTo(-w * 1.05, s * 0.03); c.closePath(); const g = c.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, "#d6cab0"); g.addColorStop(0.28, KETEN); g.addColorStop(0.72, "#f5eedd"); g.addColorStop(1, "#cfc2a6"); c.fillStyle = g; c.fill(); c.save(); c.clip();
  c.strokeStyle = MAVI; for (const [u, e] of [[-0.8, 0.007], [-0.7, 0.003], [0.7, 0.003], [0.8, 0.007]]) { c.lineWidth = s * e; c.beginPath(); c.moveTo(w * u, y); c.lineTo(w * u * 1.04, s * 0.03); c.stroke(); }
  c.strokeStyle = "rgba(120,100,72,.32)"; c.lineWidth = s * 0.004; for (const u of [-0.46, -0.2, 0.14, 0.42]) { c.beginPath(); c.moveTo(w * u * 0.86, y + s * 0.03); c.quadraticCurveTo(w * u * 1.05, y + s * 0.09, w * u, s * 0.03); c.stroke(); } c.restore();
  c.strokeStyle = "rgba(90,70,46,.8)"; c.lineWidth = Math.max(1, s * 0.0036); c.stroke();
  // bağ: iki uç önde düğümlü
  c.strokeStyle = "#b9a27a"; c.lineWidth = s * 0.012; c.lineCap = "round"; c.beginPath(); c.moveTo(-w, y + s * 0.014); c.quadraticCurveTo(0, y - s * 0.01, w, y + s * 0.014); c.stroke(); c.strokeStyle = "rgba(90,66,36,.55)"; c.lineWidth = Math.max(0.8, s * 0.0028); c.stroke();
  c.restore();
}
