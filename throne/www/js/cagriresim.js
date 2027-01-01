// Duyuru pencerelerinin resimleri: okul vakti, akşam sofrası, at koşusu.
// Duyuruda gördüğün yer, gidince göreceğin yerin kendisidir (aynı çizim); minderin boş, seni bekler.
import { siradan } from "./atcins.js";
import { mod } from "./state.js";
import { fatherAway } from "./sim.js";
import { CHAR } from "./config.js";
import { ART } from "./callout.js";
import { drawFlat, YERIN, sky } from "./flat.js";
import { gallopHorse } from "./anim.js";
import { BINICI } from "./race.js";
import { ufuk, zemin, ipCek, seyirci, kenarda, aksamTon } from "./kosuart.js";

const yer = (id, kare, kim) => (c, w, h, t) => { YERIN.bos = true; try { drawFlat(c, w, h, mod(), id, { ...kare, ...kim(), t }); } finally { YERIN.bos = false; } };
ART.ders = yer("ders", { zoom: 1.42, fx: 0.76, fy: 0.97 }, () => ({ hoca: CHAR.hoca.look || true }));
ART.sofra = yer("sofra", { zoom: 1.5, fx: 0.5, fy: 0.9 }, () => ({ anne: CHAR.anne.look, baba: fatherAway() ? null : CHAR.baba.look }));

// At koşusu: Porsuk çayırında dört binici; otağlar, seyirciler ve şehir arkadan akar
const ATLAR = [[4, "#7a1424"], [3, "#24406e"], [2, "#2f6b55"], [1, "#b8862a"]];
ART.race = (c, w, h, t) => {
  const off = t * 250, b = 37, D = 1180, Y = [0, 1, 2, 3].map(i => h * (0.655 + i * 0.073)), S = i => 88 + i * 11;
  sky(c, mod(), 0, 0, w, h * 0.56, t); ufuk(c, w, h, off, "kosu", 0.475); zemin(c, w, h, off, { bas: 0.53, ust: 0.565, alt: 0.962, izler: Y.map((y, i) => y + S(i) * 0.2) });
  for (let k = Math.floor((off - w) / D) - 1; k * D < off + w * 1.4; k++) { const X = k * D + 330 - off; if (k % 2) kenarda(c, (k - 1) / 2 + 2, X, h * 0.55, b, t, w); else seyirci(c, X, h * 0.55, b, t, k % 4 ? "#24406e" : "#7a1f2b", { yon: -1, son: 1, w }); }
  ipCek(c, w, h * 0.566, off, 124, b, t);
  ATLAR.forEach(([no, robe], i) => {
    const s = S(i), x = w * [0.66, 0.42, 0.8, 0.27][i] + Math.sin(t * 0.9 + i * 1.9) * 26, y = Y[i], ph = t * 1.05 + i * 0.7;
    for (let k = 0; k < 5; k++) { const q = (t * 1.6 + k / 5 + i * 0.2) % 1; c.fillStyle = `rgba(210,186,140,${0.4 * (1 - q)})`; c.beginPath(); c.ellipse(x - s * (0.4 + q * 0.7), y + s * 0.16 - q * 8, s * 0.09 * (1 + q), s * 0.04 * (1 + q), 0, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = "rgba(40,24,10,.24)"; c.beginPath(); c.ellipse(x, y + s * 0.2, s * 0.5, s * 0.05, 0, 0, Math.PI * 2); c.fill();
    gallopHorse(c, x, y, s, ph, { ...siradan(no), rider: { ...BINICI[i], robe, head: i % 2 ? "sipahi" : undefined, trim: "#e3c06a" } });
  });
  aksamTon(c, w, h, mod());
};
