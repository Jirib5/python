// Ortam sesi: bulunulan yere, saate, mevsime ve havaya göre katmanlı arka plan.
// Sürekli "yatak" sesleri (su, rüzgâr, yağmur, ocak, kalabalık uğultusu) ve ara ara çalan
// küçük olaylar (kuş, cırcır böceği, baykuş, at, bakırcı çekici, deve çanı, güvercin…).
// Hepsi kodla üretilir; ses kapalıysa ana kazanç sıfır olduğundan hiçbiri duyulmaz.
import { audioCore, tone, settings } from "./audio.js";

let key = "", beds = [], timers = [], white = null, brown = null;

function buf(kind) {
  const { ac } = audioCore();
  if (kind === "white" && white) return white;
  if (kind === "brown" && brown) return brown;
  const len = ac.sampleRate * 2, b = ac.createBuffer(1, len, ac.sampleRate), d = b.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const r = Math.random() * 2 - 1;
    if (kind === "white") d[i] = r * 0.5; else { last = (last + 0.02 * r) / 1.02; d[i] = last * 3.5; }
  }
  return kind === "white" ? (white = b) : (brown = b);
}

// sürekli ses: gürültü → süzgeç → (yavaş dalgalanan) kazanç
function bed(noise, ftype, freq, q, vol, wobble = 0) {
  const { ac, master } = audioCore();
  const src = ac.createBufferSource(); src.buffer = buf(noise); src.loop = true;
  src.playbackRate.value = 0.9 + Math.random() * 0.2;
  const f = ac.createBiquadFilter(); f.type = ftype; f.frequency.value = freq; f.Q.value = q;
  const g = ac.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(vol, ac.currentTime, 0.8);
  src.connect(f); f.connect(g); g.connect(master); src.start();
  let lfo = null;
  if (wobble) {   // rüzgâr gibi kabarıp sönen sesler
    lfo = ac.createOscillator(); lfo.frequency.value = 0.07 + Math.random() * 0.06;
    const lg = ac.createGain(); lg.gain.value = vol * wobble; lfo.connect(lg); lg.connect(g.gain); lfo.start();
  }
  beds.push({ src, g, lfo });
}

// kısa gürültü patlaması: çıtırtı, damla, toynak, kesme sesi
function burst(dur, ftype, freq, vol, when = 0, noise = "white") {
  const core = audioCore(); if (!core || !settings.sound) return;
  const { ac, master } = core, t = ac.currentTime + when;
  const src = ac.createBufferSource(); src.buffer = buf(noise);
  const f = ac.createBiquadFilter(); f.type = ftype; f.frequency.value = freq; f.Q.value = 1.2;
  const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f); f.connect(g); g.connect(master); src.start(t, Math.random()); src.stop(t + dur + 0.05);
}

// ara ara çalan olay: min–max ms aralıkla tekrar eder
function every(min, max, fn) {
  const go = () => { if (!document.hidden) fn(); timers.push(setTimeout(go, min + Math.random() * (max - min))); };
  timers.push(setTimeout(go, 400 + Math.random() * min));
}

const R_ = (a, b) => a + Math.random() * (b - a);
const EV = {
  kus: () => { const b = R_(2200, 3600); for (let i = 0, n = 2 + (Math.random() * 3 | 0); i < n; i++) tone(b, 0.08, "sine", 0.03, i * 0.12, 1.35); },
  kumru: () => { const b = R_(380, 430); tone(b, 0.32, "sine", 0.045, 0, 0.85); tone(b * 1.05, 0.5, "sine", 0.05, 0.42, 0.8); tone(b, 0.3, "sine", 0.035, 1.0, 0.85); },
  circir: () => { const b = R_(4200, 4900); for (let i = 0; i < 6; i++) tone(b, 0.025, "triangle", 0.012, i * 0.045); },
  // bahçe kuşları: serçe cıvıltısı, ispinoz ıslığı, bülbül trili, kumru; her seferinde biri
  kusB: () => {
    const k = Math.random();
    if (k < 0.3) { const b = R_(3800, 4800); for (let i = 0, n = 3 + (Math.random() * 4 | 0); i < n; i++) tone(b * (1 + (Math.random() - 0.5) * 0.12), 0.05, "sine", 0.022, i * 0.075, 0.8); }   // serçe
    else if (k < 0.55) { const b = R_(2600, 3200); tone(b, 0.16, "sine", 0.028, 0, 1.25); tone(b * 1.3, 0.12, "sine", 0.024, 0.2, 0.85); tone(b * 0.95, 0.22, "sine", 0.02, 0.36, 1.4); }   // ispinoz
    else if (k < 0.8) { const b = R_(2000, 2600); for (let i = 0; i < 9; i++) tone(b + (i % 2) * 600, 0.045, "sine", 0.018, i * 0.05); tone(b * 1.6, 0.35, "sine", 0.02, 0.5, 0.7); }   // bülbül
    else { tone(R_(520, 600), 0.3, "sine", 0.03, 0, 0.92); tone(R_(480, 540), 0.5, "sine", 0.03, 0.38, 0.95); }   // kumru
  },
  baykus: () => { tone(330, 0.35, "sine", 0.05, 0, 0.92); tone(310, 0.7, "sine", 0.05, 0.55, 0.9); },
  at: () => Math.random() < 0.6
    ? (burst(0.35, "lowpass", 600, 0.05, 0, "brown"), burst(0.2, "lowpass", 500, 0.04, 0.3, "brown"))   // burun solutması
    : (tone(R_(110, 140), 0.05, "sine", 0.08, 0, 0.6), tone(R_(90, 120), 0.05, "sine", 0.07, 0.15, 0.6)),   // toynak vuruşu
  saman: () => { for (let i = 0; i < 4; i++) burst(0.05, "highpass", 3000, 0.012, i * 0.06); },
  citir: () => burst(R_(0.01, 0.03), "highpass", R_(1500, 4000), R_(0.02, 0.05)),
  fokur: () => { for (let i = 0; i < 3; i++) tone(R_(140, 220), 0.06, "sine", 0.03, i * R_(0.08, 0.16), 1.6); },
  bicak: () => { for (let i = 0; i < 3 + (Math.random() * 3 | 0); i++) burst(0.03, "bandpass", 2500, 0.03, i * 0.22); },
  kilic: () => { tone(R_(1200, 1500), 0.3, "square", 0.012, 0, 0.75); tone(R_(1900, 2100), 0.4, "triangle", 0.012, 0.01, 0.8); },
  yay: () => tone(R_(160, 200), 0.25, "triangle", 0.03, 0, 0.6),
  cekic: () => { const b = R_(1250, 1450); for (let i = 0; i < 3 + (Math.random() * 4 | 0); i++) { tone(b, 0.12, "triangle", 0.018, i * 0.38); tone(b * 2.7, 0.06, "sine", 0.006, i * 0.38); } },
  ugultu: () => { const b = R_(160, 230); tone(b, 0.18, "triangle", 0.012, 0, 1.1); tone(b * 1.12, 0.15, "triangle", 0.01, 0.2, 0.9); },
  can: () => { const b = R_(520, 600); tone(b, 1.2, "triangle", 0.025); tone(b * 2.4, 0.8, "sine", 0.01, 0.01); },
  damla: () => tone(R_(1300, 1900), 0.12, "sine", 0.03, 0, 0.45),
  sayfa: () => tone(2400, 0.08, "triangle", 0.015, 0, 0.6),
  havan: () => { for (let i = 0; i < 3; i++) burst(0.06, "bandpass", 900, 0.04, i * 0.4, "brown"); },
};

// yere göre ne çalar
function plan(place, m, mo, wx) {
  const day = m >= 330 && m < 1170, night = m < 300 || m >= 1230, warm = mo >= 5 && mo <= 9, cold = mo >= 11 || mo <= 3;
  const out = ["bahce", "avlu", "talim", "ahir"].includes(place) || place.startsWith("sehir_");
  const p = { beds: [], ev: [] };
  if (out) {
    if (wx === "yagmur") p.beds.push(["white", "highpass", 1400, 0.4, 0.09]);
    else if (wx === "ruzgar" || wx === "kar") p.beds.push(["brown", "lowpass", 380, 0.6, wx === "kar" ? 0.07 : 0.12, 0.7]);
    else p.beds.push(["brown", "lowpass", 300, 0.5, 0.035, 0.5]);   // hafif esinti
    if (day && wx !== "yagmur") p.ev.push(["kus", 3500, 9000]);
    if (night && warm) p.ev.push(["circir", 500, 1800]);
    if (night && !warm) p.ev.push(["baykus", 14000, 30000]);
  } else if (wx === "yagmur") p.beds.push(["white", "lowpass", 700, 0.5, 0.045]);   // içeriden yağmur boğuk duyulur
  switch (place) {
    case "bahce": p.beds.push(["brown", "bandpass", 900, 0.7, 0.07]); if (day && wx !== "yagmur") p.ev.push(["kusB", 1400, 4200]); break;   // fıskiye ve kuşlar
    case "hamam": p.beds.push(["brown", "bandpass", 900, 0.7, 0.16]); p.ev.push(["damla", 1200, 3500]); break;
    case "ahir": p.ev.push(["at", 3000, 8000], ["saman", 5000, 12000]); break;
    case "mutfak": if (m >= 300 && m < 1260) { p.beds.push(["brown", "lowpass", 250, 0.6, 0.06]); p.ev.push(["citir", 120, 700], ["fokur", 2500, 6000], ["bicak", 6000, 14000]); } break;
    case "talim": if (m >= 420 && m < 1080) p.ev.push(["kilic", 3000, 9000], ["yay", 5000, 11000]); break;
    case "avlu": if (day) p.ev.push(["at", 12000, 25000], ["ugultu", 4000, 10000]); break;
    case "kutuphane": case "ders": p.ev.push(["sayfa", 6000, 15000]); break;
    case "sifahane": p.ev.push(["havan", 9000, 20000]); break;
    case "sehir_carsi": if (m >= 480 && m < 1080) { p.beds.push(["brown", "bandpass", 500, 0.5, 0.07]); p.ev.push(["cekic", 3000, 7000], ["ugultu", 800, 2200]); } break;
    case "sehir_cami": p.beds.push(["brown", "bandpass", 900, 0.7, 0.06]); p.ev.push(["kumru", 5000, 12000]); break;
    case "sehir_han": p.beds.push(["brown", "bandpass", 450, 0.5, 0.05]); p.ev.push(["can", 5000, 12000], ["ugultu", 1500, 4000], ["at", 8000, 16000]); break;
  }
  // kışın kapalı odalarda mangal çıtırdar
  if (!out && cold && ["oda", "anne", "ders", "kutuphane", "baba"].includes(place)) p.ev.push(["citir", 400, 2400]);
  return p;
}

function stopAll() {
  const core = audioCore();
  for (const t of timers) clearTimeout(t);
  timers = [];
  if (core) for (const b of beds) {
    b.g.gain.setTargetAtTime(0, core.ac.currentTime, 0.4);
    setTimeout(() => { try { b.src.stop(); b.lfo && b.lfo.stop(); } catch (e) {} }, 2000);
  }
  beds = [];
}

// place: yerin kimliği (oda, bahce, sehir_carsi…) ya da boş; m: günün dakikası; mo: ay; wx: hava kimliği
export function ambience(place, m, mo, wx) {
  if (!audioCore()) return;
  const k = place ? [place, m >= 330 && m < 1170, m < 300 || m >= 1230, mo >= 5 && mo <= 9, mo >= 11 || mo <= 3, place === "mutfak" ? m >= 300 && m < 1260 : 0, place === "talim" ? m >= 420 && m < 1080 : 0, place === "sehir_carsi" ? m >= 480 && m < 1080 : 0, wx].join("|") : "";
  if (k === key) return;
  key = k; stopAll();
  if (!place) return;
  const p = plan(place, m, mo, wx);
  for (const b of p.beds) bed(...b);
  for (const [id, a, z] of p.ev) every(a, z, EV[id]);
}
