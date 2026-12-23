// Duyuru pencerelerinin resimleri: okul vakti, akşam sofrası, at koşusu.
// Duyuruda gördüğün yer, gidince göreceğin yerin kendisidir (aynı çizim); minderin boş, seni bekler.
import { mod } from "./state.js";
import { fatherAway } from "./sim.js";
import { CHAR } from "./config.js";
import { ART } from "./callout.js";
import { drawFlat, YERIN, sky, hills } from "./flat.js";
import { gallopHorse } from "./anim.js";
import { rail, crowd } from "./race.js";
import { ufuk } from "./ufuk.js";

const yer = (id, kare, kim) => (c, w, h, t) => { YERIN.bos = true; try { drawFlat(c, w, h, mod(), id, { ...kare, ...kim(), t }); } finally { YERIN.bos = false; } };
ART.ders = yer("ders", { zoom: 1.42, fx: 0.76, fy: 0.97 }, () => ({ hoca: CHAR.hoca.look || true }));
ART.sofra = yer("sofra", { zoom: 1.24, fx: 0.5, fy: 0.97 }, () => ({ anne: CHAR.anne.look, baba: fatherAway() ? null : CHAR.baba.look }));

// At koşusu: Porsuk çayırında dört binici; çadırlar, seyirciler ve şehir arkadan akar
const ATLAR = [["#2a1a12", "#120c08", "#7a1424"], ["#7a4a2a", "#2a1a10", "#24406e"], ["#d9d2c4", "#a89a84", "#2f6b55"], ["#5a3a24", "#1a1008", "#b8862a"]];
ART.race = (c, w, h, t) => {
  const x0 = t * 9, px = 14;
  sky(c, mod(), 0, 0, w, h * 0.5, t); hills(c, "#9aaab2", 0, h * 0.4, w, h * 0.06, 1, t * 5); ufuk(c, w, h * 0.94, t * 9);
  c.fillStyle = "#a7b46a"; c.fillRect(0, h * 0.53, w, h * 0.5); c.fillStyle = "#cdb489"; c.fillRect(0, h * 0.6, w, h * 0.34);
  c.fillStyle = "rgba(120,90,50,.16)"; for (let i = 0; i < 4; i++) c.fillRect(0, h * (0.68 + i * 0.075), w, 2);
  for (const [k, col] of [[0, "#7a1f2b"], [1, "#24406e"]]) crowd(c, ((k * 460 + 330 - t * 46) % 920 + 920) % 920 - 140, h * 0.59, px, t, col);
  rail(c, w, h * 0.605, px, x0 * 0.36, 0.75);
  ATLAR.forEach(([coat, mane, robe], i) => {
    const s = 92 + i * 11, x = w * [0.66, 0.42, 0.8, 0.27][i] + Math.sin(t * 0.9 + i * 1.9) * 26, y = h * (0.66 + i * 0.075), ph = t * 1.05 + i * 0.7;
    for (let k = 0; k < 5; k++) { const q = (t * 1.6 + k / 5 + i * 0.2) % 1; c.fillStyle = `rgba(210,186,140,${0.4 * (1 - q)})`; c.beginPath(); c.ellipse(x - s * (0.4 + q * 0.7), y + s * 0.16 - q * 8, s * 0.09 * (1 + q), s * 0.04 * (1 + q), 0, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = "rgba(0,0,0,.18)"; c.beginPath(); c.ellipse(x, y + s * 0.19, s * 0.5, s * 0.05, 0, 0, Math.PI * 2); c.fill();
    gallopHorse(c, x, y, s, ph, { coat, mane, rider: { robe, head: i % 2 ? "sipahi" : undefined, trim: "#e3c06a" } });
  });
  rail(c, w, h * 0.985, px, x0, 1);
};
