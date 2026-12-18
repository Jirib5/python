// Yer sesleri: haritada bir yere dokununca her yerin kendi küçük sesi; içeri girerken kapı sesi.
// Ev ve oda kapısı tahta kapı, selamlık ve divan büyük çift kanatlı kapı, ahır sürgülü ahşap kapı, mahzen kapak.
import { tone, audioCore, settings } from "./audio.js";

const jit = (v, k = 0.06) => v * (1 + (Math.random() * 2 - 1) * k);
let nb = null;
function noise(ac) {
  if (nb) return nb;
  const len = ac.sampleRate, b = ac.createBuffer(1, len, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return (nb = b);
}
// süzgeçten geçmiş kısa gürültü: sürtünme, tahta vuruşu, yaprak hışırtısı
function hiss(dur, freq, { q = 1, vol = 0.1, when = 0, type = "bandpass", slide = 0 } = {}) {
  const C = audioCore(); if (!C || !settings.sound) return;
  const { ac, master } = C, t = ac.currentTime + when;
  const src = ac.createBufferSource(); src.buffer = noise(ac); src.loop = true;
  const f = ac.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
  if (slide) f.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
  const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.02, dur / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f); f.connect(g); g.connect(master); src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
}
// menteşe gıcırtısı: titreyen, süzülmüş testere dişi
function creak(dur, f0, { vol = 0.03, when = 0, slide = 0.8, wob = 9 } = {}) {
  const C = audioCore(); if (!C || !settings.sound) return;
  const { ac, master } = C, t = ac.currentTime + when;
  const o = ac.createOscillator(), l = ac.createOscillator(), lg = ac.createGain(), f = ac.createBiquadFilter(), g = ac.createGain();
  o.type = "sawtooth"; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * slide, t + dur);
  l.frequency.value = wob; lg.gain.value = f0 * 0.12; l.connect(lg); lg.connect(o.frequency);
  f.type = "bandpass"; f.frequency.value = f0 * 4; f.Q.value = 3;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.2); g.gain.linearRampToValueAtTime(vol * 0.7, t + dur * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(f); f.connect(g); g.connect(master); o.start(t); l.start(t); o.stop(t + dur + 0.05); l.stop(t + dur + 0.05);
}
const knock = (w = 0, f = 180, v = 0.12) => { tone(jit(f), 0.09, "sine", v, w, 0.6); hiss(0.05, jit(f * 5), { q: 2, vol: v * 0.5, when: w }); };

// ---------- içeri girerken
const DOOR = {
  door() {   // tahta oda kapısı: mandal, kısa gıcırtı, kapanış
    tone(jit(1900), 0.025, "square", 0.025); hiss(0.04, 3000, { vol: 0.05 });
    creak(0.42, jit(300), { when: 0.06, vol: 0.022, slide: 1.25 });
    knock(0.52, 130, 0.13);
  },
  bigdoor() {   // büyük çift kanatlı kapı: demir halka, uzun ağır gıcırtı, gürleyen kapanış ve yankı
    tone(jit(880), 0.18, "triangle", 0.05); tone(jit(1320), 0.12, "triangle", 0.03, 0.02); hiss(0.06, 2600, { vol: 0.06 });
    creak(1.1, jit(150), { when: 0.15, vol: 0.03, slide: 0.7, wob: 6 });
    creak(0.9, jit(190), { when: 0.35, vol: 0.018, slide: 1.2, wob: 7 });
    for (const [w, v] of [[1.25, 0.24], [1.55, 0.08], [1.85, 0.035]]) { tone(58, 0.9, "sine", v, w, 0.7); hiss(0.5, 220, { type: "lowpass", vol: v * 0.6, when: w }); }
  },
  ahir() {   // sürgülü ahır kapısı, saman, burnundan soluyan at
    hiss(0.55, 700, { q: 0.8, vol: 0.07, slide: 0.6 }); knock(0.58, 150, 0.12);
    hiss(0.35, 500, { q: 1.5, vol: 0.06, when: 0.85, slide: 0.5 });
    for (let i = 0; i < 3; i++) hiss(0.04, 4000, { vol: 0.02, when: 1.2 + i * 0.07, type: "highpass" });
  },
  mahzen() {   // ağır kapak, taş merdivende yankı
    creak(0.5, 120, { vol: 0.025, slide: 0.8 }); knock(0.55, 90, 0.18); knock(0.8, 90, 0.05); knock(1.05, 90, 0.02);
  },
  hamam() {   // ahşap kapı, içeride damlalar
    DOOR.door(); tone(jit(1500), 0.12, "sine", 0.05, 0.8, 0.45); tone(jit(1200), 0.14, "sine", 0.04, 1.15, 0.45);
  },
  hazine() {   // demir kapı: kilit dili, ağır demir
    tone(jit(420), 0.08, "square", 0.04); tone(jit(2100), 0.06, "triangle", 0.03, 0.1);
    creak(0.7, 95, { when: 0.2, vol: 0.03, slide: 0.85 }); tone(1100, 0.6, "triangle", 0.03, 0.95, 0.9); knock(0.95, 110, 0.15);
  },
  bahce() { for (let i = 0; i < 4; i++) hiss(0.12, jit(5200, 0.2), { type: "highpass", vol: 0.025, when: i * 0.09 }); tone(jit(2900), 0.09, "sine", 0.03, 0.45, 1.3); tone(jit(3300), 0.08, "sine", 0.025, 0.58, 1.25); },
  talim() { for (let i = 0; i < 3; i++) hiss(0.08, jit(1800, 0.15), { q: 0.7, vol: 0.06, when: i * 0.22 }); },
  avlu() { for (let i = 0; i < 3; i++) { tone(jit(200), 0.07, "triangle", 0.08, i * 0.25, 0.9); hiss(0.04, 2400, { vol: 0.025, when: i * 0.25 }); } },
  sehir() { DOOR.bigdoor(); for (let i = 0; i < 6; i++) tone(jit(170 + i * 12), 0.3, "triangle", 0.012, 1.5 + i * 0.15, 1.05); },
};
const ENTER = { oda: "door", ders: "door", kutuphane: "door", anne: "door", yemek: "door", mutfak: "door", sifahane: "door", gozlemevi: "door",
  baba: "bigdoor", karagoz: "door", hamam: "hamam", ahir: "ahir", mahzen: "mahzen", hazine: "hazine", bahce: "bahce", talim: "talim", avlu: "avlu", sehir: "sehir" };
// sahne açılırken: kapısı olan yerde kapı sesi döner (true), yoksa çağıran eski sayfa sesini çalar
export function enterSound(id) { const k = ENTER[id]; if (!k || !audioCore()) return false; DOOR[k](); return true; }
export const doorSound = k => { if (audioCore() && DOOR[k]) DOOR[k](); };

// ---------- haritada yer seçilince: her yerin kendine has kısa sesi
const PICK = {
  oda: () => { knock(0, 260, 0.09); knock(0.13, 240, 0.07); },                                                  // kapıya iki tık
  ders: () => { tone(jit(1760), 0.5, "sine", 0.05); tone(jit(2640), 0.35, "sine", 0.02, 0.005); },            // hocanın küçük zili
  kutuphane: () => { hiss(0.14, 2600, { q: 0.6, vol: 0.05, slide: 1.6 }); hiss(0.1, 1800, { q: 0.6, vol: 0.03, when: 0.12 }); },   // sayfa çevrilir
  anne: () => { tone(jit(660), 0.35, "sine", 0.05); tone(jit(990), 0.45, "sine", 0.035, 0.1); },              // yumuşak iki nota
  hamam: () => { tone(jit(1400), 0.14, "sine", 0.07, 0, 0.45); tone(jit(1100), 0.16, "sine", 0.04, 0.18, 0.5); },   // damla
  bahce: () => { tone(jit(2800), 0.08, "sine", 0.04, 0, 1.35); tone(jit(3200), 0.08, "sine", 0.035, 0.11, 1.3); },  // kuş
  baba: () => { tone(jit(110), 0.22, "sine", 0.16, 0, 0.6); tone(jit(110), 0.18, "sine", 0.09, 0.24, 0.6); },        // davul
  talim: () => { tone(jit(220), 0.12, "triangle", 0.05, 0, 3.5); hiss(0.08, 3000, { vol: 0.03, when: 0.04 }); },     // yay kirişi
  mutfak: () => { tone(jit(1250), 0.3, "triangle", 0.045); tone(jit(1870), 0.22, "triangle", 0.025, 0.01); },        // kepçe tencereye
  ahir: () => { tone(jit(240), 0.05, "sine", 0.1, 0, 0.7); tone(jit(200), 0.05, "sine", 0.08, 0.1, 0.7); tone(jit(230), 0.05, "sine", 0.06, 0.2, 0.7); },   // nal
  sifahane: () => { tone(jit(2400), 0.18, "sine", 0.035); tone(jit(3600), 0.14, "sine", 0.02, 0.06); },              // cam kavanoz
  avlu: () => { tone(jit(210), 0.09, "triangle", 0.09, 0, 0.9); tone(jit(1300), 0.03, "square", 0.015); },           // taş
};
export function pickSound(id) { const f = PICK[id]; if (!f || !audioCore()) return false; f(); return true; }

// sekmeler: her birinin kendi tıkı
const TAB = {
  saray: () => knock(0, 300, 0.07),
  bugun: () => { tone(jit(880), 0.12, "sine", 0.04); tone(jit(1320), 0.14, "sine", 0.025, 0.05); },
  gunluk: () => hiss(0.13, 2400, { q: 0.6, vol: 0.05, slide: 1.5 }),
  carsi: () => { tone(jit(1568), 0.1, "triangle", 0.035); tone(jit(2093), 0.12, "triangle", 0.025, 0.06); },
  aile: () => { tone(jit(523), 0.2, "sine", 0.05); tone(jit(659), 0.22, "sine", 0.03, 0.06); },
  ozellik: () => { tone(jit(392), 0.12, "triangle", 0.05, 0, 1.2); },
};
export function tabSound(id) { const f = TAB[id]; if (!f || !audioCore()) return false; f(); return true; }
