// İlk günler rehberi: ilk beş günün her birine küçük bir görev, her mekâna ilk girişte kısa bir ipucu,
// haritada bugünkü göreve giden yanıp sönen bir ok ve Bugün ekranında bir kart.
// Ayarlar → Oyun → "İlk günler rehberi" ile kapatılabilir. Bölüm hedeflerinin yerine geçmez; onların yanında durur.
import { _t } from "./i18n.js";
import { PLACES } from "./config.js";
import { S, R, hooks, dayIndex, journal } from "./state.js";
import { changeRel, minuteListeners } from "./sim.js";
import { earn } from "./shop.js";
import { sceneExtras } from "./scenes.js";
import { MAP_EXTRAS } from "./map.js";
import { settings } from "./audio.js";
import { esc } from "./util.js";

// Rehber yalnız yeni oyunlarda açılır; ilerlemiş eski kayıtlarda sessiz kalır
const G = () => S.w.rehber ||= { done: {}, tips: {}, days: {}, hello: 0, all: 0, old: dayIndex() > 1 ? 1 : 0 };
export const guideOn = () => !!S && settings.guide !== false && !G().old;
// gün kaydı: o gün gezilen yerler, yapılan iş türleri, o günün başındaki sayaçlar
const today = () => {
  const g = G(), d = dayIndex();
  return g.days[d] ||= { places: [], kinds: [], ders: 0, talim: 0, gift0: giftCount(), j0: S.j.length };
};
const giftCount = () => Object.keys(S.w.counters).filter(k => /^hediye_/.test(k)).reduce((n, k) => n + (S.w.counters[k] || 0), 0);
const note = (title, text, kind = "gold") => { if (hooks.notice) hooks.notice(title, text, kind); else hooks.toast(title); };

// Beş görev: her biri kendi gününde açılır; kaçan görev sonraki günlerde de yapılabilir
export const TASKS = [
  { day: 0, id: "gez", t: _t("Sarayı tanı: bir günde 5 farklı yere git"), how: _t("Saray sekmesinde haritadan bir yere dokun, Git'e bas."),
    prog: d => Math.min(5, d.places.length) + "/5", ok: d => d.places.length >= 5, akce: 25, nisan: _t("Meraklı Şehzade") },
  { day: 0, id: "ders_talim", t: _t("Aynı gün hem ders yap hem talimde çalış"), how: _t("Sabah Dershanede bir ders, öğleden sonra Talim meydanında ok ya da kılıç."),
    prog: d => (d.ders ? "✓ " : "· ") + _t("ders") + "  " + (d.talim ? "✓ " : "· ") + _t("talim"), ok: d => d.ders && d.talim, akce: 15 },
  { day: 0, id: "hediye", t: _t("Birine hediye ver"), how: _t("Hacı Ömer'in tezgâhından (Çarşı sekmesi) bir şey al, sonra o kişinin yanında \"Hediye ver\" seç."),
    prog: d => giftCount() > d.gift0 ? "✓" : "0/1", ok: d => giftCount() > d.gift0, akce: 10, fx: () => changeRel("anne", "sevgi", 2), fxText: _t("annen gururlandı") },
  { day: 1, id: "uc_is", t: _t("Bir günde üç farklı türde iş yap"), how: _t("Zihinsel (ders, kitap), bedensel (talim, at), sosyal (konuşma) ve dinlenme işleri ayrı türlerdir."),
    prog: d => Math.min(3, d.kinds.length) + "/3", ok: d => d.kinds.length >= 3, akce: 0, nisan: _t("Vaktin ustası") },
  { day: 1, id: "sir", t: _t("Bir sır öğren: günlüğüne bir duyduğun ya da gözlediğin şey düşsün"), how: _t("İnsanlarla konuş, kulak kabart, etrafı gözle. Günlük sekmesinde 👂 işaretli kayıtlar."),
    prog: d => secretToday(d) ? "✓" : "0/1", ok: d => secretToday(d), akce: 20, nisan: _t("Dikkatli Şehzade") },
];
const secretToday = d => S.j.slice(d.j0).some(e => ["duyulan", "gozlem", "dogrulanmis"].includes(e.kind));
export const guideAll = () => S && TASKS.every(t => (G().done || {})[t.id]);

// O günün kaydına göre biten görevler; her gün kendi kaydına bakılır
function check() {
  const g = G(), d = today();
  for (const t of TASKS) {
    if (g.done[t.id] || dayIndex() < t.day || !t.ok(d)) continue;
    g.done[t.id] = dayIndex() + 1;   // 0. gün de doğru sayılsın
    if (t.akce) earn(t.akce, _t("Rehber ödülü:"));
    if (t.fx) t.fx();
    hooks.sound("chime");
    note(_t("Rehber görevi tamam: ") + t.t.split(":")[0], (t.akce ? "+" + t.akce + _t(" akçe") : "") + (t.nisan ? (t.akce ? " · " : "") + _t("Nişan: ") + t.nisan : "") + (t.fxText ? " · " + t.fxText : ""), "good");
    journal(_t("İlk günler rehberi: ") + t.t + ".", "olay", ["rehber"]);
  }
  if (!g.all && guideAll()) {
    g.all = dayIndex() + 1; earn(50, _t("Rehberin son ödülü:"));
    note(_t("Hazır Şehzade"), _t("İlk günlerin bütün görevlerini bitirdin. Annen sana bir kese gönderdi: \"Artık sarayı benden iyi biliyorsun.\" +50 akçe · Nişan: Hazır Şehzade"), "gold");
    journal(_t("İlk günlerin bütün görevlerini bitirdin."), "olay", ["rehber"]);
  }
  R.html.bugun = null;
}

// iş türlerini ve ders/talim'i yakala
hooks.performed = a => {
  if (!S) return;
  const d = today();
  if (a.kind && !d.kinds.includes(a.kind)) d.kinds.push(a.kind);
  if (S.p.loc === "ders" && a.kind === "zihinsel") d.ders = 1;
  if (S.p.loc === "talim" && a.kind === "bedensel") d.talim = 1;
  if (guideOn()) check();
};

// ilk girişte ipucu
const TIPS = {
  oda: _t("Burada uyur, mektup yazar, düşünürsün. Gece yatmadan önce günlüğüne bakmayı unutma."),
  ders: _t("Hoca Sinan Efendi 07:30–12:00 ve 13:00–15:30 arası burada. Ders zekânı geliştirir; her ders günde bir kez yapılır."),
  kutuphane: _t("Her kitap birkaç günde biter; her gün her kitaptan bir bölüm okunur. Bitirdiğin kitabın rozetini hocandan alabilirsin."),
  anne: _t("Annen Nurbanu'nun dairesi. Akşam sofrası 19:00'da burada kurulur; geç kalırsan söylenir."),
  hamam: _t("Yorgunluğu alır. Bedenin yorulunca işlerden az kazanırsın; arada dinlen."),
  bahce: _t("Bostancılar gündüz burada çalışır. Bahçede yürüyüp keşfedebilir, insanlarla karşılaşabilirsin."),
  baba: _t("Babanın selamlığı. Pazartesi ve perşembe sabahları sancak divanı burada toplanır."),
  talim: _t("Ok, kılıç ve koşu. Bedensel işler kuvvet ve cesaret kazandırır; yorgunken daha az verir."),
  mutfak: _t("Aşçıbaşı burada. Aç kalırsan bir şeyler atıştırabilir, yemek yapmayı öğrenebilirsin."),
  ahir: _t("Atın burada. Binicilik, at tımarı, at koşuları ve gündüz ava çıkmak; atına iyi bakarsan seni yarı yolda bırakmaz."),
  sifahane: _t("Hasta ya da yaralıysan hekim burada. Sağlığın kötüyse önce buraya gel."),
  avlu: _t("Saray tüccarı Hacı Ömer'in tezgâhı burada; 08:00'den 18:00'e kadar açık. Ana kapıdan gelen gidenleri de buradan görürsün."),
};
sceneExtras.push((sc, place) => {
  if (!guideOn() || !TIPS[place]) return null;
  const g = G();
  if (!g.tips[place]) {
    g.tips[place] = 1;
    setTimeout(() => note(place === "oda" ? _t("Odanda neler var") : _t("Yeni yer: ") + PLACES[place].short, TIPS[place], "news"), 400);
  }
  return null;
});

// her dakika: gezilen yeri say, sabah görevini haber ver, ilk karşılama
minuteListeners.push(() => {
  if (!S) return;
  const d = today();
  if (PLACES[S.p.loc] && !d.places.includes(S.p.loc)) { d.places.push(S.p.loc); if (guideOn()) check(); }
  if (!guideOn()) return;
  const g = G();
  if (!g.hello) {
    g.hello = 1;
    setTimeout(() => note(_t("Annenden bir not"), _t("\"Hoş geldin aslanım. İlk günlerde sarayı tanı: her gün sana küçük bir iş bırakacağım. Ne yapacağını Bugün sekmesinde bulursun.\""), "gold"), 1500);
  }
});

// Bugün ekranındaki kart
hooks.guideCard = () => {
  if (!guideOn() || dayIndex() > 9) return "";   // ilk günler geçti
  const g = G(), d = today(), di = dayIndex();
  if (g.all && di > g.all) return "";   // hepsi bitince bir gün daha görünür
  const rows = TASKS.map((t, i) => {
    const done = !!g.done[t.id], open = di >= t.day, cur = open && !done && TASKS.findIndex(x => !g.done[x.id] && di >= x.day) === i;
    const rw = [t.akce ? "+" + t.akce + _t(" akçe") : "", t.nisan ? "✪ " + t.nisan : ""].filter(Boolean).join(" · ");
    return `<li class="${done ? "done" : open ? "" : "later"}${cur ? " cur" : ""}"><i aria-hidden="true">${done ? "✓" : open ? i + 1 : "·"}</i><span>${esc(open ? t.t : _t("Gün ") + (t.day + 1) + _t(" · o gün açılır"))}`
      + (open && !done ? ` <em>${esc(t.prog(d))}</em>` + (cur ? `<small class="g-how">${esc(t.how)}</small>` : "") : "")
      + (rw && open ? `<small class="g-rw">${esc(rw)}</small>` : "") + `</span></li>`;
  }).join("");
  return `<div class="card wide guide"><div class="g-head"><h3>${esc(_t("İlk günler rehberi"))}</h3><button type="button" class="b s g-hide" data-act="guideoff">${esc(_t("Gizle"))}</button></div>`
    + `<ul class="goals">${rows}</ul><p class="small muted">${esc(_t("Beşini de bitirene: +50 akçe ve \"Hazır Şehzade\" nişanı. Gizlersen Ayarlar'dan yeniden açabilirsin."))}</p></div>`;
};

// haritada bugünkü göreve giden ok
function target() {
  const g = G(), d = today(), di = dayIndex();
  const t = TASKS.find(x => !g.done[x.id] && di >= x.day);
  if (!t) return null;
  if (t.id === "gez") return ["bahce", "kutuphane", "ders", "talim", "mutfak", "ahir", "anne", "avlu"].find(p => !d.places.includes(p) && p !== S.p.loc) || null;
  if (t.id === "ders_talim") return d.ders ? "talim" : "ders";
  if (t.id === "hediye") return "avlu";
  if (t.id === "uc_is") return null;
  if (t.id === "sir") return "avlu";
  return null;
}
MAP_EXTRAS.push({
  id: "_rehber", visible: () => guideOn(), hit: () => false,
  draw(ctx) {
    if (!guideOn() || dayIndex() > 9) return;
    const id = target(); if (!id || !PLACES[id]) return;
    const p = PLACES[id], x = p.x + p.w / 2, t = performance.now() / 1000, y = p.y - 8 - Math.abs(Math.sin(t * 3)) * 12;
    ctx.save();
    ctx.fillStyle = `rgba(255,214,110,${0.75 + 0.25 * Math.sin(t * 6)})`; ctx.strokeStyle = "#5a2a10"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y + 18); ctx.lineTo(x - 15, y); ctx.lineTo(x - 6, y); ctx.lineTo(x - 6, y - 18); ctx.lineTo(x + 6, y - 18); ctx.lineTo(x + 6, y); ctx.lineTo(x + 15, y); ctx.closePath();
    ctx.stroke(); ctx.fill();
    ctx.restore();
  },
});
