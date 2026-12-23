// Oyun durumu, saat, kayıt. Kaydedilen her şey S'de; kaydedilmeyen çalışma durumu R'de.
import { C, CHARS, TRAITS, TRAIT_MIGRATE, DAY_PARTS, SAVE_KEY, OLD_SAVE_KEYS, VERSION, PLAYER_NAME, princeName } from "./config.js";
import { posmod } from "./util.js";
import { sehzadeOl } from "./sehzadeler.js";
import { _t } from "./i18n.js";

export let S = null;
export const R = {
  paused: false, running: false, hold: false, accum: 0, spend: null, travelling: false, mapSel: null,
  tab: "bugun", scene: null,
  lastSaveT: 0, lastSaveReal: 0,
  openTraits: new Set(), html: {},
};

// Bir işle meşgul müsün? "Günü hızlı geç" iş değildir, yalnız beklemektir: çağrı, ulak ve olay o sırada da gelir, saat durur.
export const isteMi = () => !!R.spend && !R.gec;

// Arayüz bu kancaları doldurur; simülasyon arayüzü doğrudan bilmez.
export const hooks = { render() {}, toast() {}, sceneMinute() {}, sound() {}, story() {} };

export function freshState() {
  const traits = {};
  TRAITS.forEach(t => traits[t.id] = t.start);
  const rels = {}, known = {}, memories = {};
  CHARS.forEach(c => { rels[c.id] = { ...c.rel }; known[c.id] = c.known; memories[c.id] = []; });
  return {
    v: VERSION, t: C.START_MIN, speed: 1,
    p: {
      name: princeName("Korkud"), given: "Korkud", age: C.START_AGE, mental: 12, physical: 8, health: 92, awake: 60, restUsed: 0,
      state: "uyanik", loc: "oda", traits, outfit: "kaftan_yesil", plume: false,
      warned: { long: false, veryLong: false, health: false },
    },
    w: {
      rels, known, moods: {}, dinner: "bekliyor", flags: {}, counters: {}, memories,
      chapter: 1, goalsDone: [],
      books: {},                       // kitap id → okunan saat
      horse: { bond: 30, fed: -1, cur: "kirat", wear: {}, bonds: {} },    // bindiğin at, bağ ve takım
      itibar: 10, race: { won: {}, ran: {}, last: -1 },
      letters: { out: [], inbox: [] },
      best: { archery: 0 },
      akce: 60, inv: { kaftan_yesil: 1 },   // akçe ve heybe (eşya id → adet)
    },
    j: [],
  };
}

// ---------- saat
export const tahtta = () => !!(S && S.w.taht);   // şehzade tahta çıktı mı (tahtta.js)
export const dayIndex = () => Math.floor(S.t / 1440);
export const mod = () => posmod(S.t, 1440);
export const dayPart = (m = mod()) => { let r = DAY_PARTS[0]; for (const p of DAY_PARTS) if (m >= p.from) r = p; return r; };
export const minutesUntil = target => posmod(target - mod(), 1440);
export const isBetween = (a, b, m = mod()) => a <= b ? (m >= a && m < b) : (m >= a || m < b);

// ---------- günlük
export function journal(text, kind = "olay", tags = []) {
  S.j.push({ t: S.t, day: dayIndex(), text, kind, tags });
}
export const hasTagToday = tag => S.j.some(e => e.day === dayIndex() && e.tags.includes(tag));

// ---------- bayraklar
export const flag = k => !!S.w.flags[k];
export const setFlag = k => { S.w.flags[k] = true; };
export const counter = k => S.w.counters[k] || 0;
export const addCounter = (k, n = 1) => { S.w.counters[k] = counter(k) + n; };

// ---------- kayıt: üç ayrı kayıt yeri (1. yer eski kayıt anahtarını kullanır)
export const SLOTS = [1, 2, 3];
export const slotKey = i => i === 1 ? SAVE_KEY : SAVE_KEY + "_" + i;
export function curSlot() { try { return +localStorage.getItem("throne_slot") || 1; } catch (e) { return 1; } }
export function setSlot(i) { try { localStorage.setItem("throne_slot", String(i)); } catch (e) {} }
export function slotData(i) {
  try {
    let raw = localStorage.getItem(slotKey(i));
    if (!raw && i === 1) for (const k of OLD_SAVE_KEYS) if (!raw) raw = localStorage.getItem(k);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}
export function deleteSlot(i) {
  try { localStorage.removeItem(slotKey(i)); if (i === 1) for (const k of OLD_SAVE_KEYS) localStorage.removeItem(k); } catch (e) {}
  if (i === curSlot()) S = null;
}
export function save() {
  if (!S) return false;
  R.lastSaveT = S.t; R.lastSaveReal = Date.now();
  S.savedAt = Date.now();
  try { localStorage.setItem(slotKey(curSlot()), JSON.stringify(S)); return true; } catch (e) { return false; }
}

export function load(slot = curSlot()) {
  let raw = null;
  try {
    raw = localStorage.getItem(slotKey(slot));
    if (slot === 1) for (const k of OLD_SAVE_KEYS) if (!raw) raw = localStorage.getItem(k);
  } catch (e) { return false; }
  if (!raw) return false;
  try {
    const d = JSON.parse(raw), f = freshState();
    S = {
      ...f, ...d,
      p: { ...f.p, ...d.p, traits: { ...f.p.traits, ...(d.p && d.p.traits) }, warned: { ...f.p.warned, ...(d.p && d.p.warned) } },
      w: { ...f.w, ...d.w, horse: { ...f.w.horse, ...(d.w && d.w.horse) }, letters: { ...f.w.letters, ...(d.w && d.w.letters) }, best: { ...f.w.best, ...(d.w && d.w.best) }, inv: { ...f.w.inv, ...(d.w && d.w.inv) } },
      j: Array.isArray(d.j) ? d.j : [],
    };
    // 0.11: bilgi→zekâ, askerî talim→kuvvet; dayanıklılık eski talimden türetilir; merak kalktı
    const ot = (d.p && d.p.traits) || {};
    for (const o in TRAIT_MIGRATE) if (o in ot && !(TRAIT_MIGRATE[o] in ot)) S.p.traits[TRAIT_MIGRATE[o]] = ot[o];
    if ("askeri" in ot && !("dayaniklilik" in ot)) S.p.traits.dayaniklilik = Math.max(f.p.traits.dayaniklilik, ot.askeri * 0.85);
    if ("merak" in ot && !("zeka" in ot)) S.p.traits.gozlem = Math.max(S.p.traits.gozlem, (S.p.traits.gozlem + ot.merak) / 2);
    for (const k of Object.keys(S.p.traits)) if (!(k in f.p.traits)) delete S.p.traits[k];
    for (const id in f.w.rels) S.w.rels[id] = { ...f.w.rels[id], ...(S.w.rels[id] || {}) };
    for (const id in f.w.known) if (!(id in S.w.known)) S.w.known[id] = f.w.known[id];
    for (const id in f.w.memories) if (!Array.isArray(S.w.memories[id])) S.w.memories[id] = [];
    // Yarıda kalan dinlenme, uyku, faaliyet ya da sahne yeniden açılışta sürmez.
    // 0.23: şehzadenin bir adı var (eski kayıtlarda Korkud); ad dile göre yeniden kurulur.
    if (!S.p.given) S.p.given = "Korkud";
    sehzadeOl(S.p.given);
    S.p.name = S.w.taht ? _t("Sultan ") + S.p.given : princeName(S.p.given);
    S.p.state = "uyanik"; S.p.travel = null; S.v = VERSION;
    if (!["oda","anne","hamam","ders","kutuphane","bahce","baba","talim","ahir","avlu","sifahane","mutfak"].includes(S.p.loc)) S.p.loc = "oda";
    R.lastSaveT = S.t;
    return true;
  } catch (e) { return false; }
}

export function setS(next) { S = next; }
