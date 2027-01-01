// Divanın kalemiye ve ilmiye makamları (0.63.0): defterdar, nişancı, kazasker.
// Paşa değiller; her birinin hüneri (1-10) ve dürüstlüğü (0-100) var.
//  Defterdar: hazine gelirini artırır ya da (dürüst değilse) eksiltir; müsadere edilebilir.
//  Nişancı: fermanları ve kanunnameleri yazar; devlet nizamını her ay biraz düzeltir.
//  Kazasker: kadıları atar; adalet ününü ve ulemanın gönlünü etkiler.
// Kütahya'dan gelenler: şehzadeliğinde yakın olduğun hocan, kâtip ve kütüphaneci makam adayı olur.
import { kis } from "./meclikis.js";
import { kisiAdi } from "./adlar.js";
import { _t } from "./i18n.js";
import { monthIdx, logEv } from "./realm.js";
import { courtFx as fx, scaledCost } from "./court.js";
import { esc, clamp } from "./util.js";

const roll = p => Math.random() < p;
const pick = a => a[Math.floor(Math.random() * a.length)];
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

export const MK = {
  def: { t: () => _t("Defterdar"), d: () => _t("Hazinenin defterleri onda. Hüneri geliri artırır; dürüst değilse kese kese altın kaybolur.") },
  nis: { t: () => _t("Nişancı"), d: () => _t("Fermanlara tuğrayı o çeker, kanunnameleri o yazar. Hüneri devlet düzenini her ay biraz düzeltir.") },
  kaz: { t: () => _t("Kazasker"), d: () => _t("Kadıları o atar. Hüneri adalet ününü yükseltir; rüşvetçi bir kazasker kadılıkları satar.") },
};
const NM = {
  def: ["Mahmud Çelebi", "Hasan Çelebi", "Lâlî Mehmed Efendi", "Mustafa Çelebi", "Ebülfazl Efendi", "Etmekçizade Ahmed Efendi", "Yusuf Efendi", "Osman Çelebi"],
  nis: ["Feridun Bey", "Hamza Bey", "Mehmed Çelebi", "Ali Çelebi", "Tevkiî Abdurrahman", "Kâtipzade Hüseyin", "İbrahim Bey"],
  kaz: ["Kadızade Ahmed Efendi", "Bostanzade Mehmed Efendi", "Sun'ullah Efendi", "Esad Efendi", "Muid Ahmed Efendi", "Hocazade Abdülaziz", "Kemalpaşazade Mehmed"],
};
// tarihî adlar ilk kuşağındır; 1605'ten sonra gelenlerin adını devir koyar
const newMan = (g, k, used) => { const free = g.y < 1605 ? NM[k].filter(n => !used.includes(n)) : []; return { nm: free.length ? pick(free) : kisiAdi(k, used), hb: ri(3, 8), dur: ri(30, 90) }; };

export const durWord = v => v >= 75 ? _t("eli temiz") : v >= 50 ? _t("dürüst") : v >= 30 ? _t("gözü açık") : _t("rüşvetçi");

// Kütahya'dan gelenler: şehzadelik kaydından gelen yakınlık (rels) yeterliyse aday olurlar
function kutahya(g, k) {
  const R = g.court.rels || {}, M = g.court.mk, used = M.kut || {};
  if (k === "kaz" && !used.hoca && (R.hoca || 0) >= 35) return { nm: _t("Hoca Sinan Efendi"), hb: 7, dur: 88, kut: "hoca", x: _t("Kütahya'daki hocan. Sana Kâbusname'yi o okuttu.") };
  if (k === "nis" && !used.katip && R.katip) return { nm: _t("Kâtip Mehmed"), hb: 6, dur: 80, kut: "katip", x: _t("Kütahya sarayının kâtibi. Kayıp defterini sen bulmuştun; bunu unutmadı.") };
  if (k === "nis" && !used.abdi && (R.abdi || 0) >= 30) return { nm: _t("Abdi Efendi"), hb: 7, dur: 75, kut: "abdi", x: _t("Kütahya'daki kütüphaneci. Satranç tahtasının başında saatlerce oturmuştunuz.") };
  if (k === "def" && !used.kethuda && (R.anne || 0) >= 55) return { nm: _t("Kethüda Hatun'un oğlu Hüseyin Çelebi"), hb: 6, dur: 72, kut: "kethuda", x: _t("Annenin kethüdasının oğlu; Kütahya sarayının hesabını küçük yaşta tutardı.") };
  return null;
}

export function ensureMk(g) {
  const C = g.court; if (!C) return null;
  if (!C.mk) {
    C.mk = { kut: {}, vac: {}, next: monthIdx(g) + 6 };
    const used = [];
    for (const k of Object.keys(MK)) { const m = newMan(g, k, used); used.push(m.nm); C.mk[k] = { ...m, since: monthIdx(g) }; }
    // cülusta Kütahya'dan gelenlerden ilki doğrudan makamına geçer
    if (C.sehzade) for (const k of ["kaz", "nis", "def"]) {
      const c = kutahya(g, k); if (!c) continue;
      C.mk[k] = { nm: c.nm, hb: c.hb, dur: c.dur, kut: c.kut, since: monthIdx(g) }; C.mk.kut[c.kut] = 1;
      logEv(g, _t("Kütahya'dan gelenler"), _t`${c.nm} ${MK[k].t()} oldu. ${c.x}`, "hukumdar", ["osm"]);
      break;
    }
  }
  return C.mk;
}

function vacate(g, k, why) {
  const M = g.court.mk, o = M[k]; M[k] = null; M.vac[k] = monthIdx(g);
  if (o) logEv(g, _t`${MK[k].t()} makamı boşaldı`, _t`${o.nm} ${why}`, "hukumdar", ["osm"]);
}
function appointScene(g, k) {
  const M = g.court.mk, used = Object.keys(MK).map(x => M[x] && M[x].nm).filter(Boolean);
  const list = [newMan(g, k, used)]; list.push(newMan(g, k, used.concat(list[0].nm)));
  const kt = kutahya(g, k); list.push(kt || newMan(g, k, used.concat(list.map(c => c.nm))));
  return {
    bg: "divan", t: _t`${MK[k].t()} seçimi`, ...kis(g, "makam"),
    x: MK[k].d() + "\n\n" + _t("Divan üç ad sundu.") + (kt ? " " + kt.x : ""),
    ch: list.map((c, i) => ({ t: _t`${c.nm} (hüner ${c.hb}, ${durWord(c.dur)})`, main: i === 0, fx: g => {
      M[k] = { nm: c.nm, hb: c.hb, dur: c.dur, kut: c.kut, since: monthIdx(g) }; delete M.vac[k];
      if (c.kut) { M.kut[c.kut] = 1; fx.pres(g, 1); }
      logEv(g, _t`Yeni ${MK[k].t()}`, _t`${c.nm} ${MK[k].t()} oldu.`, "hukumdar", ["osm"]);
      return c.kut ? _t`${c.nm} Kütahya'dan geldi ve elini öptü: "Şehzademe Kütahya'da nasıl hizmet ettiysem, padişahıma da öyle hizmet edeceğim."` : _t`${c.nm} hil'atini giydi ve divandaki yerini aldı.`;
    } })),
  };
}
function mussadereScene(g) {
  const M = g.court.mk, D = M.def, loot = scaledCost(g, ri(40, 90));
  return {
    bg: "gece", t: _t("Defterdarın konağı"), ...kis(g, "konak"),
    x: _t`Has odabaşı fısıldıyor: Defterdar ${D.nm}, Eyüp'teki konağına her gece sandık taşıtıyor. Hazine defterlerinde açıklar var; ama kimse bir şey söylemeye cesaret edemiyor.`,
    ch: [
      { t: _t("Malına el koy ve görevden al"), main: true, fx: g => { g.c.osm.gold += loot; fx.pres(g, -1); g.court.nizam = clamp(g.court.nizam + 2, 0, 100); vacate(g, "def", _t("malına el konuldu.")); return _t`Bostancılar gece konağı bastı. Sandıklardan ${loot} bin altın çıktı ve hazineye taşındı. Kalemiye korkuyla sustu.`; } },
      { t: _t("Sessizce görevden al"), fx: g => { vacate(g, "def", _t("sessizce görevden alındı.")); return _t("Defterdar hasta olduğunu söyleyip çekildi. Sandıklar onunla gitti."); } },
      { t: _t("Görmezden gel"), fx: g => { D.dur = clamp(D.dur - 6, 0, 100); g.court.nizam = clamp(g.court.nizam - 2, 0, 100); return _t("Bir şey demedin. Defterdarın konağına sandık taşınmaya devam ediyor; bunu bütün kalemiye biliyor."); } },
    ],
  };
}
function kadiScene(g) {
  return {
    bg: "divan", t: _t("Kazaskerin raporu"), arz: 1, ...kis(g, "arz"), nes: "rulo",
    x: _t`Kazasker ${g.court.mk.kaz.nm} bir defter sundu: Rumeli kazalarında kadılıklar el altından satılıyor. "Teftiş için müfettişler göndermeme izin ver, padişahım."`,
    ch: [
      { t: _t("Müfettişleri gönder"), main: true, cost: 12, fx: g => { if (g.court.adl) g.court.adl.v = clamp(g.court.adl.v + 4, 0, 100); fx.unrest(g, -0.02); return _t("Üç kadı görevden alındı, biri hapse atıldı. Rumeli kazalarında halk, padişahın adaletinden söz ediyor."); } },
      { t: _t("Şimdi değil"), fx: g => { if (g.court.adl) g.court.adl.v = clamp(g.court.adl.v - 1, 0, 100); return _t("Kazasker defterini kapattı. Kadılıklar satılmaya devam edecek."); } },
    ],
  };
}

export function makamMonth(g, R) {
  const M = ensureMk(g); if (!M) return;
  const now = monthIdx(g), C = g.court;
  const N = M.nis, K = M.kaz, D = M.def;
  if (N) C.nizam = clamp(C.nizam + (N.hb - 5) * 0.03, 0, 100);
  if (K && C.adl) C.adl.v = clamp(C.adl.v + (K.hb - 5) * 0.03 - (K.dur < 30 ? 0.06 : 0), 0, 100);
  // yaş, hastalık: makam sahibi nadiren ölür ya da çekilir
  for (const k of Object.keys(MK)) if (M[k] && roll(0.003)) vacate(g, k, roll(0.5) ? _t("vefat etti.") : _t("yaşlılığı sebebiyle çekildi."));
  if (!R || !R.events) return;
  // boş makam: bir ay sonra divan aday sunar
  for (const k of Object.keys(MK)) if (!M[k] && now - (M.vac[k] || 0) >= 1) { R.events.push({ court: appointScene(g, k) }); M.vac[k] = now + 99; return; }
  if (now < M.next) return;
  if (M.def && D && D.dur < 45 && roll(0.06)) { M.next = now + 10; R.events.push({ court: mussadereScene(g) }); return; }
  if (M.kaz && K && K.hb >= 6 && roll(0.04)) { M.next = now + 10; R.events.push({ court: kadiScene(g) }); return; }
}
export function makamAct(g, kind, k) {
  const M = ensureMk(g);
  if (kind === "mkazl" && M[k]) { vacate(g, k, _t("görevden alındı.")); M.vac[k] = monthIdx(g) - 1; return _t`${MK[k].t()} görevden alındı. Divan gelecek ay yeni adaylar sunacak.`; }
  return null;
}
const star = v => "★".repeat(Math.round(v / 2)) + "☆".repeat(5 - Math.round(v / 2));
export function makamHtml(g) {
  const M = ensureMk(g); if (!M) return "";
  const rows = Object.keys(MK).map(k => {
    const o = M[k];
    if (!o) return `<div class="mk-r"><b>${esc(MK[k].t())}</b><span>${esc(_t("boş · divan aday arıyor"))}</span></div>`;
    return `<div class="mk-r"><b>${esc(MK[k].t())}</b><span>${esc(o.nm)}${o.kut ? ` <em>${esc(_t("Kütahya'dan"))}</em>` : ""}</span><small>${esc(_t("Hüner"))} ${star(o.hb)} · ${esc(durWord(o.dur))}</small><button type="button" class="b s" data-rwp="mkazl:${k}">${esc(_t("Görevden al"))}</button></div>`;
  }).join("");
  return `<div class="rw-pal rw-mk"><b>${esc(_t("Kalemiye ve ilmiye"))}</b><small>${esc(_t("Defterdar, nişancı, kazasker"))}</small>${rows}</div>`;
}
