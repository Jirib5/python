// Sesler: tamamen kodla üretilir (dosya yok). İlk dokunuşta açılır.
const SETTINGS_KEY = "throne_settings";
export const settings = { sound: true, bigText: false };
try { Object.assign(settings, JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}")); } catch (e) {}
export function saveSettings() { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (e) {} }

let ac = null, master = null, amb = null, ambKind = "", birdTimer = 0;

export function initAudio() {
  if (ac) { if (ac.state === "suspended") ac.resume().catch(() => {}); return; }
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain(); master.gain.value = settings.sound ? 0.6 : 0; master.connect(ac.destination);
  } catch (e) { ac = null; }
}
export function setSound(on) {
  settings.sound = on; saveSettings();
  if (master) master.gain.setTargetAtTime(on ? 0.6 : 0, ac.currentTime, 0.05);
}

export function tone(freq, dur, type = "sine", vol = 0.2, when = 0, slide = 0) {
  if (!ac || !settings.sound) return;
  const t = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
}

// ortam sesi modülü (ambience.js) aynı ses bağlamını kullanır
export const audioCore = () => ac ? { ac, master } : null;
const jit = (v, k = 0.07) => v * (1 + (Math.random() * 2 - 1) * k);
// Yere göre dokunuş sesi: odada tahta, avluda taş, ahırda nal, bahçede yaprak, hamamda damla…
function tapAt(place) {
  switch (place) {
    case "avlu": case "talim_tas": tone(jit(210), 0.09, "triangle", 0.09, 0, 0.9); tone(jit(1300), 0.03, "square", 0.015); break;
    case "ahir": tone(jit(230), 0.05, "sine", 0.12, 0, 0.7); tone(jit(190), 0.05, "sine", 0.1, 0.09, 0.7); break;
    case "bahce": for (let i = 0; i < 3; i++) tone(jit(3200, 0.2), 0.05, "triangle", 0.012, i * 0.03, 0.6); break;
    case "hamam": tone(jit(1400), 0.14, "sine", 0.06, 0, 0.45); break;
    case "talim": tone(jit(120), 0.1, "sine", 0.14, 0, 0.6); tone(jit(900), 0.03, "triangle", 0.02); break;
    case "mutfak": tone(jit(520), 0.06, "triangle", 0.04); tone(jit(1800), 0.04, "sine", 0.015, 0.03); break;
    case "sifahane": tone(jit(2600), 0.12, "sine", 0.03); tone(jit(3900), 0.1, "sine", 0.015, 0.01); break;
    case "anne": case "baba": tone(jit(380), 0.07, "triangle", 0.05, 0, 0.8); break;
    default: tone(jit(320), 0.07, "triangle", 0.1, 0, 0.8); tone(jit(640), 0.04, "triangle", 0.035, 0.01);   // ceviz tahta
  }
}
export function sound(kind, arg) {
  if (!ac) return;
  if (kind === "tap") return tapAt(arg);
  if (kind === "click") { tone(jit(420), 0.05, "triangle", 0.08, 0, 0.8); tone(jit(1050), 0.025, "triangle", 0.02, 0.005); }   // yumuşak tahta tık
  else if (kind === "kilit") { tone(jit(260), 0.08, "square", 0.06, 0, 0.6); tone(jit(180), 0.1, "triangle", 0.08, 0.12, 0.7); tone(880, 0.6, "sine", 0.08, 0.3); tone(1320, 0.8, "sine", 0.06, 0.42); tone(1760, 0.9, "sine", 0.04, 0.55); }   // kilit açılır, parıltı
  else if (kind === "chime") { tone(784, 0.5, "sine", 0.12); tone(1175, 0.7, "sine", 0.08, 0.08); }
  else if (kind === "hit") tone(180, 0.12, "square", 0.08, 0, 0.5);
  else if (kind === "bow") tone(900, 0.18, "sawtooth", 0.04, 0, 0.3);
  else if (kind === "clang") { tone(1320, 0.25, "square", 0.05, 0, 0.7); tone(1980, 0.35, "triangle", 0.05, 0.01, 0.8); tone(660, 0.2, "sawtooth", 0.03); }
  else if (kind === "coin") { tone(1568, 0.12, "triangle", 0.07); tone(2093, 0.25, "triangle", 0.06, 0.07); }
  else if (kind === "page") tone(2400, 0.08, "triangle", 0.02, 0, 0.6);
  else if (kind === "toll") { tone(73, 3.2, "sine", 0.22); tone(110, 2.6, "sine", 0.1, 0.05); tone(73, 3, "sine", 0.18, 2.6); tone(55, 3.4, "sine", 0.12, 2.6); }
  else if (kind === "nareke") { tone(1900, 0.18, "square", 0.035, 0, 1.4); tone(2600, 0.22, "square", 0.03, 0.17, 0.7); }   // Karagöz'ün düdüğü
  else if (kind === "def") { tone(140, 0.12, "sine", 0.18, 0, 0.6); tone(2800, 0.05, "triangle", 0.02, 0.01); tone(140, 0.1, "sine", 0.12, 0.22, 0.6); }
  else if (kind === "alkis") { for (let i = 0; i < 14; i++) tone(900 + Math.random() * 1600, 0.04, "square", 0.025, i * 0.07 + Math.random() * 0.04, 0.5); }
  else if (kind === "step") tone(95, 0.07, "sine", 0.1, 0, 0.7);
  else if (kind === "pour") tone(500, 0.6, "sine", 0.04, 0, 1.8);
  else if (kind === "wood2") { tone(jit(240), 0.12, "triangle", 0.16, 0, 0.7); tone(jit(480), 0.06, "triangle", 0.06, 0.01); tone(jit(180), 0.1, "sine", 0.08, 0.06, 0.8); }   // taş alındı
  else if (kind === "wood") { tone(jit(320), 0.08, "triangle", 0.12, 0, 0.8); tone(jit(640), 0.05, "triangle", 0.04, 0.01); }
  else if (kind === "stone") { tone(jit(210, 0.12), 0.09, "triangle", 0.1, 0, 0.9); tone(1300, 0.03, "square", 0.02); }
  else if (kind === "story") { tone(392, 1.2, "sine", 0.1); tone(523, 1.2, "sine", 0.07, 0.15); tone(659, 1.4, "sine", 0.06, 0.3); }
}

function noiseBuffer() {
  const len = ac.sampleRate * 2, b = ac.createBuffer(1, len, ac.sampleRate), d = b.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
  return b;
}
// Ortam sesi: "water" (havuz/hamam), "none"
export function ambient(kind, birds = false) {
  if (!ac) return;
  if (kind === ambKind) { scheduleBirds(birds); return; }
  ambKind = kind;
  if (amb) { const a = amb; a.g.gain.setTargetAtTime(0, ac.currentTime, 0.3); setTimeout(() => { try { a.src.stop(); } catch (e) {} }, 1200); amb = null; }
  if (kind === "water") {
    const src = ac.createBufferSource(); src.buffer = noiseBuffer(); src.loop = true;
    const f = ac.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 900; f.Q.value = 0.7;
    const g = ac.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(0.18, ac.currentTime, 0.5);
    src.connect(f); f.connect(g); g.connect(master); src.start();
    amb = { src, g };
  }
  scheduleBirds(birds);
}
function scheduleBirds(on) {
  clearTimeout(birdTimer);
  if (!on || !ac) return;
  const chirp = () => {
    const base = 2200 + Math.random() * 1400;
    for (let i = 0; i < 2 + Math.floor(Math.random() * 3); i++) tone(base, 0.09, "sine", 0.035, i * 0.12, 1.35);
    birdTimer = setTimeout(chirp, 2500 + Math.random() * 6000);
  };
  birdTimer = setTimeout(chirp, 1200);
}

// Animasyonların sesi: her canlı sahne kendi küçük ses döngüsünü çalar. Durdurmak için dönen işlevi çağır.
export function animSound(id, mode) {
  if (!ac || !settings.sound) return () => {};
  const timers = [];
  const every = (ms, fn, jitter = 0) => { const go = () => { fn(); timers.push(setTimeout(go, ms + Math.random() * jitter)); }; timers.push(setTimeout(go, 120)); };
  const kind = id === "sahne" ? mode : id;
  if (kind === "kosu") every(380, () => sound("step"));
  else if (kind === "yuru") every(620, () => sound("step"), 80);
  else if (kind === "binis") every(330, () => { tone(110, 0.06, "sine", 0.12, 0, 0.7); tone(90, 0.06, "sine", 0.1, 0.09, 0.7); });
  else if (kind === "disari") { every(2600, () => tone(520 + Math.random() * 200, 0.25, "triangle", 0.025, 0, 1.1), 1800); every(4200, () => { for (let i = 0; i < 4; i++) tone(170, 0.05, "sine", 0.06, i * 0.18, 0.6); }, 3000); }
  else if (kind === "pencere") scheduleBirds(true);
  else if (kind === "okuma" || kind === "kalem") every(2400, () => sound("page"), 1600);
  else if (kind === "mektup") every(900, () => tone(3200 + Math.random() * 800, 0.05, "sawtooth", 0.012, 0, 0.7), 500);
  else if (kind === "timar") every(500, () => tone(1800, 0.12, "sawtooth", 0.012, 0, 0.5), 200);
  else if (kind === "buhar" || kind === "havuz") { const prev = ambKind; ambient("water"); timers.push({ stopAmb: prev }); }
  else if (kind === "konus") every(1700, () => { const b = 180 + Math.random() * 60; tone(b, 0.12, "triangle", 0.03, 0, 1.1); tone(b * 1.1, 0.1, "triangle", 0.025, 0.13, 0.9); });
  else if (kind === "toz") every(3000, () => tone(880, 0.6, "sine", 0.015, 0, 1.01), 2000);
  else if (kind === "hediye") sound("chime");
  return () => {
    for (const x of timers) { if (x && x.stopAmb !== undefined) ambient(x.stopAmb || "none"); else clearTimeout(x); }
    if (kind === "pencere") scheduleBirds(false);
  };
}
