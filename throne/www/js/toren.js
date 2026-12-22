// Törenler ve kafes (1.41): saltanatın büyük günleri kısa bir ara sahneyle açılır, içinde tek bir karar taşır.
//  kılıç kuşanma · Cuma selamlığı · sefer çıkışı · bayramlaşma · sünnet düğünü · kafesin ardından dinleme
import { _t } from "./i18n.js";
import { monthIdx } from "./realm.js";
import { courtFx as fx, alivePashas, reignMonths, whoName, PASHA_LOOK } from "./court.js";
import { clamp } from "./util.js";
import { oynat } from "./gerilim.js";
import { sehirSahne, YAPI, rs } from "./istanbul.js";
import { gallopHorse } from "./anim.js";
import { person, ME } from "./life.js";
import { drawTalker } from "./talker.js";
import { divanBg } from "./sahne3.js";
import { tahtCiz } from "./tahtodasi.js";
import { FILM2 } from "./film.js";
import { k01, yumusak, cik } from "./canli.js";

const TAU = Math.PI * 2;
const adl = (g, k, v) => { const A = g.court.adl; if (A && A.k && A.k[k] != null) A.k[k] = clamp(A.k[k] + v, 0, 100); };
const nizam = (g, v) => { g.court.nizam = clamp((g.court.nizam || 50) + v, 0, 100); };
const ocak = (g, v) => { g.court.disiplin = clamp((g.court.disiplin || 55) + v, 0, 100); };
const sec = L => L[Math.floor(Math.random() * L.length)];
function karistir(L) { const A = L.slice(); for (let i = A.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [A[i], A[j]] = [A[j], A[i]]; } return A; }

// ============================================================ sahneler
const kilic = () => ({
  bg: "liman", film: "kilic", t: _t("Kılıç kuşanma"), who: ["dervis", "yeniceri"], x: _t("Eyüp'te Osman Gazi'nin kılıcı getirildi. Kim kuşatsın?"),
  ch: [
    { t: _t("Mevlevî şeyhi kuşatsın"), main: true, fx: g => { fx.unrest(g, -0.03); adl(g, "ulema", 3); return _t("Dualar yükseldi. Halk kapılara çıktı."); } },
    { t: _t("Şeyhülislam kuşatsın"), fx: g => { nizam(g, 3); adl(g, "ulema", 8); return _t("Ulema memnun: kanun seninle."); } },
    { t: _t("Yeniçeri ağası kuşatsın"), fx: g => { ocak(g, 9); adl(g, "ulema", -6); return _t("Ocak gürledi. Ulema başını çevirdi."); } },
  ],
});
const DILEK = [
  ["🌾", _t("Köylünün vergisi ağır"), g => { fx.gold(g, -14); fx.unrest(g, -0.04); adl(g, "reaya", 7); return _t("Köyün bir yıllık vergisi silindi."); }],
  ["🛡", _t("Yaşlı asker aç kalmış"), g => { fx.gold(g, -8); ocak(g, 6); return _t("İhtiyara maaş bağlandı. Ocak bunu duydu."); }],
  ["⚖", _t("Kadı rüşvet istemiş"), g => { nizam(g, 3); adl(g, "reaya", 4); adl(g, "ulema", -3); return _t("Kadı azledildi."); }],
  ["🧵", _t("Çarşıya mal gelmiyor"), g => { fx.gold(g, 10); adl(g, "esnaf", 6); return _t("Yol açıldı, çarşı canlandı."); }],
  ["📚", _t("Medrese yıkılıyor"), g => { fx.gold(g, -10); fx.pres(g, 3); adl(g, "ulema", 5); return _t("Medresenin kubbesi onarıldı."); }],
  ["💧", _t("Mahallenin çeşmesi kurumuş"), g => { fx.gold(g, -9); fx.unrest(g, -0.03); fx.pres(g, 1); return _t("Su yeniden aktı. Çocuklar koşuştu."); }],
];
const cuma = () => ({
  bg: "sehir", film: "cuma", t: _t("Cuma selamlığı"), who: ["yoruk", "bostanci"], x: _t("Yol kenarında üç kâğıt uzandı. Atın durmadan yalnız birini alabilirsin."),
  ch: karistir(DILEK).slice(0, 3).map((d, i) => ({ t: d[0] + " " + d[1], main: i === 0, fx: d[2] })),
});
const seferCikis = g => ({
  bg: "sefer", film: "sefer", t: _t("Sefer çıkışı"), who: ["yeniceri", g.court.sadr].filter(Boolean), x: _t("Tuğlar dikildi, davullar vuruyor. Ordu senden bir söz bekliyor."),
  ch: [
    { t: _t("Ganimet askerin olacak!"), main: true, fx: g => { fx.mor(g, 0.1); ocak(g, 3); fx.gold(g, -10); return _t("Kılıçlar havaya kalktı."); } },
    { t: _t("Köylünün malına dokunan asılır!"), fx: g => { fx.mor(g, 0.03); nizam(g, 3); fx.unrest(g, -0.02); return _t("Sessizlik çöktü. Ordu düzenle yürüdü."); } },
    { t: _t("Herkese birer altın"), cost: 25, fx: g => { fx.mor(g, 0.16); ocak(g, 6); return _t("Keseler açıldı, moral tavana çıktı."); } },
  ],
});
function bayram(g) {
  const P = karistir(alivePashas(g)).slice(0, 3); if (P.length < 2) return null;
  return {
    bg: "divan", film: "bayram", t: _t("Bayramlaşma"), who: P, x: _t("Paşalar sıraya girdi. Samur kürk tek; kime giydireceksin?"),
    ch: P.map((id, i) => ({ t: "🧥 " + whoName(g, id), main: i === 0, fx: g => { fx.sad(g, id, 14); for (const q of P) if (q !== id) fx.sad(g, q, -4); return _t`${whoName(g, id)} yere kapandı. Ötekiler gülümsedi, ama gözleri kürkteydi.`; } }))
      .concat([{ t: _t("Kürkü hazineye kaldır"), fx: g => { fx.gold(g, 6); nizam(g, 1); return _t("Kimse kırılmadı, kimse sevinmedi."); } }]),
  };
}
const sunnet = () => ({
  bg: "sehir", film: "sunnet", t: _t("Sünnet düğünü"), who: ["valide", "hasoda"], x: _t("At Meydanı hazır. Şehzadenin düğünü nasıl olsun?"),
  ch: [
    { t: _t("Kırk gün kırk gece"), cost: 45, main: true, fx: g => { fx.unrest(g, -0.08); fx.pres(g, 8); return _t("Havai fişekler Üsküdar'dan göründü. Şehir yıllarca bunu konuşacak."); } },
    { t: _t("Üç gün yeter"), cost: 15, fx: g => { fx.unrest(g, -0.03); fx.pres(g, 3); return _t("Halk doydu, hazine de ayakta kaldı."); } },
    { t: _t("Parayı fakire dağıt"), cost: 20, fx: g => { fx.unrest(g, -0.05); adl(g, "reaya", 6); fx.pres(g, 1); return _t("Bin yoksul çocuk da o gün giydirildi."); } },
  ],
});
// kafes: iki paşa sen yokken konuşur. a suçlayan, b suçlanan
const SIR = [
  [_t("Hazineyi sen boşaltıyorsun!"), _t("Sus! Padişah duyarsa ikimiz de biteriz."), g => { fx.gold(g, 30); return _t("Saklanan keseler geri geldi."); }],
  [_t("Ocağı kışkırtan senin adamların."), _t("Padişah genç. Korkarsa bizi dinler."), g => { ocak(g, 8); return _t("Kışkırtıcılar o gece toplandı."); }],
  [_t("Mührü istiyorsun, gizleme."), _t("Bu mühür bana daha çok yakışır."), g => { nizam(g, 4); return _t("Divanda herkes yerini bildi."); }],
  [_t("Köylünün ambarını satmışsın!"), _t("Kıtlık başkasının derdi."), g => { fx.unrest(g, -0.04); adl(g, "reaya", 5); return _t("Buğday köylere döndü."); }],
];
function kafes(g) {
  const P = karistir(alivePashas(g)).slice(0, 2); if (P.length < 2) return null; const [a, b] = P, S = sec(SIR);
  return {
    bg: "divan", film: "kafes", soz: S, t: _t("Kafesin ardında"), who: [a, b], adv: [[a, S[0]], [b, S[1]]], x: _t("Seni görmüyorlar. Ne yapacaksın?"),
    ch: [
      { t: _t("Kafesi aç!"), main: true, film: "kafesac", fx: g => { fx.sad(g, a, 4); fx.sad(g, b, -16); nizam(g, 2); return S[2](g); } },
      { t: _t("Gizli hatt-ı hümayun yaz"), film: "hat", chance: 0.75, fx: (g, ok) => { if (ok) { fx.sad(g, a, 8); fx.sad(g, b, -4); return S[2](g); } if (g.court.sadr) fx.sad(g, g.court.sadr, -8); return _t("Emir sadrazamın eline geçti. Gücendi."); } },
      { t: _t("Sus ve aklında tut"), fx: g => { const T = g.court.traits; if (T) T.gozlem = clamp((T.gozlem || 10) + 2, 0, 100); fx.sad(g, b, 5); return _t("Artık kimin ne olduğunu biliyorsun."); } },
    ],
  };
}

export function torenMonth(g, R) {
  const C = g.court; if (!C || !C.sehzade) return; const m = monthIdx(g), rm = reignMonths(g), T = C.toren || (C.toren = { son: m - 6, kilic: rm > 12 ? 1 : 0, sunnet: 0, sefer: 0 });
  const ver = s => { if (!s) return false; T.son = m; R.events.push({ court: s }); return true; };
  const S = C.pad && C.pad.sefer; if (S && T.sefer !== S.start && m - S.start <= 2) { T.sefer = S.start; if (m - (T.seferSon || -99) >= 18) { T.seferSon = m; ver(seferCikis(g)); return; } }
  if (!T.kilic && rm >= 2) { T.kilic = 1; ver(kilic()); return; }
  if (m - T.son < 8 || C.dead) return;
  const cocuk = !T.sunnet && C.harem && C.harem.kids && C.harem.kids.some(k => k.alive && k.g === "e" && m - k.born >= 84);
  if (cocuk) { T.sunnet = 1; ver(sunnet()); return; }
  if (Math.random() < 0.24) { const L = [cuma, kafes, bayram].filter((_, i) => i !== T.ne), f = sec(L); if (ver(f(g))) T.ne = [cuma, kafes, bayram].indexOf(f); }
}

// ============================================================ ara sahneler
const PAD = { ...ME, rank: "padisah", robe: "#a8202e", trim: "#e8c27a", inner: "#f0e4c8", plume: true, beard: "#4a2a16", beardLen: 0.5 };
export const golge = (c, w, h) => { const v = c.createRadialGradient(w / 2, h * 0.5, h * 0.3, w / 2, h * 0.5, Math.max(w, h) * 0.75); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(12,4,2,.6)"); c.fillStyle = v; c.fillRect(0, 0, w, h); };
const yol = (c, w, h, y, a = "#c9ab7c", b = "#8d6a44") => { const g = c.createLinearGradient(0, y, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, y, w, h - y); c.fillStyle = "rgba(70,40,20,.18)"; for (let i = 0; i < 40; i++) { c.beginPath(); c.ellipse(rs(i) * w, y + (h - y) * rs(i + 50), 8 + rs(i + 9) * 12, 2.5, 0, 0, TAU); c.fill(); } };
const HALK = ["#5a6a4a", "#7a5232", "#3f5a72", "#84603a", "#6a3f4a", "#4a5a5e", "#8a6a3a"];
export function halk(c, x, y, s, i, t, o = {}) { person(c, x, y, s, { t: t + i * 1.7, seed: i * 2.3, act: "stand", robe: HALK[i % 7], sash: "#d8c08a", hat: i % 5 === 3 ? "yasmak" : i % 2 ? "sarik" : "takke", beard: i % 5 === 3 ? null : ["#2a1a10", "#8a8078", "#4a3018"][i % 3], dir: 1, ...o }); }
function yaprak(c, w, h, t, renk = ["#d8354a", "#f07a8a", "#ffd9a0"]) { for (let i = 0; i < 34; i++) { const u = (t * (0.09 + rs(i) * 0.08) + rs(i + 40)) % 1; c.save(); c.translate(((rs(i + 7) + u * 0.18) % 1) * w, u * h); c.rotate(t * 1.6 + i); c.fillStyle = renk[i % renk.length]; c.beginPath(); c.ellipse(0, 0, h * 0.011, h * 0.006, 0, 0, TAU); c.fill(); c.restore(); } }
function tug(c, x, y, s, t) { c.fillStyle = "#5a3218"; c.fillRect(x - s * 0.012, y - s, s * 0.024, s); c.fillStyle = "#e3b54a"; c.beginPath(); c.arc(x, y - s * 1.03, s * 0.045, 0, TAU); c.fill(); c.fillRect(x - s * 0.04, y - s * 0.97, s * 0.08, s * 0.03); c.strokeStyle = "#8a1c1c"; c.lineWidth = s * 0.02; c.lineCap = "round"; for (let q = -4; q <= 4; q++) { const e = Math.sin(t * 2 + q + x) * s * 0.03; c.beginPath(); c.moveTo(x + q * s * 0.008, y - s * 0.94); c.quadraticCurveTo(x + q * s * 0.03 + e, y - s * 0.75, x + q * s * 0.022 + e * 1.8, y - s * 0.55 - Math.abs(q) * s * 0.02); c.stroke(); } }
const alay = (c, w, h, t, x) => { const s = Math.min(h * 0.44, w * 0.42); for (const [d, r] of [[1.05, "#7a1f2b"], [1.42, "#2a4a7a"]]) person(c, x + s * d, h * 0.9, s * 0.74, { t, act: "walk", amp: 0.55, dir: 1, robe: r, hat: "bork", sash: "#c9a24a", seed: d, mustache: true, beard: "#2a1a10", beardLen: 0.1 }); gallopHorse(c, x, h * 0.9, s, t * 0.62, { k: 1, speed: 6, coat: "#ece6da", mane: "#a39a8a", tack: { eyer: { col: "#7a1f2b", trim: "#E8C27A" }, yular: { col: "#5a2a1a", metal: "#c9a24a" } }, rider: PAD }); };
function kilicCiz(c, x, y, s, a) { c.save(); c.translate(x, y); c.rotate(a); c.lineCap = "round"; c.strokeStyle = "#e9eef3"; c.lineWidth = s * 0.05; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(s * 0.55, -s * 0.04, s, -s * 0.24); c.stroke(); c.strokeStyle = "#8fa0ae"; c.lineWidth = s * 0.014; c.beginPath(); c.moveTo(0, s * 0.012); c.quadraticCurveTo(s * 0.55, -s * 0.025, s * 0.98, -s * 0.225); c.stroke(); c.strokeStyle = "#e3b54a"; c.lineWidth = s * 0.045; c.beginPath(); c.moveTo(0, -s * 0.09); c.lineTo(0, s * 0.09); c.stroke(); c.strokeStyle = "#5a2a18"; c.lineWidth = s * 0.055; c.beginPath(); c.moveTo(-s * 0.03, 0); c.lineTo(-s * 0.2, s * 0.03); c.stroke(); c.restore(); }
// ahşap kafes: ac 0..1 iki yana açılır
function kafesCiz(c, w, h, t, ac) {
  const a = Math.max(w * 0.075, h * 0.12);
  for (const d of [0, 1]) {
    c.save(); c.translate((d ? 1 : -1) * ac * w * 0.46, 0); c.beginPath(); c.rect(d ? w / 2 : 0, 0, w / 2, h); c.clip();
    c.lineWidth = a * 0.13; for (const [ren, ko] of [["#1d0d06", a * 0.05], ["#6a4020", 0], ["rgba(240,190,110,.35)", -a * 0.05]]) { c.strokeStyle = ren; if (ko < 0) c.lineWidth = a * 0.03; c.beginPath(); for (let x = -h - a; x < w + h; x += a) { c.moveTo(x + ko, 0); c.lineTo(x + h + ko, h); c.moveTo(x + ko, h); c.lineTo(x + h + ko, 0); } c.stroke(); }
    c.fillStyle = "#c9973c"; for (let y = 0, r = 0; y < h + a; y += a / 2, r++) for (let x = (r % 2) * a / 2 + ((h / 2) % a) - a; x < w + a; x += a) { c.beginPath(); c.arc(x, y, a * 0.05, 0, TAU); c.fill(); }
    c.fillStyle = "#4a2812"; c.fillRect(d ? w / 2 : w / 2 - a * 0.22, 0, a * 0.22, h); c.restore();
  }
}
function pasalar(c, w, h, t, s, L, konus, sas) {
  const z = Math.min(h * 0.72, w * 0.5);
  [[0.31, 1], [0.69, -1]].forEach(([x, d], i) => drawTalker(c, w * x, h * 1.0, z, "sen", { t: t + i * 2, seed: i * 3 + 1, look: PASHA_LOOK(L[i]), dir: d, talk: konus === i ? 0.5 + 0.5 * Math.sin(t * 9) : 0, expr: sas ? "saskin" : i ? "endiseli" : "ofkeli" }));
}
const FILM = {
  kilic: () => [
    { len: 5.6, yazi: [[0.4, _t("Alay Eyüp'e yürüyor.")]], ses: [[0.1, "kalabalik"], [1.2, "davul"], [3, "davul"]],
      ciz(c, w, h, t) { sehirSahne(c, w, h * 0.96, t, ["cami", "kemer", "medrese"]); yol(c, w, h, h * 0.74); for (let i = 0; i < 9; i++) halk(c, w * (0.04 + i * 0.115), h * 0.79, h * 0.27, i, t, { dir: i % 2 ? 1 : -1, armTo: (Math.sin(t * 2 + i) > 0.2) ? [0.12, -1.02] : undefined }); alay(c, w, h, t, w * (-0.12 + t * 0.12)); yaprak(c, w, h, t); golge(c, w, h); } },
    { len: 4.8, yazi: [[0.3, _t("Osman Gazi'nin kılıcı.")]], ses: [[1.6, "clang"], [2.4, "chime"]],
      ciz(c, w, h, t) { const g = c.createRadialGradient(w / 2, h * 0.35, 0, w / 2, h * 0.4, w * 0.6); g.addColorStop(0, "#c98a3a"); g.addColorStop(0.5, "#5a2a18"); g.addColorStop(1, "#160806"); c.fillStyle = g; c.fillRect(0, 0, w, h);
        c.save(); c.translate(w / 2, h * 0.4); c.globalAlpha = 0.16; for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.fillStyle = "#ffe2a0"; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, -w * 0.05 - Math.sin(t + i) * 8); c.lineTo(w, w * 0.05); c.fill(); } c.restore();
        const z = Math.min(h * 0.74, w * 0.48), k = yumusak(k01((t - 0.5) / 1.5)); drawTalker(c, w * 0.24, h, z, "sen", { t, look: PASHA_LOOK("dervis"), dir: 1, expr: "sakin" }); drawTalker(c, w * 0.76, h, z * 1.05, "sen", { t: t + 1, look: PASHA_LOOK("sultan"), dir: -1, expr: "gururlu" });
        const s = Math.min(w * 0.3, h * 0.5), X = w * (0.36 + 0.12 * k), Y = h * (0.62 - 0.16 * k); kilicCiz(c, X, Y, s, -0.5 - 0.35 * k); const p = (t - 1.7) / 0.9; if (p > 0 && p < 1) { c.save(); c.translate(X, Y); c.rotate(-0.85); c.globalCompositeOperation = "screen"; const gx = s * p, pr = c.createRadialGradient(gx, -s * 0.08, 0, gx, -s * 0.08, s * 0.3); pr.addColorStop(0, "rgba(255,255,230,.95)"); pr.addColorStop(1, "rgba(255,220,140,0)"); c.fillStyle = pr; c.fillRect(-s, -s, s * 3, s * 2); c.restore(); } } }],
  cuma: () => [
    { len: 6, yazi: [[0.4, _t("Halk kâğıtlarını uzatıyor.")]], ses: [[0.1, "kalabalik"], [1.5, "nal"], [3.4, "nal"]],
      ciz(c, w, h, t) { sehirSahne(c, w, h * 1.02, t, ["cami"]); c.save(); c.translate(w * 0.72, h * 0.77); YAPI.cami(c, Math.min(w * 0.55, h * 0.85), t); c.restore(); yol(c, w, h, h * 0.76); alay(c, w, h * 0.97, t, w * (-0.1 + t * 0.1));
        for (let i = 0; i < 6; i++) { const x = w * (0.09 + i * 0.165), s = h * 0.36, u = 0.5 + 0.5 * Math.sin(t * 2.4 + i * 1.3); halk(c, x, h * 1.02, s, i + 3, t, { armTo: [0.24, -0.86 - u * 0.1] }); c.save(); c.translate(x + s * 0.25, h * 1.02 - s * (0.9 + u * 0.1)); c.rotate(-0.3 + u * 0.2); c.fillStyle = "#f6ecd2"; c.fillRect(-s * 0.05, -s * 0.09, s * 0.1, s * 0.13); c.fillStyle = "#b8302c"; c.beginPath(); c.arc(0, s * 0.02, s * 0.014, 0, TAU); c.fill(); c.restore(); } golge(c, w, h); } }],
  sefer: () => [
    { len: 5.6, yazi: [[0.4, _t("Ordu yola çıkıyor.")]], ses: [[0.1, "davul"], [1, "davul"], [1.9, "davul"], [2.8, "nareke"], [3.8, "davul"]],
      ciz(c, w, h, t) { sehirSahne(c, w, h * 0.94, t, ["cami", "kisla", "kule"]); yol(c, w, h, h * 0.72, "#b89a6a", "#6e5034"); for (let i = 0; i < 4; i++) { const k = cik((t - 0.2 - i * 0.3) / 0.7); if (k > 0) { c.save(); c.translate(w * (0.14 + i * 0.24), h * 0.8); c.rotate((1 - k) * -1.3); tug(c, 0, 0, h * 0.6, t); c.restore(); } }
        for (const [n, y, s, v] of [[9, 0.86, 0.3, 0.05], [7, 0.98, 0.38, 0.075]]) for (let i = 0; i < n; i++) { const x = (((i + 0.5) / n + t * v) % 1.12 - 0.06) * w; person(c, x, h * y, h * s, { t: t + i * 0.02, seed: i, act: "walk", amp: 0.7, dir: 1, robe: ["#2a4a7a", "#7a1f2b", "#2f5a3a"][i % 3], hat: "bork", sash: "#c9a24a", beard: "#2a1a10", beardLen: 0.1 }); const m = x + h * s * 0.13; c.fillStyle = "#4a3018"; c.fillRect(m, h * (y - s * 1.35), 2.5, h * s * 1.1); c.fillStyle = "#dfe4ea"; c.beginPath(); c.moveTo(m - 3, h * (y - s * 1.35)); c.lineTo(m + 1.2, h * (y - s * 1.47)); c.lineTo(m + 5, h * (y - s * 1.35)); c.fill(); } golge(c, w, h); } }],
  bayram: (g, s) => [
    { len: 5.4, yazi: [[0.4, _t("Bayram sabahı.")]], ses: [[0.2, "chime"], [2, "alkis"]],
      ciz(c, w, h, t) { const S = Math.min(h / 560, Math.max(w / 820, h / 760)); const v = { s: S, ox: w / 2 - 500 * S, oy: h - 700 * S }; tahtCiz(c, w, h, t, g, v); c.save(); c.translate(v.ox, v.oy); c.scale(S, S); s.who.forEach((id, i) => { const L = PASHA_LOOK(id), x = Math.min(330 + i * 170, 60 + (t - i * 0.5) * 230), dur = x >= 330 + i * 170; person(c, x, 655, 205, { robe: L.robe, inner: L.inner, skin: L.skin, beard: L.beard, beardLen: L.beardLen, sash: L.trim, hat: "kavuk", t: t + i, seed: i, dir: 1, act: dur ? (t > 3 + i * 0.3 ? "bend" : "stand") : "walk" }); }); c.restore(); yaprak(c, w, h, t); } }],
  sunnet: () => [
    { len: 6.4, yazi: [[0.4, _t("At Meydanı'nda şenlik.")]], ses: [[0.1, "kalabalik"], [1, "gok"], [2.2, "gok"], [3.4, "gok"], [4, "alkis"]],
      ciz(c, w, h, t) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#0d1230"); g.addColorStop(0.7, "#3a2348"); g.addColorStop(1, "#5a3020"); c.fillStyle = g; c.fillRect(0, 0, w, h);
        for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,240,210,${0.3 + 0.5 * Math.abs(Math.sin(t + i))})`; c.fillRect(rs(i) * w, rs(i + 70) * h * 0.5, 1.6, 1.6); }
        c.save(); c.translate(w * 0.3, h * 0.78); c.globalAlpha = 0.75; YAPI.cami(c, h * 0.7, t); c.restore(); c.fillStyle = "#a8785a"; c.beginPath(); c.moveTo(w * 0.7 - h * 0.035, h * 0.78); c.lineTo(w * 0.7 - h * 0.024, h * 0.26); c.lineTo(w * 0.7, h * 0.22); c.lineTo(w * 0.7 + h * 0.024, h * 0.26); c.lineTo(w * 0.7 + h * 0.035, h * 0.78); c.fill();
        c.save(); c.globalCompositeOperation = "screen"; for (let f = 0; f < 6; f++) { const u = t * 0.62 - f * 0.42; if (u < 0) continue; const q = u % 2.4, n = f + Math.floor(u / 2.4) * 6, X = w * (0.12 + rs(n) * 0.76), Y = h * (0.13 + rs(n + 5) * 0.2), ren = ["255,190,90", "240,90,110", "120,220,190", "150,170,255"][n % 4]; if (q < 0.4) { c.strokeStyle = `rgba(${ren},.8)`; c.lineWidth = 2; const y0 = h * 0.75 + (Y - h * 0.75) * q / 0.4; c.beginPath(); c.moveTo(X, y0); c.lineTo(X, y0 + h * 0.06); c.stroke(); } else { const e = (q - 0.4) / 1.3; if (e < 1) for (let i = 0; i < 30; i++) { const a = i / 30 * TAU, r = h * 0.2 * cik(e) * (0.6 + rs(i + n) * 0.4); c.fillStyle = `rgba(${ren},${1 - e})`; c.beginPath(); c.arc(X + Math.cos(a) * r, Y + Math.sin(a) * r + h * 0.09 * e * e, h * 0.006, 0, TAU); c.fill(); } } } c.restore();
        yol(c, w, h, h * 0.78, "#6a4a36", "#2e1c16"); const ip = h * 0.52; c.strokeStyle = "#d8c08a"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, ip); c.quadraticCurveTo(w / 2, ip + h * 0.05, w, ip); c.stroke(); const cx = w * (0.15 + t * 0.1), k = cx / w, cy = ip + h * 0.1 * k * (1 - k); person(c, cx, cy, h * 0.24, { t, act: "walk", amp: 0.5, dir: 1, robe: "#c2303a", sash: "#ffd36a", hat: "takke", beard: null, seed: 2 }); c.strokeStyle = "#e8d2a0"; c.lineWidth = 3; c.beginPath(); c.moveTo(cx - h * 0.2, cy - h * 0.13 + Math.sin(t * 3) * 5); c.lineTo(cx + h * 0.2, cy - h * 0.13 - Math.sin(t * 3) * 5); c.stroke();
        for (let i = 0; i < 8; i++) halk(c, w * (0.05 + i * 0.13), h * 0.98, h * 0.32, i, t, { dir: i % 2 ? 1 : -1, armTo: Math.sin(t * 3 + i * 2) > 0 ? [0.1, -1.02] : undefined }); golge(c, w, h); } }],
  kafes: (g, s) => [
    { len: 6.4, yazi: [[0.5, s.soz[0], whoName(g, s.who[0])], [3.2, s.soz[1], whoName(g, s.who[1])]], ses: [[0.1, "nefes"], [2.8, "kalp"], [4.6, "kalp"]],
      ciz(c, w, h, t) { c.save(); const z = 1.05 + t * 0.012; c.translate(w / 2, h / 2); c.scale(z, z); c.translate(-w / 2, -h / 2); divanBg(c, w, h, t); pasalar(c, w, h, t, s, s.who, t < 3 ? 0 : 1); c.restore(); c.fillStyle = "rgba(20,8,4,.16)"; c.fillRect(0, 0, w, h); c.globalAlpha = 0.62; kafesCiz(c, w, h, t, 0); c.globalAlpha = 1; const v = c.createRadialGradient(w / 2, h * 0.45, h * 0.12, w / 2, h * 0.45, w * 0.6); v.addColorStop(0, "rgba(255,210,130,.12)"); v.addColorStop(1, "rgba(6,2,2,.72)"); c.fillStyle = v; c.fillRect(0, 0, w, h); } }],
  kafesac: (g, s) => [
    { len: 3, yazi: [[0.9, _t("Hepsini duydum.")]], ses: [[0.2, "kapi"], [0.5, "stone"]],
      ciz(c, w, h, t) { const k = yumusak(k01((t - 0.2) / 0.7)); divanBg(c, w, h, k > 0.4 ? 0.4 : t); pasalar(c, w, h, k > 0.4 ? 0.6 : t, s, s.who, -1, k > 0.4); c.fillStyle = `rgba(255,226,160,${0.45 * Math.sin(Math.PI * k01((t - 0.3) / 1.2))})`; c.fillRect(0, 0, w, h); kafesCiz(c, w, h, t, k); golge(c, w, h); } }],
  hat: () => [
    { len: 4.2, yazi: [[0.4, _t("Kimse bilmeyecek.")]], ses: [[0.3, "kalem"], [1.6, "kalem"], [3, "stone"]],
      ciz(c, w, h, t) { c.fillStyle = "#2a140c"; c.fillRect(0, 0, w, h); const W = Math.min(w * 0.62, h * 1.1), H = Math.min(h * 0.7, W * 0.6), x = w / 2 - W / 2, y = h * 0.44 - H / 2; c.save(); c.translate(w / 2, h * 0.44); c.rotate(-0.03); c.translate(-w / 2, -h * 0.44); c.fillStyle = "rgba(0,0,0,.4)"; c.fillRect(x + 8, y + 10, W, H); c.fillStyle = "#ead6a6"; c.fillRect(x, y, W, H); c.strokeStyle = "#b8923a"; c.lineWidth = 3; c.strokeRect(x + 9, y + 9, W - 18, H - 18);
        const ilk = k01(t / 2.8) * 5; let ux = x + W, uy = y; c.strokeStyle = "#2a1610"; c.lineWidth = Math.max(2, H * 0.014); c.lineCap = "round"; for (let r = 0; r < 5; r++) { const k = k01(ilk - r); if (k <= 0) break; const yy = y + H * (0.22 + r * 0.14); c.beginPath(); for (let q = 0; q <= 60 * k; q++) { const px = x + W * (0.9 - q / 60 * 0.78), py = yy + Math.sin(q * 0.9 + r * 2) * H * 0.022 + Math.sin(q * 0.37 + r) * H * 0.025; q ? c.lineTo(px, py) : c.moveTo(px, py); ux = px; uy = py; } c.stroke(); }
        if (t < 2.9) { c.strokeStyle = "#7a5228"; c.lineWidth = H * 0.03; c.beginPath(); c.moveTo(ux + 3, uy - 5); c.lineTo(ux + H * 0.35, uy - H * 0.42); c.stroke(); } const m = k01((t - 2.95) / 0.22); if (m > 0) { const r = H * 0.13 * (2 - m); c.globalAlpha = m; c.fillStyle = "#a51d2c"; c.beginPath(); for (let i = 0; i <= 30; i++) { const a = i / 30 * TAU; c.lineTo(x + W * 0.2 + Math.cos(a) * r * (1 + 0.06 * Math.sin(a * 7)), y + H * 0.8 + Math.sin(a) * r * (1 + 0.06 * Math.sin(a * 7))); } c.fill(); c.strokeStyle = "#f0cc74"; c.lineWidth = 2.5; c.beginPath(); c.arc(x + W * 0.2, y + H * 0.8, r * 0.7, 0, TAU); c.stroke(); } c.restore();
        const v = c.createRadialGradient(w * 0.75, h * 0.2, 0, w * 0.6, h * 0.35, w * 0.7); v.addColorStop(0, `rgba(255,190,90,${0.24 + 0.05 * Math.sin(t * 9)})`); v.addColorStop(1, "rgba(8,2,2,.6)"); c.fillStyle = v; c.fillRect(0, 0, w, h); } }],
  // tebdil-i kıyafet: mum ışığında kaftan değişir, sonra fenerle gece sokağı
  tebdil: () => [
    { len: 3.4, yazi: [[0.3, _t("Bu gece padişah değilsin.")]], ses: [[0.2, "nefes"], [1.3, "page"]],
      ciz(c, w, h, t) { const z = Math.min(h * 0.92, w * 0.8), k = yumusak(k01((t - 1.1) / 0.9)), L = PASHA_LOOK("sultan"), S = { ...L, fur: null, plume: false, hat: "sarik", top: "#cbb891", robe: "#5d5140", trim: "#7a6a4e", inner: "#b8a988" };
        c.fillStyle = "#150a08"; c.fillRect(0, 0, w, h); const f = 0.5 + 0.06 * Math.sin(t * 11) * Math.sin(t * 7), g = c.createRadialGradient(w * 0.26, h * 0.6, 0, w * 0.4, h * 0.6, w * 0.7); g.addColorStop(0, `rgba(255,176,84,${f})`); g.addColorStop(1, "rgba(60,20,10,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h);
        const X = w / 2 - z * 0.6 + z * 1.2 * k; for (const [q, l] of [[0, L], [1, S]]) { c.save(); c.beginPath(); if (q) c.rect(0, 0, X, h); else c.rect(X, 0, w - X, h); c.clip(); drawTalker(c, w / 2, h, z, "sen", { t, look: l, expr: "sakin" }); c.restore(); }
        if (k > 0 && k < 1) { c.fillStyle = "#4b4032"; c.beginPath(); c.moveTo(X - z * 0.13, 0); for (let i = 0; i <= 10; i++) c.lineTo(X + Math.sin(i * 1.1 + t * 9) * z * 0.05, h * i / 10); c.lineTo(X - z * 0.2, h); c.fill(); }
        const mx = w * 0.14, my = h * 0.8; c.fillStyle = "#e9dcc0"; c.fillRect(mx - h * 0.018, my, h * 0.036, h * 0.2); c.fillStyle = "#ffd98a"; c.beginPath(); c.ellipse(mx + Math.sin(t * 8) * 2, my - h * 0.035, h * 0.013, h * 0.036, 0, 0, TAU); c.fill(); golge(c, w, h); } },
    { len: 5, yazi: [[0.4, _t("Seni kimse tanımıyor.")]], ses: [[0.1, "kapi"], [1.4, "nefes"]],
      ciz(c, w, h, t) { sehirSahne(c, w, h * 0.98, t, ["cami", "medrese", "kemer"], { kis: true }); yol(c, w, h, h * 0.76); c.save(); c.globalCompositeOperation = "multiply"; c.fillStyle = "#26305e"; c.fillRect(0, 0, w, h); c.restore();
        for (let i = 0; i < 46; i++) { c.fillStyle = `rgba(255,246,214,${0.35 + 0.35 * Math.sin(t * 2 + i)})`; c.fillRect(rs(i) * w, rs(i + 60) * h * 0.34, 2, 2); }
        const s = Math.min(h * 0.44, w * 0.5), x = w * (0.16 + t * 0.1), y = h * 0.92; halk(c, w * 0.8, h * 0.84, s * 0.8, 3, t, { dir: -1, robe: "#2c2a3a" }); halk(c, w * 0.92, h * 0.85, s * 0.82, 4, t, { dir: -1, robe: "#33283a" });
        person(c, x - s * 0.5, y, s * 0.96, { t: t + 1, act: "walk", amp: 0.6, dir: 1, robe: "#3a3a2c", hat: "takke", mustache: true, beard: "#2a1a10", beardLen: 0.1, seed: 5 }); person(c, x, y, s, { t, act: "walk", amp: 0.6, dir: 1, robe: "#5d5140", inner: "#b8a988", hat: "sarik", beard: "#4a2a16", beardLen: 0.4, mustache: true, seed: 2, armTo: [0.3, -0.52] });
        const fx0 = x + s * 0.275, fy = y - s * 0.4 + Math.sin(t * 5) * s * 0.012; c.save(); c.globalCompositeOperation = "screen"; const g = c.createRadialGradient(fx0, fy, 0, fx0, fy, s * 1.5); g.addColorStop(0, "rgba(255,196,96,.95)"); g.addColorStop(0.25, "rgba(255,150,60,.42)"); g.addColorStop(1, "rgba(255,120,40,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); c.restore(); c.fillStyle = "#3a2414"; c.fillRect(fx0 - s * 0.035, fy - s * 0.075, s * 0.07, s * 0.02); c.fillStyle = "#ffe6a4"; c.fillRect(fx0 - s * 0.028, fy - s * 0.055, s * 0.056, s * 0.09); c.fillStyle = "#3a2414"; c.fillRect(fx0 - s * 0.035, fy + s * 0.035, s * 0.07, s * 0.018); golge(c, w, h); } }],
};
Object.assign(FILM, FILM2);
export const filmVar = id => !!FILM[id];
export const filmOynat = (id, g, s) => FILM[id] ? oynat(FILM[id](g, s)) : Promise.resolve();
export const TOREN_TEST = { kilic, cuma, seferCikis, bayram, sunnet, kafes, FILM };
