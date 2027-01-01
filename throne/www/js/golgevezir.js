// Gölge (2.62): altın düğme çoğu zaman sadrazamın öğüdüdür. Hep ona uyarsan devleti o yönetmeye başlar.
//  G.court.gv = { s: gölge 0–100, e: evre 0 sakin · 1 gölge görüldü · 2 ikinci mühür bulundu, son: son sahnenin ayı, kim: sadrazam, dur: bu aya kadar gölge uzamaz (oyundan sonra) }.
//  Öğüde uyan her karar gölgeyi uzatır, kendi yolun kısaltır. 45: kapıda uzayan gölge · 70: iki mühür · 95: mühür masada (oyun: üç fincan, ucfincan.js).
//  50'nin üstünde nizam her ay biraz erir. Sadrazam değişince gölge kısalır.
import { _t } from "./i18n.js";
import { donusKapi, courtFx as fx } from "./court.js";
import { monthIdx, logEv } from "./realm.js";
import { kis } from "./meclikis.js";
import { clamp } from "./util.js";
import { ucFincanAc } from "./ucfincan.js";

export const golgeV = g => g.court.gv || (g.court.gv = { s: 0, e: 0, son: -99, kim: g.court.sadr || "" });
const ekle = (g, n) => { const v = golgeV(g); v.s = clamp(v.s + n, 0, 100); };
const kus = (g, n) => { const id = g.court.sadr; if (id && g.court.p[id]) fx.sad(g, id, n); };
donusKapi.golge = (g, s, c) => { if (!g || !g.court || !s || s.golge || (s.ch || []).length < 2 || !g.court.sadr) return; if (golgeV(g).dur > monthIdx(g)) return; if (c.vezir) return ekle(g, 0.06); if (s.ogut === null) return; ekle(g, (s.ogut ? s.ogut === c : c.main) ? 0.22 : -0.6); };

const uzar = g0 => ({ golge: 1, bg: "divan", sor: 1, tam: 1, t: _t("Uzayan gölge"), ...kis(g0, "golge1"), nes: "mum", x: _t("Arzlar artık önce sadrazamın konağına gidiyor. Çarşıda ona “küçük sultan” diyorlar."),
  ch: [{ t: _t("O baksın, ben dinleneyim"), main: true, fx: g => { ekle(g, 8); fx.gold(g, 6); return _t("Sadrazam yerlere kadar eğildi. Kalkarken gözü tahttaydı."); } },
    { t: _t("Bu ay her raporu kendim okurum"), fx: g => { ekle(g, -32); kus(g, -6); g.court.nizam = clamp(g.court.nizam + 2, 0, 100); return _t("Kandilin sabaha kadar yandı. Ertesi gün divanda herkes önce sana baktı."); } },
    { t: _t("Konağını gizlice gözet"), chance: 0.6, fx: (g, ok) => { ekle(g, ok ? -20 : 6); if (!ok) kus(g, -8); return ok ? _t("Gece yarısı konaktan çıkan üç zarf ele geçti. Hepsinde “bizim” yazıyor, “padişahın” değil.") : _t("Gözcün sabah kapına bırakıldı. Cebinde bir not: “Merak ettiyseniz sorsaydınız.”"); } }] });
const ikiMuhur = g0 => ({ golge: 1, bg: "gece", sor: 1, tam: 1, t: _t("İki mühür"), ...kis(g0, "golge2"), nes: "muhur", x: _t("Mührün kemerinde duruyor. Ama bu sabah, senin basmadığın bir fermanda aynı mühür vardı."),
  ch: [{ t: _t("Bir yanlışlık olmuştur"), main: true, fx: g => { ekle(g, 14); fx.pres(g, -4); return _t("Ferman yürürlüğe girdi. İçinde ne yazdığını kimse sana söylemedi."); } },
    { t: _t("Eskisini kır, yenisini kazdır"), cost: 20, fx: g => { ekle(g, -45); return _t("Eski mühür örste üç parçaya ayrıldı. O gece bir konakta bir kasa boşuna açıldı."); } },
    { t: _t("Sadrazamı gece huzura çağır"), chance: clamp(0.35 + g0.court.disiplin / 200, 0.35, 0.8), fx: (g, ok) => { if (ok) { ekle(g, -60); kus(g, -12); g.court.nizam = clamp(g.court.nizam + 3, 0, 100); return _t("Avucunu açtırdın. İkinci mühür oradaydı, hâlâ sıcaktı."); } ekle(g, 6); g.court.plot = clamp(g.court.plot + 15, 0, 100); return _t("Ellerini açtı, bomboştu. Gülümsedi. Kapıdaki muhafız sana değil, ona baktı."); } }] });
const tahtta = g0 => ({ golge: 2, bg: "gece", sor: 1, tam: 1, t: _t("Mühür masada"), ...kis(g0, "golge3"), nes: "muhur", x: _t("Gece yarısı taht odasından ışık sızıyordu. Sadrazam tahtın önüne bir masa kurmuş. Masada mührün, yanında ters çevrilmiş üç fincan var. “Üç kez bulun, mühür sizin olsun” diyor. “Bulamazsanız, bir süre daha ben taşırım.”"),
  ch: [{ t: _t("Karşısına otur, oyna"), oyun: "golgev", fx: () => _t("Minderi çekip karşısına oturdun. Sadrazam kollarını sıvadı.") },
    { t: _t("Oyuna girme, odana dön"), fx: g => { golgeYenik(g); return _t("Geri döndün. Sabah divandaki ilk ferman senin elinden değil, onun elinden çıktı."); } }] });
function golgeYenik(g) { const v = golgeV(g), k = g.c.osm; v.s = 30; v.e = 0; v.dur = monthIdx(g) + 48; g.court.nizam = clamp(g.court.nizam - 12, 0, 100); g.court.plot = clamp(g.court.plot + 28, 0, 100); if (k.gold > 0) k.gold = Math.round(k.gold * 0.85); fx.pres(g, -8); }

export function golgeMonth(g, R) {
  const C = g.court; if (!C || !R || !R.events || C.dead || g.player !== "osm") return; const v = golgeV(g), now = monthIdx(g);
  if (v.kim !== (C.sadr || "")) { v.kim = C.sadr || ""; v.s *= 0.35; v.e = 0; }
  if (v.s > 50) C.nizam = clamp(C.nizam - (v.s - 50) * 0.014, 0, 100);
  if (v.s < 25) v.e = 0;
  if (!C.sadr || now - v.son < 8 || R.events.some(e => e.court && e.court.sor)) return;
  const s = v.e === 0 && v.s >= 45 ? uzar : v.e === 1 && v.s >= 70 ? ikiMuhur : v.e === 2 && v.s >= 95 ? tahtta : null; if (!s) return;
  v.son = now; v.e = Math.min(2, v.e + 1); R.events.push({ court: s(g) });
}
export const golgeAcil = g => { const v = g.court && g.court.gv; return v && v.s >= 60 && g.court.sadr ? _t("Sadrazamın gölgesi uzuyor: kararları kendin ver") : ""; };

// ---------- oyun: üç fincan (ucfincan.js)
export const golgevAc = ucFincanAc;
export function golgevYaz(g, r) {
  if (!r) { golgeYenik(g); return _t("Sadrazam mührü kuşağına soktu, masayı topladı. Divan sabah iki ses duydu."); }
  const v = golgeV(g); v.s = 0; v.e = 0; v.dur = monthIdx(g) + 72; g.court.golgev = (g.court.golgev || 0) + 1; g.court.nizam = clamp(g.court.nizam + 6, 0, 100); g.court.plot = Math.max(0, g.court.plot - 20); fx.pres(g, 14); kus(g, -20); logEv(g, _t("Üç fincan"), _t("Padişah mührünü sadrazamın üç fincanından üç kez buldu. Sabah divanda sadrazam en arkada, ayakta durdu."), "saray", ["osm"]);
  return _t("Sadrazam mührü iki eliyle uzattı. O günden sonra kapını çalmadan gölgesi bile girmedi.");
}
