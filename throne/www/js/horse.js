// Atlar, at takımı (yular, eyer, çul, göğüslük, alınlık), itibar ve at koşuları.
import { _t, LOC, isEN, ord } from "./i18n.js";
import { S, hooks, dayIndex, mod, journal } from "./state.js";
import { WEEKDAYS, C } from "./config.js";
import { ITEM, has, count, earn } from "./shop.js";
import { posmod, meets, needWord } from "./util.js";

// ---------- atlar: hız, nefes (dayanıklılık), uysallık
export const HORSES = {
  kirat:       { name: _t("Kırat"), breed: _t("Kır at"), coat: "#e6e0d4", mane: "#8a8274", hiz: 50, dayan: 56, uysal: 64, feed: 0,
                 info: _t("Annenin sana çocukken verdiği kır at. Uysal ve sadık; ama koşu atı değil.") },
  at_turkmen:  { name: _t("Karayel"), breed: _t("Türkmen atı"), coat: "#7a4a2a", mane: "#2a1a10", hiz: 61, dayan: 80, uysal: 66, feed: 3,
                 info: _t("Germiyan yörüklerinden alınmış doru. Nefesi uzun, adımı sağlam.") },
  at_arap:     { name: _t("Rüzgâr"), breed: _t("Arap atı"), coat: "#f0ebe0", mane: "#b0a898", hiz: 77, dayan: 58, uysal: 44, feed: 6,
                 info: _t("Halep'ten gelmiş ince bilekli bir kır. Çok hızlı ama huysuz; nefesi çabuk tükenir.") },
  at_kuheylan: { name: _t("Yıldırım"), breed: _t("Necd küheylanı"), coat: "#2f241e", mane: "#100a06", hiz: 88, dayan: 76, uysal: 38, feed: 10,
                 info: _t("Çöl soyundan yağız bir küheylan. Sancakbeyleri bile böylesine zor sahip olur.") },
};
export const SLOTS = [["yular", _t("Yular ve dizgin")], ["eyer", _t("Eyer")], ["cul", _t("Çul")], ["gogus", _t("Göğüslük")], ["alin", _t("Alınlık")]];

export function horseState() {
  const h = S.w.horse;
  if (!h.cur) h.cur = "kirat";
  if (!h.wear) h.wear = {};
  if (!h.bonds) h.bonds = {};
  if (h.wear.eyer == null && has("eyer") && !h.wearInit) h.wear.eyer = "eyer";
  h.wearInit = 1;
  return h;
}
export const ownsHorse = id => id === "kirat" || has(id);
export const ownedHorses = () => Object.keys(HORSES).filter(ownsHorse);
export const curHorse = () => { const h = horseState(); return { id: h.cur, ...HORSES[ownsHorse(h.cur) ? h.cur : "kirat"] }; };
export function switchHorse(id) {
  const h = horseState(); if (!ownsHorse(id) || h.cur === id) return;
  h.bonds[h.cur] = h.bond;
  h.cur = id; h.bond = h.bonds[id] ?? 25;
}
export function equip(id) {
  const it = ITEM[id], h = horseState(); if (!it || it.kind !== "tack" || !has(id)) return;
  h.wear[it.slot] = h.wear[it.slot] === id ? null : id;
}
export const worn = slot => { const h = horseState(), id = h.wear[slot]; return id && has(id) ? ITEM[id] : null; };
// Çizim için: atın üstündeki takım
export function tackLook() {
  const o = {};
  for (const [slot] of SLOTS) { const it = worn(slot); if (it) o[slot] = it.tack; }
  if (!o.yular) o.yular = { col: "#a08a5a", rope: true };
  return o;
}
export function horseDraw() { const c = curHorse(); return { coat: c.coat, mane: c.mane, tack: tackLook() }; }
// Koşuda takımın etkisi
export function tackFx() {
  const f = { jump: 1, speed: 1, drain: 1, fall: 1, itibar: 1, show: 0 };
  const y = worn("yular"), e = worn("eyer"), c = worn("cul"), g = worn("gogus"), a = worn("alin");
  if (y) f.jump *= y.id === "yular_ipek" ? 1.45 : 1.25;
  if (e) { f.speed *= e.id === "eyer_altin" ? 1.035 : 1.02; f.fall *= 0.85; if (e.id === "eyer_altin") f.itibar *= 1.25; }
  if (c) { f.drain *= c.id === "cul_zerbaft" ? 0.88 : 0.92; if (c.id === "cul_zerbaft") f.itibar *= 1.25; }
  if (g) f.fall *= 0.6;
  if (a) f.show = 2;
  return f;
}

// ---------- itibar (sarayda ve şehirde adın)
export const itibar = () => S.w.itibar ?? 10;
export function addItibar(n, why) {
  if (!n) return;
  S.w.itibar = Math.max(0, Math.min(100, itibar() + n));
  if (why) hooks.toast(why + _t(" İtibar ") + (n > 0 ? "+" : "") + n);
}
export const itibarWord = (v = itibar()) => v >= 70 ? _t("Herkesçe bilinir") : v >= 50 ? _t("Sözü dinlenir") : v >= 30 ? _t("Saygı görür") : v >= 15 ? _t("Adı duyuluyor") : _t("Yalnız sarayda bilinir");

// ---------- satın alma şartları
export function needBlock(it) {
  if (!it.need) return "";
  const n = it.need, tr = S.p.traits;
  if (n.kuvvet && !meets(tr.kuvvet || 0, n.kuvvet)) return _t("Bunu kaldıracak kolun yok.") + " " + needWord(_t("Kuvvet"), n.kuvvet, tr.kuvvet || 0) + _t(" Kılıç ve ok talimiyle gelişir.");
  if (n.sosyal && !meets(tr.sosyal || 0, n.sosyal)) return _t("Terzi: \"Bu kaftanı taşımak için insan içinde rahat olmak gerekir, şehzadem.\"") + " " + needWord(_t("Sosyal beceri"), n.sosyal, tr.sosyal || 0);
  if (n.binicilik && !meets(tr.binicilik || 0, n.binicilik)) return _t("Seyis Hasan bu atı sana vermez.") + " " + needWord(_t("Binicilik"), n.binicilik, tr.binicilik || 0);
  if (n.itibar && itibar() < n.itibar) return (it.kind === "horse" ? _t("Hacı Ömer bu atı") : it.kind === "outfit" ? _t("Terzi bunu") : _t("Hacı Ömer bunu")) + _t(" ancak adı duyulmuş birine verir: itibar ") + n.itibar + _t(" gerekir (şu an ") + Math.floor(itibar()) + _t("). İtibar; koşu, olaylar ve adil kararlarla gelir.");
  return "";
}

// ---------- ahır masrafı: her sabah harçlıktan düşer
export function stableUpkeep(days = 1) {
  // Destekçi paketiyle gelen atların arpası saraydan: masraf yalnız satın aldıkların için.
  const cost = days * ownedHorses().filter(id => !(S.w.supGift || {})[id]).reduce((a, id) => a + HORSES[id].feed, 0);
  if (!cost) return 0;
  const h = horseState();
  if (S.w.akce >= cost) { S.w.akce -= cost; return cost; }
  h.bond = Math.max(0, h.bond - 3);
  hooks.toast(_t("Ahır masrafını (") + cost + _t(" akçe) ödeyemedin; seyis atlara arpa veremedi. Bağın zayıfladı."));
  return 0;
}

// ---------- at koşuları
const RV = (name, horse, coat, mane, robe, hiz, dayan, skill, style, short) => ({ name, horse, coat, mane, robe, hiz, dayan, skill, style, short });   // short: yarışta ad etiketi
export const RACES = [
  {
    id: "cocuk", tier: 1, name: _t("Sipahi çocuklarının koşusu"), place: _t("Porsuk çayırı"), days: [1, 3, 5], entry: 5, len: 1500, jumps: 2,
    prize: [60, 25, 10], itibar: [4, 2, 0],
    info: _t("Sipahi ve ağa oğullarının haftalık koşusu. Kırat'la bile kazanılabilir; iyi zamanlama yeter."),
    rivals: [RV(_t("Bali'nin oğlu Mustafa"), _t("Doru kısrak"), "#8a5a34", "#2a1a10", "#5a6a2a", 47, 60, .72, "erken", "Mustafa"),
             RV(_t("Seyis'in yeğeni Hızır"), _t("Yağız tay"), "#3a2a22", "#120a06", "#6a3a2a", 52, 50, .62, "dengeli", "Hızır"),
             RV(_t("Kethüda oğlu Ahmed"), _t("Al at"), "#a0522d", "#3a1a0a", "#2a4a7a", 50, 58, .7, "son", "Ahmed")],
  },
  {
    id: "sancak", tier: 2, name: _t("Sancak koşusu"), place: _t("Porsuk çayırı"), days: [4, 6], entry: 25, len: 1900, jumps: 3, after: "cocuk",
    prize: [190, 70, 25], itibar: [9, 4, 1],
    info: _t("Kütahya sipahilerinin cuma ve pazar koşusu. Kırat burada zorlanır; Türkmen atı ya da iyi bir takım gerekir."),
    rivals: [RV(_t("Sipahi Bali"), _t("Karakaş"), "#2a201a", "#0a0604", "#6a2a2a", 60, 70, .8, "dengeli", "Bali"),
             RV(_t("Türkmen beyinin oğlu Durmuş"), _t("Boz Yel"), "#9a9488", "#4a4640", "#7a5a2a", 63, 78, .72, "son", "Durmuş"),
             RV(_t("Kadı'nın oğlu Mehmed"), _t("Arap kısrağı"), "#efe8dc", "#a8a090", "#2a2a5a", 67, 52, .66, "erken", "Mehmed")],
  },
  {
    id: "bayram", tier: 3, name: _t("Sancakbeyi'nin büyük koşusu"), place: _t("Kütahya ovası"), days: [4], entry: 0, len: 2300, jumps: 4, after: "sancak",
    prize: [520, 160, 50], itibar: [16, 7, 2],
    info: _t("Cuma günleri babanın, sancakbeyinin ödüllü büyük koşusu. Şehzadeden pay alınmaz. Ovanın en iyi atları gelir; ancak soylu bir at ve usta bir binici kazanır."),
    rivals: [RV(_t("Çuhadar Hüsrev"), _t("Yıldız"), "#6a3a22", "#1a0a04", "#7a1f2b", 76, 70, .84, "dengeli", "Hüsrev"),
             RV(_t("Yörük Ali"), _t("Kır Şimşek"), "#d8d2c6", "#7a7468", "#3a5a3a", 74, 84, .78, "son", "Ali"),
             RV(_t("Dulkadirli Murtaza Bey"), _t("Al Yele"), "#8a3a1a", "#2a0a04", "#4a2a6a", 81, 62, .8, "erken", "Murtaza")],
  },
];
export const RACE_FROM = 870, RACE_UNTIL = 1050;   // 14:30 – 17:30
export const raceState = () => (S.w.race ||= { won: {}, ran: {}, last: -1, best: {} });
export const weekdayIdx = () => posmod(C.START_WEEKDAY + dayIndex(), 7);
export const racesToday = () => RACES.filter(r => r.days.includes(weekdayIdx()));
export const raceDayNames = r => r.days.map(d => WEEKDAYS[d]).join(", ");
export function raceBlock(r) {
  const st = raceState();
  if (r.after && !st.won[r.after]) return _t("Önce ") + (n => isEN ? n : n.toLocaleLowerCase(LOC))(RACES.find(x => x.id === r.after).name) + _t(" kazanmalısın.");
  if (!r.days.includes(weekdayIdx())) return _t("Bu koşu ") + raceDayNames(r) + _t(" günleri yapılır.");
  const m = mod();
  if (m < RACE_FROM) return _t("Koşu ikindi vakti, 14:30'da başlar.");
  if (m >= RACE_UNTIL) return _t("Bugünün koşusu bitti.");
  if (st.last === dayIndex()) return _t("Bugün zaten koştun; at da sen de dinlenmelisiniz.");
  if (S.w.akce < r.entry) return _t("Giriş akçesi ") + r.entry + _t(" akçe; o kadar akçen yok.");
  if (S.p.physical >= 80) return _t("Koşu için fazla yorgunsun.");
  return "";
}
// Koşu sonucu: ödül, itibar, günlük
export function raceReward(r, place, fx) {
  const st = raceState();
  st.last = dayIndex(); st.lastPlace = place; st.ran[r.id] = (st.ran[r.id] || 0) + 1; st.bestPlace = Math.min(st.bestPlace || 9, place);
  const i = place - 1;
  let money = r.prize[i] || 0, rep = Math.round((r.itibar[i] || 0) * fx.itibar) + (place <= 3 ? fx.show : 0);
  if (place === 1) { const first = !st.won[r.id]; st.won[r.id] = (st.won[r.id] || 0) + 1; if (first) rep += 3; }
  if (money) earn(money, place === 1 ? _t("Koşu birinciliği:") : isEN ? "Race, " + ord(place) + " place:" : place + _t(". oldun:"));
  if (rep) addItibar(rep);
  const h = horseState(); h.bond = Math.min(100, h.bond + (place === 1 ? 4 : 2));
  journal(isEN ? r.name + ": " + ord(place) + " place on " + curHorse().name + (money ? " (" + money + " akçe)" : "") + "." : r.name + ": " + curHorse().name + " ile " + place + _t(". oldun") + (money ? " (" + money + _t(" akçe)") : "") + ".", "olay", ["kosu"]);
  return { money, rep };
}
