// Telefon simgesi "Akşamüstü avlu": taş kemerin ardında saray avlusu; gurup güneşi açık kapıdan girip taşlara uzanır, şehzade ışığın içinde durur.
// 512 birimlik kare. M(ad): oyunun çizim modülünü getirir (www/js). maske: Android'in yuvarlak kesimi için resim ortaya toplanır.
export async function ikonCiz(c, M, { maske = false, kucuk = false } = {}) {
  const { kut, oval, cokgen, cizgi, dusey, yatay, isik, koyu, acik, kat, rs, kemerYol, kemerTas, kemerUc, selvi, kubbe, tasYer, tasDuvar } = await M("mimari"), { person, birds } = await M("life"), { aksamBulut } = await M("ruyaart");
  c.lineCap = c.lineJoin = "round"; const B = 512;
  // dış duvar: koyu kadife, kemerin köşelerinde altın rumi
  const g = c.createRadialGradient(256, 190, 40, 256, 230, 400); g.addColorStop(0, "#8a2036"); g.addColorStop(0.55, "#5c1424"); g.addColorStop(1, "#2c0812"); kut(c, g, 0, 0, B, B);
  c.save(); if (maske) { c.translate(256, 268); c.scale(0.9, 0.9); c.translate(-256, -256); }
  const x0 = 74, x1 = 438, tepe = 44, uz = 236, alt = maske ? 580 : 520, D = maske ? 580 : B;
  // ---------- avlu (kemerin içi)
  c.save(); kemerYol(c, x0, x1, tepe, uz, alt); c.clip();
  kut(c, dusey(c, 40, 336, "#3b1d4c", [0.3, "#7c3350"], [0.56, "#cf6a48"], [0.8, "#ffb35e"], [1, "#ffe0a0"]), 0, 0, B, 340);
  isik(c, 256, 300, 260, "255,190,104", 0.75); for (const [x, y, a, b, k] of [[130, 120, 120, 16, 2], [392, 150, 110, 15, 5], [250, 92, 120, 12, 8]]) aksamBulut(c, x, y, a, b, "#8a3c54", "#ffbe7a", 0.75, k);
  // duvarın ardındaki selviler
  for (const [x, h, k] of [[120, 176, 1], [392, 190, 2], [90, 130, 3], [424, 136, 4]]) selvi(c, x, 318, h, "guz", k);
  c.save(); c.globalCompositeOperation = "source-atop"; isik(c, 256, 292, 230, "255,160,80", 0.34); c.restore();
  // yan kanatlar: kurşun örtü, revak
  const TAS = "#b98d68", Y0 = 262, YB = 344;
  for (const s of [-1, 1]) { c.save(); if (s > 0) { c.translate(B, 0); c.scale(-1, 1); }
    cokgen(c, dusey(c, 244, Y0, "#8d7c86", "#5d4f5c"), [[40, 244], [186, 244], [186, Y0], [40, Y0]]); kut(c, "#3c2530", 40, Y0 - 2, 150, 4); tasDuvar(c, 40, Y0, 150, YB - Y0, koyu(TAS, 0.16), 13, 3);
    for (let i = 0; i < 3; i++) { const a = 76 + i * 38; kemerYol(c, a, a + 27, 280, 302, YB); c.fillStyle = dusey(c, 280, YB, "#3a1c26", "#6c3a30"); c.fill(); kemerTas(c, a, a + 27, 280, 302, 5, 7, "#ecd3a6", "#9c4230"); }
    kut(c, yatay(c, 40, 190, "rgba(40,10,26,.55)", "rgba(40,10,26,.12)"), 40, 244, 150, YB - 244); c.restore(); }
  // taçkapı: ortada, arkasında güneş
  const kx0 = 178, kx1 = 334, ky = 196; kubbe(c, 256, ky - 12, 60, { y: 0.84, kasnak: 14, renk: "#8b7c8c", al: 0.44 }); for (const x of [196, 316]) kubbe(c, x, ky - 2, 17, { y: 0.9, renk: "#8b7c8c", al: 0.5 });
  tasDuvar(c, kx0, ky, kx1 - kx0, YB - ky, TAS, 15, 7); kut(c, "#5d4050", kx0 - 6, ky - 5, kx1 - kx0 + 12, 9); kut(c, "#e8b46c", kx0 - 6, ky - 6, kx1 - kx0 + 12, 2);
  kut(c, yatay(c, kx0, kx1, "rgba(50,14,30,.5)", [0.3, "rgba(50,14,30,.16)"], [0.7, "rgba(50,14,30,.16)"], [1, "rgba(50,14,30,.5)"]), kx0, ky, kx1 - kx0, YB - ky);
  const a0 = 210, a1 = 302, at = 212, au = 262; kemerTas(c, a0, a1, at, au, 13, 11, "#f6e2b6", "#b04a34");
  c.save(); kemerYol(c, a0, a1, at, au, YB); c.clip(); kut(c, dusey(c, at, YB, "#ffb45c", [0.5, "#ffd98e"], [1, "#fff3cf"]), a0, at, a1 - a0, YB - at); isik(c, 256, 306, 74, "255,252,226", 1); oval(c, "#fffdf0", 256, 304, 25, 25); c.restore();
  c.strokeStyle = "rgba(255,238,190,.9)"; c.lineWidth = 2.4; kemerYol(c, a0, a1, at, au, YB); c.stroke();
  // ---------- taş döşeme: ışık kapıdan izleyene doğru açılır
  tasYer(c, B, YB, D, 306, "#a06a54", { sira: 7, en: 96 * (D - 306) / (B - 306) }); kut(c, dusey(c, YB, D, "rgba(70,18,40,.42)", "rgba(40,8,26,.62)"), 0, YB, B, D - YB);
  c.save(); c.globalCompositeOperation = "screen"; const yay = y => (y - YB) / (B - YB); for (const [bl, al] of [[9, 0.62], [3, 0.5]]) { c.filter = `blur(${bl * c.getTransform().a}px)`; c.globalAlpha = al; cokgen(c, dusey(c, YB, D, "rgba(255,216,140,.95)", [0.45, "rgba(255,180,96,.62)"], [1, "rgba(255,150,74,.4)"]), [[a0 + 6, YB - 4], [a1 - 6, YB - 4], [a1 + 84 * yay(D + 30), D + 30], [a0 - 84 * yay(D + 30), D + 30]]); } c.restore();
  isik(c, 256, YB + 2, 74, "255,236,180", 0.5);
  // şehzade: arkadan, güneşe bakıyor; gölgesi bize uzanır
  const px = 256, py = 452, ps = kucuk ? 190 : 168; cokgen(c, dusey(c, py, D + 6, "rgba(36,8,22,.72)", "rgba(36,8,22,.28)"), [[px - 17, py - 3], [px + 17, py - 3], [px + 17 + (D - py) * 0.42, D + 8], [px - 17 - (D - py) * 0.42, D + 8]]); oval(c, "rgba(30,6,18,.5)", px, py, 30, 6);
  const t = document.createElement("canvas"), q = c.getTransform().a, W = ps * 1.1, H = ps * 1.3; t.width = W * q; t.height = H * q; const e = t.getContext("2d"); e.scale(q, q); e.lineCap = e.lineJoin = "round";
  person(e, W / 2, H - ps * 0.06, ps, { act: "stand", t: 0.4, arka: true, robe: "#a8243a", trim: "#f0c668", inner: "#f0e2c4", sash: "#e0b04a", hat: "kavuk", hatColor: "#a8243a", plume: true, rank: "sehzade", skin: "#e0b08a", beard: null, golge: false, seed: 3 });
  const k = document.createElement("canvas"); k.width = t.width; k.height = t.height; const u = k.getContext("2d"); u.drawImage(t, 0, 0); u.globalCompositeOperation = "destination-out"; const d = Math.max(1, ps * 0.011 * q); u.globalAlpha = 1; const z = document.createElement("canvas"); z.width = t.width; z.height = t.height; const y = z.getContext("2d");
  y.drawImage(t, d, d * 0.9); y.globalCompositeOperation = "destination-in"; y.drawImage(t, -d, d * 0.9); u.drawImage(z, 0, 0); u.globalCompositeOperation = "source-in"; u.fillStyle = "#ffdf9a"; u.fillRect(0, 0, k.width, k.height);
  e.setTransform(1, 0, 0, 1, 0, 0); e.globalCompositeOperation = "source-atop"; e.fillStyle = "rgba(40,6,26,.26)"; e.fillRect(0, 0, t.width, t.height);
  c.drawImage(t, px - W / 2, py - H + ps * 0.06, W, H); c.globalAlpha = 0.92; c.drawImage(k, px - W / 2, py - H + ps * 0.06, W, H); c.globalAlpha = 1;
  if (!kucuk) birds(c, 168, 196, 3, 5, 1.3, 1);
  c.restore();
  // ---------- öndeki kemer: almaşık taş, altın kenar
  kemerTas(c, x0, x1, tepe, uz, 34, 17, "#f2e0ba", "#a8323a"); for (const [x, s] of [[x0 - 34, 1], [x1, 1]]) { for (let i = 0; uz + i * 40 < alt; i++) { kut(c, i % 2 ? "#a8323a" : "#f2e0ba", x, uz + i * 40, 34, 40); kut(c, "rgba(60,20,20,.28)", x, uz + i * 40 + 38, 34, 2); } kut(c, yatay(c, x, x + 34, "rgba(40,8,18,.42)", [0.35, "rgba(40,8,18,.05)"], [1, "rgba(40,8,18,.34)"]), x, uz, 34, alt - uz); }
  const kenar = (dd, r, w) => { c.strokeStyle = r; c.lineWidth = w; c.beginPath(); c.moveTo(x0 - dd, alt); for (let i = 0; i <= 60; i++) { const p = kemerUc(x0, x1, tepe, uz, i / 60, dd); c.lineTo(p[0], p[1]); } c.lineTo(x1 + dd, alt); c.stroke(); };
  kenar(35, "#f3cf7a", 6); kenar(0, "#ffe2a0", 4); kenar(39.5, "rgba(20,4,10,.5)", 2);
  c.restore();
}
