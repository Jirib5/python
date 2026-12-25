// Dokun, keşfet (1.65): şehzadenin on iki mekânında üçer gizli eşya. Dokununca canlanır ve bir şey anlatır.
// Üçünü de bulana o mekânın özelliği +1; hepsini bulana Sarayın Gözü. Kayıt: S.w.kesif[yer] = bit
import { _t } from "./i18n.js";
import { R, S, hooks } from "./state.js";
import { $, esc } from "./util.js";
import { sound, sfx } from "./audio.js";
import { SON, archPath } from "./flat.js";
import { growTrait } from "./sim.js";
import { k01, cik, has as rnd } from "./canli.js";
import { simgeSvg } from "./simge.js";
import { TRAITS, PLACES } from "./config.js";
import { toast } from "./ui.js";
import { callout } from "./callout.js";
import { oval, cizgi, yol, kuslar, sacil, duman, isik, nota } from "./dokun.js";
import { SAHNE } from "./life.js";
import { yanCiz, yanDokun, yanOyna, yanSay, YAN_SAY, YER_AN } from "./yeran.js";

const TAU = Math.PI * 2;
const z = (c, x, y, k, f) => { c.save(); c.translate(x, y); c.scale(k, k); f(c); c.restore(); };
const gir = (u, son = 2.4) => k01(u * 4) * k01((son - u) * 3);   // belirip kaybolma
const SU = ["#e8f8ff", "#a8dcf0", "#d8f0fa"], KOR = ["#ffd25a", "#f08a2a", "#fff2b8"];
const kitap = (c, x, y, w, k, r) => { yol(c, r, [[x, y - 3], [x - w * k, y - 9], [x - w * k, y + w * 0.62], [x, y + w * 0.75]]); yol(c, r, [[x, y - 3], [x + w * k, y - 9], [x + w * k, y + w * 0.62], [x, y + w * 0.75]]); yol(c, "#fbf3de", [[x, y], [x - w * 0.9 * k, y - 6], [x - w * 0.9 * k, y + w * 0.54], [x, y + w * 0.68]]); yol(c, "#efe2c0", [[x, y], [x + w * 0.9 * k, y - 6], [x + w * 0.9 * k, y + w * 0.54], [x, y + w * 0.68]]); };
const goz = (c, x, y, u) => { const k = Math.abs(u - 1.1) < 0.09 ? 0.1 : 1; for (const d of [-13, 13]) { oval(c, "#f6f0dc", x + d, y, 9, 6 * k); oval(c, "#1a1008", x + d + Math.sin(u * 3) * 4, y, 3.6, 4.4 * k); } };
const kedi = (c, x, y, s, d, r = "#e08a3c") => { c.save(); c.translate(x, y); c.scale(d * s, s); oval(c, r, 0, -10, 17, 9); cizgi(c, r, 4.5, [[-15, -12], [-24, -22], [-20, -33]]); for (const a of [-10, -4, 6, 11]) cizgi(c, r, 4, [[a, -6], [a + 1, 0]]); oval(c, r, 17, -19, 8.5, 7.5); yol(c, r, [[11, -23], [11, -32], [17, -26]]); yol(c, r, [[17, -26], [23, -32], [23, -22]]); oval(c, "#1a1008", 15, -20, 1.4, 1.8); oval(c, "#1a1008", 21, -20, 1.4, 1.8); for (const a of [-7, -1, 5]) cizgi(c, "rgba(120,60,20,.6)", 2, [[a, -18], [a + 2, -12]]); c.restore(); };
const fare = (c, x, y, d) => { oval(c, "#6a5a50", x, y - 7, 15, 8); oval(c, "#6a5a50", x + 13 * d, y - 9, 7, 6); oval(c, "#c89a90", x + 10 * d, y - 15, 4.5, 4.5); oval(c, "#120a06", x + 16 * d, y - 10, 1.4, 1.4); cizgi(c, "#a87a70", 2.4, [[x - 14 * d, y - 6], [x - 26 * d, y - 9], [x - 36 * d, y - 3]]); };
const balik = (c, x, y, a, s, r = "#e8783a") => { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); oval(c, r, 0, 0, 17, 7.5); yol(c, r, [[-14, 0], [-27, -9], [-27, 9]]); oval(c, "#ffd9b0", 3, 3, 10, 3.4); oval(c, "#120a06", 10, -2, 1.8, 1.8); c.restore(); };

// şifahanenin kemerli penceresi (flat2.js): cam çerçevenin içinde kalır
const camYolu = c => { c.beginPath(); archPath(c, 525, 675, 115, 203, 377); c.closePath(); };
// yer → üç eşya: [x, y, yarıçap, ses, çizim(c, u saniye), söz]
const Y = {
  oda: [
    [335, 290, 78, "clang", (c, u) => { const v = k01(u / 0.4), a = (1 - v) * 1.2; for (const d of [-1, 1]) { c.save(); c.translate(335, 250); c.rotate(d * (0.62 + a * 0.6)); yol(c, "#eef4fa", [[-4, 26], [4, 26], [3, -108], [0, -122], [-3, -108]]); cizgi(c, "#c9a24a", 7, [[-13, 28], [13, 28]]); c.restore(); } if (u > 0.3) { isik(c, 335, 205, u - 0.3, 100, "255,250,220"); sacil(c, 335, 205, u - 0.3, 16, 170, KOR, 130); } }, () => _t("Dedenin kılıcı. Ağırlığı seni bekliyor.")],
    [985, 290, 92, "step", (c, u) => { const P = [[985, 297], [968, 262], [930, 232], [905, 218], [871, 200]], v = k01(u / 1.9) * 4, i = Math.min(3, v | 0), q = v - i, x = P[i][0] + (P[i + 1][0] - P[i][0]) * q, y = P[i][1] + (P[i + 1][1] - P[i][1]) * q - Math.abs(Math.sin(u * 13)) * 9; cizgi(c, "#c0241c", 6, [...P.slice(0, i + 1), [x, y]]); isik(c, x, y, Math.min(1, u), 40); oval(c, "#5a3018", x, y - 8, 14, 7); oval(c, "#5a3018", x - 14, y - 15, 6, 5); oval(c, "#2f6b55", x + 1, y - 19, 6, 9); oval(c, "#f4f0e4", x + 1, y - 30, 6, 5); }, () => _t("Bu yoldan gidersen payitahta çıkarsın.")],
    [700, 755, 74, "ates", (c, u) => { sacil(c, 700, 745, u, 30, 230, KOR, 60); isik(c, 700, 745, u, 170, "255,150,60"); }, () => _t("Mangalın altında yanık bir kâğıt var: \"...mührü sakla.\"")]],
  ders: [
    [545, 185, 120, "page", (c, u) => { const v = k01(u / 1.3); isik(c, 440 + 220 * v, 185, Math.min(1, u), 90); c.save(); c.beginPath(); c.rect(436, 124, 220 * v, 124); c.clip(); c.globalAlpha = gir(u); cizgi(c, "#fff6c8", 7, [[478, 160], [474, 182], [480, 206]]); cizgi(c, "#fff6c8", 7, [[498, 162], [498, 208]]); cizgi(c, "#fff6c8", 7, [[519, 152], [519, 212]]); c.lineWidth = 7; c.beginPath(); c.moveTo(540, 190); c.bezierCurveTo(580, 260, 610, 130, 680, 196); c.stroke(); c.restore(); }, () => _t("Hoca der ki: kalem, kılıcın gidemediği yere gider.")],
    [907, 372, 46, "yel", (c, u) => { c.save(); c.beginPath(); c.arc(907, 368, 28, 0, TAU); c.clip(); c.fillStyle = "#3a7a9a"; c.fillRect(870, 330, 80, 80); const h = 22 * k01(2.4 - u) * u; for (let i = -1; i < 4; i++) { const x = 875 + ((i * 34 + h * 5) % 136 + 136) % 136 - 24; oval(c, "#d8a85a", x, 360 + (i % 2) * 14, 13, 10); } c.restore(); c.strokeStyle = "#fff2c0"; c.lineWidth = 4; c.beginPath(); c.arc(907, 368, 32, u * 5, u * 5 + 2); c.stroke(); }, () => _t("Piri Reis, dünyanın öbür ucunu da çizmişti.")],
    [195, 290, 105, "wood", (c, u) => { const v = cik(k01(u / 0.8)), x = 195 + 80 * v, y = 300 - Math.sin(k01(u / 2.4) * Math.PI) * 120; isik(c, x, y, Math.min(u, 1.1), 110); z(c, x, y, 1, c => kitap(c, 0, 0, 58, k01(u * 2) * (0.85 + 0.15 * Math.sin(u * 14)), "#7a1f2b")); }, () => _t("Kitabın arasından kurumuş bir lale düştü.")]],
  kutuphane: [
    [280, 205, 105, "kapi", (c, u) => { const v = cik(k01(u / 0.8)) * k01((2.4 - u) * 2.4), w = 84 * v; c.fillStyle = "#0a0608"; c.fillRect(280 - w, 166, w * 2, 94); if (v > 0.4) { isik(c, 280, 214, Math.min(1, u), 90, "255,190,90"); goz(c, 280, 212, u); } }, () => _t("Rafın arkası boş. İçeriden biri bakıyordu.")],
    [735, 600, 60, "yel", (c, u) => { if (u < 1.3) duman(c, 732, 585, u, "210,210,220", 8, 26); else isik(c, 732, 590, u - 1.2, 190); c.globalAlpha = gir(u, 1.4); c.fillStyle = "rgba(8,6,20,.35)"; c.fillRect(0, 0, 1200, 800); }, () => _t("Mum söndü, sonra kendi kendine yandı.")],
    [950, 330, 90, "pour", (c, u) => { const v = k01(u / 2.2), y = 500 - 420 * v, x = 905 + (500 - y) * 0.2; kedi(c, x, y + Math.sin(u * 16) * 5, 1.7, 1); }, () => _t("Kütüphanenin kedisi. Fareden çok kitap seviyor.")]],
  anne: [
    [170, 500, 78, "ates", (c, u) => { sacil(c, 170, 500, u, 26, 200, KOR, 30); isik(c, 170, 490, u, 220, "255,150,60"); }, () => _t("Annen mektupları okuduktan sonra burada yakıyor.")],
    [795, 325, 70, "chime", (c, u) => { duman(c, 795, 310, u, "255,190,210", 14, 100); for (let i = 0; i < 9; i++) { const v = u - i * 0.12; if (v > 0) oval(c, `rgba(220,80,120,${k01(2.2 - u)})`, 795 + Math.sin(v * 3 + i) * 70 + (i - 4) * 14, 300 + v * 90, 9, 5, v * 3 + i); } }, () => _t("Gül suyu. Bu koku sana hep anneni hatırlatacak.")],
    [600, 660, 80, "pour", (c, u) => { const L = ["#f2b8c8", "#c0342c", "#f6efe0", "#8a3a5a", "#e8c46a"]; for (let i = 0; i < 9; i++) { const v = k01(u * 1.05 - i * 0.07); if (v > 0 && v < 1) { c.save(); c.translate(600 + (i - 4) * 22 * v, 655 - Math.sin(v * Math.PI) * (90 + rnd(i) * 60)); c.rotate(v * 6); c.fillStyle = L[i % 5]; c.fillRect(-9, -9, 18, 18); c.restore(); } } }, () => _t("Tepside bir lokum eksik. Senden önce biri gelmiş.")]],
  baba: [
    [170, 300, 85, "tik", (c, u) => { c.globalAlpha = gir(u); oval(c, "rgba(20,8,10,.85)", 170, 300, 56, 62); goz(c, 170, 288, u); }, () => _t("Kafesin ardından biri dinliyor. Göz göze geldiniz.")],
    [600, 360, 95, "kapi", (c, u) => { c.globalAlpha = gir(u); const g = c.createLinearGradient(0, 200, 0, 560); g.addColorStop(0, "#fff2c0"); g.addColorStop(1, "#ffb84a"); c.fillStyle = g; c.fillRect(600 - 7 * k01(u * 2), 190, 14 * k01(u * 2), 370); yol(c, "rgba(255,214,130,.35)", [[594, 560], [606, 560], [720, 800], [480, 800]]); }, () => _t("İçeriden fısıltı: \"Şehzade hazır mı?\"")],
    [870, 150, 62, "chime", (c, u) => { c.save(); c.translate(870, 48); c.rotate(Math.sin(u * 5) * 0.3 * k01(2.4 - u)); isik(c, 0, 100, u, 190); cizgi(c, "#c9a24a", 3, [[0, 0], [0, 70]]); yol(c, "#d8ecf0", [[-14, 70], [14, 70], [9, 84], [18, 104], [8, 126], [-8, 126], [-18, 104], [-9, 84]]); oval(c, "#ffd98a", 0, 104, 8, 13); c.restore(); }, () => _t("Kandil sallandı. Tavanın üstünde biri yürüyor.")]],
  avlu: [
    [770, 300, 92, "gok", (c, u) => { if (u < 0.2) isik(c, 735, 300, 0.3, 130, "255,210,120"); const v = k01(u / 0.8); if (v < 1) oval(c, "#1a1410", 735 - v * 430, 300 - Math.sin(v * Math.PI) * 120, 7, 7); duman(c, 728, 300, u, "236,230,220", 14, 90); }, () => _t("Kale topu! Topçular hisarda talim yapıyor.")],
    [370, 420, 80, "yel", (c, u) => z(c, 375, 395, 1.7, c => kuslar(c, 0, 0, u, 9)), () => _t("Güvercinlerin birinde bir mektup bağlıydı.")],
    [790, 560, 62, "pour", (c, u) => { sacil(c, 790, 560, u, 34, 190, SU, 190); isik(c, 790, 560, u, 90, "170,220,240"); }, () => _t("Çeşme taşında yazıyor: içen, yaptırana dua etsin.")]],
  mutfak: [
    [545, 150, 95, "chime", (c, u) => { [[450, 1], [540, 0], [632, 0], [720, 1]].forEach(([x, kep], i) => { c.save(); c.translate(x, 100); c.rotate(Math.sin(u * 8 - i * 0.8) * 0.45 * k01((2.2 - u) * 0.8)); cizgi(c, "#3a2414", 3, [[0, 0], [0, kep ? 62 : 26]]); oval(c, "#e08a4a", 0, kep ? 76 : 42, kep ? 17 : 23, kep ? 9 : 17); c.restore(); }); nota(c, 585, 200, u, 7); }, () => _t("Bakırlar çalıyor: çınla, çınla. Aşçıbaşı kaşlarını çattı.")],
    [320, 440, 92, "pour", (c, u) => { z(c, 320, 410, 1.6, c => duman(c, 0, 0, u, "255,255,255", 14, 60)); sacil(c, 320, 420, u, 16, 210, ["#c0502c", "#e8a03c", "#6a8a3a"], 150); }, () => _t("Kazanın dibinde altın bir kaşık parlıyor.")],
    [1010, 690, 80, "tik", (c, u) => { const v = k01(u / 1.9); fare(c, 1000 - 330 * v, 752 + Math.sin(u * 22) * 2, -1); for (let i = 0; i < 8; i++) oval(c, "#f6e8c8", 1000 - 330 * v * rnd(i), 756 + rnd(i + 3) * 8, 2.6, 2); }, () => _t("Mercimek çuvalından fare fırladı!")]],
  hamam: [
    [600, 190, 130, "chime", (c, u) => { [[480, 108], [600, 100], [720, 108], [365, 135], [830, 135], [600, 186]].forEach(([x, y], i) => { c.globalAlpha = 0.34 * gir(u - i * 0.08); yol(c, "#fff4c0", [[x - 5, y], [x + 5, y], [x + 60 + (x - 600) * 0.2, 760], [x - 60 + (x - 600) * 0.2, 760]]); c.globalAlpha = gir(u - i * 0.08); oval(c, "#fffbe0", x, y, 13, 11); }); }, () => _t("Kubbenin gözleri. Işık yürüdükçe saati söyler.")],
    [368, 525, 66, "pour", (c, u) => { sacil(c, 368, 515, u, 34, 200, SU, 190); duman(c, 368, 500, u, "255,255,255", 10, 70); }, () => _t("Kurnanın suyu birden kaynar aktı. Külhanda biri var.")],
    [370, 725, 56, "wood", (c, u) => { [0, 1].forEach(i => { const v = k01(u / 2.2), x = 360 + i * 24 + v * 260, y = 726 - Math.abs(Math.sin(u * 9 + i * 1.57)) * 34; c.save(); c.translate(x, y); c.rotate(Math.sin(u * 9 + i) * 0.2); c.fillStyle = "#6a4026"; c.fillRect(-12, 0, 24, 5); c.fillRect(-9, 5, 5, 9); c.fillRect(4, 5, 5, 9); cizgi(c, "#c9a24a", 5, [[-5, 0], [0, -9], [5, 0]]); c.restore(); }); }, () => _t("Takunyalar kendi yürüdü. Yoksa buhardan mı?")]],
  ahir: [
    [845, 290, 92, "nal", (c, u) => { z(c, 915, 370, 1.4, c => { c.scale(1.6, 0.8); duman(c, 10, 10, u, "255,255,255", 7, 34); }); for (let i = 0; i < 4; i++) { const v = u - i * 0.22; if (v > 0 && v < 1.6) z(c, 830 + i * 26, 180 - v * 70, 1 + v * 0.4, c => { c.globalAlpha = k01(1.6 - v); oval(c, "#e0445a", -6, 0, 8, 8); oval(c, "#e0445a", 6, 0, 8, 8); yol(c, "#e0445a", [[-13, 3], [13, 3], [0, 18]]); }); } }, () => _t("Burnunu eline dayadı. Seni tanıyor.")],
    [1045, 625, 86, "yel", (c, u) => { const v = cik(k01(u / 0.6)) * k01((2.4 - u) * 3); c.save(); c.beginPath(); c.rect(900, 400, 300, 196); c.clip(); kedi(c, 1000, 640 - 46 * v, 2, -1, "#3a3230"); c.restore(); sacil(c, 1000, 596, u, 18, 150, ["#e8c95a", "#c9a03a"], 160); }, () => _t("Samanın içinde kara kedi, yanında dört yavru.")],
    [860, 170, 58, "tik", (c, u) => { isik(c, 860, 172, u, 230); for (let i = 0; i < 3; i++) { const a = u * 5 + i * 2.1, x = 860 + Math.cos(a) * 46, y = 172 + Math.sin(a * 1.3) * 26, k = Math.abs(Math.sin(u * 22 + i)) * 9; oval(c, "#f4e6c0", x - 5, y, 6, 3 + k * 0.5, 0.5); oval(c, "#f4e6c0", x + 5, y, 6, 3 + k * 0.5, -0.5); } }, () => _t("Fenerin camında bir el izi. Dün gece burada biri vardı.")]],
  talim: [
    [170, 500, 82, "hit", (c, u) => { sacil(c, 170, 470, u, 28, 190, ["#e8c95a", "#c9a03a", "#f2dc8a"], 170); }, () => _t("Korkuluğun içine biri para saklamış!")],
    [330, 475, 66, "bow", (c, u) => { const v = k01(u / 0.28), x = 760 - 424 * v, y = 400 + 72 * v - Math.sin(v * Math.PI) * 30, t = v < 1 ? 0 : Math.sin(u * 60) * 4 * k01(0.9 - u); c.save(); c.translate(x, y + t); c.rotate(-0.17); cizgi(c, "#6a4020", 4.5, [[0, 0], [74, 0]]); yol(c, "#c0342c", [[62, 0], [82, -10], [76, 0], [82, 10]]); c.restore(); if (v >= 1) sacil(c, 336, 472, u - 0.28, 10, 90, ["#e8c95a", "#fff"], 120); }, () => _t("Tam ortadan! Oku atan görünmüyor.")],
    [990, 480, 84, "clang", (c, u) => { for (let i = 0; i < 5; i++) { c.save(); c.translate(998 + i * 26, 548); c.rotate(Math.sin(u * 9 - i * 0.7) * 0.16 * k01(1.9 - u)); cizgi(c, "#6a4020", 5, [[0, 0], [0, -170]]); yol(c, "#eef4fa", [[-7, -168], [7, -168], [0, -198]]); c.restore(); } isik(c, 1050, 370, u, 120, "255,250,220"); }, () => _t("Mızraklar titredi. Uzaktan atlılar geliyor.")]],
  bahce: [
    [590, 610, 105, "pour", (c, u) => { for (let i = 0; i < 3; i++) { const v = k01(u * 0.8 - i * 0.18); if (v > 0 && v < 1) { const x = 510 + i * 44 + v * 90; balik(c, x, 640 - Math.sin(v * Math.PI) * (120 + i * 16), (v - 0.5) * 2.2, 1.5, i % 2 ? "#e8b03a" : "#e8683a"); } } sacil(c, 590, 630, u, 26, 190, SU, 190); }, () => _t("Havuzun dibinde bir yüzük parlıyor.")],
    [270, 215, 78, "yel", (c, u) => z(c, 270, 205, 1.8, c => kuslar(c, 0, 0, u, 8)), () => _t("Kuşlara da saray yapılmış. Kapısı bile var.")],
    [890, 520, 100, "chime", (c, u) => { for (let i = 0; i < 24; i++) { const v = u - rnd(i) * 0.5; if (v > 0) oval(c, ["#d8342c", "#e8a03c", "#f4e8e0", "#a03a8a"][i % 4], 820 + rnd(i + 4) * 170 + Math.sin(v * 3 + i) * 30, 540 - v * 120 + v * v * 34, 9 * k01(2.4 - u), 5 * k01(2.4 - u), v * 4 + i); } isik(c, 890, 510, u, 140); }, () => _t("Nadir bir lale: soğanı bir at değerinde.")]],
  sifahane: [
    [250, 235, 105, "chime", (c, u) => { const r = ["#a8e06a", "#f0a03c", "#c86ae0"]; for (let i = 0; i < 12; i++) { const v = u - i * 0.12; if (v > 0) oval(c, r[i % 3], 170 + rnd(i) * 190, 260 - v * 100, (6 + rnd(i + 2) * 8) * k01(2.2 - v), (6 + rnd(i + 2) * 8) * k01(2.2 - v)); } isik(c, 250, 240, u, 170, "170,240,150"); }, () => _t("Kavanozlardan biri etiketsiz. Kapağı yeni açılmış.")],
    [742, 578, 62, "wood2", (c, u) => duman(c, 742, 565, u, "170,220,120", 14, 90), () => _t("Havanda nane, bal ve bir tutam sır.")],
    [600, 190, 85, "gok", (c, u) => { const a = u < 0.12 || (u > 0.3 && u < 0.42) ? 0.75 : 0; if (a) { c.save(); camYolu(c); c.clip(); const g = c.createRadialGradient(570, 170, 10, 590, 220, 190); g.addColorStop(0, `rgba(250,252,255,${a})`); g.addColorStop(1, `rgba(150,180,230,${a * 0.55})`); c.fillStyle = g; c.fillRect(500, 100, 200, 300); for (const [w, r] of [[7, "rgba(190,210,255,.6)"], [2.6, "#fff"]]) { cizgi(c, r, w, [[566, 128], [552, 168], [570, 184], [548, 232], [560, 244], [546, 300]]); cizgi(c, r, w * 0.6, [[570, 184], [584, 206], [580, 226], [592, 244]]); } c.strokeStyle = "#6a4026"; c.lineWidth = 4; c.beginPath(); c.moveTo(600, 110); c.lineTo(600, 380); c.moveTo(520, 260); c.lineTo(680, 260); c.stroke(); c.restore(); } for (let i = 0; i < 10; i++) { const v = k01(u * 0.8 - rnd(i) * 0.3); if (v > 0) oval(c, "#7a9a3a", 500 + rnd(i + 3) * 200 + Math.sin(v * 9 + i) * 16, 150 + v * 420, 8 * k01((1 - v) * 4), 3.5, v * 7); } }, () => _t("Kuru gökte şimşek çaktı. Otlar yere döküldü.")]],
};
const OZ = { oda: "gozlem", ders: "zeka", kutuphane: "zeka", anne: "sosyal", baba: "gozlem", avlu: "gozlem", mutfak: "sosyal", hamam: "sabir", ahir: "binicilik", talim: "cesaret", bahce: "sabir", sifahane: "zeka" };
const D = { yer: null, i: -1, at: 0, zt: 0 };
const kayit = () => S.w.kesif || (S.w.kesif = {});
const say = m => (m & 1) + (m >> 1 & 1) + (m >> 2 & 1);
export const kesifSay = () => Object.values((S && S.w.kesif) || {}).reduce((a, m) => a + say(m), 0);
export const kesifTop = () => Object.keys(Y).length * 3;
const oynar = () => D.i >= 0 && performance.now() - D.at < 2500;
export const yerOyna = () => oynar() || yanOyna();
export const YER_TEST = Y;

// drawArt'tan sonra: dokunulan eşya canlanır, bulunmamış olanlar usulca parlar
export function yerCiz(c, id) {
  const L = Y[id], M = SON.M; if (!L) { D.yer = null; return; } if (!M || SON.id !== id) return;
  const now = performance.now(), m = kayit()[id] || 0; if (D.yer !== id) { D.yer = id; D.i = -1; }
  c.save(); c.translate(M.ox, M.oy); c.scale(M.s, M.s);
  if (oynar()) { c.save(); L[D.i][4](c, (now - D.at) / 1000); c.restore(); }
  else L.forEach((o, i) => { if (m >> i & 1) return; const q = ((now / 1000 + i * 1.1) % 3.3) / 1.1; if (q > 1) return; const r = 9 + q * 20 / Math.max(0.35, M.s) * 0.5; c.strokeStyle = `rgba(255,238,180,${0.85 * (1 - q)})`; c.lineWidth = 3.4; c.beginPath(); c.arc(o[0], o[1], r, 0, TAU); c.stroke(); for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + 0.78; oval(c, `rgba(255,248,214,${1 - q})`, o[0] + Math.cos(a) * r * 1.35, o[1] + Math.sin(a) * r * 1.35, 3, 3); } });
  const sc = R.scene; yanCiz(c, id, oynar() || !!(R.hold || (sc && (sc.busy || sc.anim)) || SAHNE.sus || document.querySelector("#callout:not([hidden]), #modal:not([hidden])")));
  c.restore();
}
// iş, konuşma ya da küçük oyun sürerken söz çekilir (üst yazıyı örtmesin)
export function yerSakla() { const sc = R.scene; if (!sc) return; const s = !!(R.hold || sc.busy || sc.anim); if (s === D.sak && D.sakSc === sc) return; D.sak = s; D.sakSc = sc; const e = document.querySelector("#scene .art"); if (e) e.classList.toggle("yd-yok", s); }
function soz(t, yeni) {
  const art = document.querySelector("#scene .art"); if (!art) return; art.querySelectorAll(".pintro, .yd-s").forEach(e => e.remove());
  const e = document.createElement("div"); e.className = "yd-s" + (yeni ? " yeni" : ""); e.setAttribute("role", "status"); e.innerHTML = `${simgeSvg(yeni ? "sir" : "goz")}<span>${esc(t)}</span>`; art.appendChild(e);
  clearTimeout(D.zt); D.zt = setTimeout(() => { e.classList.add("out"); setTimeout(() => e.remove(), 400); }, 4600);
}
// true: dokunuş bir eşyaya denk geldi
export function yerDokun(ev) {
  const sc = R.scene, id = sc && sc.life, L = Y[id], M = SON.M; if (!L || !M || SON.id !== id || sc.anim || sc.busy) return false;
  const b = $("art").getBoundingClientRect(), x = (ev.clientX - b.left - M.ox) / M.s, y = (ev.clientY - b.top - M.oy) / M.s;
  const an = yanDokun(x, y); if (an) { if (an.soz) soz(an.yeni ? `${an.soz} · ${an.n}/${YAN_SAY}` : an.soz, an.yeni); return true; }
  const once = kayit()[id] || 0;   // bulunan eşya bir daha oynamaz: her sır bir kez
  const i = L.map((o, i) => [i, Math.hypot(o[0] - x, o[1] - y) / o[2]]).filter(a => a[1] < 1 && !(once >> a[0] & 1)).sort((a, b) => a[1] - b[1]).map(a => a[0])[0]; if (i == null) return false;
  const K = kayit(), o = L[i]; D.yer = id; D.i = i; D.at = performance.now(); sound(o[3]); if (id === "talim" && i === 0) SAHNE.kukla = D.at;
  K[id] = once | 1 << i; if (say(K[id]) === 3) tamam(id);
  soz(o[5](), true); return true;
}
function tamam(id) {
  const hep = kesifSay() >= kesifTop(); growTrait(OZ[id], hep ? 4 : 1); setTimeout(() => sfx("yuksel"), 500);
  setTimeout(() => toast(_t`Üç sır tamam: ${(TRAITS.find(t => t.id === OZ[id]) || {}).name} arttı.`), 900);
  if (hep) setTimeout(() => callout({ key: "kesif_hep", kind: "gold", kicker: _t("Sarayın Gözü"), title: _t("Sarayın bütün sırlarını buldun"), text: _t("Artık hiçbir gölge senden saklanamaz."), sound: "gorev" }), 2600);
  if (hooks.render) hooks.render();
}
// Görevler sekmesinde küçük sayaç: yer yer kaç sır, hangi anlar. İlk bulguya kadar görünmez.
hooks.sirKart = () => {
  if (!S || (!kesifSay() && !yanSay())) return "";
  const k = kayit(), a = (S.w.anlar || {}).g || {}, cubuk = (n, t) => `<i class="ye-c"><b style="width:${Math.round(n / t * 100)}%"></b></i>`;
  const yer = Object.keys(Y).map(id => { const n = say(k[id] || 0), g = Object.keys(YER_AN).filter(x => (YER_AN[x].yerde || x) === id), v = g.filter(x => a[x]).length, tam = n === 3 && v === g.length; return `<span class="ye-y${tam ? " tam" : ""}"><em>${esc(PLACES[id] ? PLACES[id].short : id)}</em><u>${[0, 1, 2].map(i => `<i class="${i < n ? "var" : ""}"></i>`).join("")}${g.map((x, i) => `<i class="an ${i < v ? "var" : ""}"></i>`).join("")}</u></span>`; }).join("");
  return `<div class="card wide ye-k"><h3>${esc(_t("Sarayın Gözü"))}</h3><div class="ye-u"><span>${simgeSvg("goz")}${esc(_t("Gizli eşya"))} <b>${kesifSay()}/${kesifTop()}</b>${cubuk(kesifSay(), kesifTop())}</span><span>${simgeSvg("sir")}${esc(_t("Yaşanan an"))} <b>${yanSay()}/${YAN_SAY}</b>${cubuk(yanSay(), YAN_SAY)}</span></div><div class="ye-l">${yer}</div></div>`;
};
