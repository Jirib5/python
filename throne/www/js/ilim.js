// İlim projeleri (1.04.0). Kerem Kaya'nın 100 fikrinden 50, 71, 73, 74 ve 76.
//  Divan'dan başlatılan uzun soluklu dört proje; aynı anda en çok iki tanesi yürür, her ay biraz para yer.
//  Yarı yolda bir karar sahnesi gelir; bitince kalıcı bir faydası olur:
//   Tercüme odası: Arapça, Farsça, Latince eserler Türkçeye. Ulemayla tartışma çıkabilir. Bitince öteki projeler hızlanır.
//   Memalik atlası ve deniz haritaları: haritacılar eyaletleri, kaptanlar kıyıları çizer. Seferde zahire daha yavaş tükenir,
//    gemiler daha az yıpranır.
//   Has bahçede tohum denemesi: yeni ekinler denenir. Bitince her yıl hasat artar.
//   Tıp mecmuası: darüşşifa hekimleri bildiklerini yazar. Salgın daha yavaş yayılır, daha çabuk söner.
// Durum G.court.il; aylık işler ilimMonth, kart ilimHtml, düğmeler ilimAct; faydalar ilimDone(g, id).
import { kis } from "./meclikis.js";
import { _t, yuzde } from "./i18n.js";
import { bedel } from "./pano.js";
import { monthIdx, logEv } from "./realm.js";
import { courtFx as fx, scaledCost, grow } from "./court.js";
import { esc, clamp } from "./util.js";
import { usAdd } from "./kriz.js";

const ulema = (g, v) => { const U = g.court.ulema; if (U) U.rel = clamp(U.rel + v, 0, 100); };
const adlK = (g, k, v) => { const A = g.court.adl; if (A && A.k && A.k[k] != null) A.k[k] = clamp(A.k[k] + v, 0, 100); };
const MAX_ON = 2;

export const ILIM = {
  tercume: { ic: "📚", mo: 24, cost: 10, run: 0.3, t: () => _t("Tercüme odası"),
    d: () => _t("Arapça, Farsça ve Latince eserler Türkçeye çevrilir. Bitince öteki ilim projeleri daha hızlı ilerler."),
    fin: () => _t("Tercüme odasının ilk kitapları ciltlendi: Batlamyus'un coğrafyası, İbn Sina'nın kanunu, Frenk topçuluk risaleleri. Medreselerde artık başka sorular soruluyor.") },
  atlas: { ic: "🗺", mo: 18, cost: 8, run: 0.3, t: () => _t("Memalik atlası ve deniz haritaları"),
    d: () => _t("Haritacılar eyaletleri, kaptanlar kıyıları çizer; Piri Reis'in Kitab-ı Bahriye usulüyle. Bitince seferde zahire daha yavaş tükenir, gemiler daha az yıpranır."),
    fin: () => _t("Memalik atlası Divan'a sunuldu: her sancağın yolu, suyu, derbendi, her limanın derinliği. Serdarlar artık yolu sormadan biliyor.") },
  tohum: { ic: "🌱", mo: 30, cost: 5, run: 0.2, t: () => _t("Has bahçede tohum denemesi"),
    d: () => _t("Bostancılar has bahçede yeni ekinler dener; birkaç hasat sonra sonuç alınır. Bitince her yıl hasat artar."),
    fin: () => _t("Has bahçenin denemesi bitti; tohumlar sandıklarla Anadolu'ya, Rumeli'ye yollandı. Köylü yeni ekini önce şüpheyle, sonra sevinçle karşıladı.") },
  tip: { ic: "⚕", mo: 20, cost: 8, run: 0.3, t: () => _t("Tıp mecmuası"),
    d: () => _t("Darüşşifa hekimleri bildiklerini tek bir mecmuada toplar. Bitince salgın daha yavaş yayılır, daha çabuk söner."),
    fin: () => _t("Tıp mecmuası tamamlandı: ateşin, vebanın, yaraların ilacı tek ciltte. Kopyaları bütün darüşşifalara gönderildi.") },
};
export const ILIM_IDS = Object.keys(ILIM);

export function ensureIl(g) {
  const C = g.court; if (!C) return null;
  if (!C.il) C.il = { p: {}, done: {}, crop: null };
  return C.il;
}
export const ilimDone = (g, id) => !!(g.court && g.court.il && g.court.il.done[id]);
const active = I => ILIM_IDS.filter(id => I.p[id] && !I.done[id]);

// ---------- yarı yol sahneleri
function midScene(g, id, P) {
  const I = g.court.il;
  if (id === "tercume") return { bg: "divan", t: _t("Tercüme odasında Frenk kitapları"), who: ["seyhulislam"],
    x: _t("Mütercimler Latince bir hey'et kitabını çevirmeye başladı: yeryüzünün döndüğünü söyleyen bir Frenk risalesi. Medreselerde söylenti yayıldı; Şeyhülislam soruyor: \"Küfür kitapları sarayda mı okunuyor?\""),
    ch: [
      { t: _t("Çeviriye devam: ilmin dini yoktur"), main: true, fx: g => { P.prog += 3; ulema(g, -6); grow(g, "zeka", 0.6); return _t("Kitap çevrildi; ama hamişine \"ehl-i İslam'ın kavli değildir\" diye not düşüldü. Ulema yine de kırgın."); } },
      { t: _t("O kitabı bırak, tıp ve coğrafyayı çevir"), fx: g => { ulema(g, 2); return _t("Risale rafa kalktı. Mütercimler İbn Sina'ya ve Batlamyus'a döndü; medreseler sakinledi."); } },
      { t: _t("Şeyhülislam'ı tercüme odasına davet et"), fx: g => { if (Math.random() < 0.55) { ulema(g, 3); P.prog += 2; return _t("Şeyhülislam mütercimlerle bir öğleden sonra geçirdi; çıkarken \"hikmet müminin yitiğidir\" dedi."); } ulema(g, -3); return _t("Şeyhülislam kitaplara bakıp yüzünü buruşturdu. Söylenti büyüdü."); } },
    ] };
  if (id === "atlas") return { bg: "divan", t: _t("Haritacılar yolda"), ...kis(g, "harita"), nes: "harita",
    x: _t("Haritacılar sancak sancak dolaşıyor. Beylerbeyiler kalelerinin, derbendlerinin çizilmesinden hoşlanmıyor: \"Bu kâğıt düşmanın eline geçerse?\""),
    ch: [
      { t: _t("Her haritacıya bir çavuş ver"), cost: 3, main: true, fx: g => { P.prog += 3; return _t("Çavuşlar kapıları açtı; beylerbeyiler söylenerek de olsa haritacılara kalelerini gösterdi."); } },
      { t: _t("Kale planlarını gizli tut, yalnız yollar çizilsin"), fx: g => { grow(g, "siyasi", 0.4); return _t("Atlasın kale sayfaları Divan'ın mühürlü sandığında kalacak. Beylerbeyiler rahatladı."); } },
    ] };
  if (id === "tohum") return { bg: "sehir", t: _t("Bostancıbaşı tohum soruyor"), who: ["bostanci"],
    x: _t("Has bahçede iki ekin öne çıktı: Mısır'dan getirilen \"kokoroz\" denen sarı taneli bir darı, bir de Hint pirinci. Bostancıbaşı soruyor: hangisi Anadolu'ya yayılsın?"),
    ch: [
      { t: _t("Mısır darısı: kurak yerde de biter"), main: true, fx: g => { I.crop = "misir"; return _t("Kokoroz tohumları Karadeniz ve Rumeli köylerine yollanacak. Köylüler ona \"mısır\" diyor."); } },
      { t: _t("Pirinç: Filibe ve Tosya ovalarına"), fx: g => { I.crop = "pirinc"; return _t("Pirinç tarlaları sulak ovalara açılacak. İmaretlerin pilavı ucuzlayacak."); } },
    ] };
  if (id === "tip") return { bg: "divan", t: _t("Hekimler tartışıyor"), who: ["hekim"],
    x: _t("Mecmuaya ne yazılacağında hekimler anlaşamıyor. Yaşlılar Calinos ve İbn Sina'dan şaşmak istemiyor; gençler Frenk cerrahlarının yeni usullerini yazmak istiyor."),
    ch: [
      { t: _t("İkisini de yazsınlar, tecrübe karar versin"), main: true, fx: g => { P.prog += 2; grow(g, "zeka", 0.4); return _t("Mecmuaya iki usul yan yana yazıldı; her ilacın altına darüşşifada denendiği gün not düşüldü."); } },
      { t: _t("Eski usulden şaşmasınlar"), fx: g => { ulema(g, 2); return _t("Mecmua Calinos'un ve İbn Sina'nın yolundan gidecek. Yaşlı hekimler memnun."); } },
    ] };
  return null;
}

// ---------- bitişte kalıcı fayda
function finish(g, id) {
  const I = g.court.il, L = ILIM[id];
  I.done[id] = monthIdx(g); fx.pres(g, 3); usAdd(g, "imar", 2);
  if (id === "tercume") { ulema(g, -2); grow(g, "zeka", 1); }
  if (id === "tohum") { g.court.imarEkin = (g.court.imarEkin || 0) + (I.crop === "pirinc" ? 4 : 5); adlK(g, "reaya", 4); }
  if (id === "tip") { adlK(g, "reaya", 2); }
  if (id === "atlas") { g.court.nizam = clamp((g.court.nizam ?? 50) + 2, 0, 100); }
  logEv(g, _t`İlim: ${L.t()}`, L.fin(), "olay", ["osm"]);
  return { bg: "divan", t: _t`${L.t()} tamamlandı`, ...kis(g, "ilim"), x: L.fin(), ch: [{ t: _t("Tamam"), main: true, fx: () => L.d() }] };
}

// ---------- aylık işler
export function ilimMonth(g, R) {
  const C = g.court; if (!C || g.player !== "osm" || C.collapsed) return;
  const I = ensureIl(g), on = active(I);
  if (!on.length) return;
  const speed = ilimDone(g, "tercume") ? 1.25 : 1;
  for (const id of on) {
    const P = I.p[id], L = ILIM[id];
    fx.gold(g, -L.run); P.prog += speed;
    if (!R || !R.events) continue;
    if (!P.mid && P.prog >= L.mo / 2) { P.mid = 1; const sc = midScene(g, id, P); if (sc) R.events.push({ court: sc }); continue; }
    if (P.prog >= L.mo) R.events.push({ court: finish(g, id) });
  }
}

export function ilimAct(g, id) {
  const I = ensureIl(g), L = ILIM[id]; if (!L) return { err: "?" };
  if (I.done[id]) return { err: _t("Bu proje zaten tamamlandı.") };
  if (I.p[id]) return { err: _t("Bu proje sürüyor.") };
  if (active(I).length >= MAX_ON) return { err: _t`Aynı anda en çok ${MAX_ON} ilim projesi yürür.` };
  const cost = scaledCost(g, L.cost); if (g.c.osm.gold < cost) return { err: _t`Hazine yetmiyor (${cost}).` };
  g.c.osm.gold -= cost; I.p[id] = { s: monthIdx(g), prog: 0, mid: 0 };
  logEv(g, _t`İlim projesi başladı: ${L.t()}`, L.d(), "olay", ["osm"]);
  return { text: _t`${L.t()} başladı.` };
}

export function ilimHtml(g) {
  const I = g.court && ensureIl(g); if (!I) return "";
  const rows = ILIM_IDS.map(id => {
    const L = ILIM[id], P = I.p[id], done = I.done[id] != null;
    const pc = done ? 100 : P ? Math.min(100, Math.round(P.prog / L.mo * 100)) : 0;
    const right = done ? `<em>✓ ${esc(_t("tamamlandı"))}</em>` : P ? `<em>${yuzde(pc)}</em>` : `<button type="button" class="b s" data-rwp="ilim:${id}" title="${esc(L.d())}">${esc(_t("Başlat"))}${bedel(scaledCost(g, L.cost))}</button>`;
    return `<div class="il-r"><span>${L.ic} ${esc(L.t())}</span><span class="pn-mb"><i style="width:${pc}%;background:${done ? "#9db37a" : "#c8a24a"}"></i></span>${right}</div>`;
  }).join("");
  return `<div class="rw-pal il-box"><b>${esc(_t("İlim projeleri"))}</b><p class="rw-tip">${esc(_t`Aynı anda en çok ${MAX_ON} proje yürür; her biri her ay biraz para yer. Yarı yolda bir karar, bitince kalıcı bir fayda.`)}</p>${rows}</div>`;
}
export const _ilScenes = { midScene, finish };
