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

// Gürültüden vuruş: bant geçiren süzgeçten geçmiş kısa bir hışırtı. Tahta ve taş sesleri "bip" gibi değil, tok çıksın.
let noiseBuf = null;
function noiseHit(fc, q = 5, vol = 0.2, dur = 0.06, when = 0, type = "bandpass") {
  if (!ac || !settings.sound) return;
  if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = ac.currentTime + when, src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  src.buffer = noiseBuf; f.type = type; f.frequency.value = fc; f.Q.value = q;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f); f.connect(g); g.connect(master); src.start(t, Math.random() * 0.4); src.stop(t + dur + 0.02);
}
// Ceviz tahtaya konan taş: kuru bir "tok" ve altında tahtanın gövde sesi
function woodKnock(vol = 1, when = 0) {
  noiseHit(jit(1900, 0.1), 7, 0.32 * vol, 0.045, when);
  noiseHit(jit(700, 0.1), 2.5, 0.16 * vol, 0.09, when);
  tone(jit(170, 0.05), 0.08, "sine", 0.16 * vol, when, 0.7);
}

// Yumuşak hışırtı: nefes ve rüzgâr gibi uzun, kademeli açılıp kapanan gürültü
function swell(fc, q, vol, up, down, when = 0) {
  if (!ac || !settings.sound) return;
  if (!noiseBuf) noiseHit(1000, 1, 0.0001, 0.01);
  const t = ac.currentTime + when, src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  src.buffer = noiseBuf; src.loop = true; f.type = "bandpass"; f.frequency.value = fc; f.Q.value = q;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + up); g.gain.exponentialRampToValueAtTime(0.0001, t + up + down);
  src.connect(f); f.connect(g); g.connect(master); src.start(t, Math.random() * 0.4); src.stop(t + up + down + 0.05);
}
// Ayak sesi zemine göre: taş, tahta, toprak/çimen
function footstep(surface = "tas", vol = 1, when = 0) {
  if (surface === "tahta") { noiseHit(jit(600, 0.1), 1.8, 0.16 * vol, 0.06, when, "lowpass"); tone(jit(140), 0.06, "sine", 0.08 * vol, when, 0.7); }
  else if (surface === "cimen") { noiseHit(jit(2400, 0.2), 0.9, 0.06 * vol, 0.09, when); noiseHit(jit(500), 1, 0.06 * vol, 0.05, when, "lowpass"); }
  else { noiseHit(jit(1400, 0.15), 2.2, 0.13 * vol, 0.04, when); noiseHit(jit(380), 1.2, 0.12 * vol, 0.06, when + 0.01, "lowpass"); }
}
const SURF = { oda: "tahta", anne: "tahta", baba: "tahta", ders: "tahta", kutuphane: "tahta", bahce: "cimen", talim: "cimen", ahir: "cimen", okmeydani: "cimen" };
export const surfaceOf = place => SURF[place] || "tas";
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
  else if (kind === "step") footstep(arg || "tas");
  else if (kind === "nefes") { swell(jit(900, 0.1), 0.8, 0.05, 0.16, 0.18); swell(jit(1300, 0.1), 0.9, 0.04, 0.12, 0.26, 0.38); }
  else if (kind === "nal") { for (const d of [0, 0.09, 0.2]) { noiseHit(jit(900, 0.1), 2, 0.12, 0.05, d, "lowpass"); tone(jit(120), 0.05, "sine", 0.08, d, 0.7); } }
  else if (kind === "kapi") { tone(jit(180), 0.35, "sawtooth", 0.012, 0, 1.6); noiseHit(jit(500), 1.5, 0.1, 0.08, 0.32, "lowpass"); }
  else if (kind === "kalabalik") { for (let i = 0; i < 10; i++) tone(jit(220 + Math.random() * 180, 0.2), 0.18, "triangle", 0.012, i * 0.09, 1.05); swell(700, 0.5, 0.03, 0.3, 0.8); }
  else if (kind === "pour") tone(500, 0.6, "sine", 0.04, 0, 1.8);
  // Satranç: "wood" taş kondu, "wood2" taş alındı (önce iki taşın çarpışması, rakip taş tahtadan kayar, sonra yerine oturur), "pick" taşı kaldırma
  else if (kind === "wood2") { noiseHit(jit(3200, 0.1), 9, 0.22, 0.03); noiseHit(jit(1200), 1.2, 0.07, 0.16, 0.03, "lowpass"); woodKnock(1.25, 0.09); }
  else if (kind === "wood") woodKnock(1);
  else if (kind === "pick") noiseHit(jit(2600, 0.1), 6, 0.08, 0.025);
  // Mangala: tahta çukura düşen çakıl (tıkırtı) ve hazineye dolan taşlar
  else if (kind === "stone") { noiseHit(jit(4200, 0.2), 12, 0.14, 0.025); noiseHit(jit(1500, 0.15), 4, 0.06, 0.05, 0.01); tone(jit(260, 0.1), 0.05, "sine", 0.05, 0.005, 0.8); }
  else if (kind === "hazine") { for (let i = 0; i < 6; i++) noiseHit(jit(3600, 0.3), 10, 0.1, 0.03, i * 0.035 + Math.random() * 0.02); tone(jit(140), 0.14, "sine", 0.12, 0, 0.7); }
  // gerilim sahneleri (gerilim.js)
  else if (kind === "kalp") { tone(62, 0.16, "sine", 0.42, 0, 0.6); tone(50, 0.2, "sine", 0.32, 0.2, 0.6); }
  else if (kind === "davul") { tone(78, 0.7, "sine", 0.42, 0, 0.45); noiseHit(140, 1, 0.3, 0.22, 0, "lowpass"); }
  else if (kind === "gok") { noiseHit(95, 0.8, 0.4, 0.5, 0, "lowpass"); swell(120, 0.7, 0.16, 0.15, 1.9, 0.1); }
  else if (kind === "yel") { swell(420, 1.4, 0.05, 1.2, 3); swell(700, 3, 0.022, 1.6, 2.2, 1.4); }
  else if (kind === "ates") { for (let i = 0; i < 16; i++) noiseHit(jit(2600, 0.5), 5, 0.05 + Math.random() * 0.07, 0.02, Math.random() * 1.4); swell(600, 0.6, 0.04, 0.3, 1.2); }
  else if (kind === "dron") { const d = arg || 6; swell(90, 2, 0.2, d * 0.45, d * 0.55); tone(49, d, "sine", 0.12); tone(51.6, d, "sine", 0.09, 0.02); }
  else if (kind === "tik") noiseHit(2100, 9, 0.12, 0.03);
  else if (kind === "kilitdon") { noiseHit(1700, 8, 0.2, 0.04); noiseHit(900, 5, 0.16, 0.06, 0.12); }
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
export function animSound(id, mode, place = "") {
  if (!ac || !settings.sound) return () => {};
  const timers = [];
  const every = (ms, fn, jitter = 0) => { const go = () => { fn(); timers.push(setTimeout(go, ms + Math.random() * jitter)); }; timers.push(setTimeout(go, 120)); };
  const kind = id === "sahne" ? mode : id;
  const surf = surfaceOf(place);
  if (kind === "kosu") { every(330, () => sound("step", surf)); every(760, () => sound("nefes")); }
  else if (kind === "yuru") every(560, () => sound("step", surf), 80);
  else if (kind === "tasi") { every(720, () => sound("step", surf), 60); every(1900, () => swell(700, 0.8, 0.035, 0.2, 0.35), 600); }
  else if (kind === "binis") { every(520, () => sound("nal")); every(1500, () => swell(500, 0.7, 0.03, 0.15, 0.3), 500); }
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

// Değer değişim sesleri (1.15): ticker.js çalar. Miktar büyüdükçe şıngırtı uzar.
let lastSfx = {};
export function sfx(kind, amount = 1) {
  if (!ac || settings.sound === false) return;
  const now = performance.now();
  if (now - (lastSfx[kind] || 0) < 450) return;   // peş peşe aynı ses kulak tırmalamasın
  lastSfx[kind] = now;
  if (kind === "kese") {   // sikkeler birbirine çarpar: 2–7 parlak madenî vuruş
    const n = Math.min(7, 2 + Math.floor(Math.log10(Math.max(1, amount)) * 1.6));
    for (let i = 0; i < n; i++) { const d = i * 0.055 + Math.random() * 0.025; tone(jit(2350 + (i % 3) * 420, 0.04), 0.14, "triangle", 0.05, d, 0.995); noiseHit(jit(6200, 0.15), 14, 0.05, 0.03, d); }
  } else if (kind === "harca") {   // kese hafifler: tok, aşağı inen iki ses
    tone(jit(880), 0.12, "triangle", 0.05, 0, 0.7); tone(jit(520), 0.18, "triangle", 0.045, 0.08, 0.6); noiseHit(1800, 4, 0.04, 0.05, 0.02);
  } else if (kind === "gorev") { tone(1047, 0.25, "sine", 0.06); tone(1568, 0.4, "sine", 0.05, 0.12); noiseHit(5200, 8, 0.02, 0.05, 0.02); }
  else if (kind === "tamam") { tone(784, 0.2, "triangle", 0.06); tone(988, 0.2, "triangle", 0.06, 0.1); tone(1319, 0.5, "triangle", 0.06, 0.2); }
  else if (kind === "altin") { for (const [f, d] of [[523, 0], [659, 0.12], [784, 0.24], [1047, 0.38]]) tone(f, 0.45, "sawtooth", 0.025, d, 1); tone(1047, 0.9, "sine", 0.06, 0.38); }
  else if (kind === "zafer") {   // kös ve zurna: davul vuruşları, üstünde yükselen bir nağme
    for (const d of [0, 0.22, 0.44, 0.58]) noiseHit(110, 1.2, 0.22, 0.14, d, "lowpass");
    for (const [f, d] of [[587, 0.1], [659, 0.3], [784, 0.5], [880, 0.7]]) tone(f, 0.3, "square", 0.02, d, 1);
  } else if (kind === "bozgun") { noiseHit(90, 1, 0.2, 0.3, 0, "lowpass"); tone(330, 0.5, "sawtooth", 0.025, 0.1, 0.7); tone(247, 0.8, "sawtooth", 0.022, 0.45, 0.8); }
  else if (kind === "yuksel") { tone(659, 0.18, "sine", 0.07); tone(988, 0.3, "sine", 0.06, 0.1); }
  else if (kind === "dus") { tone(392, 0.22, "sine", 0.07, 0, 0.8); tone(294, 0.35, "sine", 0.06, 0.12, 0.85); }
}
