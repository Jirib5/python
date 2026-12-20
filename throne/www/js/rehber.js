// Başlangıç görevleri (1.15): eski "İlk günler rehberi" kartı yerine görevler birer birer, bulanık ekranla gelir.
// Açık olan tek görev Görevler sekmesinde durur; bitince oradan kalkar. Haritada göreve giden yanıp sönen bir ok.
// Ayarlar → Oyun → "Başlangıç görevleri" ile kapatılabilir.
import { _t } from "./i18n.js";
import { PLACES } from "./config.js";
import { S, R, hooks, dayIndex } from "./state.js";
import { changeRel, minuteListeners } from "./sim.js";
import { earn } from "./shop.js";
import { MAP_EXTRAS } from "./map.js";
import { settings } from "./audio.js";
import { esc } from "./util.js";
import { callout } from "./callout.js";

// Rehber yalnız yeni oyunlarda açılır; ilerlemiş eski kayıtlarda sessiz kalır
const G = () => S.w.rehber ||= { done: {}, tips: {}, days: {}, hello: 0, all: 0, old: dayIndex() > 1 ? 1 : 0 };
export const guideOn = () => !!S && settings.guide !== false && !G().old;
// gün kaydı: o gün gezilen yerler, yapılan iş türleri, o günün başındaki sayaçlar
const today = () => {
  const g = G(), d = dayIndex();
  return g.days[d] ||= { places: [], kinds: [], ders: 0, talim: 0, gift0: giftCount(), j0: S.j.length };
};
const giftCount = () => Object.keys(S.w.counters).filter(k => /^hediye_/.test(k)).reduce((n, k) => n + (S.w.counters[k] || 0), 0);

// Beş görev: her biri kendi gününde açılır; kaçan görev sonraki günlerde de yapılabilir
export const TASKS = [
  { day: 0, id: "gez", t: _t("Bir günde 5 farklı yere git"), how: _t("Haritada bir yere dokun, Git'e bas."),
    prog: d => Math.min(5, d.places.length) + "/5", ok: d => d.places.length >= 5, akce: 25, nisan: _t("Meraklı Şehzade") },
  { day: 0, id: "ders_talim", t: _t("Aynı gün ders ve talim"), how: _t("Sabah Dershane, öğleden sonra Talim meydanı."),
    prog: d => (d.ders ? "✓ " : "· ") + _t("ders") + "  " + (d.talim ? "✓ " : "· ") + _t("talim"), ok: d => d.ders && d.talim, akce: 15 },
  { day: 0, id: "hediye", t: _t("Birine hediye ver"), how: _t("Çarşıdan al, sonra \"Hediye ver\"."),
    prog: d => giftCount() > d.gift0 ? "✓" : "0/1", ok: d => giftCount() > d.gift0, akce: 10, fx: () => changeRel("anne", "sevgi", 2), fxText: _t("annen gururlandı") },
  { day: 1, id: "uc_is", t: _t("Bir günde üç türde iş yap"), how: _t("Ders, talim, sohbet, dinlenme: her biri ayrı tür."),
    prog: d => Math.min(3, d.kinds.length) + "/3", ok: d => d.kinds.length >= 3, akce: 0, nisan: _t("Vaktin ustası") },
  { day: 1, id: "sir", t: _t("Bir sır öğren"), how: _t("İnsanlarla konuş, kulak kabart, etrafı gözle."),
    prog: d => secretToday(d) ? "✓" : "0/1", ok: d => secretToday(d), akce: 20, nisan: _t("Dikkatli Şehzade") },
];
const secretToday = d => S.j.slice(d.j0).some(e => ["duyulan", "gozlem", "dogrulanmis"].includes(e.kind));
export const guideAll = () => S && TASKS.every(t => (G().done || {})[t.id]);

// O günün kaydına göre biten görevler; her gün kendi kaydına bakılır
function check() {
  const g = G(), d = today();
  for (const t of TASKS) {
    if (t.id !== g.cur || g.done[t.id] || !t.ok(d)) continue;
    g.done[t.id] = dayIndex() + 1;   // 0. gün de doğru sayılsın
    if (t.akce) earn(t.akce);
    if (t.fx) t.fx();
    hooks.sound("chime");
    g.cur = null;
    callout({ kind: "done", title: t.t, gains: [t.akce ? [_t("Kese"), "+" + t.akce] : null, t.nisan ? [_t("Nişan"), "✪ " + t.nisan] : null, t.fxText ? [t.fxText, "♥"] : null] });
  }
  if (!g.all && guideAll()) {
    g.all = dayIndex() + 1; earn(50);
    callout({ kind: "gold", title: _t("Hazır Şehzade"), gains: [[_t("Kese"), "+50"], [_t("Nişan"), "✪ " + _t("Hazır Şehzade")]] });
  }
  reveal();
  R.html.bugun = null; R.html.gorev = null;
}
// Sıradaki görevi bulanık ekranla ver: aynı anda yalnız bir başlangıç görevi açıktır.
function reveal() {
  const g = G();
  if (!guideOn() || g.cur || R.scene || S.p.state !== "uyanik") return;
  const t = TASKS.find(x => !g.done[x.id] && dayIndex() >= x.day);
  if (!t) return;
  g.cur = t.id;
  hooks.sound && hooks.sound("page");
  callout({ kind: "new", title: t.t, text: t.how, gains: [t.akce ? [_t("Ödül"), "+" + t.akce] : null, t.nisan ? [_t("Nişan"), "✪"] : null] });
  R.html.gorev = null;
}
// Görevler sekmesine tek satır
hooks.guideRow = () => {
  if (!guideOn()) return "";
  const g = G(), t = TASKS.find(x => x.id === g.cur);
  if (!t || g.done[t.id]) return "";
  return `<li class="cur"><i aria-hidden="true">✦</i><span>${esc(t.t)} <em>${esc(t.prog(today()))}</em><small class="g-how">${esc(t.how)}</small></span></li>`;
};
hooks.guideTitle = () => { if (!guideOn()) return ""; const g = G(), t = TASKS.find(x => x.id === g.cur && !g.done[x.id]); return t ? t.t : ""; };
hooks.guideWait = () => guideOn() && !Object.keys(G().done).length;
hooks.guideCount = () => guideOn() && G().cur && !G().done[G().cur] ? 1 : 0;

// iş türlerini ve ders/talim'i yakala
hooks.performed = a => {
  if (!S) return;
  const d = today();
  if (a.kind && !d.kinds.includes(a.kind)) d.kinds.push(a.kind);
  if (S.p.loc === "ders" && a.kind === "zihinsel") d.ders = 1;
  if (S.p.loc === "talim" && a.kind === "bedensel") d.talim = 1;
  if (guideOn()) check();
};

// her dakika: gezilen yeri say, sıradaki görevi ver
minuteListeners.push(() => {
  if (!S) return;
  const d = today();
  if (PLACES[S.p.loc] && !d.places.includes(S.p.loc)) { d.places.push(S.p.loc); if (guideOn()) check(); }
  if (!guideOn()) return;
  reveal();
});

// haritada bugünkü göreve giden ok
function target() {
  const g = G(), d = today(), di = dayIndex();
  const t = TASKS.find(x => x.id === g.cur && !g.done[x.id]);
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
