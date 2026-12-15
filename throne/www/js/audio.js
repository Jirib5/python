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

function tone(freq, dur, type = "sine", vol = 0.2, when = 0, slide = 0) {
  if (!ac || !settings.sound) return;
  const t = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
}

export function sound(kind) {
  if (!ac) return;
  if (kind === "click") tone(660, 0.06, "triangle", 0.06);
  else if (kind === "chime") { tone(784, 0.5, "sine", 0.12); tone(1175, 0.7, "sine", 0.08, 0.08); }
  else if (kind === "hit") tone(180, 0.12, "square", 0.08, 0, 0.5);
  else if (kind === "bow") tone(900, 0.18, "sawtooth", 0.04, 0, 0.3);
  else if (kind === "clang") { tone(1320, 0.25, "square", 0.05, 0, 0.7); tone(1980, 0.35, "triangle", 0.05, 0.01, 0.8); tone(660, 0.2, "sawtooth", 0.03); }
  else if (kind === "coin") { tone(1568, 0.12, "triangle", 0.07); tone(2093, 0.25, "triangle", 0.06, 0.07); }
  else if (kind === "page") tone(2400, 0.08, "triangle", 0.02, 0, 0.6);
  else if (kind === "toll") { tone(73, 3.2, "sine", 0.22); tone(110, 2.6, "sine", 0.1, 0.05); tone(73, 3, "sine", 0.18, 2.6); tone(55, 3.4, "sine", 0.12, 2.6); }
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
