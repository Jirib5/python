// Ekranlar, üst çubuk, modal ve bildirimler.
import { gorevKart, kartBoya } from "./gorevkart.js";
import { kisaAd } from "./kimdir.js";
import { _t, isEN } from "./i18n.js";
import { kalipCevir } from "./ek.js";
import { C, TRAITS, TRAIT_GROUPS, CHAR, CHARS, FAMILY, LOCATIONS, STATE_NAMES, KIND_NAMES, MOODS, PLACES, MAP_PEOPLE, IMPORTANT_KINDS, IMPORTANT_TAGS } from "./config.js";
import { S, R, hooks, mod, dayIndex, dayPart, flag, tahtta } from "./state.js";
import { $, esc, lower, fmtTime, fmtDate, weekday, weekdayShort, fmtDur, MIN, sayi, dateFor } from "./util.js";
import {
  fatigueWord, fatigueTier, healthWord, healthTier, efficiency, effWord,
  restRemaining, restBlock, sleepBlock, dinnerJoinReason, dinnerStatus, dinnerOpen,
  availableNow, activityNow, placeNow, relWord, isKnown, mood, fatherAway, placeBlock, placeClosedOnly, walkMinutes,
} from "./sim.js";
import { paint } from "./art.js";
import { drawPlace } from "./placeart.js";
import { talkerCanvas, hasTalker, MOOD_EXPR } from "./talker.js";
import { drawMap } from "./map.js";
import { yildizlar } from "./scenes.js";
import { basamakHtml } from "./iz.js";
import { chapter, goalDone, activeGoals, isFree, LEARN_DAYS, clues, CLUE_TEXT, tahtPct } from "./story.js";
import { unread } from "./letters.js";
import { ITEMS, ITEM, CATEGORIES, akce, count, has, buyBlock, playerLook, unique, shopOpen, canSell, sellPrice, ownsOutfit, tastes, WEEKLY } from "./shop.js";
import { ihsanLine, ihsanDue, nisanCount, unvan, nextUnvan, NISAN } from "./rewards.js";
import { isPremium, isSupporter, speedMult } from "./premium.js";
import { closeness, tierOf, nextTier, lockedTalks } from "./talks.js";
const HUNER_SIM = { zeka: "kitap", gozlem: "goz", sabir: "kumsaati", kuvvet: "cekic", dayaniklilik: "ayak", binicilik: "kos", cesaret: "kilic", sosyal: "konus", ikna: "terazi", siyasi: "divan" };
const CLOSE_IDS = ["anne", "hoca", "ferhad", "bostanci"];
const TASTE_ICON = { 2: "♥", 1: "♡", 0: "·", "-1": "✗", "-2": "✗✗" };
import { HORSES, SLOTS, ownedHorses, curHorse, horseState, worn, horseDraw, itibar, itibarWord, needBlock } from "./horse.js";
import { drawFlat } from "./flat.js";
import { factsAbout, knownFans, knownHaters, srcName, FACTS, whoName } from "./facts.js";
import { traitRate } from "./sim.js";
import { drawItem } from "./icons.js";
import { simgeSvg } from "./simge.js";
import { hunerCiz } from "./hunerciz.js";
import { heybeHtml, inBag, rarity, RARITY } from "./heybe.js";
import { PROFILE } from "./chars.js";

// ============================================================ modal ve bildirim
let modalActs = [];
export const getModalActs = () => modalActs;
export function modal(title, body, acts, extraHtml = "", html = false) {
  modalActs = acts && acts.length ? acts : [{ text: _t("Tamam") }];
  $("m-title").textContent = title;
  { const o = $("m-og"); if (o) o.remove(); $("modal").classList.remove("ogt"); }
  // Açıklama ipuçları katmanda (1.15): ilk bakışta görünmez, "ⓘ" ile açılır
  if (html && body && body.includes('class="rw-tip"') && !body.includes("data-tips")) body = body.replace(/<p class="rw-tip">([\s\S]*?)<\/p>/g, (m, x) => `<details class="rw-tipd"><summary>ⓘ <span>${esc(_t("Nasıl işler?"))}</span></summary><p class="rw-tip">${x}</p></details>`);
  if (html) $("m-body").innerHTML = body; else $("m-body").textContent = body || "";
  const ki = modalActs.length > 1 || extraHtml ? modalActs.findIndex(a => a.text === _t("Kapat")) : -1;   // yanında başka düğme olan "Kapat"
  let mx = $("m-x"); if (!mx) { mx = document.createElement("div"); mx.id = "m-x"; $("m-title").before(mx); }
  mx.innerHTML = ki < 0 ? "" : `<button type="button" class="b s" data-modal="${ki}">${esc(_t("Kapat"))}</button>`;
  // Uzun pencere: kapatma düğmesi en alttadır, onun için köşede hep görünen bir ✕ durur
  { const kp = modalActs.length === 1 && !modalActs[0].fn ? 0 : modalActs.findIndex(a => a.text === _t("Kapat")); let k = $("m-k"); if (!k) { k = document.createElement("div"); k.id = "m-k"; mx.before(k); uzunBak(); }
    k.innerHTML = kp < 0 ? "" : `<button type="button" data-modal="${kp}" aria-label="${esc(_t("Kapat"))}" title="${esc(_t("Kapat"))}">✕</button>`; requestAnimationFrame(uzunMu); }
  $("m-acts").innerHTML = extraHtml + modalActs.map((a, i) =>
    `<button type="button" class="b${i === ki ? " kp" : ""}${a.small ? " s" : ""}${a.main ? " main" : ""}${a.danger ? " danger" : ""}" data-modal="${i}"${a.disabled ? " disabled" : ""}${a.reason ? _t` title="${esc(a.reason)}"` : ""}>${esc(a.text)}</button>`).join("");
  $("modal").classList.remove("story", "letterm", "wide", "rwm", "premm", "setm", "gim", "pvm", "gwm", "eyt", "dip");
  $("modal").classList.toggle("htm", !!html);
  $("modal").classList.toggle("tek", modalActs.length === 1 && !extraHtml);   // yalnız "Kapat" varsa yatay telefonda başlığın yanına geçer
  $("modal").classList.toggle("altta", modalActs.length <= 2 && !extraHtml && !$("m-k").innerHTML);   // ✕ olmayan uzun pencerede ("Anladım") düğme altta hep görünür
  $("modal").hidden = false;
  const focus = $("m-acts").querySelector("input, button");
  if (focus) focus.focus({ preventScroll: true });   // alçak ekranda pencere en alta kaymasın: başlık görünsün
  const box = $("modal").querySelector(".box"); if (box) box.scrollTop = 0;
}
export const closeModal = () => { $("modal").hidden = true; };
// pencere ekrana sığmıyorsa ".uzun" olur (içerik sonradan büyürse de)
function uzunMu() { const m = $("modal"), b = m && m.querySelector(".box"); if (!b || m.hidden) return; const a = $("m-acts").getBoundingClientRect(), r = b.getBoundingClientRect(); const tas = b.scrollHeight - b.clientHeight;
  m.classList.toggle("uzun", tas > 30 && (a.top > r.bottom - 12 || b.scrollTop > 0 || m.classList.contains("dip")));
  m.classList.toggle("dip", tas > 4 && a.height > 0 && a.height < 74 && a.height < r.height * .34); }   // 2.25: tek sıra düğme hep ekranın dibinde durur, "Anladım" aşağıda kaybolmaz
function uzunBak() { const b = $("modal").querySelector(".box"); if (typeof ResizeObserver === "function") { const o = new ResizeObserver(() => uzunMu()); o.observe($("m-body")); o.observe(b); } addEventListener("resize", uzunMu); }

// Mini oyun sürerken (R.hold) bildirimler oyunu örtmesin: kutu gizlenir, yeni bildirimler oyun bitince gösterilir
setInterval(() => document.body.classList.toggle("mg-on", !!R.hold && !saltanatta()), 250);
// Saltanatta R.hold hep açıktır (şehzade saati durur) ama bildirimler orada da görünmeli; savaş ve divan sahnesinde bekler
const saltanatta = () => document.documentElement.classList.contains("realm-on");
const acikMi = id => { const e = $(id); return !!e && !e.hidden; };
const busyOverlay = () => !!document.querySelector(".bov, #shelf") || (saltanatta() ? acikMi("rw-battle") || acikMi("rw-court") : R.hold);
const saatBagla = t => String(t).replace(/(\d\d:\d\d)–(\d\d:\d\d)/g, "$1\u2060–\u2060$2");   // "09:30–12:30" satır sonunda ortadan bölünmesin
export function toast(text, ms, cls) {
  if (busyOverlay()) return void setTimeout(() => toast(text, ms, cls), 600);   // mini oyun, satranç/mangala tahtası ya da kitaplık açıkken bekler
  const host = $("toasts"), el = document.createElement("div");
  if ([...host.children].some(e => e.textContent === saatBagla(text) && e.style.opacity !== "0")) return;   // aynı söz ekrandayken ikinci kez binmez (2.34)
  el.className = "toast" + (cls ? " " + cls : ""); el.textContent = saatBagla(text); host.appendChild(el);
  while (host.children.length > 2) host.firstChild.remove();
  const gone = () => { if (!$("modal").hidden) return setTimeout(gone, 1200); el.style.opacity = "0"; setTimeout(() => el.remove(), 400); };   // pencere açıkken bekler
  el.addEventListener("click", () => { el.style.opacity = "0"; setTimeout(() => el.remove(), 400); });   // dokununca kapanır
  setTimeout(gone, ms || Math.min(4200, 2200 + text.length * 25));
}

// Renkli olay bildirimi: başlık + metin; good (yeşil) · bad (kırmızı) · news (mavi) · gold
export function notice(title, text, kind = "news") {
  if (busyOverlay()) return void setTimeout(() => notice(title, text, kind), 600);
  const host = $("toasts"), el = document.createElement("div");
  el.className = "toast notice k-" + kind;
  const ic = { good: "✓", bad: "!", news: "✉", gold: "★" }[kind] || "✉";
  el.innerHTML = `<i class="nt-i" aria-hidden="true">${ic}</i><div><b>${esc(title)}</b><span>${esc(saatBagla(text))}</span></div>`;
  host.appendChild(el);
  while (host.children.length > 3) host.firstChild.remove();
  const gone = () => { if (!$("modal").hidden) return setTimeout(gone, 1200); el.style.opacity = "0"; setTimeout(() => el.remove(), 400); };
  el.addEventListener("click", () => { el.style.opacity = "0"; setTimeout(() => el.remove(), 400); });
  setTimeout(gone, Math.min(9000, 4500 + text.length * 25));
}

// ============================================================ küçük parçalar
// Günlük kayıtları yazıldığı dilde saklanır; dil değişince bilinen kayıtlar (ya da "önek: ayrıntı" biçimindekilerin öneki) çevrilir
const JT = new Map();
function jText(t) {
  if (!isEN || !t) return t;
  if (JT.has(t)) return JT.get(t);
  const tr = x => { const w = _t(x); return w !== x ? w : null; };
  if (/^Öğrendin \(/.test(t)) { const v = "Learned (" + t.slice(10); JT.set(t, v.includes(": ") ? v.slice(0, v.indexOf(": ") + 2) + jText(v.slice(v.indexOf(": ") + 2)) : v); return JT.get(t); }
  let out = tr(t) || kalipCevir(t, tr);   // "{} tımar ettin." gibi şablonla yazılmış kayıtlar
  // "önek: ayrıntı" → iki yanı ayrı ayrı
  if (!out && t.includes(": ")) { const i = t.indexOf(": "), l = t.slice(0, i), r = t.slice(i + 2); const L = tr(l) || tr(l + ": "), R = jText(r); if (L || R !== r) out = (L ? L.replace(/:\s*$/, "") : l) + ": " + R; }
  // ad + bilinen kuyruk ("Kırat" + "'ı tımar ettin; …") ya da bilinen baş + ad
  if (!out) for (let i = 1; i < Math.min(t.length - 4, 48) && !out; i++) if (/['’ ]/.test(t[i])) { const w = tr(t.slice(i)); if (w) out = t.slice(0, i) + w; }
  if (!out) for (let j = t.length - 1; j > 6 && !out; j--) if (/[ :(]/.test(t[j])) { const w = tr(t.slice(0, j + 1)); if (w) out = w + t.slice(j + 1); }
  out = out || t; JT.set(t, out); return out;
}
export const card = (title, inner, cls = "") => `<div class="card${cls ? " " + cls : ""}"><h3>${esc(title)}</h3>${inner}</div>`;
export const p = (t, cls = "") => `<p${cls ? _t` class="${cls}"` : ""}>${esc(t)}</p>`;
export const btn = (text, act, arg = "", o = {}) =>
  `<button type="button" class="b${o.s ? " s" : ""}${o.on ? " on" : ""}${o.main ? " main" : ""}" data-act="${act}" data-arg="${esc(arg)}"${o.disabled ? " disabled" : ""}>${esc(text)}</button>`;
const relLine = (id, dim, name) => {
  const v = S.w.rels[id][dim], n = v >= 80 ? 5 : v >= 60 ? 4 : v >= 40 ? 3 : v >= 20 ? 2 : 1;
  return `<div class="rel" title="${esc(relWord(id, dim))}"><span>${name}</span><i aria-label="${esc(relWord(id, dim))}">${"◆".repeat(n)}<u>${"◇".repeat(5 - n)}</u></i></div>`;
};
export const row = inner => `<div class="row">${inner}</div>`;
const gorevGit = id => hooks.gorevGit ? hooks.gorevGit(id) : "";
const moodName = m => (MOODS[m] || [m])[0];

export function stateGrid() {
  const pl = S.p;
  const cell = (label, word, tier) => `<div class="t${tier}"><span>${label}</span><b>${esc(word)}</b></div>`;
  const it = itibar();
  return `<div class="state">${cell(_t("Zihin"), fatigueWord(pl.mental), fatigueTier(pl.mental))}${cell(_t("Beden"), fatigueWord(pl.physical), fatigueTier(pl.physical))}${cell(_t("Sağlık"), healthWord(), healthTier())}${tahtta() ? "" : cell(_t("İtibar"), itibarWord(it) + " · " + Math.floor(it), it >= 30 ? 1 : 2)}</div>`;
}


// Mektup kartı: parşömen, mühür, imza
const SENDER = { murad: [_t("Ağabeyin Murad'dan"), _t("Murad"), _t("Manisa")], ismihan: [_t("Ablan İsmihan'dan"), _t("İsmihan"), _t("İstanbul")],
  sokollu: [_t("Sokollu Paşa'dan"), _t("Sokollu"), _t("İstanbul")], baba: [_t("Babandan"), _t("Selim"), _t("İstanbul")] };
function letterCard(l, i) {
  const s = SENDER[l.from] || [l.from, l.from, ""];
  return `<button type="button" class="parch${l.read ? "" : " new"}" data-act="letter" data-arg="${i}"><span class="seal" aria-hidden="true">${esc(s[1][0])}</span>`
    + `<span class="from">${esc(s[0])}</span><span class="when">${esc(s[2])} · ${esc(fmtDate(l.day))}</span>`
    + `<span class="ink">${esc(l.text.length > 90 ? l.text.slice(0, 88) + "…" : l.text)}</span>${l.read ? "" : _t`<span class="tag on">Yeni · açmak için dokun</span>`}</button>`;
}
export function letterHtml(l) {
  const s = SENDER[l.from] || [l.from, l.from, ""];
  return _t`<div class="scroll"><div class="rod"></div><div class="sheet"><div class="besmele">Bismillâhirrahmânirrahîm</div>`
    + `<div class="lhead">${esc(s[2])} · ${esc(fmtDate(l.day))}</div><p class="ltext">${esc(l.text)}</p>`
    + `<div class="sign">${esc(s[1])}</div><div class="wax" aria-hidden="true"><span>${esc(s[1][0])}</span></div></div><div class="rod"></div></div>`;
}

// Ahırın: bindiğin at, takımı ve diğer atların
function stablePanel() {
  const h = horseState(), hz = curHorse();
  const horses = ownedHorses().map(id => btn((id === h.cur ? "✓ " : "") + HORSES[id].name, "ride", id, { s: 1, on: id === h.cur })).join("");
  const slots = SLOTS.map(([slot, name]) => {
    const w = worn(slot), mine = ITEMS.filter(i => i.kind === "tack" && i.slot === slot && has(i.id));
    return `<div class="slot"><span>${esc(name)}</span><b>${w ? esc(w.name) : slot === "yular" ? _t("Kenevir yular") : _t("Boş")}</b>${mine.filter(i => !w || i.id !== w.id).map(i => btn(_t("Tak: ") + i.name, "equip", i.id, { s: 1 })).join("")}${w ? btn(_t("Çıkar"), "equip", w.id, { s: 1 }) : ""}</div>`;
  }).join("");
  const feed = ownedHorses().filter(id => !(S.w.supGift || {})[id]).reduce((a, id) => a + HORSES[id].feed, 0);
  return _t`<div class="card stable"><div class="stv"><canvas data-horseview aria-label="${esc(hz.name)} ahırda"></canvas></div><div class="sti"><h3>Ahırın · ${esc(hz.name)} <small>${esc(hz.breed)}</small></h3>`
    + _t`<p class="small hstat">Hız ${hz.hiz} · Nefes ${hz.dayan} · Uysallık ${hz.uysal} · Bağ ${Math.round(h.bond)}</p>`
    + `<p class="small muted">${esc(hz.info)}</p><div class="row">${horses}</div><div class="slots">${slots}</div>`
    + _t`<p class="small muted">İtibarın: <b>${Math.floor(itibar())}</b> (${esc(itibarWord())}) · Binicilik: <b>${Math.floor(S.p.traits.binicilik || 0)}</b>${feed ? _t(" · Ahır masrafı haftada ") + feed * 7 + _t(" akçe (cuma harçlığından düşer)") : ""}</p></div></div>`;
}
let hvRaf = 0;
function horseView() {
  cancelAnimationFrame(hvRaf);
  const cv = document.querySelector("[data-horseview]"); if (!cv) return;
  const loop = () => {
    if (!cv.isConnected) return;
    paint(cv, (ctx, w, h) => drawFlat(ctx, w, h, 720, "ahir", { quiet: true, noTalk: true, horse: horseDraw(), fy: 0.86 }));
    hvRaf = requestAnimationFrame(loop);
  };
  loop();
}

// ============================================================ ekranlar
const SCREENS = {
  gorev() {
    const sub = R.gSub || "gorev", ch = chapter(), free = isFree();
    const tabs = `<div class="g-sub">${[["gorev", _t("Görevler")], ["ipucu", _t("İpuçları")]].map(([k, n]) => `<button type="button" class="chip${k === sub ? " on" : ""}" data-act="gsub" data-arg="${k}">${esc(n)}${k === "ipucu" && clues() ? ` <b>${clues()}</b>` : ""}</button>`).join("")}</div>`;
    if (sub === "ipucu") {
      const keys = Object.keys(CLUE_TEXT), c = S.w.counters, have = keys.filter(k => c[k]);
      const WHO = { ipucu_avlu: _t("Avlu · Davud"), ipucu_ahir: _t("Ahır · Seyis Hasan"), ipucu_anne: _t("Annenin dairesi"), ipucu_katip: _t("Selamlık · Kâtip") };
      const list = keys.map(k => c[k] ? `<li class="done"><i aria-hidden="true">✦</i><span><b>${esc(WHO[k])}</b>${esc(CLUE_TEXT[k])}</span></li>` : `<li><i aria-hidden="true">?</i><span><b>${esc(WHO[k])}</b><em>${esc(_t("Henüz bilmiyorsun."))}</em></span></li>`).join("");
      const can = S.w.chapter === 2 && !c.tahmin_dogru && have.length >= 3 && !flag("tahmin_dene");
      const done = !!c.tahmin_dogru;
      const why = done ? _t("Çözdün: baban İstanbul'a gitti.") : S.w.chapter < 2 ? _t("İpuçları babanın gittiği gece toplanır (2. bölüm).") : have.length < 3 ? _t`Birleştirmek için en az 3 ipucu gerekir (sende ${have.length}).` : (flag("tahmin_dene") ? _t("Bugün denedin; yarın kafan dinçken yeniden düşün.") : "");
      return tabs + card(_t("İpuçları · ") + have.length + "/" + keys.length, `<ul class="goals clues">${list}</ul>` + p(why, "small") + (can ? row(btn(_t("İpuçlarını birleştir (20 dk)"), "deduce", "", { main: 1 })) : ""), "wide");
    }
    const goals = activeGoals().map(g => gorevKart({ id: g.id, ad: g.text.split(/[:(]/)[0].trim(), ilerle: g.progress ? g.progress() : "", nasil: !free && g.how ? g.how : "" })).join("");
    const pct = tahtPct();
    const qc = hooks.questCard ? hooks.questCard() : "";
    return tabs + `<div class="pgv-iki"><div>` + qc
      + (goals ? card(_t("Bölüm ") + S.w.chapter + " · " + ch.title, `<ul class="goals">${goals}</ul>`, "wide chap") : qc ? "" : card(_t("Bölüm ") + S.w.chapter + " · " + ch.title, p(_t("Sarayda bir iş yap, ilk görevin hemen gelir. Annen, baban ve hocan seni bekliyor."), "muted") + row(btn(_t("Haritayı aç"), "tab", "saray", { main: 1 })), "wide chap")) + "</div><div>"
      + card(_t("Taht hazırlığı") + " · " + (isEN ? pct + "%" : "%" + pct), basamakHtml(pct), "wide") + (hooks.sirKart ? hooks.sirKart() : "") + "</div></div>";
  },
  carsi() {
    const cat = R.shopCat || "kiyafet";
    const chips = CATEGORIES.map(([id, name]) => `<button type="button" class="chip${id === cat ? " on" : ""}" data-act="cat" data-arg="${id}">${esc(name)}</button>`).join("");
    // Ahırdan gelince: yalnızca sahip olduğun atlar ve takımlar, geri dönüş tuşuyla.
    const stableOnly = !!R.stableOnly, chestOnly = !stableOnly && !!R.chestOnly;
    const mallar = ITEMS.filter(i => chestOnly ? i.cat === "kiyafet" && (i.price > 0 || i.kind === "outfit" || i.special) : stableOnly ? (i.kind === "horse" || i.kind === "tack") && (i.kind === "horse" ? count(i.id) > 0 || horseState().cur === i.id : count(i.id) > 0) : i.cat === cat && (i.price > 0 || i.kind === "outfit" || i.special)).filter(i => !(i.special === "prem" || i.special === "sup") || (i.kind === "outfit" ? ownsOutfit(i) : count(i.id) > 0));
    // Raf (2.41): mallar küçük kutularda dizilir, dokunulan mal yanda tek kartta açılır
    const sec = mallar.find(x => x.id === R.mal) || mallar.find(x => !buyBlock(x)) || mallar[0];
    const raf = mallar.length ? `<div class="raf"><div class="raf-g">${mallar.map(it => { const n = count(it.id), var1 = it.kind === "outfit" ? ownsOutfit(it) : n > 0, ustte = it.kind === "outfit" && S.p.outfit === it.id || it.kind === "plume" && S.p.plume && n || it.kind === "horse" && horseState().cur === it.id || it.kind === "tack" && horseState().wear[it.slot] === it.id;
      return `<button type="button" class="raf-k${it === sec ? " on" : ""}${var1 ? " var" : ""}" data-act="mal" data-arg="${it.id}" aria-pressed="${it === sec}" aria-label="${esc(it.name)}"><canvas data-icon="${it.id}" aria-hidden="true"></canvas><b>${esc(it.name)}</b><small>${ustte ? "✓" : var1 ? (unique(it) ? esc(_t("Senin")) : "×" + n) : it.price ? `<i></i>${sayi(it.price)}` : "🔒"}</small></button>`; }).join("")}</div><div class="raf-p">` : "";
    const cards = (sec ? [sec] : []).map(it => {
      const n = count(it.id), worn = (it.kind === "outfit" && S.p.outfit === it.id) || (it.kind === "plume" && S.p.plume && n);
      const owned = it.kind === "outfit" ? ownsOutfit(it) : it.special ? n > 0 : (it.price === 0 || n > 0);
      const reason = buyBlock(it);
      let acts = "";
      const sellable = canSell(it) === "ok", sellBtn = sellable ? btn(_t("Sat · ") + sellPrice(it), "sell", it.id, { s: 1 }) : "";
      if (it.special && !owned) {
        acts += `<span class="tag">🔒 ${esc(it.special === "sup" ? _t("Yalnız kurucu destekçilere") : it.special === "prem" ? _t("Premium günlük ihsanıyla açılır") : it.special === "kervan" ? _t("Yalnız Hacı Ömer'in kervanı getirir") : it.special === "sehir" ? _t("Yalnız Kütahya çarşısında") : _t("Yedi gün üst üste günlük ihsanını al"))}</span>`;
      } else if (it.kind === "horse") {
        if (owned) acts += horseState().cur === it.id ? _t`<span class="tag on">Bindiğin at</span>` : btn(_t("Bu ata geç"), "ride", it.id, { main: true }) + sellBtn;
        else acts += btn(_t("Satın al"), "buy", it.id, { main: !reason, disabled: !!reason });
      } else if (it.kind === "tack") {
        if (owned) { const on = horseState().wear[it.slot] === it.id; acts += btn(on ? _t("Çıkar") : _t("Tak"), "equip", it.id, { main: !on }) + sellBtn; }
        else acts += btn(_t("Satın al"), "buy", it.id, { main: !reason, disabled: !!reason });
      } else if (it.kind === "outfit" || it.kind === "plume") {
        if (owned) acts += btn(worn ? (it.kind === "plume" ? _t("Çıkar") : _t("Giyiliyor")) : _t("Giy"), "wear", it.id, { main: !worn, disabled: worn && it.kind === "outfit" }) + (it.price ? sellBtn : "");
        else acts += btn(_t("Satın al"), "buy", it.id, { main: !reason, disabled: !!reason });
      } else if (unique(it)) {
        acts += owned ? _t`<span class="tag on">Sende var</span>` + sellBtn : btn(_t("Satın al"), "buy", it.id, { main: !reason, disabled: !!reason });
      } else {
        acts += btn(_t("Satın al"), "buy", it.id, { main: !reason, disabled: !!reason });
        if ((it.use || it.buff) && n) acts += btn(_t("Kullan"), "use", it.id, { s: 1 });
      }
      const status = !unique(it) && n ? _t`<span class="tag">Sende: ${n}</span>` : "";
      // Kimin sevip sevmediği: tanıyanlardan duydukların ve kendi denediklerin
      let fanTxt = "";
      if (it.kind === "gift") {
        const lines = [], seen = new Set();
        for (const f of knownFans(it.id)) { seen.add(f.about); lines.push(_t`<span class="lk">♥ ${esc(whoName(f.about))} bunu sever <em>(${esc(srcName(f))} söyledi)</em></span>`); }
        for (const f of knownHaters(it.id)) { seen.add(f.about); lines.push(_t`<span class="dl">✗ ${esc(whoName(f.about))} bundan hoşlanmaz <em>(${esc(srcName(f))} söyledi)</em></span>`); }
        const tried = tastes()[it.id] || {};
        for (const who in tried) {
          if (seen.has(who)) continue;
          const v = tried[who];
          lines.push(`<span class="${v > 0 ? "lk" : v < 0 ? "dl" : "nt"}">${v >= 2 ? "♥" : v === 1 ? "♡" : v < 0 ? "✗" : "·"} ${esc(whoName(who))} ${v >= 2 ? _t("bayıldı") : v === 1 ? _t("sevdi") : v === 0 ? _t("nazikçe aldı") : v === -1 ? _t("hoşlanmadı") : _t("çok kırıldı")} <em>(${_t("denedin")})</em></span>`);
        }
        if (lines.length) fanTxt = `<p class="fan">${lines.join("<br>")}</p>`;
      }
      const nb = !owned && needBlock(it) ? p("🔒 " + needBlock(it), _t("small lockr")) : "";
      const hs = it.kind === "horse" ? _t`<p class="small hstat">Hız ${HORSES[it.id].hiz} · Nefes ${HORSES[it.id].dayan} · Uysallık ${HORSES[it.id].uysal}</p>` : "";
      return `<div class="card item${owned && unique(it) ? " owned" : ""}${it.kind === "horse" || it.kind === "tack" ? " " + it.kind : ""}"><div class="ihead"><canvas data-icon="${it.id}" aria-hidden="true"></canvas><div><h3>${esc(it.name)}</h3>${rarity(it) ? `<span class="rar r${rarity(it)}">${esc(RARITY[rarity(it)])}</span>` : ""}${it.price ? _t`<div class="price"><i></i>${sayi(it.price)} akçe</div>` : owned ? _t`<div class="price">Senin</div>` : `<div class="price">${esc(_t("Satılmaz"))}</div>`}${status}</div></div>`
        + hs + (it.info ? `<p class="muted raf-i">${esc(it.info)}</p>` : "") + fanTxt + nb + (!nb && !owned && reason && !it.special ? p(reason, "small") : "") + row(acts) + `</div>`;
    }).join("");
    const tezgah = raf ? raf + cards + `</div></div>` : "";
    const stable = cat === "at" || stableOnly ? stablePanel() : "";
    if (stableOnly) return _t`<div class="shophead"><div><h1>Ahır · Atların ve takımın</h1><p class="sub">Atını seç, takımını tak.</p></div>`
      + btn(_t("Ahıra dön"), "backahir", "", { main: 1 }) + `</div>${stable}<div>${tezgah || p(_t("Elindeki takım bu kadar. Yenilerini Hacı Ömer'in sandıklarından ya da çarşıdan alabilirsin."), "muted")}</div>`;
    if (chestOnly) return _t`<div class="shophead"><div><h1>Avlu · Hacı Ömer'in sandıkları</h1><p class="sub">Kaftan, kürk, sorguç.</p></div><div class="purse"><i></i><b>${akce()}</b><span>akçe</span></div>`
      + btn(_t("Avluya dön"), "backavlu", "", { main: 1 }) + `</div>${tezgah}`;
    return `<div class="crs">` + _t`<div class="shophead"><div><h1>Çarşı</h1><p class="sub" title="${esc(_t`Saray tüccarı Hacı Ömer avludaki tezgâhını 08:00'de açar, ikindiden sonra, 18:00'de kapatır. Harçlığın her cuma gelir: haftada ${WEEKLY} akçe. Kimin neyi sevdiğini ancak onları tanıyanlardan öğrenirsin.`)}">🕗 08:00–18:00 · 💰 ${tahtta() ? _t("Has hazineden her dönem: +200 akçe") : _t`Cuma: +${WEEKLY} akçe`}</p>${shopOpen() ? _t`<span class="tag on">Çarşı açık · 18:00'e kadar</span>` : _t`<span class="tag off">Çarşı kapalı · 08:00'de açılır</span>`}</div><div class="purse"><i></i><b>${akce()}</b><span>akçe</span></div></div>`
      + (hooks.caravanInfo && !tahtta() ? `<p class="small caravan-note">🐪 ${esc(hooks.caravanInfo())}</p>` : "")
      + `<div class="chips shopcats">${chips}</div>${tezgah}${stable}</div>`;
  },

  bugun() {
    const pl = S.p;
    const sReason = sleepBlock();
    const ch = chapter();
    const free = isFree();
    // İlk iki gün sade: takvim, günün sözü, taht yolu, beden ayrıntısı ve boş heybe sonra açılır.
    const early = !free && dayIndex() < 2, hr = Math.floor((S.t % 1440) / 60);
    const chapHead = free ? _t("Gün ") + (dayIndex() + 1) + " · " + _t("Fırsatlar") : _t("Gün ") + (dayIndex() + 1) + " · " + _t("Hedefler");
    const taht = card(_t("Taht yolu"), hooks.tahtKart());
    // Bugün sarayda olacaklar: büyük olaylar (★) ve her gün tekrar eden işler
    const evs = hooks.todayEvents ? hooks.todayEvents() : [];
    const stars = evs.filter(e => !e.daily || e.star), daily = evs.filter(e => e.daily && !e.star);
    // şimdi olana hemen gidilir; ileri saatli işte zaman hızla akar ve tam vaktinde yola çıkılır
    const gitDugme = e => R.gec || R.travelling ? "" : e.now ? btn(S.p.loc !== e.place ? _t("Git") : _t("İçeri gir"), "go", e.place + ":" + e.id, { s: 1, main: 1 }) : e.from > mod() && e.from <= 1170 ? btn(_t("Vaktinde git"), "vakit", e.place + ":" + e.from + ":" + e.id, { s: 1 }) : "";
    const evRow = e => `<li class="star${e.now ? " now" : ""}"><div><b>★ ${esc(e.title)}</b><span>${esc(e.placeName)} · ${esc(e.when)}${e.now ? _t(" · şimdi") : ""}</span></div>`
      + gitDugme(e) + `</li>`;
    const nextG = activeGoals()[0], gt = hooks.guideTitle ? hooks.guideTitle() : "";
    const nextT = [gt && [gt, hooks.guideId()], nextG && [nextG.text.split(/[:(]/)[0].trim(), nextG.id]].filter(Boolean);
    // İlk gün en çok üç iş görünür; kalanı "Tümü"nün altında durur.
    const first = !free && dayIndex() === 0;
    const daily1 = e => `<li${e.now ? ' class="now"' : ""}><span>${esc(e.title)}</span><i>${esc(e.placeName)} · ${esc(e.when)}</i>${gitDugme(e)}</li>`;
    if (first) {
      const room = Math.max(0, 3 - nextT.length), all = [...stars, ...daily], top = all.slice(0, room), rest = all.slice(room);
      R.html.firstEv = all.length ? card(_t("Bugün sarayda"), `<ul class="evl">` + top.map(evRow).join("") + `</ul>`
        + (rest.length ? `<details class="daily"><summary>${_t("Tümü")} · ${rest.length}</summary><ul class="dl">` + rest.map(daily1).join("") + `</ul></details>` : ""), _t("wide evc")) : "";
    }
    const gecBtn = hr >= 5 && hr < 20 ? btn(R.gec ? _t("Durdur") : _t("⏩ Günü hızlı geç"), "gec", "", { s: 1, main: !!R.gec }) : "";
    const evCard0 = first ? R.html.firstEv : stars.length || daily.length ? card(_t("Bugün sarayda"), (stars.length ? `<ul class="evl">` + stars.map(evRow).join("") + `</ul>` : "")
      + (daily.length ? _t`<details class="daily"><summary>Günlük işler · ${daily.length}</summary><ul class="dl">` + daily.map(e => `<li${e.now ? ' class="now"' : ""}><span>${esc(e.title)}</span><i>${esc(e.placeName)} · ${esc(e.when)}</i>${gitDugme(e)}</li>`).join("") + `</ul></details>` : ""), _t("wide evc")) : "";
    const cal = hooks.calendar ? hooks.calendar() : null;
    const calCard = cal ? card(_t("Takvim · ") + cal.hijri, (cal.today ? `<p class="holy ${cal.today.kind}"><b>${esc(cal.today.name)}</b> ${esc(cal.today.short)}</p>` : "")
      + (cal.ucAylar && (!cal.today || cal.today.kind !== "ay") ? p(_t("Üç Aylar'dasın: Recep, Şaban, Ramazan."), "small") : "")
      + (hooks.calendarNote && hooks.calendarNote() ? p(hooks.calendarNote(), "small") : "")
      + `<ul class="hol">` + cal.next.map(n => `<li><span>${esc(n.name)}</span><b>${n.in === 1 ? _t("yarın") : n.in + _t(" gün sonra")}</b></li>`).join("") + `</ul>`, _t("wide calc")) : "";
    // sol sütun: takvim ve günün sözü
    const SOZ = [
      [_t("Halk içinde muteber bir nesne yok devlet gibi; olmaya devlet cihanda bir nefes sıhhat gibi."), _t("Kanuni Sultan Süleyman (Muhibbî)")],
      [_t("Adalet mülkün temelidir."), _t("eski söz")],
      [_t("Bilgi sultanların süsüdür; cahil sultan, kör kılıçtır."), _t("Hoca Sinan Efendi'nin öğüdü")],
      [_t("Ağaç yaşken eğilir."), _t("atasözü")],
      [_t("Bir ülkeyi yıkmak bir günlük iş, kurmak bir ömürlük."), _t("Lala'nın sözü")],
      [_t("Söz ola kese savaşı, söz ola kestire başı."), "Yunus Emre"],
      [_t("Padişah olan, önce kendi nefsine hükmeder."), _t("Kâbusname'den")],
      [_t("Sabır acıdır, meyvesi tatlıdır."), _t("atasözü")],
      [_t("Kişi kendi ününü kılıçla değil, adaletle kazanır."), _t("Ferhad Ağa'nın sözü")],
    ];
    const soz = SOZ[dayIndex() % SOZ.length];
    const sozCard = `<div class="card side soz"><p>“${esc(soz[0])}”</p><small>— ${esc(soz[1])}</small></div>`;
    const evCard = evCard0 && gecBtn ? evCard0.replace(/<h3>(.*?)<\/h3>/, `<div class="kbas"><h3>$1</h3>${gecBtn}</div>`) : evCard0;
    R.html.sideNext = early ? evCard : "";
    // Görevler ayrı sekmede (1.11): Bugün'de yalnızca kısa bir özet
    const gSum = nextT.length ? card(chapHead, nextT.map(([t, id]) => `<div class="gs"><p>✦ ${esc(t)}</p>${gorevGit(id)}</div>`).join(""), "wide chap").replace(/<h3>(.*?)<\/h3>/, `<div class="kbas"><h3>$1</h3>${btn(_t("Görevlere bak"), "tab", "gorev", { s: 1 })}</div>`) : "";
    const gecCard = !evCard0 && gecBtn ? card(_t("Zaman"), row(gecBtn)) : "";
    const uyku = sReason && hr < 18 && hr >= 6 ? "" : card(_t("Uyku"), row(btn(_t("Yatağa git"), "bed", "", { disabled: !!sReason })) + (sReason ? p(sReason, "small") : ""));
    if (early) return gSum + gecCard + (ITEMS.some(inBag) ? heybeHtml() : "") + uyku;
    // Beş küçük sekme (2.42): iş, taht yolu, beden, heybe, takvim ayrı ayrı açılır; sayfa kaymaz
    const gece = hr >= 20 || hr < 5, PANO = {
      is: ["onay", _t("İşler"), () => gSum + evCard + gecCard + (gece ? uyku : "")],
      taht: ["tac", _t("Taht"), () => taht],
      beden: ["yatak", _t("Beden"), () => card(_t("Bedenin"), stateGrid() + row(btn(_t("Ayrıntılar"), "body", "", { s: 1 })), "wide") + uyku],
      heybe: ["kese", _t("Heybe"), () => heybeHtml()],
      takvim: ["yildiz", _t("Takvim"), () => calCard + sozCard],
    }, acik = PANO[R.pano] ? R.pano : "is";
    return `<div class="pno" role="tablist">` + Object.entries(PANO).map(([k, v]) => `<button type="button" role="tab" class="pno-k${k === acik ? " on" : ""}" data-act="bgn" data-arg="${k}" aria-selected="${k === acik}">${simgeSvg(v[0])}<b>${esc(v[1])}</b>${k === "is" && stars.some(e => e.now) ? "<i></i>" : ""}</button>`).join("") + `</div>` + PANO[acik][2]();
  },

  saray() {
    const id = R.mapSel || S.p.loc, pl = PLACES[id];
    const extraChips = hooks.extraChips ? hooks.extraChips(id) : "";
    if (!pl && hooks.extraPanel) return { panel: hooks.extraPanel(id), chips: Object.keys(PLACES).map(k => `<button type="button" class="chip${k === S.p.loc ? " here" : ""}" data-act="sel" data-arg="${k}">${esc(PLACES[k].short)}</button>`).join("") + extraChips };
    const people = tahtta() ? hooks.tahtKisi(id) : MAP_PEOPLE.filter(c => placeNow(c) === id && isKnown(c)).map(c => CHAR[c].name);
    const atHere = S.p.loc === id;
    const dinner = id === "anne" && dinnerOpen();
    const block = dinner ? dinnerJoinReason() : placeBlock(id);
    const hours = pl.hours ? _t("Açık: ") + fmtTime(pl.hours[0]) + "–" + fmtTime(pl.hours[1]) : _t("Her saat açık");
    let walk = atHere ? _t("Şu an buradasın.") : _t("Yürüyerek ") + fmtDur(walkMinutes(S.p.loc, id)) + ".";
    if (S.p.state === "yolda" && S.p.travel) walk = _t`${PLACES[S.p.travel.to].name} yolundasın…`;
    const label = dinner ? _t("Sofraya otur") : atHere ? _t("İçeri gir") : _t("Git");
    let inner = `<h2>${esc(pl.name)}</h2>` + p(pl.info, "muted") + p(hours + " · " + walk, "small");
    if (people.length) inner += p(_t("Burada: ") + people.join(", "));
    if (id === "baba" && fatherAway()) inner += p(_t("Baban sarayda değil."), "small");
    const yil = yildizlar(kimBurada)[id] || []; if (yil.length) inner += `<ul class="hr-y">${yil.slice(0, 3).map(t => `<li>${esc(t)}</li>`).join("")}</ul>`;
    const closedOnly = !dinner && !atHere && placeClosedOnly(id);
    inner += row(btn(label, "go", id, { main: !block, disabled: (!!block && !closedOnly) || R.travelling }));
    if (block && !R.travelling) inner += p(block, "warn");
    const chips = Object.keys(PLACES).map(k => `<button type="button" class="chip${k === id ? " on" : ""}${k === S.p.loc ? " here" : ""}" data-act="sel" data-arg="${k}">${esc(PLACES[k].short)}</button>`).join("") + extraChips;
    return { panel: inner, chips };
  },

  aile() {
    // Yakınlık: sevgi ile güvenin ortalaması. Sırlar ve öğütler buna göre açılır.
    const closeLine = id => {
      const cl = closeness(id), nx = nextTier(cl), lk = lockedTalks(id);
      let t = _t`<div class="close"><b>Yakınlık: ${esc(tierOf(cl))}</b>`;
      if (lk.n && tierOf(lk.at) === tierOf(cl)) t += `<span>${_t("Biraz daha yakınlaşınca anlatacakları var.")}</span>`;
      else if (lk.n) t += _t`<span>${lk.at >= 80 ? _t("Sana henüz açmadığı sırlar var.") : _t("Sana henüz anlatmadığı şeyler var.")} ${esc(tierOf(lk.at))} olunca anlatmaya başlar.</span>`;
      else if (nx) t += _t`<span>${esc(nx.name)} olunca sana daha sıcak davranır.</span>`;
      const tried = Object.entries(tastes()).filter(([, w]) => w[id] !== undefined).map(([it, w]) => (TASTE_ICON[w[id]] || "") + " " + (ITEM[it] ? ITEM[it].name : it));
      if (tried.length) t += _t`<span class="gifts">Verdiğin hediyeler: ${esc(tried.join(", "))}</span>`;
      return t + `</div>`;
    };
    const person = id => {
      const c = CHAR[id];
      const away = c.away || (id === "baba" && fatherAway());
      const role = (S.w.chapter >= 3 && c.sultanRole ? c.sultanRole : c.role) + " · " + (c.approx ? _t("yaklaşık ") : "") + c.age + _t(" yaşında") + (c.historical ? " · 📜" : "");
      let inner = `<div class="person"><div class="pframe"><canvas data-portrait="${id}" aria-hidden="true"></canvas></div><div class="pinfo">`
        + p(role, "muted")
        + p(away ? _t("Bildiğin kadarıyla: ") + activityNow(id).replace(/\.$/, "") + "." : _t("Bu saatte: ") + lower(activityNow(id)) + ".");
      const tags = [];
      if (!away) tags.push(availableNow(id) ? _t`<span class="tag on">Görüşmeye uygun</span>` : _t`<span class="tag off">Şu an uygun değil</span>`);
      inner += `<div class="tagrow">${tags.join("")}</div></div></div>`;
      inner += `<div class="rels">${relLine(id, "sevgi", _t("Sevgi"))}${relLine(id, "guven", _t("Güven"))}</div>`;
      let head = inner; inner = "";
      const pf = PROFILE[id];
      if (pf) {
        const r = S.w.rels[id] || {}, close = Math.max(r.sevgi || 0, r.guven || 0) >= 40;
        inner += `<div class="profile"><p class="say">“${esc(pf.soz)}”</p><p>${esc(pf.mizac)}</p>`
          + (close ? `<ul>${pf.huy.map(h => `<li>${esc(h)}</li>`).join("")}</ul>` + (Math.max(r.sevgi || 0, r.guven || 0) >= 70
                     ? `<p class="small">${esc(_t("Sever: "))}${esc(pf.sever)}<br>${esc(_t("Korkar: "))}${esc(pf.korkar)}</p>`
                     : `<p class="small muted">${esc(_t("Neyi sevip neyden korktuğunu ancak çok yakın olunca kendisi söyler; o zamana kadar yakınındakilere sor."))}</p>`)
                   : `<p class="small muted">${esc(_t("Seni sevdikçe ya da sana güvendikçe huylarını tanırsın."))}</p>`) + `</div>`;
      }
      if (CLOSE_IDS.includes(id) && isKnown(id)) inner += closeLine(id);
      if (id === "baba" && !away) inner += p(_t("Babanla baş başa görüşmek için çağrılman gerekir. Onu divanda, akşam sofrasında ve bahçede görebilirsin."), "small");
      const fs = factsAbout(id), total = FACTS.filter(f => f.about === id).length;
      if (fs.length) inner += _t`<div class="facts"><b>Bildiklerin</b><ul>${fs.map(f => `<li>${esc(f.short)} <em>${esc(srcName(f))}</em></li>`).join("")}</ul></div>`;
      if (total > fs.length) inner += p(fs.length ? _t("Onu tanıdıkça ve çevresindekilerle konuştukça daha çok şey öğrenirsin.") : _t("Onu henüz pek tanımıyorsun. Yakınındakilerle konuşarak ne sevdiğini öğrenebilirsin."), "small");
      if (["anne", "hoca", "ferhad", "bostanci"].includes(id)) inner += p(_t("Çarşıdan aldığın bir hediyeyi yanına gidip verebilirsin."), "small");
      if (c.away && (id === "murad" || id === "ismihan")) head += p("✉ " + _t("Uzakta: odandaki masadan mektup yaz."), "small");
      else if (c.away) head += p(_t("Kütahya'da değil."), "small");
      inner = head + (inner ? `<details class="pmore"${innerHeight > 520 ? " open" : ""}><summary>${esc(_t("Ayrıntılar"))}</summary>${inner}</details>` : "");
      return card(S.w.chapter >= 3 && c.sultanName ? c.sultanName : c.name, inner);
    };
    const others = CHARS.filter(c => !FAMILY.includes(c.id) && isKnown(c.id)).map(c => c.id);
    // Portre duvarı (2.40): herkes küçük bir çerçeve; altındaki çizgi yakınlık, yeşil nokta "şimdi görüşülür". Dokunulan yanda açılır.
    const sec = [...FAMILY, ...others].includes(R.ehil) ? R.ehil : FAMILY.find(id => !CHAR[id].away && availableNow(id)) || "anne";
    const cerceve = id => { const c = CHAR[id], r = S.w.rels[id] || {}, uy = !(c.away || id === "baba" && fatherAway()) && availableNow(id), yk = Math.round(((r.sevgi || 0) + (r.guven || 0)) / 2);
      return `<button type="button" class="ehl-k${id === sec ? " on" : ""}" data-act="ehil" data-arg="${id}" aria-pressed="${id === sec}"><span class="ehl-c"><canvas data-portrait="${id}" aria-hidden="true"></canvas>${uy ? `<i role="img" aria-label="${esc(_t("Görüşmeye uygun"))}"></i>` : ""}</span><b>${esc(kisaAd(c.name))}</b><u style="--k:${yk}%"></u></button>`; };
    const inbox = S.w.letters.inbox;
    const letters = inbox.length ? _t`<h2 class="sec">Mektuplar</h2><div class="grid letters">` + inbox.map((l, i) => [l, i]).reverse().slice(0, 6).map(([l, i]) => letterCard(l, i)).join("") + `</div>` : "";
    return `<h1 class="yt-gizli">${_t("Aile ve tanıdıklar")}</h1>` + _t`<p class="sub yt-gizli">Şehzade ${esc(S.p.given || "Korkud")}, ${S.p.age} yaşındasın: Selim ile Nurbanu'nun küçük oğlu, Murad'ın öz kardeşi.</p>`
      + `<div class="ehl"><div class="ehl-d"><div class="ehl-g">${FAMILY.map(cerceve).join("")}</div>` + (others.length ? `<h2 class="sec">${_t("Tanıdıkların")}</h2><div class="ehl-g">${others.map(cerceve).join("")}</div>` : "")
      + `</div><div class="ehl-p">${person(sec)}</div></div>` + letters;
  },

  ozellik() {
    const tv = id => S.p.traits[id] || 0;
    const tier = v => v >= 75 ? _t("Usta") : v >= 50 ? _t("Güçlü") : v >= 30 ? _t("Gelişiyor") : v >= 15 ? _t("Acemi") : _t("Zayıf");
    // Dereceler basamak basamak: her basamak bir öncekinden uzun, yükseldikçe kazanç da azalır.
    const STEPS = [0, 15, 30, 50, 75, 100];
    const tierPct = v => { const i = Math.max(0, STEPS.findIndex(x => x > v) - 1), lo = STEPS[i], hi = STEPS[i + 1] || 100; return v >= 100 ? 100 : Math.min(100, (v - lo) / (hi - lo) * 100); };
    const nextTierTxt = v => {
      const hi = STEPS.find(x => x > v), rate = Math.round(traitRate(v) * 100);
      const slow = rate >= 60 ? _t("hızlı") : rate >= 35 ? _t("yavaşlıyor") : rate >= 15 ? _t("zor") : _t("çok zor");
      return hi && hi < 100 ? `<span title="${esc(_t`gelişme ${slow} (%${rate})`)}">→ <b>${tier(hi)}</b> · ${_t`${Math.ceil(hi - v)} puan kaldı`}</span>` : hi ? `<span title="${esc(_t`gelişme ${slow} (%${rate})`)}">→ <b>${_t("Usta")}</b> · ${_t`${Math.ceil(hi - v)} puan kaldı`}</span>` : _t("Tam ustalık");
    };
    const sorted = TRAITS.slice().sort((a, b) => tv(b.id) - tv(a.id));
    const top = sorted[0], second = sorted[1];
    const NATURE = { zeka: _t("âlim ruhlu"), gozlem: _t("keskin gözlü"), sabir: _t("sabırlı"), kuvvet: _t("pehlivan yapılı"), dayaniklilik: _t("yorulmak bilmez"), binicilik: _t("iyi süvari"), cesaret: _t("yürekli"), sosyal: _t("sevilen"), ikna: _t("tatlı dilli"), siyasi: _t("devlet adamı tabiatlı") };
    // Hüner halkası (2.40): şehzade ortada, on hüner çevresinde. Dolan halka sonraki dereceye kalanı gösterir; dokunulan yanda açılır.
    const sec = TRAITS.find(t => t.id === R.huner) || top, v = tv(sec.id), gad = (TRAIT_GROUPS.find(g => g[0] === sec.g) || [])[1];
    const dizi = TRAIT_GROUPS.flatMap(([g]) => TRAITS.filter(t => t.g === g)), N = dizi.length;
    let out = `<h1 class="yt-gizli">${_t("Özellikler")}</h1><div class="hnr"><div class="hnr-h"><canvas id="hnr-cv" aria-hidden="true"></canvas>` + dizi.map((t, i) => { const a = -Math.PI / 2 + (i + 0.5) / N * Math.PI * 2, x = tv(t.id);
      return `<button type="button" class="hnr-k hnr-${t.g}${t === sec ? " on" : ""}" data-act="info" data-arg="${t.id}" aria-pressed="${t === sec}" style="--x:${(50 + Math.cos(a) * 41).toFixed(1)}%;--y:${(50 + Math.sin(a) * 39).toFixed(1)}%;--p:${tierPct(x).toFixed(0)}%"><span>${simgeSvg(HUNER_SIM[t.id])}<em>${Math.floor(x)}</em></span><b>${esc(t.name)}</b></button>`; }).join("") + `</div>`
      + `<div class="card hnr-p tr-${sec.g}"><small>${esc(gad || "")}</small><div class="hnr-b">${simgeSvg(HUNER_SIM[sec.id])}<h2>${esc(sec.name)}</h2><em class="tr-tier">${tier(v)}</em><span class="v">${Math.floor(v)}</span></div>`
      + `<div class="pip"><i style="width:${tierPct(v).toFixed(1)}%"></i></div><p class="tr-next">${nextTierTxt(v)}</p>` + p(sec.info) + `<details class="pmore"${innerHeight > 520 ? " open" : ""}><summary>${esc(_t("Ne işe yarar"))}</summary><ul class="tr-does">${sec.does.map(d => `<li>${esc(d)}</li>`).join("")}</ul></details></div><div class="hnr-s">`;
    out += _t`<div class="tr-head"><div><p class="sub" title="${esc(_t("Özelliklerin yaptığın işlerle, yorgunluğuna göre yavaş yavaş gelişir. Her derece bir öncekinden zor: yükseldikçe aynı iş daha az kazandırır."))}">${_t`${S.p.age} yaşındasın.`}</p></div>`
      + _t`<div class="tr-nature"><small>Sarayda senin için</small><b>"${esc(NATURE[top.id])}, ${esc(NATURE[second.id])}"</b><small>derler.</small></div></div>`;
    { const n = nisanCount(), nx = nextUnvan(n);
      out += _t`<div class="ni-strip"><span>${tahtta() ? "" : _t`Unvanın: <b>${esc(unvan(n))}</b> · `}${n}/${NISAN.length} nişan${nx && !tahtta() ? _t` · ${nx.need} nişan sonra <em>${esc(nx.name)}</em>` : ""}</span>${btn(_t("Nişanları gör"), "nisan", "", { s: 1 })}</div>`; }
    return out + `</div></div>`;
  },
};

// Padişahken Bugün, Görevler ve Aile sekmelerinin içeriği tahtta.js'ten gelir; ötekiler aynıdır.
const ekran = id => (tahtta() && hooks.tahtEkran[id]) || SCREENS[id];
const portreler = kok => document.querySelectorAll(kok + " [data-portrait^=th_]").forEach(cv => talkerCanvas(cv, cv.dataset.portrait, { t: 1.3, expr: "sakin" }));

// ============================================================ çizim
// Sayı değişince küçük sıçrama. Sınıf bir kare sonra geri takılır; böylece tarayıcı bütün sayfayı baştan ölçmek zorunda kalmaz
const zipla = el => { el.classList.remove("bump"); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("bump"))); };
function renderTop() {
  $("clock").textContent = fmtTime(mod());
  $("part").textContent = dayPart().name;
  // dar ekranda gün adı kısalır: "Pazart…" diye kesilmesin
  const tarih = isEN && (innerWidth < 480 || innerWidth < 1000 && innerHeight < 520) ? fmtDate(dayIndex()).replace(/[A-Z][a-z]{3,}/, m => m.slice(0, 3)) : fmtDate(dayIndex());   // telefon: "25 Sep 1566, Wed"
  $("date").textContent = tarih + ", " + (innerWidth < 1000 ? weekdayShort(dayIndex()) : weekday(dayIndex()));
  { const cal = hooks.calendar && hooks.calendar(); $("date").title = cal ? cal.hijri + (cal.today ? " · " + cal.today.name : "") : ""; }
  let place = (R.scene && R.scene.city) || LOCATIONS[S.p.loc] || "";
  if (S.p.state !== "uyanik") place = [innerWidth < 1000 ? place.split(" · ").pop() : place, STATE_NAMES[S.p.state]].filter(Boolean).join(" · ");   // dar ekranda "Kütahya şehri · Kütahya çarşısı · Bir işle meşgul" sığmaz
  $("place").textContent = place;
  const pb = $("pause");
  const sp = speedMult(), sl = sp + "×";
  if (pb.querySelector("span").textContent !== sl) pb.querySelector("span").textContent = sl;
  pb.classList.toggle("fast", sp > 1);
  pb.title = _t("Hız: dokunarak değiştir");
  $("paused").hidden = !(R.paused || (hooks.frozen && hooks.frozen()));
  let sn = 0; const sinif = [fatigueTier(S.p.mental), fatigueTier(S.p.physical), healthTier()];
  const st = _t`<span>Zihin <b>${fatigueWord(S.p.mental)}</b></span><span>Beden <b>${fatigueWord(S.p.physical)}</b></span><span class="h">Sağlık <b>${healthWord()}</b></span>`.replace(/<b>/g, () => `<b class="s${sinif[sn++]}">`);
  if (R.html.top !== st) { $("stat").innerHTML = st; R.html.top = st; }
  { const tv = tahtta() ? hooks.tahtYuzde() : tahtPct(), tp = isEN ? tv + "%" : "%" + tv; if ($("taht-n").textContent !== tp) { $("taht-n").textContent = tp; const el = $("taht"); zipla(el); el.style.setProperty("--p", tv + "%"); el.classList.toggle("full", tv >= 100); } }
  const ak = sayi(akce());
  if ($("akce-n").textContent !== ak) { $("akce-n").textContent = ak; zipla($("akce")); }
  { const w = $("where"), d = $("date"), k = d.textContent + innerWidth + "|" + ak.length + "|" + st.length; if (w.dataset.k !== k) { w.classList.remove("iki"); w.classList.toggle("iki", d.scrollWidth > d.clientWidth + 1); w.dataset.k = k; } }   // tarih sığmazsa iki satıra iner, "…" ile kesilmez
  const who = S.p.name;
  if ($("who-name").textContent !== who) { $("who-name").textContent = who; drawWho(); }
  { const sub = tahtta() ? hooks.tahtAlt() : S.p.age + _t(" yaşında · ") + (S.w.alim ? _t("Âlim") + " · " : "") + (nisanCount() >= 3 ? unvan() : _t("Kütahya")) + (isSupporter() ? _t(" · ✦ Kurucu destekçi") : ""); if ($("who-sub").textContent !== sub) $("who-sub").textContent = sub; }
}

export function drawWho() {
  const cv = $("who-pic");
  if (cv && cv.offsetWidth) talkerCanvas(cv, "sen", { t: 1.3, look: tahtta() ? hooks.tahtLook() : playerLook(), expr: "gururlu" });
}

export function drawHero() {
  if (R.scene || R.tab !== "bugun") return;
  paint($("hero"), (ctx, w, h) => drawPlace(ctx, w, h, mod(), S.p.state === "yolda" ? S.p.travel.to : S.p.loc));
}

// Harita: yürürken her karede, değilse dakikada bir çizilir.
const kimBurada = (id, loc) => placeNow(id) === loc && availableNow(id);
export function drawMapNow() {
  if (R.scene || R.tab !== "saray" || !S) return;
  const tr = S.p.travel;
  const people = tahtta() ? hooks.tahtNokta() : MAP_PEOPLE.filter(id => PLACES[placeNow(id)])
    .map(id => ({ loc: placeNow(id), color: CHAR[id].look.robe, ad: isKnown(id) ? kisaAd(CHAR[id].name) : "?" }));
  paint($("map"), (ctx, w, h) => drawMap(ctx, w, h, mod(), {
    sel: R.mapSel, yildiz: yildizlar(kimBurada), people, player: S.p.loc, pulse: performance.now() / 300, babaDark: fatherAway(), mevsim: ["kis", "kis", "bahar", "bahar", "bahar", "yaz", "yaz", "yaz", "guz", "guz", "guz", "kis"][dateFor(dayIndex()).mo - 1],
    travel: tr && S.p.state === "yolda" ? { from: tr.from, to: tr.to, t: Math.min(1, Math.max(0, (S.t + R.accum - tr.start) / tr.min)) } : null,
  }));
}

// Bugün'deki resim bulunduğun yerdir: dokununca içeri girilir (kapalıysa, yoldaysan ya da işin varsa düğme yok)
function heroGir() {
  const id = S.p.loc, var1 = S.p.state === "uyanik" && !R.travelling && !R.gec && PLACES[id] && !(id === "anne" && dinnerOpen() ? dinnerJoinReason() : placeBlock(id)), yer = var1 ? id : "";
  if (R.html.gir === yer) return; const g = $("hero-gir"); R.html.gir = yer; g.hidden = !yer; if (!yer) return;
  g.dataset.arg = yer; g.setAttribute("aria-label", _t("İçeri gir") + ": " + PLACES[yer].name); g.innerHTML = `<span>${simgeSvg("kapi")}${esc(_t("İçeri gir"))}</span>`;
}
function heroCaption() {
  const pl = S.p;
  const lines = {
    uyanik: dayPart().name + "." + (PLACES[pl.loc] ? " " + PLACES[pl.loc].name + "." : ""),
    yolda: _t("Yürüyorsun."),
    faaliyette: _t("Bir işle meşgulsün."),
    dinleniyor: _t("Sedire uzanmış dinleniyorsun."),
    uyuyor: _t("Uyuyorsun."),
  };
  let sub = tahtta() ? _t("Topkapı sarayı") : _t("Kütahya sarayı");
  if (unread() && !tahtta()) sub += _t(" · Okunmamış mektubun var");
  if (fatherAway()) sub += _t(" · Babanın dairesi boş");
  return esc(lines[pl.state]) + `<small>${sub}</small>`;
}

export function render() {
  if (!S) return;
  renderTop();
  if (!R.scene) {
    if (R.tab === "bugun") {
      const html = ekran("bugun")();
      if (R.html.bugun !== html) { $("bugun-cards").innerHTML = html; R.html.bugun = html; portreler("#bugun-cards"); document.querySelectorAll("#bugun-cards [data-icon]").forEach(cv => paint(cv, (ctx, w, h) => drawItem(ctx, w, h, ITEM[cv.dataset.icon]))); }
      if (R.html.side !== R.html.sideNext) { $("hero-side").innerHTML = R.html.sideNext; R.html.side = R.html.sideNext; }
      const cap = heroCaption();
      if (R.html.cap !== cap) { $("hero-cap").innerHTML = cap; R.html.cap = cap; }
      heroGir();
      drawHero();
    } else if (R.tab === "saray") {
      const v = SCREENS.saray();
      if (R.html.saray !== v.panel) { $("map-panel").innerHTML = v.panel; R.html.saray = v.panel; }
      if (R.html.chips !== v.chips) { $("map-chips").innerHTML = v.chips; R.html.chips = v.chips; }
      drawMapNow();
    } else {
      const html = ekran(R.tab)();
      if (R.html[R.tab] !== html) {
        $("s-" + R.tab).innerHTML = html; R.html[R.tab] = html;
        if (tahtta()) portreler("#s-" + R.tab);
        else if (R.tab === "aile") document.querySelectorAll("[data-portrait]").forEach(cv => { const id = cv.dataset.portrait; if (hasTalker(id)) talkerCanvas(cv, id, { t: 1.3, expr: MOOD_EXPR[(S.w.moods || {})[id]] || "dusunceli" }); });
        if ($("hnr-cv")) paint($("hnr-cv"), (c, w, h) => hunerCiz(c, w, h));
        document.querySelectorAll("#s-" + R.tab + " [data-icon]").forEach(cv => paint(cv, (ctx, w, h) => drawItem(ctx, w, h, ITEM[cv.dataset.icon])));
        if (R.tab === "gorev") kartBoya();
        if (R.tab === "carsi") horseView();
      }
    }
  }
  const nb = document.querySelector('#nav [data-tab="aile"]');
  if (nb) nb.classList.toggle("dot", unread() > 0 && !tahtta());
  if (tahtta() && !R.scene) hooks.tahtBitti();
  const st = S.p.state, ov = $("busyov");
  const show = st === "dinleniyor" || st === "uyuyor";
  ov.hidden = !show;
  if (show) {
    $("bo-title").textContent = st === "uyuyor" ? _t("Uyuyorsun") : _t("Dinleniyorsun");
    $("bo-time").textContent = fmtTime(mod());
    $("bo-wake").hidden = st !== "uyuyor";
  }
}

export function showTab(id) {
  if (!S || R.scene || !SCREENS[id]) return;   // kayıt yokken (başlık ekranında klavyeyle) sekme açılmaz
  const sira = Object.keys(SCREENS), yon = sira.indexOf(id) - sira.indexOf(R.tab); R.tab = id;
  if (id !== "carsi") R.stableOnly = R.chestOnly = false;
  document.querySelectorAll("#nav button").forEach(b => b.classList.toggle("on", b.dataset.tab === id && !(id === "carsi" && (R.stableOnly || R.chestOnly))));
  document.querySelectorAll(".screen").forEach(s => { s.hidden = s.id !== "s-" + id; s.classList.remove("fade"); });
  const scr = $("s-" + id); scr.style.setProperty("--gel", yon > 0 ? "14px" : yon < 0 ? "-14px" : "0px"); void scr.offsetWidth; scr.classList.add("fade");
  R.html[id] = null; R.html.chips = null;
  if (id === "saray") R.mapSel = R.mapSel || S.p.loc;
  render();
  $("s-" + id).scrollTop = 0;
}
