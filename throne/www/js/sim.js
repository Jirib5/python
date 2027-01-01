// Zamanın akışı, beden, dünya kuralları.
import { _t } from "./i18n.js";
import { C, CHAR, CHARS, PLACES, WALK_UNITS_PER_MIN, walkPath, pathLength, princeName } from "./config.js";
import { sehzadeOl } from "./sehzadeler.js";
import { huy } from "./huy.js";
import { S, R, hooks, isteMi, mod, dayIndex, isBetween, minutesUntil, journal, save, setS, freshState, tahtta } from "./state.js";
import { clamp, fmtTime, fmtDur, lower, pick } from "./util.js";
import { callout, ART } from "./callout.js";

// ============================================================ zaman
// spend: oyun saatini hızlıca ileri sarar, bitince söz (Promise) çözülür.
export function spend(minutes, rate) {
  if (minutes <= 0) return Promise.resolve();
  if (R.spend) finishSpend();
  return new Promise(resolve => {
    R.spend = { target: S.t + minutes, rate: rate || Math.max(minutes / C.SPEND_REAL_SEC, C.MIN_SPEND_RATE), resolve };
    R.accum = 0;
  });
}
export function finishSpend() { const sp = R.spend; R.spend = null; R.accum = 0; if (sp) sp.resolve(); }

// Bekletmeden geçen süre: konuşmada saat ilerler ama söz hemen gelir
export function spendNow(minutes) {
  if (R.spend) finishSpend();
  const target = S.t + minutes, sp = R.spend = { target, rate: 1, resolve() {} };
  for (let i = 0; i < 600 && S.t < target && R.spend === sp; i++) advanceMinute();
  if (R.spend === sp) R.spend = null;
  R.accum = 0; hooks.render();
}

export function step(dt) {
  if (!R.running || R.paused || R.hold || !S) return;
  if (hooks.frozen && hooks.frozen()) return;          // konuşma, sahne, çarşı: saat bekler
  const mult = hooks.speedMult ? hooks.speedMult() : 1; // Premium hız
  let rate = S.speed * mult / C.REAL_SEC_PER_MIN;
  if (R.spend) rate = Math.max(rate, R.spend.rate * mult);
  R.accum += dt * rate;
  let moved = false, guard = 0;
  while (R.accum >= 1 && guard++ < 2000) {
    R.accum -= 1; advanceMinute(); moved = true;
    if (R.spend && (S.t >= R.spend.target || (R.gec && (R.callout || R.scene || R.ulakAcik || S.p.state !== "uyanik" || !document.getElementById("modal").hidden)))) { finishSpend(); break; }
  }
  if (moved) hooks.render();
}

function advanceMinute() {
  const oldDay = dayIndex();
  S.t += 1;
  playerMinute();
  if (tahtta()) {   // padişahken yalnız saat ve beden işler; şehzadelik olayları durur
    if (dayIndex() !== oldDay) { S.p.restUsed = 0; S.w.flags = {}; }
    hooks.sceneMinute();
    if (S.t - R.lastSaveT >= C.AUTOSAVE_MIN && Date.now() - R.lastSaveReal >= C.AUTOSAVE_REAL_MS) save();
    return;
  }
  worldMinute();
  if (dayIndex() !== oldDay) { S.p.restUsed = 0; startDay(); }
  hooks.sceneMinute();
  for (const f of minuteListeners) f(mod());
  if (S.t - R.lastSaveT >= C.AUTOSAVE_MIN && Date.now() - R.lastSaveReal >= C.AUTOSAVE_REAL_MS) save();
}

// Hikâye, mektuplar gibi modüller her oyun dakikasında çağrılmak için buraya kaydolur.
export const minuteListeners = [];
// Sırların haberleri (2.25): çağrılan yere yalnız uyanık ve boşken gelir. Harita açıkken saat durduğundan dakika dinleyicisi yetmez;
//  bir yerden çıkınca da sorulur. İki haber arasında en az bir oyun saati geçer, biri çıkınca ötekiler sırasını bekler.
//  Günde en çok iki haber gelir; "Şimdi değil" denen sır iki gün dinlenir (sahnesi yine yerinde durur).
const CAGRI = []; let cagriSon = -999, cagriGun = -1, cagriSay = 0;
export const cagriDinle = (f, once) => { CAGRI[once ? "unshift" : "push"]({ f, once, son: -9 }); };   // once: baskın gecesi gibi kaçırılmayacak olan
export function cagriSor() {
  if (!S || S.w.taht || S.p.state !== "uyanik" || R.scene || R.travelling || R.callout || isteMi() || hooks.mesgul && hooks.mesgul()) return;
  const g = dayIndex();
  if (S.t < cagriSon) { cagriSon = -999; cagriGun = -1; for (const c of CAGRI) c.son = -9; }   // başka bir kayıt açıldı
  if (cagriGun !== g) { cagriGun = g; cagriSay = 0; }
  const dolu = cagriSay >= 2 || S.t - cagriSon < 60;
  for (const c of CAGRI) { if (g - c.son < 3 || dolu && !c.once) continue; c.f(mod()); if (R.callout) { c.son = g; cagriSon = S.t; cagriSay++; return; } }
}
minuteListeners.push(cagriSor);

// ============================================================ yürüme
export function walkMinutes(from, to) {
  if (from === to) return 0;
  const m = pathLength(walkPath(from, to)) / WALK_UNITS_PER_MIN;
  return Math.max(2, Math.round(m * (hooks.travelMul ? hooks.travelMul() : 1)) + 1);
}
export async function travel(to) {
  const min = walkMinutes(S.p.loc, to);
  if (!min) return;
  const from = S.p.loc;
  S.p.travel = { from, to, start: S.t, min };
  setState("yolda");
  let iv = null;
  if (hooks.stepSound) { let k = 0; iv = setInterval(() => hooks.stepSound(k++ % 2 ? from : to), 420); }
  try { await spend(min); } finally { if (iv) clearInterval(iv); }
  S.p.travel = null;
  setLoc(to);
  setState("uyanik");
  addFatigue(0, min * 0.02);
}
// Mekân şu an girilebilir mi? Boş metin = girilebilir.
export function placeBlock(id) {
  const pl = PLACES[id];
  if (!pl) return _t("Böyle bir yer yok.");
  if (S.p.state !== "uyanik") return _t("Şu an başka bir şeyle meşgulsün.");
  if (pl.hours && !isBetween(pl.hours[0], pl.hours[1])) return _t`${pl.name} ${fmtTime(pl.hours[0])} ile ${fmtTime(pl.hours[1])} arasında açık.`;
  return "";
}

// Yalnızca saat yüzünden kapalı mı? (O zaman oyuncu kapısına kadar yürür, orada öğrenir.)
export const placeClosedOnly = id => { const pl = PLACES[id]; return !!(pl && pl.hours && S.p.state === "uyanik" && !isBetween(pl.hours[0], pl.hours[1])); };

// ============================================================ beden
// Dayanıklılık bedensel, sabır zihinsel yorgunluğun birikmesini yavaşlatır.
export const enduranceMul = () => 1 - Math.min(0.35, Math.max(0, (S.p.traits.dayaniklilik || 10) - 10) / 200);
export const patienceMul = () => 1 - Math.min(0.25, Math.max(0, (S.p.traits.sabir || 10) - 10) / 250);
// Zekâ zihinsel işlerden gelen kazancı artırır: 40'ta +%10, 80'de +%30.
export const wisdomMul = () => 1 + Math.max(0, (S.p.traits.zeka || 15) - 20) / 200;
export function addFatigue(m, ph) {
  if (m > 0) m *= patienceMul();
  if (ph > 0) ph *= enduranceMul();
  S.p.mental = clamp(S.p.mental + m, 0, 100);
  S.p.physical = clamp(S.p.physical + ph, 0, 100);
}

function playerMinute() {
  const p = S.p, w = p.warned;
  if (p.state === "uyuyor") {
    addFatigue(-C.SLEEP_RECOVERY, -C.SLEEP_RECOVERY);
    p.awake = Math.max(0, p.awake - C.SLEEP_DEBT_PAYBACK);
    p.health = Math.min(100, p.health + C.SLEEP_HEALTH * (1 + Math.max(0, (p.traits.dayaniklilik || 10) - 10) / 90));
    w.long = false; w.veryLong = false;
    return;
  }
  if (p.state === "dinleniyor") {
    addFatigue(-C.REST_RECOVERY, -C.REST_RECOVERY);
    p.awake += 1;
    return;
  }
  p.awake += 1;
  const extra = p.awake > C.LONG_AWAKE ? C.EXTRA_FATIGUE : 0;
  addFatigue(C.AWAKE_MENTAL + extra, C.AWAKE_PHYSICAL + extra);
  if (p.awake > C.VERY_LONG_AWAKE) p.health = Math.max(0, p.health - C.HEALTH_LOSS);
  if (p.mental >= 95 && p.physical >= 95) p.health = Math.max(0, p.health - C.EXHAUSTION_LOSS);

  if (p.awake > C.LONG_AWAKE && !w.long) { w.long = true; hooks.toast(_t("Uzun süredir uyanıksın. Yorgunluk artık daha hızlı birikiyor.")); }
  if (p.awake > C.VERY_LONG_AWAKE && !w.veryLong) { w.veryLong = true; hooks.toast(_t("Bir gündür uyumadın. Uykusuzluk sağlığını yavaşça etkilemeye başladı.")); }
  if (p.health < 40 && !w.health) { w.health = true; hooks.toast(_t("Kendini halsiz hissediyorsun. İyi bir uyku iyi gelebilir.")); }
  else if (p.health >= 50) w.health = false;
  if (mod() === C.LATE_NIGHT && p.state === "uyanik") hooks.toast(_t("Gece ilerledi. İstersen Bugün sekmesinden yatağa gidebilirsin."));
  // sağlık tükendi: şehzade bayılır, odasına taşınır ve zorla uyur
  if (p.health <= 3 && p.state === "uyanik" && !isteMi() && !R.scene && !R.travelling && !R.fainting) collapse();
}
async function collapse() {
  const p = S.p; R.fainting = true;
  hooks.story(_t("Bayıldın"), tahtta() ? _t("Gözlerin karardı. Uyandığında has odandasın; hekimbaşı başucunda.\n\nBeden kendi hakkını zorla alır.") : _t("Bir an gözlerin karardı; dizlerin seni taşımadı, yere yığıldın.\n\nUyandığında odandasın. Muhafızlar seni kollarında taşımış, hekim gece boyu başında beklemiş. Annen kapının eşiğinde: \"Bir daha böyle yapma, oğlum.\"\n\nBeden kendi hakkını zorla alır."));
  setLoc("oda"); setState("uyuyor");
  await spend(720, 90);
  setState("uyanik");
  p.health = Math.max(p.health, 35); p.awake = 0; p.warned.long = false; p.warned.veryLong = false;
  journal(_t("Uykusuzluktan bayıldın. On iki saat uyudun; hekim birkaç gün dinlenmeni söyledi."), "beden");
  R.fainting = false;
  hooks.render();
}

export const fatigueWord = v => v < 25 ? _t("Dinç") : v < 50 ? _t("Hafif yorgun") : v < 75 ? _t("Yorgun") : _t("Bitkin");
export const fatigueTier = v => v < 25 ? 1 : v < 50 ? 2 : v < 75 ? 3 : 4;
export const healthWord = () => { const h = S.p.health; return h >= 80 ? _t("Sağlıklı") : h >= 60 ? _t("İyi") : h >= 40 ? _t("Halsiz") : _t("Hasta"); };
export const healthTier = () => { const h = S.p.health; return h >= 80 ? 1 : h >= 60 ? 2 : h >= 40 ? 3 : 4; };

export function efficiency(kind) {
  const f = kind === "bedensel" ? S.p.physical : S.p.mental;
  let e = 1;
  if (f > 40) e -= Math.min((f - 40) / 120, 0.5);
  e *= 0.6 + 0.4 * (S.p.health / 100);
  if (S.p.awake > C.LONG_AWAKE) e *= 0.85;
  return clamp(e, 0.3, 1);
}
export const effWord = v => v >= 0.9 ? _t("Yüksek") : v >= 0.75 ? _t("İyi") : v >= 0.55 ? _t("Düşük") : _t("Çok düşük");

// Başta hızlı, yükseldikçe çok yavaş: 20'de ~%64, 50'de ~%26, 80'de ~%7 hız (TRAIT_CURVE=1.6).
export const traitRate = v => Math.max(0.05, Math.pow(Math.max(0, 1 - v / 110), 1.4 * C.TRAIT_CURVE));
export function growTrait(id, amount) {
  if (!(id in S.p.traits) || !amount) return 0;
  const before = S.p.traits[id];
  // Kayıp: kötü karar, rüşvet, korkaklık. Kazançtaki yavaşlama kayıpta yok.
  if (amount < 0) { S.p.traits[id] = Math.max(0, before + amount); return S.p.traits[id] - before; }
  S.p.traits[id] = Math.min(100, before + amount * traitRate(before) * (hooks.zorKat ? hooks.zorKat() : 1));
  return S.p.traits[id] - before;
}

export const setState = st => { S.p.state = st; hooks.render(); };
export const setLoc = l => { S.p.loc = l; };

// ---------- gündüz dinlenmesi (günde en çok 30 dk)
export const restRemaining = () => Math.max(0, C.DAY_REST_LIMIT - S.p.restUsed);
export function restBlock(minutes) {
  if (S.p.state !== "uyanik") return _t("Şu an başka bir şeyle meşgulsün.");
  if (!isBetween(C.DAYTIME_FROM, C.DAYTIME_UNTIL)) return _t("Gündüz dinlenmesi 05:00–21:00 arası. Gece yatağa git.");
  if (restRemaining() <= 0) return _t("Bugünkü 30 dakikalık gündüz dinlenme hakkını kullandın.");
  if (minutes > restRemaining()) return _t("Bugün yalnızca ") + restRemaining() + _t(" dakika daha dinlenebilirsin.");
  return "";
}
export async function rest(minutes) {
  if (restBlock(minutes)) return;
  S.p.restUsed += minutes;
  setState("dinleniyor");
  await spend(minutes);
  setState("uyanik");
  journal(minutes + _t(" dakika dinlendin."), "beden");
  hooks.render();
}

// ---------- gece uykusu
// Günü hızlı geç: hedef saate kadar zaman akar. Çağrı, mektup ya da sahne gelince kendiliğinden durur.
export function gecOptions() {
  const m = mod(), o = [], ekle = (t, h) => { const d = h * 60 - m; if (d >= 45) o.push({ text: t + " (" + fmtTime(h * 60) + ")", minutes: d }); };
  ekle(_t("Öğleye kadar"), 12); ekle(_t("İkindiye kadar"), 16); if (!tahtta()) ekle(_t("Akşam sofrasına kadar"), 18.5); ekle(_t("Yatma vaktine kadar"), 20);
  return o.slice(0, 3);
}
export const gecBlock = () => S.p.state !== "uyanik" || R.spend ? _t("Şu an başka bir şeyle meşgulsün.") : R.scene ? _t("Önce sahneden çık.") : gecOptions().length ? "" : _t("Akşam oldu; artık yatağa gidebilirsin.");
export async function gec(minutes) {
  if (S.p.state !== "uyanik" || R.spend || R.scene) return;
  const t0 = S.t; R.gec = true;
  document.body.classList.add("gec");
  await spend(minutes, Math.max(30, minutes / 4));
  R.gec = false; document.body.classList.remove("gec");
  if (S.t - t0 >= 30) journal(_t("Zamanı akışına bıraktın: ") + fmtDur(S.t - t0) + ".", "beden");
  hooks.render();
}
export function gecDur() { if (R.gec) finishSpend(); }
export function sleepBlock() {
  if (S.p.state !== "uyanik") return _t("Şu an başka bir şeyle meşgulsün.");
  if (!isBetween(C.BED_FROM, C.BED_UNTIL)) return _t("20:00'den sonra yatabilirsin. Gündüz sedire uzan.");
  return "";
}
export function sleepOptions() {
  const o = [], until = minutesUntil(C.WAKE);
  if (until >= 30 && until <= 720) o.push({ text: _t("Sabaha kadar uyu (06:00, ") + fmtDur(until) + ")", minutes: until });
  for (const h of [8, 6, 4]) o.push({ text: h + _t(" saat uyu"), minutes: h * 60 });
  return o;
}
export async function sleep(minutes) {
  if (sleepBlock()) return;
  await travel("oda");
  const bedAt = S.t;
  if (hooks.dreamPick && !tahtta()) hooks.dreamPick(minutes);
  setState("uyuyor");
  // önce yatağa uzanırsın ve oda kararır (birkaç saniye), sonra uyku hızla akar, rüya görürsün
  R.sleepWoke = false;
  const first = Math.min(10, minutes);
  await spend(first, first / 7.2);
  // rüya on dört saniye sürer (kapanan kapı, sönen mum görülsün); rüyasız gece ve kâbus dokuz
  const uzun = R.dream && R.dream !== "kabus" && !tahtta(); if (!R.sleepWoke && minutes > first) await spend(minutes - first, Math.max(uzun ? 16 : 30, (minutes - first) / (uzun ? 14 : 9)));
  const slept = S.t - bedAt;
  setState("uyanik");
  let text = _t("Yatış ") + fmtTime(bedAt) + _t(", kalkış ") + fmtTime(S.t) + ": " + fmtDur(slept) + _t(" uyku.");
  if (slept < 360) text += _t(" Kısa bir uykuydu; tam dinlenemedin.");
  journal(text, "beden");
  if (hooks.dreamWake && !tahtta() && !R.ulakUyku) hooks.dreamWake(slept);
  if (S.w.counters.sabah === 1 && !tahtta() && !R.scene && hooks.ulakAc) hooks.ulakAc();   // "Baban yok"
  hooks.render();
}
// Uykudan erken kalkmak: hedefe varmadan sarmayı bitirir.
export function wakeEarly() { if (S.p.state === "uyuyor") { R.sleepWoke = true; finishSpend(); } }

// ============================================================ dünya
// Haberin geldiği gecenin ardından baban saraydan ayrılmış olur (oyunun kurgusu).
export const fatherAway = () => !tahtta() && !!S.w.counters.baba_yolda;

export function startDay() {
  S.w.flags = {};
  S.w.dinner = "bekliyor";
  CHARS.forEach(c => S.w.moods[c.id] = pick(c.moods));
  if (S.w.counters.haber === 1 && !S.w.counters.baba_yolda) S.w.counters.baba_yolda = 1;
}

function worldMinute() {
  const m = mod(), w = S.w, c = w.counters;
  const awake = S.p.state === "uyanik";
  if (m === C.DINNER_REMINDER && w.dinner === "bekliyor" && awake) {
    const here = S.p.loc === "anne";
    const far = !here && PLACES[S.p.loc] ? _t("Buradan yürüyerek ") + fmtDur(walkMinutes(S.p.loc, "anne")) + "." : "";
    callout({ kind: "call", kicker: _t("Yarım saat sonra"), title: _t("Akşam sofrası"), key: "sofra1",
      text: (here ? _t("Annenin dairesinde sofra hazırlanıyor; burada kal, 19:00'da oturursun.") : _t("Sofra 19:00'da annenin dairesinde kurulacak. ") + far) + " " + (fatherAway() ? _t("Annen seni bekleyecek.") : _t("Annen ve baban seni bekleyecek.")),
      gains: [[_t("Annenin sevgisi"), "+2"], [_t("Kaçırırsan"), "−1"]],
      buttons: here ? [] : [{ text: _t("Annenin dairesine git"), main: true, fn: () => hooks.goPlace && hooks.goPlace("anne") }, { text: _t("Birazdan") }] });
  }
  else if (m === C.DINNER_START && w.dinner === "bekliyor" && awake) {
    const here = S.p.loc === "anne";
    callout({ kind: "call", kicker: _t("Saat 19:00"), title: _t("Sofra kuruldu"), art: ART.sofra, key: "sofra2",
      text: (fatherAway() ? _t("Sini yere indi, tabaklar dizildi. Annen seni bekliyor.") : _t("Sini yere indi, tabaklar dizildi. Annen ve baban seni bekliyor.")) + " " + _t("19:30'a kadar katılabilirsin."),
      buttons: [{ text: here ? _t("Sofraya otur") : _t("Sofraya git"), main: true, fn: () => {
        if (S.p.loc === "anne") { if (R.scene) hooks.closeScene && hooks.closeScene(); hooks.openScene && hooks.openScene("yemek"); }
        else hooks.goPlace && hooks.goPlace("anne");
      } }, { text: _t("Şimdi değil") }] });
  }
  else if (m === C.DINNER_JOIN_UNTIL && w.dinner === "bekliyor") {
    w.dinner = "kacirildi";
    changeRel("anne", "sevgi", -1);
    journal(_t("Akşam sofrasına gitmedin. Annen yerini boş görünce sessiz kaldı."), "aile");
    hooks.toast(_t("Akşam sofrasını kaçırdın."));
  }
  // İlk gece saraya gizli bir ulak gelir. Oyuncu yalnızca gördüğünü bilir.
  if (m === C.NEWS_NIGHT && !c.haber) {
    c.haber = 1;
    if (hooks.ulakGel) hooks.ulakGel();   // ulak.js: gece sahnesi (uyuyorsan nal sesiyle uyanırsın)
  }
  if (m === C.NEWS_MORNING && c.baba_yolda && !c.yolda_haber) {
    c.yolda_haber = 1;
    journal(_t("Sabah, babanın gece birkaç adamıyla saraydan ayrıldığını öğrendin. Nereye gittiğini kimse söylemiyor; saray her zamankinden sessiz."), "olay", ["yolda"]);
c.sabah = 1;   // ulak.js: "Baban yok" sahnesi, oyuncu boşa çıkınca
  }
}

export const changeRel = (id, dim, amt) => { const r = S.w.rels[id]; if (hooks.zorRel) amt = hooks.zorRel(amt); if (r && hooks.iz) hooks.iz(id, dim, amt); if (r) r[dim] = clamp((r[dim] || 0) + amt, 0, 100); };
export const relWord = (id, dim) => {
  const v = S.w.rels[id][dim];
  return v >= 80 ? _t("Çok güçlü") : v >= 60 ? _t("Sıcak") : v >= 40 ? _t("Ilımlı") : v >= 20 ? _t("Mesafeli") : _t("Soğuk");
};
export const mood = id => S.w.moods[id] || "";
export const isKnown = id => !!S.w.known[id];
export function meet(id) {
  if (isKnown(id)) return;
  S.w.known[id] = true;
  const c = CHAR[id];
  journal(_t`${c.name} ile tanıştın (${lower(c.role)}).`, "olay");
}
const schedule = id => (id === "baba" && fatherAway()) ? (S.w.chapter >= 3 ? CHAR.baba.sultanSch : CHAR.baba.awaySch) : CHAR[id].sch;
const block = id => schedule(id).find(b => mod() >= b[0] && mod() < b[1]) || [0, 0, "", _t("Bilinmiyor"), 0];
export const availableNow = id => !!block(id)[4];
export const activityNow = id => hooks.simdiNe && hooks.simdiNe(id) || block(id)[3];
export const placeNow = id => block(id)[2];
export const placeAt = (id, m) => (schedule(id).find(b => m >= b[0] && m < b[1]) || [])[2] || "";   // o dakikada nerede
// Kişi günün o dakikasında bu yerde ve konuşmaya uygun mu?
export const freeAt = (id, m, yer) => schedule(id).some(b => m >= b[0] && m < b[1] && b[2] === yer && b[4]);

// ---------- akşam sofrası
export function dinnerJoinReason() {
  const w = S.w;
  if (w.dinner === "katildi") return _t("Bu akşam zaten sofradaydın.");
  if (w.dinner === "kacirildi") return _t("Bu akşamki sofrayı kaçırdın. Yarın 19:00'da yeniden kurulacak.");
  if (S.p.state !== "uyanik") return _t("Şu an başka bir şeyle meşgulsün.");
  const m = mod();
  if (m < C.DINNER_START) return _t("Sofra 19:00'da kurulur. ") + fmtDur(C.DINNER_START - m) + _t(" kaldı.");
  if (m >= C.DINNER_JOIN_UNTIL) return _t("Sofraya 19:30'a kadar katılabilirdin.");
  return "";
}
export function joinDinner() { if (dinnerJoinReason()) return false; S.w.dinner = "katildi"; return true; }
export function dinnerStatus() {
  if (S.w.dinner === "bekliyor") {
    const m = mod();
    if (m < C.DINNER_START) return _t("Akşam sofrası 19:00'da, annenin dairesinde. ") + fmtDur(C.DINNER_START - m) + _t(" kaldı.");
    if (m < C.DINNER_JOIN_UNTIL) return _t("Sofra kuruldu. 19:30'a kadar katılabilirsin.");
  }
  return { katildi: _t("Bu akşam sofradaydın."), kacirildi: _t("Bu akşamki sofrayı kaçırdın.") }[S.w.dinner] || "";
}

export const dinnerOpen = () => !tahtta() && S.w.dinner === "bekliyor" && isBetween(C.DINNER_START, C.DINNER_JOIN_UNTIL);

// ---------- faaliyet: süre geçer, yorgunluk eklenir, özellik verime göre gelişir
export async function perform(a) {
  setState("faaliyette");
  // Animasyonlu işler yavaş akar (a.real saniye); Premium'da ekrana dokununca hızlanır.
  const S0 = S;
  if (a.hemen) spendNow(a.minutes); else await spend(a.minutes, a.real ? a.minutes / a.real : undefined);
  if (S !== S0) return new Promise(() => {});   // iş sürerken oyun değişti: kazanç yeni oyuna yazılmaz
  const eff = efficiency(a.kind), gains = {};
  // Aynı şeyi gün içinde tekrar tekrar yapmak özellik kazandırmaz.
  let rep = 1;
  if (a.rep) {
    if (!S.w.rep || S.w.rep.day !== dayIndex()) S.w.rep = { day: dayIndex(), n: {} };
    const n = S.w.rep.n[a.rep] || 0;
    S.w.rep.n[a.rep] = n + 1;
    rep = C.REPEAT_GAIN[Math.min(n, C.REPEAT_GAIN.length - 1)];
  }
  const wis = a.kind === "zihinsel" ? wisdomMul() : 1;
  // yemekten gelen kısa süreli güç (mutfak): kebap bedenseli, şerbet zihinseli, tatlı sosyali artırır
  const bf = S.w.buff, food = bf && bf.until > S.t && (bf.kind === a.kind || bf.kind === "hepsi") ? bf.mul : 1;
  if (bf && bf.once && food > 1) S.w.buff = null;
  for (const id in a.traits) { const v = a.traits[id]; gains[id] = growTrait(id, v < 0 ? v : v * eff * rep * wis * food); }
  addFatigue(a.mental || 0, a.physical || 0);
  setState("uyanik");
  if (hooks.performed) try { hooks.performed(a); } catch (e) { console.warn(e); }
  return { gains, efficiency: eff, rep };
}

// ============================================================ yeni oyun
export function newGame(given, zor) {
  finishSpend();
  setS(freshState());
  S.w.zor = zor || "olagan";
  if (given) { S.p.given = given; S.p.name = princeName(given); }
  sehzadeOl(S.p.given || given);
  for (const [k, v] of Object.entries(huy(S.p.given).ilk)) S.p.traits[k] += v;   // seçilen şehzadenin iyi olduğu yan
  startDay();
  journal(_t("Kütahya sarayında, odanda uyandın. Bugün 16 Eylül 1566, pazartesi. Baban Şehzade Selim burada sancakbeyi; deden Sultan Süleyman Macaristan seferinde. Akşam yemeği 19:00'da annenin dairesinde."), "olay", ["baslangic"]);
  R.paused = false; R.lastSaveT = S.t; R.html = {};
  save();
}
