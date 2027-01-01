// Dokunulan daireler (1.62): saraydaki küçük sahnelerde kişiler konuşur, her odanın bir eşyası canlanır.
// Eşyaya bir kez dokununca odanın sırrı açılır (gerçek bir saray bilgisi) ve eşya bir daha parlamaz; her kişi de bir girişte bir kez konuşur. Hepsi g.court.srr'de birikir.
import { _t } from "./i18n.js";
import { sozSure } from "./sozsure.js";
import { esc } from "./util.js";
import { sound, sfx } from "./audio.js";
import { azHareket, k01, cik, has as rnd } from "./canli.js";
import { scaledCost } from "./court.js";
import { simgeSvg } from "./simge.js";

const TAU = Math.PI * 2, W = 400, H = 200;
const oval = (c, r, x, y, a, b, q = 0) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), q, 0, TAU); c.fill(); };
const cizgi = (c, r, w, L) => { c.strokeStyle = r; c.lineWidth = w; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); };
const yol = (c, r, L) => { c.fillStyle = r; c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fill(); };
// ---- küçük canlandırmalar; u: dokunuştan beri geçen saniye
const kus = (c, x, y, s, t, r = "#f7f3e8") => { const k = Math.sin(t * 16) * s * 0.6; oval(c, r, x, y, s * 0.55, s * 0.24, -0.2); cizgi(c, r, s * 0.22, [[x - s * 0.8, y - k], [x, y - s * 0.05], [x + s * 0.8, y - k]]); oval(c, r, x + s * 0.55, y - s * 0.16, s * 0.18, s * 0.16); };
const kuslar = (c, x, y, u, n = 5) => { for (let i = 0; i < n; i++) { const v = u - i * 0.09; if (v < 0) continue; kus(c, x + (rnd(i) - 0.35) * 190 * v, y - 70 * v - rnd(i + 7) * 40 * v, 7 + rnd(i + 3) * 4, v + i); } };
const sacil = (c, x, y, u, n, R, L, g = 90) => { for (let i = 0; i < n; i++) { const a = -Math.PI * (0.12 + 0.76 * rnd(i + 11)), v = R * (0.5 + rnd(i + 5)), X = x + Math.cos(a) * v * u, Y = y + Math.sin(a) * v * u + g * u * u; if (u < 1.5) oval(c, L[i % L.length], X, Y, 3.6 * Math.abs(Math.cos(u * 9 + i)) + 0.8, 3.6); } };
const duman = (c, x, y, u, r = "240,234,220", n = 9, R = 60) => { for (let i = 0; i < n; i++) { const a = rnd(i) * TAU, q = cik(k01(u / 1.4)); oval(c, `rgba(${r},${0.6 * k01(1.6 - u)})`, x + Math.cos(a) * R * q * rnd(i + 3), y + Math.sin(a) * R * 0.4 * q - 34 * q * rnd(i + 8), 7 + 15 * q, 6 + 13 * q); } };
const isik = (c, x, y, u, R, r = "255,226,140") => { const g = c.createRadialGradient(x, y, 2, x, y, R), a = 0.85 * k01(u * 5) * k01((1.7 - u) * 1.4); g.addColorStop(0, `rgba(${r},${a})`); g.addColorStop(1, `rgba(${r},0)`); c.fillStyle = g; c.fillRect(x - R, y - R, R * 2, R * 2); };
const nota = (c, x, y, u, n = 6) => { for (let i = 0; i < n; i++) { const v = u - i * 0.13; if (v < 0 || v > 1.4) continue; const X = x + (i - n / 2) * 15 + Math.sin(v * 5 + i) * 7, Y = y - v * 58; c.globalAlpha = k01((1.4 - v) * 2); oval(c, "#ffe2a0", X, Y, 4, 3, -0.4); cizgi(c, "#ffe2a0", 1.6, [[X + 3.6, Y], [X + 3.6, Y - 13], [X + 9, Y - 10]]); c.globalAlpha = 1; } };
const tel = (c, x, y, u, n = 0) => { for (const [q, w] of [[0.24, 7], [0.5, 2.6]]) { const g = c.createLinearGradient(0, y - 92, 0, y); g.addColorStop(0, "rgba(214,208,218,0)"); g.addColorStop(1, `rgba(214,208,218,${q * k01(u * 5)})`); c.strokeStyle = g; c.lineWidth = w; c.lineCap = "round"; c.beginPath(); for (let k = 0; k <= 12; k++) c.lineTo(x + Math.sin(k * 0.55 - u * 2.2 + n * 2) * k * 0.9, y - k * 7.6 * Math.min(1, 0.3 + u)); c.stroke(); } };   // sönen fitilden yükselen ince duman
export { oval, cizgi, yol, kuslar, sacil, duman, isik, nota, tel };
// oda: [x, y, yarıçap, ses, çizim, sır, sözler]
const O = {
  divan: [200, 47, 24, "yel", (c, u) => { const k = k01(u * 3) * k01((1.8 - u) * 3); c.globalAlpha = k; oval(c, "#4a2c24", 200, 50, 9, 11); oval(c, "#f4f0e4", 196, 48, 2.6, 1.8 * (Math.abs(u - 0.9) < 0.08 ? 0.1 : 1)); oval(c, "#f4f0e4", 204, 48, 2.6, 1.8 * (Math.abs(u - 0.9) < 0.08 ? 0.1 : 1)); oval(c, "#1a1008", 196 + Math.sin(u * 5), 48, 1.1, 1.4); oval(c, "#1a1008", 204 + Math.sin(u * 5), 48, 1.1, 1.4); c.globalAlpha = 1; isik(c, 200, 47, u, 34); },
    () => _t("Padişah divanı bu kafesin ardından gizlice dinlerdi."), () => [_t("Ferman senin!"), _t("Söz sırası bende mi?"), _t("Kafesin ardında biri var sanki...")]],
  hazine: [344, 146, 34, "coin", (c, u) => { isik(c, 344, 138, u, 60); sacil(c, 344, 138, u, 26, 150, ["#f6cc4a", "#fff2b8", "#e0a02c"], 130); },
    () => _t("Hazine kapısı, Yavuz Sultan Selim'in mührüyle mühürlenirdi."), () => [_t("Her akçe defterde!"), _t("Elini çabuk tut, sayım var."), _t("Terazi yalan söylemez.")]],
  harem: [200, 148, 40, "pour", (c, u) => { sacil(c, 200, 132, u, 30, 130, ["#e8f8ff", "#a8dcf0", "#d8f0fa"], 160); for (let i = 0; i < 10; i++) { const v = u * 0.7 + rnd(i) * 0.3; oval(c, `rgba(232,110,140,${k01(1.6 - u)})`, 150 + rnd(i + 2) * 100, 176 - Math.sin(v * 5 + i) * 3, 4, 2.2, i); } for (let i = 0; i < 3; i++) { c.strokeStyle = `rgba(255,255,255,${0.7 * k01(1 - u + i * 0.2)})`; c.lineWidth = 1.5; c.beginPath(); c.ellipse(200, 174, 14 + u * 34 + i * 8, 3 + u * 6 + i, 0, 0, TAU); c.stroke(); } },
    () => _t("Valide Sultan'ın dairesi, haremin tam ortasındaydı."), () => [_t("Bu gece saz var."), _t("Çocuklar havuza düşmesin!"), _t("Duyan oldu mu?")]],
  ocak: [354, 172, 32, "clang", (c, u) => { duman(c, 354, 150, u, "250,246,236", 10, 46); for (let i = 0; i < 6; i++) { const v = k01(u * 1.6 - i * 0.1); if (v <= 0 || v >= 1) continue; oval(c, "#f0e2c0", 354 + (i - 2.5) * 16 * v, 158 - Math.sin(v * Math.PI) * 44, 3.4, 3); } cizgi(c, "#8a5a2c", 4, [[354 + Math.sin(u * 14) * 12, 126], [348, 160]]); },
    () => _t("Yeniçeri kazanı devrildi mi, bu isyan demekti."), () => [_t("Ocak hazır, padişahım!"), _t("Pilav nerede?"), _t("Kazan kaynasın yeter.")]],
  tersane: [200, 100, 60, "wood", (c, u) => { for (let i = 0; i < 8; i++) { const v = k01(u * 2.4 - i * 0.12), x = 72 + i * 34; if (v > 0) { const d = Math.sin(u * 8 + i) * 3; yol(c, i % 2 ? "#e3b54a" : "#b0302c", [[x, 60 - (i % 2) * 2], [x + 22 * v, 64 + d], [x, 71]]); } } for (let i = 0; i < 12; i++) { const v = k01(u * 1.5 - rnd(i) * 0.4); if (v > 0 && v < 1) oval(c, `rgba(255,255,255,${0.8 * (1 - v)})`, 60 + rnd(i + 4) * 280, 100 - Math.sin(v * Math.PI) * 26, 4, 4); } },
    () => _t("Haliç'teki tersanede yüzden çok kadırga gözü vardı."), () => [_t("Bahara denize iner."), _t("Çivi ver, çivi!"), _t("Omurga sağlam.")]],
  matbah: [212, 140, 36, "pour", (c, u) => { duman(c, 212, 128, u, "255,255,255", 14, 70); const L = ["#e8c46a", "#b8442c", "#6a8a3a"]; for (let i = 0; i < 9; i++) { const v = k01(u * 1.3 - i * 0.06); if (v > 0 && v < 1) oval(c, L[i % 3], 212 + (i - 4) * 15 * v, 138 - Math.sin(v * Math.PI) * (56 + rnd(i) * 26), 5, 4, v * 6); } },
    () => _t("Bayramda saray mutfağı on binden çok kişiyi doyururdu."), () => [_t("Tuzu az mı olmuş?"), _t("Kazan taşıyor!"), _t("Helva bugün gül kokulu.")]],
  enderun: [36, 60, 24, "page", (c, u) => { const v = cik(k01(u / 0.7)), x = 36 + 74 * v, y = 60 - Math.sin(k01(u / 1.6) * Math.PI) * 30; const a = 14 * k01(u * 2.4); yol(c, "#fbf3de", [[x, y], [x - a, y - 6], [x - a, y + 12], [x, y + 17]]); yol(c, "#efe2c0", [[x, y], [x + a, y - 6], [x + a, y + 12], [x, y + 17]]); cizgi(c, "#a8323c", 1.6, [[x, y], [x, y + 17]]); for (let i = 0; i < 8; i++) { const q = u - 0.4 - i * 0.08; if (q > 0 && q < 1) { c.globalAlpha = 1 - q; oval(c, "#ffe2a0", x + (rnd(i) - 0.5) * 70, y - q * 50, 2.4, 2.4); c.globalAlpha = 1; } } },
    () => _t("Has Oda'da yüksek sesle konuşulmaz, işaretle anlaşılırdı."), () => [_t("Ders bitmedi daha."), _t("Bir beyit daha!"), _t("Ezberledim, hocam.")]],
  cebehane: [250, 158, 40, "gok", (c, u) => { if (u < 0.16) { isik(c, 330, 146, u * 2 + 0.2, 120, "255,210,120"); } const v = k01(u / 0.35); if (v < 1) oval(c, "#1a1410", 326 + v * 120, 146 - v * 16, 7, 7); duman(c, 340, 144, u, "214,206,196", 14, 80); sacil(c, 322, 146, u * 1.2, 12, 130, ["#ffd25a", "#f08a2a"], 110); },
    () => _t("Tophanede döküm günü dua okunur, ustaya kaftan giydirilirdi."), () => [_t("Geri dur, sıcak!"), _t("Bu top sur yıkar."), _t("Barutu kuru tut.")]],
  hassa: [152, 92, 44, "chime", (c, u) => { isik(c, 152, 84, u, 70); kuslar(c, 152, 78, u, 7); },
    () => _t("Sinan, kubbenin sesini suyla dolu nargileyle dinledi diye anlatılır."), () => [_t("Bir taş daha!"), _t("Çizim eğri, usta."), _t("Kubbe göğe değecek.")]],
  adalet: [327, 40, 34, "toll", (c, u) => { const a = 2.5 + Math.sin(u * 2.2) * 0.5; c.globalAlpha = 0.5 * k01(u * 4) * k01((1.8 - u) * 2); yol(c, "#fff0b0", [[322, 40], [322 + Math.cos(a - 0.14) * 330, 40 + Math.sin(a - 0.14) * 330], [322 + Math.cos(a + 0.14) * 330, 40 + Math.sin(a + 0.14) * 330]]); c.globalAlpha = 1; isik(c, 327, 40, u, 40); kuslar(c, 327, 20, u, 4); },
    () => _t("Adalet Kulesi, padişahın her şeyi gördüğünü hatırlatırdı."), () => [_t("Hakkımı isterim!"), _t("Üç gündür bekliyorum."), _t("Allah razı olsun.")]],
  saadet: [200, 92, 32, "kapi", (c, u) => { const v = cik(k01(u / 0.6)) * k01((2 - u) * 3); c.save(); c.beginPath(); c.moveTo(172, 122); c.lineTo(172, 84); c.quadraticCurveTo(200, 50, 228, 84); c.lineTo(228, 122); c.clip(); const g = c.createLinearGradient(0, 60, 0, 122); g.addColorStop(0, "#fff2c0"); g.addColorStop(1, "#e8a83c"); c.fillStyle = g; c.fillRect(200 - 28 * v, 50, 56 * v, 80); c.restore(); isik(c, 200, 95, u, 80 * v + 1); },
    () => _t("Bu kapıdan izinsiz geçmek en ağır suçlardandı."), () => [_t("Sessiz ol, huzurdayız."), _t("Hediyeler geldi."), _t("Üç adım geri çekil.")]],
  arz: [200, 92, 32, "pour", (c, u) => { sacil(c, 200, 96, u, 24, 110, ["#e8f8ff", "#a8dcf0"], 160); isik(c, 200, 95, u, 60, "170,220,240"); },
    () => _t("Arz Odası'nda çeşme açılırdı ki konuşulan dışarıdan duyulmasın."), () => [_t("Elçi kapıda bekliyor."), _t("Hediyeler geldi."), _t("Sessiz ol, huzurdayız.")]],
  selam: [200, 100, 32, "davul", (c, u) => { nota(c, 200, 96, u, 8); isik(c, 200, 100, u, 60); },
    () => _t("Bu kapıdan at üstünde yalnız padişah geçerdi."), () => [_t("Dur! Kimsin?"), _t("Destur!"), _t("Nöbet bende.")]],
  hasoda: [200, 128, 34, "tik", (c, u) => { const v = k01(u / 1.5), x = 200 + 130 * v, y = 146 - Math.abs(Math.sin(v * Math.PI * 2.4)) * 22 + v * 26, r = "#e08a3c"; oval(c, r, x, y, 12, 6.5); oval(c, r, x + 12, y - 6, 6, 5.4); yol(c, r, [[x + 8, y - 9], [x + 9, y - 16], [x + 13, y - 11]]); yol(c, r, [[x + 13, y - 11], [x + 16, y - 16], [x + 17, y - 8]]); cizgi(c, r, 3, [[x - 11, y - 1], [x - 19, y - 9], [x - 17, y - 16]]); for (const k of [-7, -2, 5, 9]) cizgi(c, r, 2.6, [[x + k, y + 4], [x + k + Math.sin(u * 22 + k) * 5, y + 12]]); oval(c, "#1a1008", x + 14, y - 7, 1, 1.4); },
    () => _t("Padişah uyurken has odalılar başında nöbet tutardı."), () => [_t("Kaftanın hazır, padişahım."), _t("Kedi yine tahta çıkmış!"), _t("Mumları söndüreyim mi?")]],
  imar: [200, 128, 44, "stone", (c, u) => { const v = cik(k01(u / 0.8)), y = 138; c.save(); c.translate(200, y); c.scale(v, v); oval(c, "#8fa0b0", 0, -22, 26, 20); c.fillStyle = "#e8dcc0"; c.fillRect(-30, -22, 60, 22); for (const x of [-38, 38]) { c.fillStyle = "#e8dcc0"; c.fillRect(x - 3, -60, 6, 60); yol(c, "#6a7488", [[x - 4, -60], [x, -76], [x + 4, -60]]); } for (let i = 0; i < 5; i++) { c.fillStyle = "#5a4a3a"; c.beginPath(); c.arc(-22 + i * 11, -6, 3.4, Math.PI, 0); c.fill(); c.fillRect(-25.4 + i * 11, -6, 6.8, 6); } c.restore(); isik(c, 200, 110, u, 70); },
    () => _t("Süleymaniye'nin sütunları uzak şehirlerden gemilerle getirildi."), () => [_t("Şuraya bir han, efendim."), _t("Ölç, bir daha ölç."), _t("Köprü üç gözlü olsun.")]],
  darphane: [200, 146, 30, "coin", (c, u) => { const y = 146 - Math.sin(k01(u / 1.4) * Math.PI) * 96, k = Math.abs(Math.cos(u * 9)); oval(c, "#a8a294", 200, y, 20 * k + 1.5, 20); oval(c, "#f4f0e4", 200, y, 18 * k + 1, 18); if (k > 0.35) cizgi(c, "#8a8474", 1.6, [[200 - 9 * k, y + 3], [200 - 3 * k, y - 8], [200 + 2 * k, y + 5], [200 + 9 * k, y - 4]]); sacil(c, 200, 146, u, 14, 110, ["#ffd25a", "#fff"], 120); },
    () => _t("Fatih'in ilk saltanatında akçenin gümüşü azalınca yeniçeriler ayaklandı."), () => [_t("Gümüşü tam koy!"), _t("Her vuruşta bir akçe."), _t("Örsün sesi güzel.")]],
  defter: [200, 62, 60, "page", (c, u) => { for (let i = 0; i < 5; i++) { const v = u - i * 0.1; if (v < 0) continue; const x = 160 + i * 20 + Math.sin(v * 4 + i) * 12, y = 50 + v * v * 40 + v * 20; if (y > 190) continue; c.save(); c.translate(x, y); c.rotate(Math.sin(v * 5 + i) * 0.6); c.fillStyle = "#fbf3de"; c.fillRect(-9, -7, 18, 14); cizgi(c, "#8a6a4a", 1, [[-6, -3], [6, -3]]); cizgi(c, "#8a6a4a", 1, [[-6, 1], [4, 1]]); c.restore(); } const a = u * 5, bx = 210 + Math.cos(a) * 60, by = 80 + Math.sin(a * 2) * 24; oval(c, "#f2b52e", bx, by, 5, 3.4); cizgi(c, "#2a1a08", 1.4, [[bx - 1, by - 3], [bx - 1, by + 3]]); oval(c, "rgba(255,255,255,.7)", bx, by - 4, 3, 2.6); },
    () => _t("Tahrir defterlerine köyün arı kovanları bile yazılırdı."), () => [_t("Bir kovan eksik çıktı!"), _t("Mürekkep bitti."), _t("Yaz: iki değirmen.")]],
  yali: [287, 104, 40, "pour", (c, u) => { for (let i = 0; i < 3; i++) { const v = k01(u * 0.9 - i * 0.2); if (v <= 0 || v >= 1) continue; const x = 90 + i * 110 + v * 60, y = 172 - Math.sin(v * Math.PI) * 74, a = (v - 0.5) * 2; c.save(); c.translate(x, y); c.rotate(a); oval(c, "#8fb8c8", 0, 0, 13, 5); yol(c, "#6a98a8", [[-11, 0], [-20, -6], [-20, 6]]); oval(c, "#1a1008", 8, -1.5, 1.2, 1.2); c.restore(); if (v < 0.25 || v > 0.8) sacil(c, x, 172, 0.2, 6, 60, ["#e8f8ff"], 40); } },
    () => _t("Saltanat kayığının dümenini bostancıbaşı tutardı."), () => [_t("Çek, bir, iki!"), _t("Rüzgâr lodosa döndü."), _t("Balık bol bu yıl.")]],
  nakkas: [150, 128, 32, "chime", (c, u) => { const v = u; kus(c, 150 + v * 70 + Math.sin(v * 4) * 20, 126 - v * 60, 13, v, "#2f7aa8"); kus(c, 156 + v * 30, 122 - v * 74, 9, v + 1, "#d8354a"); for (let i = 0; i < 14; i++) { const q = k01(u - i * 0.05); if (q > 0 && q < 1) { c.globalAlpha = 1 - q; oval(c, ["#d8354a", "#2f7aa8", "#e3b54a", "#3a8a5a"][i % 4], 150 + v * 60 * q + (rnd(i) - 0.5) * 40, 126 - 50 * q + rnd(i + 4) * 30, 3, 3); c.globalAlpha = 1; } } },
    () => _t("Nakkaş Osman, Kanuni'nin son seferini resimledi."), () => [_t("Laleyi biraz daha kırmızı."), _t("Altını nefesinle yapıştır."), _t("Bu kuş uçacak gibi.")]],
  rasat: [200, 104, 48, "chime", (c, u) => { const v = k01(u / 1.6), x = -20 + 440 * v, y = 20 + 46 * v; for (let i = 0; i < 26; i++) oval(c, `rgba(255,236,180,${0.5 * (1 - i / 26)})`, x - i * 6, y - i * 0.65 + Math.sin(i) * 1.4, 6 - i * 0.2, 4 - i * 0.12); oval(c, "#fffbe8", x, y, 6.5, 6.5); const Y = [[250, 40], [276, 28], [300, 46], [330, 36], [352, 58]]; c.globalAlpha = k01(u * 2) * k01((1.8 - u) * 2); cizgi(c, "rgba(160,200,255,.8)", 1.2, Y); for (const p of Y) oval(c, "#fff", p[0], p[1], 2.6, 2.6); c.globalAlpha = 1; },
    () => _t("Takiyüddin yıldızları ölçerken çarklı saat kullanırdı."), () => [_t("Yıldızlar bu gece konuşkan."), _t("Sayıları şaşırma!"), _t("Şu parlak olan Zühre.")]],
  humayun: [200, 40, 34, "toll", (c, u) => { isik(c, 200, 38, u, 64); kuslar(c, 200, 26, u, 6); },
    () => _t("Kapının üstündeki yazıda Fatih Sultan Mehmed'in adı okunur."), () => [_t("Yol verin!"), _t("Çarşıdan geliyorum."), _t("Kapı akşam kapanır.")]],
};
const S = { id: "", kisi: [], v: null, soz: null, el: null, son: 0 };
const temiz = id => { if (S.id !== id) { S.id = id; S.kisi = []; S.v = null; S.soz = null; S.dedi = {}; } };
export const sirSay = g => Object.keys((g && g.court && g.court.srr) || {}).length;
// Oda resmi ve salon listesi padişahlık paketinden gelir (canlidaire.js yüklenince doldurur): şehzade tarafı onları indirmez
export const DAIRE = { ciz: null, salon: [] };
export const sirTop = () => DAIRE.salon.filter(h => O[h.id]).length;
export const sirAcik = (g, id) => !!(g && g.court && g.court.srr && g.court.srr[id]);
export const dokunur = id => !!O[id];
// canlidaire.js çizerken: kişilerin yeri kaydedilir, dokunulan kişi sıçrar ya da eğilir
export function dokBas(id) { temiz(id); S.sira = 0; S.yeni = []; }
export function dokKisi(x, y, b) { const i = S.sira++; S.yeni.push([x, y, b]); const z = S.soz; if (!z || z.i !== i) return null; const u = (performance.now() - z.at) / 1000; return u < 1.2 ? { dy: z.eg ? 0 : -Math.abs(Math.sin(u * 7)) * 10 * k01(1.2 - u), eg: z.eg && u < 0.9 } : null; }
export function dokCiz(c, s, id, g) {
  S.kisi = S.yeni; const o = O[id], now = performance.now(); if (!o) return;
  const u = S.v ? (now - S.v.at) / 1000 : 9;
  if (u < 2) o[4](c, u);
  else if (!sirAcik(g, id)) { const p = (now / 1000) % 2.6 / 2.6, a = 0; for (let i = 0; i < 2; i++) { const q = k01(p * 1.4 - i * 0.2); if (q > 0 && q < 1) { c.strokeStyle = `rgba(255,240,190,${(a ? 0.35 : 0.85) * (1 - q)})`; c.lineWidth = 2; c.beginPath(); c.arc(o[0], o[1], 5 + q * o[2] * 0.55, 0, TAU); c.stroke(); } } oval(c, `rgba(255,244,206,${a ? 0.45 : 0.9})`, o[0], o[1], 3.2, 3.2); }
  const z = S.soz; if (z && z.t && now - z.at < (z.n || 2600)) {
    const k = S.kisi[z.i]; if (!k) return; const f = Math.max(12, 13 / s), q = k01((now - z.at) / 140) * k01(((z.n || 2600) - (now - z.at)) / 300); c.save(); c.globalAlpha = q; c.font = `600 ${f}px Spectral, Georgia, serif`; const w = Math.min(W - 8, c.measureText(z.t).width + f * 1.4), h = f * 1.9, x = Math.max(w / 2 + 4, Math.min(W - w / 2 - 4, k[0])), y = Math.max(h + 3, k[1] - k[2] * 1.12);
    c.fillStyle = "#fbf1d8"; c.strokeStyle = "#8a5a22"; c.lineWidth = 1.4; c.beginPath(); c.roundRect(x - w / 2, y - h, w, h, f * 0.6); c.fill(); c.stroke(); yol(c, "#fbf1d8", [[k[0] - 5, y - 1], [k[0] + 5, y - 1], [k[0], y + 8]]); c.fillStyle = "#3a1c10"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(z.t, x, y - h / 2, w - f * 0.8); c.restore();
  }
}
// Dokunuş: sahne koordinatı. Dönen: { sir } yeni açılan sır, ya da null
export function dokun(g, id, x, y) {
  const o = O[id]; if (!o) return null; temiz(id); const now = performance.now();
  const kisi = S.kisi.map((k, i) => [i, Math.abs(k[0] - x), k]).filter(([, dx, k]) => dx < k[2] * 0.22 && y > k[1] - k[2] * 1.05 && y < k[1] + 6).sort((a, b) => a[1] - b[1])[0];
  const esya = Math.hypot(o[0] - x, o[1] - y) < o[2];
  if (esya && !sirAcik(g, id) && !(kisi && kisi[1] < 7 && Math.hypot(o[0] - x, o[1] - y) > 14)) {
    const n = S.v ? S.v.n + 1 : 1; S.v = { at: now, n }; sound(o[3]);
    { (g.court.srr || (g.court.srr = {}))[id] = 1; const hep = sirSay(g) >= sirTop(); g.c.osm.pres += hep ? 10 : 1; if (hep) g.c.osm.gold += scaledCost(g, 100); sfx("yuksel"); return { sir: o[5](), hep }; }
  }
  if (kisi && !(S.dedi ||= {})[kisi[0]]) { S.dedi[kisi[0]] = 1; const L = o[6](), i = kisi[0]; S.ks = (S.ks || 0) + 1; S.soz = { i, t: L[(i + S.ks) % L.length], at: now, eg: S.ks % 3 === 0 }; S.soz.n = sozSure(S.soz.t); sound("click"); return null; }
  return null;
}
export const sahneYer = (cv, e) => { const r = cv.getBoundingClientRect(), s = Math.max(r.width / W, r.height / H); return [(e.clientX - r.left - (r.width - W * s) / 2) / s, (e.clientY - r.top - (r.height - H * s)) / s]; };

// ============================================================ tam ekran oda
let kok = null, bit = null;
export const odaOn = () => !!kok;
// dik telefonda resmin üstü ve altı kapkara kalmaz: tavan yukarı, döşeme aşağı doğru karararak uzar (tavanın rengi ortadan alınır: yandaki kuleler göğe uzamasın)
const SR = document.createElement("canvas"); SR.width = 24; SR.height = 1;
function kenar(c, cv, q, m, u) {
  const alt = m.y + H * m.s, bos = m.h - alt, r = SR.getContext("2d", { willReadFrequently: false }); if (m.y < 6) return;
  for (const [sy, y, h, k0, k1, x0, en] of [[m.y + 2, 0, m.y + 1, 0.9, 0, 0.44, 0.12], [alt - 4, alt - 1, bos + 1, 0, 0.9, 0, 1]]) {
    r.clearRect(0, 0, 24, 1); r.drawImage(cv, Math.round(cv.width * x0), Math.round(sy * q), Math.round(cv.width * en), 1, 0, 0, 24, 1); c.imageSmoothingEnabled = true; c.globalAlpha = u; c.drawImage(SR, 0.5, 0, 23, 1, 0, y, m.w, h); c.globalAlpha = 1;
    const G = c.createLinearGradient(0, y, 0, y + h); G.addColorStop(0, `rgba(20,6,10,${k0})`); G.addColorStop(1, `rgba(20,6,10,${k1})`); c.fillStyle = G; c.fillRect(0, y, m.w, h);
  }
}
export function odaKapat() { if (kok) { const k = kok, f = bit; kok = bit = null; k.remove(); if (f) f(); } }
export function odaGez(g, id, sirda, bitince) {
  odaKapat(); bit = bitince || null; const L = DAIRE.salon.filter(h => O[h.id]); let i = Math.max(0, L.findIndex(h => h.id === id));
  const el = kok = document.createElement("div"); el.id = "odk"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", _t("Sarayı gez"));
  el.innerHTML = `<canvas></canvas><div class="od-u"><b></b><span></span></div><p class="od-s" role="status" hidden></p><button type="button" class="od-g" data-o="-1" aria-label="${_t("Önceki oda")}">‹</button><button type="button" class="od-g r" data-o="1" aria-label="${_t("Sonraki oda")}">›</button><button type="button" class="od-x" data-o="x" aria-label="${_t("Kapat")}">✕</button>`;
  document.body.appendChild(el); const cv = el.querySelector("canvas"), soz = el.querySelector(".od-s"); let t0 = performance.now(), zt = 0;
  const yaz = () => { el.querySelector(".od-u b").textContent = L[i].n(); el.querySelector(".od-u span").innerHTML = `${simgeSvg("sir")} ${sirSay(g)}/${sirTop()}`; soz.hidden = true; t0 = performance.now(); };
  const git = d => { i = (i + d + L.length) % L.length; sound("kapi"); yaz(); };
  el.addEventListener("click", e => {
    const b = e.target.closest("[data-o]"); if (b) { if (b.dataset.o === "x") return odaKapat(); return git(+b.dataset.o); }
    const [x, y] = yer(e), r = dokun(g, L[i].id, x, y); if (r) { soz.innerHTML = `${simgeSvg("sir")}<span>${esc(r.sir)}</span>`; soz.hidden = false; yaz2(); if (sirda) sirda(r); clearTimeout(zt); zt = setTimeout(() => { soz.hidden = true; }, 6500); }
  });
  const yaz2 = () => { el.querySelector(".od-u span").innerHTML = `${simgeSvg("sir")} ${sirSay(g)}/${sirTop()}`; };
  el.addEventListener("keydown", e => { if (e.key === "Escape") odaKapat(); else if (e.key === "ArrowLeft") git(-1); else if (e.key === "ArrowRight") git(1); });
  const olcu = () => { const w = el.clientWidth, h = el.clientHeight, s = Math.min(Math.max(w / W, h / H), w / W, h / H * 1.25); return { w, h, s, x: (w - W * s) / 2, y: h > H * s ? (h - H * s) / 2 : h - H * s }; };
  const yer = e => { const m = olcu(), r = cv.getBoundingClientRect(); return [(e.clientX - r.left - m.x) / m.s, (e.clientY - r.top - m.y) / m.s]; };
  const dongu = now => {
    if (kok !== el) return; requestAnimationFrame(dongu); const m = olcu(), q = Math.min(2, window.devicePixelRatio || 1); if (cv.width !== Math.round(m.w * q) || cv.height !== Math.round(m.h * q)) { cv.width = Math.round(m.w * q); cv.height = Math.round(m.h * q); }
    const c = cv.getContext("2d"); c.setTransform(q, 0, 0, q, 0, 0); c.fillStyle = "#14060a"; c.fillRect(0, 0, m.w, m.h); const u = azHareket() ? 1 : cik(k01((now - t0) / 420));
    c.save(); c.globalAlpha = u; c.translate(m.x, m.y); c.beginPath(); c.rect(0, 0, W * m.s, H * m.s); c.clip(); DAIRE.ciz(c, W * m.s, H * m.s, now / 1000, L[i].id, null, now, g); c.restore();
    kenar(c, cv, q, m, u);
  };
  yaz(); requestAnimationFrame(dongu); el.querySelector(".od-x").focus(); sound("kapi");
}
