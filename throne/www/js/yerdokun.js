// Dokun, keşfet (1.65): şehzadenin on iki mekânında üçer gizli eşya. Dokununca canlanır ve bir şey anlatır.
// Üçünü de bulana o mekânın özelliği +1; hepsini bulana Sarayın Gözü. Kayıt: S.w.kesif[yer] = bit
import { GOZLER, NALIN, HAMAM, nalinTek } from "./sehzadehamam.js";
import { HAVAN } from "./sehzadesifa.js";
import { BURUN, FENER, SAMAN } from "./sehzadeahir.js";
import { EV, LALE } from "./sehzadebahce.js";
import { kedi } from "./hayvanart.js";
import { _t } from "./i18n.js";
import { R, S, hooks } from "./state.js";
import { $, esc } from "./util.js";
import { sound, sfx } from "./audio.js";
import { SON, archPath } from "./flat.js";
import { ODA, KILIC, MERCEK, MANGAL, haritaMercek } from "./sehzadeoda.js";
import { OCAKB, TEPSI } from "./sehzadeanne.js";
import { AVLU } from "./sehzadeavlu.js";
import { KAFES, KANDIL, KAPI, SELAM, kafesTel } from "./sehzadeselam.js";
import { LEVHA, KURE, KNIS, KMUM, MERD, kure, levhaYazi } from "./sehzadekitap.js";
import { growTrait } from "./sim.js";
import { k01, cik, has as rnd } from "./canli.js";
import { simgeSvg } from "./simge.js";
import { TRAITS, PLACES } from "./config.js";
import { toast } from "./ui.js";
import { callout } from "./callout.js";
import { oval, cizgi, yol, kuslar, sacil, duman, isik, nota, tel } from "./dokun.js";
import { SAHNE } from "./life.js";
import { yanCiz, yanDokun, yanOyna, yanSay, YAN_SAY, YER_AN } from "./yeran.js";

const TAU = Math.PI * 2;
const z = (c, x, y, k, f) => { c.save(); c.translate(x, y); c.scale(k, k); f(c); c.restore(); };
const gir = (u, son = 2.4) => k01(u * 4) * k01((son - u) * 3);   // belirip kaybolma
const SU = ["#e8f8ff", "#a8dcf0", "#d8f0fa"], KOR = ["#ffd25a", "#f08a2a", "#fff2b8"];
const kitap = (c, x, y, w, k, r) => { yol(c, r, [[x, y - 3], [x - w * k, y - 9], [x - w * k, y + w * 0.62], [x, y + w * 0.75]]); yol(c, r, [[x, y - 3], [x + w * k, y - 9], [x + w * k, y + w * 0.62], [x, y + w * 0.75]]); yol(c, "#fbf3de", [[x, y], [x - w * 0.9 * k, y - 6], [x - w * 0.9 * k, y + w * 0.54], [x, y + w * 0.68]]); yol(c, "#efe2c0", [[x, y], [x + w * 0.9 * k, y - 6], [x + w * 0.9 * k, y + w * 0.54], [x, y + w * 0.68]]); };
const goz = (c, x, y, u) => { const k = Math.abs(u - 1.1) < 0.09 ? 0.1 : 1; for (const d of [-13, 13]) { oval(c, "#f6f0dc", x + d, y, 9, 6 * k); oval(c, "#1a1008", x + d + Math.sin(u * 3) * 4, y, 3.6, 4.4 * k); } };
const fare = (c, x, y, d) => { oval(c, "#6a5a50", x, y - 7, 15, 8); oval(c, "#6a5a50", x + 13 * d, y - 9, 7, 6); oval(c, "#c89a90", x + 10 * d, y - 15, 4.5, 4.5); oval(c, "#120a06", x + 16 * d, y - 10, 1.4, 1.4); cizgi(c, "#a87a70", 2.4, [[x - 14 * d, y - 6], [x - 26 * d, y - 9], [x - 36 * d, y - 3]]); };
const balik = (c, x, y, a, s, r = "#e8783a") => { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); oval(c, r, 0, 0, 17, 7.5); yol(c, r, [[-14, 0], [-27, -9], [-27, 9]]); oval(c, "#ffd9b0", 3, 3, 10, 3.4); oval(c, "#120a06", 10, -2, 1.8, 1.8); c.restore(); };

// şifahanenin kemerli penceresi (flat2.js): cam çerçevenin içinde kalır
const camYolu = c => { c.beginPath(); archPath(c, 525, 675, 115, 203, 377); c.closePath(); };
// yer → üç eşya: [x, y, yarıçap, ses, çizim(c, u saniye), söz]
const Y = {
  oda: [
    [KILIC[0], KILIC[1] + 26, 84, "clang", (c, u) => { const v = k01(u / 0.4); ODA.kilic = (1 - v) * 0.72 + (u > 0.4 ? Math.sin((u - 0.4) * 46) * 0.05 * k01(1 - (u - 0.4) / 0.5) : 0); if (u > 0.3) { isik(c, KILIC[0], KILIC[1] - 4, u - 0.3, 90, "255,250,220"); sacil(c, KILIC[0], KILIC[1] - 4, u - 0.3, 16, 170, KOR, 130); } }, () => _t("Dedenin kılıcı. Ağırlığı seni bekliyor.")],
    [MERCEK[0], MERCEK[1], 92, "step", (c, u) => haritaMercek(c, u), () => _t("Bu yoldan gidersen payitahta çıkarsın.")],
    [MANGAL[0], MANGAL[1] - 34, 74, "ates", (c, u) => { sacil(c, MANGAL[0], MANGAL[1] - 56, u, 30, 230, KOR, 60); isik(c, MANGAL[0], MANGAL[1] - 56, u, 170, "255,150,60"); }, () => _t("Mangalın altında yanık bir kâğıt var: \"...mührü sakla.\"")]],
  ders: [
    [LEVHA.x, LEVHA.y, 112, "page", (c, u) => { const v = k01(u / 1.5), X = LEVHA.x - LEVHA.w / 2; c.save(); c.beginPath(); c.rect(X, LEVHA.y - 42, LEVHA.w * v, 84); c.clip(); c.globalAlpha = gir(u); levhaYazi(c, "#fffbe0"); c.restore(); isik(c, X + LEVHA.w * v, LEVHA.y, Math.min(1, u) * (v < 1 ? 1 : k01(2.2 - u)), 84); }, () => _t("Hoca der ki: kalem, kılıcın gidemediği yere gider.")],
    [KURE[0], KURE[1], 46, "yel", (c, u) => { kure(c, ...KURE, 430, 1 - Math.pow(1 - k01(u / 2.3), 3)); c.strokeStyle = `rgba(255,242,192,${k01(2.2 - u)})`; c.lineWidth = 3; c.beginPath(); c.arc(KURE[0], KURE[1], 35, u * 5, u * 5 + 2); c.stroke(); }, () => _t("Piri Reis, dünyanın öbür ucunu da çizmişti.")],
    [KNIS[0], KNIS[1], 95, "wood", (c, u) => { const v = cik(k01(u / 0.8)), x = KNIS[0] + 62 * v, y = KNIS[1] + 6 - Math.sin(k01(u / 2.4) * Math.PI) * 96; isik(c, x, y, Math.min(u, 1.1), 110); z(c, x, y, 1, c => kitap(c, 0, 0, 50, k01(u * 2) * (0.85 + 0.15 * Math.sin(u * 14)), "#7a1f2b")); }, () => _t("Kitabın arasından kurumuş bir lale düştü.")]],
  kutuphane: [
    [262, 262, 96, "kapi", (c, u) => { const v = cik(k01(u / 0.8)) * k01((2.4 - u) * 2.4), w = 78 * v; for (const [d, q] of [[10, 0.35], [5, 0.6], [0, 1]]) { c.fillStyle = `rgba(8,4,6,${q})`; c.beginPath(); c.roundRect(262 - w - d, 236 - d * 0.3, (w + d) * 2, 48 + d * 0.4, 6); c.fill(); } if (v > 0.4) { isik(c, 262, 262, Math.min(1, u), 70, "255,190,90"); goz(c, 262, 262, u); } }, () => _t("Rafın arkası boş. İçeriden biri bakıyordu.")],
    [KMUM[0], KMUM[1] + 14, 60, "yel", (c, u) => { const a = c.globalAlpha; c.globalAlpha = a * gir(u, 1.4); c.fillStyle = "rgba(8,6,20,.42)"; c.fillRect(-300, 0, 1800, 800); if (u < 1.35) { oval(c, "#2a1a14", KMUM[0], KMUM[1] - 7, 5, 9); c.globalAlpha = a; tel(c, KMUM[0], KMUM[1] - 4, u); } else { c.globalAlpha = a; isik(c, KMUM[0], KMUM[1], u - 1.2, 190); } }, () => _t("Mum söndü, sonra kendi kendine yandı.")],
    [MERD(330), 330, 88, "pour", (c, u) => { const v = k01(u / 2.2), y = 520 - 420 * v; c.save(); c.translate(MERD(y) + 14, y); c.rotate(-1.41 + Math.sin(u * 13) * 0.05); kedi(c, 0, 0, 1.6, u, { poz: "yur", kos: 1 }); c.restore(); }, () => _t("Kütüphanenin kedisi. Fareden çok kitap seviyor.")]],
  anne: [
    [OCAKB[0], 500, 78, "ates", (c, u) => { const x = OCAKB[0]; c.save(); c.beginPath(); c.moveTo(x - 50, 558); c.lineTo(x - 50, 476); c.quadraticCurveTo(x - 44, 448, x, 440); c.quadraticCurveTo(x + 44, 448, x + 50, 476); c.lineTo(x + 50, 558); c.closePath(); c.clip(); sacil(c, x, 520, u, 26, 200, KOR, 30); c.restore(); isik(c, x, 510, u, 200, "255,150,60"); }, () => _t("Annen mektupları okuduktan sonra burada yakıyor.")],
    [872, 200, 74, "chime", (c, u) => { duman(c, 843, 146, u, "255,190,210", 12, 70); for (let i = 0; i < 9; i++) { const v = u - i * 0.12; if (v > 0) oval(c, `rgba(220,80,120,${k01(2.2 - u)})`, 900 + Math.sin(v * 3 + i) * 46 + (i - 4) * 10, 214 + v * 88, 7, 4, v * 3 + i); } }, () => _t("Gül suyu. Bu koku sana hep anneni hatırlatacak.")],
    [TEPSI[0], TEPSI[1] - 42, 74, "pour", (c, u) => { const L = ["#f2b8c8", "#fbf0dc", "#eea6b6"]; for (let i = 0; i < 7; i++) { const v = k01(u * 1.05 - i * 0.07); if (v > 0 && v < 1) { c.save(); c.translate(632 + (i - 3) * 15 * v, 666 - Math.sin(v * Math.PI) * (62 + rnd(i) * 44)); c.rotate(v * 6); c.fillStyle = L[i % 3]; c.fillRect(-6, -6, 12, 12); c.fillStyle = "rgba(255,255,255,.5)"; c.fillRect(-6, -6, 12, 3); c.restore(); } } }, () => _t("Tepside bir lokum eksik. Senden önce biri gelmiş.")]],
  baba: [
    [(KAFES[0][0] + KAFES[0][1]) / 2, 316, 85, "tik", (c, u) => { const [a, b, v, w] = KAFES[0], X = (a + b) / 2 + 8 * Math.sin(u * 1.4); c.save(); c.beginPath(); c.rect(a, v, b - a, w - v); c.clip(); c.globalAlpha = gir(u); yol(c, "rgba(20,10,14,.92)", [[X - 62, w], [X - 54, 352], [X - 22, 336], [X + 22, 336], [X + 54, 352], [X + 62, w]]); oval(c, "rgba(20,10,14,.94)", X, 306, 27, 36); goz(c, X, 300, u); c.restore(); kafesTel(c, KAFES[0]); }, () => _t("Kafesin ardından biri dinliyor. Göz göze geldiniz.")],
    [600, 392, 92, "kapi", (c, u) => { const k = gir(u), w = 9 * k01(u * 2); c.globalAlpha = k; if (!SELAM.acik) { const g = c.createLinearGradient(0, KAPI[2], 0, KAPI[3]); g.addColorStop(0, "#fff2c0"); g.addColorStop(1, "#ffb84a"); c.fillStyle = g; c.fillRect(600 - w / 2, KAPI[2], w, KAPI[3] - KAPI[2]); for (const [q, a] of [[1, 0.08], [0.82, 0.09], [0.62, 0.1], [0.4, 0.12]]) yol(c, `rgba(255,214,130,${a})`, [[600 - 5 * q, 542], [600 + 5 * q, 542], [600 + 92 * q, 800], [600 - 92 * q, 800]]); } isik(c, 600, SELAM.acik ? 400 : 420, u, 170, "255,206,120"); }, () => _t("İçeriden fısıltı: \"Şehzade hazır mı?\"")],
    [KANDIL[1][0], KANDIL[1][1], 62, "chime", (c, u) => { SELAM.sallan = u; isik(c, KANDIL[1][0], KANDIL[1][1], u, 150); for (let i = 0; i < 16; i++) { const v = u - rnd(i) * 0.5; if (v > 0) oval(c, `rgba(226,206,170,${0.6 * k01(1.9 - v)})`, KANDIL[1][0] + (rnd(i + 3) - 0.5) * 150 + Math.sin(v * 3 + i) * 5, 34 + v * (70 + rnd(i + 7) * 60), 2.6, 2.2); } }, () => _t("Kandil sallandı. Tavanın üstünde biri yürüyor.")]],
  avlu: [
    [206, 236, 92, "gok", (c, u) => { if (u < 0.2) isik(c, 206, 240, 0.3, 120, "255,210,120"); const v = k01(u / 0.8); if (v < 1) oval(c, "#1a1410", 200 - v * 260, 238 - Math.sin(v * Math.PI) * 110, 5, 5); duman(c, 206, 238, u, "236,230,220", 14, 90); }, () => _t("Kale topu! Topçular hisarda talim yapıyor.")],
    [896, 722, 74, "yel", (c, u) => { AVLU.kus = u; }, () => _t("Güvercinlerin birinde bir mektup bağlıydı.")],
    [930, 560, 62, "pour", (c, u) => { sacil(c, 930, 584, u, 34, 170, SU, 150); isik(c, 930, 572, u, 84, "170,220,240"); }, () => _t("Çeşme taşında yazıyor: içen, yaptırana dua etsin.")]],
  mutfak: [
    [456, 170, 95, "chime", (c, u) => { if (u < 0.1) SAHNE.tava = performance.now() - u * 1000; for (const x of [456, 744]) nota(c, x + 20, 190, u, 5); }, () => _t("Bakırlar çalıyor: çınla, çınla. Aşçıbaşı kaşlarını çattı.")],
    [320, 440, 92, "pour", (c, u) => { z(c, 320, 410, 1.6, c => duman(c, 0, 0, u, "255,255,255", 14, 60)); sacil(c, 320, 420, u, 16, 210, ["#c0502c", "#e8a03c", "#6a8a3a"], 150); }, () => _t("Kazanın dibinde altın bir kaşık parlıyor.")],
    [1010, 690, 80, "tik", (c, u) => { const v = k01(u / 1.9); fare(c, 1000 - 330 * v, 752 + Math.sin(u * 22) * 2, -1); for (let i = 0; i < 8; i++) oval(c, "#f6e8c8", 1000 - 330 * v * rnd(i), 756 + rnd(i + 3) * 8, 2.6, 2); }, () => _t("Mercimek çuvalından fare fırladı!")]],
  hamam: [
    [600, 190, 130, "chime", (c, u) => { GOZLER.forEach(([x, y], i) => { const v = gir(u - i * 0.075); if (!v) return; if (i % 3 !== 1) { const X = x + (x - 600) * 0.18, Y = 560 + (i % 5) * 46; for (const [e, a] of [[9, 0.12], [6, 0.12], [3, 0.12]]) { c.globalAlpha = a * v; yol(c, "#fff4c8", [[x - e, y], [x + e, y], [X + e * 4, Y], [X - e * 4, Y]]); } } c.globalAlpha = v; isik(c, x, y, 0.4, 62, "255,240,190"); oval(c, "#fffbe6", x, y + 1, 9, 6.4); }); c.globalAlpha = 1; }, () => _t("Kubbenin gözleri. Işık yürüdükçe saati söyler.")],
    [137, 535, 64, "pour", (c, u) => { sacil(c, 137, 522, u, 34, 200, SU, 190); duman(c, 137, 506, u, "255,255,255", 10, 70); }, () => _t("Kurnanın suyu birden kaynar aktı. Külhanda biri var.")],
    [1002, 738, 56, "wood", (c, u) => { HAMAM.yuru = performance.now(); const v = Math.sin(Math.PI * k01(u / 2.3)) * 128; [0, 1].forEach(i => { c.save(); c.translate(NALIN[0] + i * 26 + v, NALIN[1] - Math.abs(Math.sin(u * 9 + i * 1.57)) * 26); c.rotate(Math.sin(u * 9 + i) * 0.16); nalinTek(c, 0, 0, 1.1); c.restore(); }); }, () => _t("Takunyalar kendi yürüdü. Yoksa buhardan mı?")]],
  ahir: [
    [BURUN[0], BURUN[1], 92, "nal", (c, u) => { z(c, 1112, 378, 0.8, c => { c.scale(1.5, 0.8); c.globalAlpha = 0.5; duman(c, 10, 10, u, "255,255,255", 7, 34); c.globalAlpha = 1; }); for (let i = 0; i < 4; i++) { const v = u - i * 0.22; if (v > 0 && v < 1.6) z(c, 1010 + i * 26, 200 - v * 70, 1 + v * 0.4, c => { c.globalAlpha = k01(1.6 - v); oval(c, "#e0445a", -6, 0, 8, 8); oval(c, "#e0445a", 6, 0, 8, 8); yol(c, "#e0445a", [[-13, 3], [13, 3], [0, 18]]); }); } }, () => _t("Burnunu eline dayadı. Seni tanıyor.")],
    [SAMAN[0], SAMAN[1], 84, "yel", (c, u) => { const v = cik(k01(u / 0.6)) * k01((2.4 - u) * 3); c.save(); c.beginPath(); c.moveTo(1010, 400); c.lineTo(1200, 400); c.lineTo(1200, 556); c.lineTo(1140, 543); c.lineTo(1094, 555); c.lineTo(1052, 574); c.lineTo(1010, 640); c.closePath(); c.clip(); kedi(c, 1108, 640 - 78 * v, 2.1, u, { renk: "kara", dir: -1 }); c.restore(); sacil(c, 1104, 560, u, 18, 150, ["#e8c95a", "#c9a03a"], 160); }, () => _t("Samanın içinde kara kedi, yanında dört yavru.")],
    [FENER[0], FENER[1], 58, "tik", (c, u) => { isik(c, FENER[0], FENER[1] + 2, u, 230); for (let i = 0; i < 3; i++) { const a = u * 5 + i * 2.1, x = FENER[0] + Math.cos(a) * 46, y = FENER[1] + 2 + Math.sin(a * 1.3) * 26, k = Math.abs(Math.sin(u * 22 + i)) * 9; oval(c, "#f4e6c0", x - 5, y, 6, 3 + k * 0.5, 0.5); oval(c, "#f4e6c0", x + 5, y, 6, 3 + k * 0.5, -0.5); } }, () => _t("Fenerin camında bir el izi. Dün gece burada biri vardı.")]],
  talim: [
    [170, 500, 82, "hit", (c, u) => { sacil(c, 170, 470, u, 28, 190, ["#e8c95a", "#c9a03a", "#f2dc8a"], 170); }, () => _t("Korkuluğun içine biri para saklamış!")],
    [330, 475, 66, "bow", (c, u) => { const v = k01(u / 0.28), x = 760 - 424 * v, y = 400 + 72 * v - Math.sin(v * Math.PI) * 30, t = v < 1 ? 0 : Math.sin(u * 60) * 4 * k01(0.9 - u); c.save(); c.translate(x, y + t); c.rotate(-0.17); cizgi(c, "#6a4020", 4.5, [[0, 0], [74, 0]]); yol(c, "#c0342c", [[62, 0], [82, -10], [76, 0], [82, 10]]); c.restore(); if (v >= 1) sacil(c, 336, 472, u - 0.28, 10, 90, ["#e8c95a", "#fff"], 120); }, () => _t("Tam ortadan! Oku atan görünmüyor.")],
    [990, 480, 84, "clang", (c, u) => { for (let i = 0; i < 5; i++) { c.save(); c.translate(998 + i * 26, 548); c.rotate(Math.sin(u * 9 - i * 0.7) * 0.16 * k01(1.9 - u)); cizgi(c, "#6a4020", 5, [[0, 0], [0, -170]]); yol(c, "#eef4fa", [[-7, -168], [7, -168], [0, -198]]); c.restore(); } isik(c, 1050, 370, u, 120, "255,250,220"); }, () => _t("Mızraklar titredi. Uzaktan atlılar geliyor.")]],
  bahce: [
    [600, 574, 112, "pour", (c, u) => { for (let i = 0; i < 3; i++) { const v = k01(u * 0.8 - i * 0.18); if (v > 0 && v < 1) { const x = 486 + i * 62 + v * 84; balik(c, x, 594 - Math.sin(v * Math.PI) * (118 + i * 16), (v - 0.5) * 2.2, 1.5, i % 2 ? "#e8b03a" : "#e8683a"); } } sacil(c, 600, 588, u, 26, 190, SU, 190); }, () => _t("Havuzun dibinde bir yüzük parlıyor.")],
    [EV[0], EV[1], 58, "yel", (c, u) => z(c, EV[0], EV[1] - 8, 1.8, c => kuslar(c, 0, 0, u, 8)), () => _t("Kuşlara da saray yapılmış. Kapısı bile var.")],
    [LALE[0], LALE[1], 92, "chime", (c, u) => { for (let i = 0; i < 24; i++) { const v = u - rnd(i) * 0.5; if (v > 0) oval(c, ["#d8342c", "#e8a03c", "#f4e8e0", "#a03a8a"][i % 4], LALE[0] - 80 + rnd(i + 4) * 170 + Math.sin(v * 3 + i) * 30, LALE[1] + 20 - v * 120 + v * v * 34, 9 * k01(2.4 - u), 5 * k01(2.4 - u), v * 4 + i); } isik(c, LALE[0], LALE[1] - 10, u, 140); }, () => _t("Nadir bir lale: soğanı bir at değerinde.")]],
  sifahane: [
    [353, 312, 84, "chime", (c, u) => { const r = ["#a8e06a", "#f0a03c", "#c86ae0"]; isik(c, 353, 270, u, 130, "190,250,160"); for (let i = 0; i < 14; i++) { const v = u - i * 0.1; if (v <= 0) continue; const a = (4 + rnd(i + 2) * 7) * k01(v * 4) * k01(2.2 - v), x = 353 + (rnd(i) - 0.5) * 90 * k01(v * 1.4) + Math.sin(v * 4 + i) * 6, y = 292 - v * 92; c.save(); c.globalAlpha = 0.62; oval(c, r[i % 3], x, y, a, a); c.restore(); c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = 1.2; c.beginPath(); c.arc(x, y, a, 0, TAU); c.stroke(); oval(c, "rgba(255,255,255,.9)", x - a * 0.36, y - a * 0.4, a * 0.24, a * 0.18); } }, () => _t("Kavanozlardan biri etiketsiz. Kapağı yeni açılmış.")],
    [HAVAN[0], HAVAN[1] - 26, 56, "wood2", (c, u) => duman(c, HAVAN[0], HAVAN[1] - 44, u, "170,220,120", 14, 90), () => _t("Havanda nane, bal ve bir tutam sır.")],
    [600, 226, 84, "gok", (c, u) => { const a = u < 0.12 || (u > 0.3 && u < 0.42) ? 0.75 : 0; if (a) { c.save(); camYolu(c); c.clip(); const g = c.createRadialGradient(570, 170, 10, 590, 220, 190); g.addColorStop(0, `rgba(250,252,255,${a})`); g.addColorStop(1, `rgba(150,180,230,${a * 0.55})`); c.fillStyle = g; c.fillRect(500, 100, 200, 300); for (const [w, r] of [[7, "rgba(190,210,255,.6)"], [2.6, "#fff"]]) { cizgi(c, r, w, [[566, 128], [552, 168], [570, 184], [548, 232], [560, 244], [546, 300]]); cizgi(c, r, w * 0.6, [[570, 184], [584, 206], [580, 226], [592, 244]]); } for (const [w, r] of [[5, "#4a2814"], [2.4, "#94643a"]]) { c.strokeStyle = r; c.lineWidth = w; c.beginPath(); c.moveTo(600, 115); c.lineTo(600, 377); for (const y of [203, 260, 318]) { c.moveTo(525, y); c.lineTo(675, y); } c.stroke(); } c.restore(); } for (let i = 0; i < 22; i++) { const v = k01(u * 0.72 - rnd(i) * 0.4); if (v > 0) oval(c, ["#7a9a3a", "#9aa88a", "#7a62a8", "#c9a24a"][i % 4], (i % 2 ? 744 : 164) + rnd(i + 3) * 300 + Math.sin(v * 9 + i) * 16, 226 + v * 330, 6.6 * k01((1 - v) * 4), 3, v * 7 + i); } }, () => _t("Kuru gökte şimşek çaktı. Otlar yere döküldü.")]],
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
  const L = Y[id], M = SON.M; if (!L || (hooks.divan && id === "baba")) { D.yer = null; return; } if (!M || SON.id !== id) return;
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
  const sc = R.scene, id = sc && sc.life, L = Y[id], M = SON.M; if (!L || !M || SON.id !== id || sc.anim || sc.busy || (hooks.divan && id === "baba")) return false;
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
