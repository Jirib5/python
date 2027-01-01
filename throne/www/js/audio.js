// Sesler: tamamen kodla üretilir (dosya yok). İlk dokunuşta açılır. Kanallar ve yankı miks.js'te, seslerin kendisi tini.js ile
// doku.js'te, çalan yer seslendir.js'te. Burada ayarlar ve "hangi an hangi ses" listesi durur.
import { miksKur, miksSes, miksDuzey, kanalKapali } from "./miks.js";
import { cal, dongu, isit } from "./seslendir.js";
const SETTINGS_KEY = "throne_settings";
export const settings = { sound: true, bigText: false };
try { Object.assign(settings, JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}")); } catch (e) {}
export function saveSettings() { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (e) {} }

let ac = null, master = null;

export function initAudio() {
  if (ac) { if (ac.state !== "running" && ac.state !== "closed" && !document.hidden) ac.resume().catch(() => {}); return; }
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    miksDuzey(settings.duzey || 5); const M = miksKur(ac, settings.sound); master = M.efekt; if (settings.ortam === false) kanalKapali("ortam", true); if (settings.muzik === false) kanalKapali("muzik", true);
    // uygulama arkaya geçince bütün sesler susar, dönünce sürer
    document.addEventListener("visibilitychange", () => { if (ac) (document.hidden ? ac.suspend() : ac.resume()).catch(() => {}); });
    isit("tus", "page", "chime", "coin", "hit", "adimtas", "adimtahta", "gicirti", "kapikapan", "wood", "wood2", "pick", "sahcek", "hazbir", "alkis");
  } catch (e) { ac = null; }
}
initAudio.kur = () => ac && ac.state === "running";
export function setDuzey(n) { settings.duzey = Math.max(1, Math.min(5, n)); saveSettings(); miksDuzey(settings.duzey); }   // ses yüksekliği 1–5
export function setSound(on) {
  settings.sound = on; saveSettings();
  miksSes(on);
}

// yalın ses: tek perde, kısa zarf (Kerem'in ekranlarındaki küçük işaretler bunu kullanır)
export function tone(freq, dur, type = "sine", vol = 0.2, when = 0, slide = 0) {
  if (!ac || !settings.sound) return;
  const t = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
}
const SURF = { oda: "tahta", anne: "tahta", baba: "tahta", ders: "tahta", kutuphane: "tahta", bahce: "cimen", talim: "cimen", ahir: "cimen", okmeydani: "cimen" };
export const surfaceOf = place => SURF[place] || "tas";
// ses bağlamını kullanan öteki dosyalar buradan alır
export const audioCore = () => ac ? { ac, master } : null;

const r_ = (a, b) => a + Math.random() * (b - a);
const ADIM = { tahta: "adimtahta", cimen: "adimcimen", tas: "adimtas" };
// yere göre dokunuş: odada tahta, avluda taş, ahırda toynak, bahçede ot, hamamda damla
const DOKUN = { avlu: ["adimtas", .6], talim_tas: ["adimtas", .6], ahir: ["toynak", .55], bahce: ["adimcimen", .8], okmeydani: ["adimcimen", .8], talim: ["adimcimen", .8], hamam: ["damla", .8], mutfak: ["tabak", .55], sifahane: ["tabak", .4, 1.35], anne: ["tus", .9, .85], baba: ["tus", .9, .8] };
// bir süre çalıp kendiliğinden sönen arka plan (kalabalık, su)
export function anlik(ad, sn, v = 1, o = {}) { if (!ac || !settings.sound) return; const d = dongu(ad, { v, kanal: "efekt", ac_: .5, ...o }); setTimeout(() => d.dur(1.4), sn * 1000); }
// gerilim uğultusu: alçak teller yavaşça kabarır, tam sönmeden titrer
function gerilimSesi(d = 6) {
  const t = ac.currentTime, g = ac.createGain(), f = ac.createBiquadFilter(); f.type = "lowpass"; f.Q.value = 1.4; f.frequency.setValueAtTime(220, t); f.frequency.linearRampToValueAtTime(980, t + d * .5); f.frequency.linearRampToValueAtTime(240, t + d);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.12, t + d * .45); g.gain.linearRampToValueAtTime(.0001, t + d);
  for (const [hz, v] of [[73.4, .6], [74.3, .5], [110.2, .4], [147.6, .3], [155.9, .16]]) { const o = ac.createOscillator(), k = ac.createGain(); o.type = "sawtooth"; o.frequency.value = hz; k.gain.value = v; o.connect(k); k.connect(f); o.start(t); o.stop(t + d + .05); }
  f.connect(g); g.connect(master);
}
// birden çok sesle kurulan ya da başka adla çalınan anlar; listede olmayan ad doğrudan tini.js ve doku.js'te aranır
const AN = {
  tap: yer => { const [ad, v, hiz] = DOKUN[yer] || ["tus", 1]; cal(ad, { v, hiz: hiz || 1 }); },
  step: yer => cal(ADIM[yer] || "adimtas", { yan: r_(-.2, .2) }),
  kapi: () => { cal("gicirti", { v: .9, hiz: r_(1, 1.2) }); cal("kapikapan", { v: .8, when: .46 }); },
  kilit: () => { cal("kilitdon", { v: 1.1 }); cal("altin", { v: .85, when: .28 }); },
  kalabalik: () => anlik("kalabalik", 4.2, 1.5),
  yel: () => cal("esinti", { hiz: r_(.9, 1.15) }),
  ates: () => cal("citirti"),
  dron: d => gerilimSesi(d),
  horn: () => cal("boru"),
  konus: () => cal("tik"),
  // başarı sesleri katmanlı (2.69): kanunun altında yumuşak def, üstünde pirinç çınlama
  gorev: () => { cal("gorev"); cal("usturlap", { v: .3, when: .16, uzak: .3 }); },
  tamam: () => { cal("dum", { v: .38 }); cal("tamam", { when: .03 }); cal("usturlap", { v: .4, when: .3, uzak: .25 }); },
  yuksel: () => { cal("yuksel"); cal("tek", { v: .25, when: .02 }); },
  chime: () => { cal("chime", { v: .85, hiz: .94 }); cal("chime", { v: .25, hiz: .47, when: .02, uzak: .3 }); },
  hit: () => cal("hit", { v: .85, hiz: .92 }),
  click: () => { cal("tus", { v: .7, hiz: .92 }); cal("wood", { v: .16, hiz: 1.25 }); },
};
export function sound(kind, arg) {
  if (!ac || !settings.sound) return;
  if (AN[kind]) AN[kind](arg); else cal(kind, { arg });
}

// Animasyonların sesi: her canlı sahne kendi küçük ses döngüsünü çalar. Durdurmak için dönen işlevi çağır.
export function animSound(id, mode, place = "", { fast = false, hiz = 1 } = {}) {
  if (!ac || !settings.sound) return () => {};
  const timers = [], don = [];
  const every = (ms, fn, jitter = 0) => { const go = () => { if (!document.hidden) fn(); timers.push(setTimeout(go, ms + Math.random() * jitter)); }; timers.push(setTimeout(go, 120)); };
  const kind = id === "sahne" ? mode : id, surf = surfaceOf(place); let sol = 1;
  const adim = v => { sol = -sol; cal(ADIM[surf], { v, yan: sol * .15 }); };
  if (kind === "kosu") { every(330, () => adim(1)); every(1500, () => sound("nefes")); }
  else if (kind === "yuru") every(560, () => adim(.9), 60);
  else if (kind === "tasi") { every(720, () => adim(1.1), 60); every(2600, () => cal("nefes", { v: .8, hiz: .9 }), 900); }
  else if (kind === "binis") { every(520, () => sound("nal")); every(5200, () => cal("soluma", { v: .7 }), 4000); }
  else if (kind === "disari") { every(3600, () => cal("serce", { v: .7, yan: r_(-.8, .8), uzak: .3 }), 3000); every(4600, () => cal("toynak", { v: .7, uzak: .4, yan: r_(-.7, .7) }), 3000); don.push(dongu("yaprak", { v: .4 })); }
  else if (kind === "okuma" || kind === "kalem") { every(3400, () => sound("page"), 2600); if (kind === "kalem") every(1100, () => cal("kalem"), 700); }
  else if (kind === "mektup") {   // mektupfilm.js ile aynı saniyeler: kalem, mühür, katlanan kâğıt, avluda ulak
    const an = (sn, fn) => timers.push(setTimeout(() => { if (!document.hidden) fn(); }, sn * 1000 / hiz)); for (let s = 0.1; s < 2.9; s += 0.62 + Math.random() * 0.3) an(s, () => cal("kalem"));
    an(3.32, () => cal("wood2", { v: .7 })); an(3.72, () => sound("page")); an(4, () => sound("page")); for (const s of [4.5, 4.8]) an(s, () => cal("adimtas", { v: .8 })); an(5.3, () => cal("page", { v: .7 })); an(6.6, () => cal("soluma", { v: .7 }));
    if (fast) for (let s = 7.5; s < 9; s += 0.29) an(s, () => cal("toynak", { v: 1, uzak: Math.min(.6, (s - 7.4) * .4) }));
  }
  else if (kind === "timar") { every(620, () => cal("saman", { v: .9, hiz: r_(1.1, 1.4) }), 200); every(4200, () => cal("soluma", { v: .6 }), 4000); }
  else if (kind === "buhar" || kind === "havuz") don.push(dongu(kind === "havuz" ? "su" : "kurna", { v: .55 }));
  else if (kind === "toz") don.push(dongu("yel", { v: .3 }));
  else if (kind === "hediye") sound("chime");
  return () => { for (const x of timers) clearTimeout(x); for (const d of don) d.dur(); };
}

// Değer değişim sesleri (1.15): ticker.js çalar. Miktar büyüdükçe şıngırtı uzar.
const lastSfx = {}, DEGER = { gorev: 1, tamam: 1, altin: 1, zafer: 1, bozgun: 1, yuksel: 1, dus: 1, kese: 1, harca: 1, kos: 1, davul: 1 };
export function sfx(kind, amount = 1) {
  if (!ac || settings.sound === false || !DEGER[kind]) return;
  const now = performance.now();
  if (now - (lastSfx[kind] || 0) < 450) return;   // peş peşe aynı ses kulak tırmalamasın
  lastSfx[kind] = now;
  if (kind === "kese") cal("kese", { v: amount > 500 ? 1.1 : amount > 50 ? 1 : .8, hiz: amount > 500 ? .92 : 1 }); else if (AN[kind]) AN[kind](); else cal(kind);
}
