// Devlet hafızası ve küçük işler (1.06.0). Kerem Kaya'nın 100 fikrinden 18, 28, 29, 56, 67, 89 ve 97.
//  Söz defteri: padişahın verdiği sözler (muhacirlere muafiyet, sarraflara vade, elçilere imtiyaz) bir defterde durur.
//   Vadesi gelince tutulan söz şan getirir; bozulan söz yıllar sonra bile hatırlanır.
//  Endülüs muhacirleri (1609–1614): İspanya'dan sürülen Moriskolar Osmanlı kapısında. Yerleştir, muafiyet ver ya da geri çevir.
//  Ahidname yenileme: ticaret ahidnameleri süresi dolarken ve her yeni padişahın cülusunda yenilenmek ister.
//  Galata sarrafları: borç büyüyüp uzun süre ödenmeyince sarraflar alacaklarına karşılık iltizam ve tekel ister.
//  Mezalim içtihadı: aynı türden davaya önceki hükmünle aynı hükmü verirsen kadılar güçlenir, tersini verirsen adalet sarsılır.
// Durum G.court.hz; aylık işler hafizaMonth, kart hafizaHtml.
import { kis } from "./meclikis.js";
import { _t } from "./i18n.js";
import { devlet, sifat } from "./ek.js";
import { monthIdx, logEv, incomeBase } from "./realm.js";
import { courtFx as fx, grow } from "./court.js";
import { COUNTRIES } from "./world.js";
import { esc, clamp } from "./util.js";
import { usAdd } from "./kriz.js";

const roll = p => Math.random() < p;
const adlK = (g, k, v) => { const A = g.court.adl; if (A && A.k && A.k[k] != null) A.k[k] = clamp(A.k[k] + v, 0, 100); };
const CN = c => (COUNTRIES[c] && COUNTRIES[c].short) || c;
const CNc = c => devlet(CN(c)), CNs = c => sifat(CN(c)), DN = c => devlet(COUNTRIES[c].name);   // İngilizce cümlede: the Habsburgs · Venetian · the Kingdom of Spain

export function ensureHz(g) {
  const C = g.court; if (!C) return null;
  if (!C.hz) C.hz = { soz: [], muh: null, culus: C.culus ?? null, sarAt: -99, ict: {}, seen: {}, tut: 0, tsz: 0, ask: {} };
  return C.hz;
}
// ---------- söz defteri
export function sozAdd(g, key, text, due) {
  const Z = ensureHz(g); if (!Z) return;
  Z.soz = Z.soz.filter(s => s.key !== key || s.st);
  Z.soz.push({ key, t: text, i: monthIdx(g), due, st: null });
  if (Z.soz.length > 24) Z.soz.shift();
}
function sozBreak(g, key, why) {
  const Z = ensureHz(g), s = Z.soz.find(x => x.key === key && !x.st); if (!s) return;
  s.st = "bozuldu"; s.end = monthIdx(g); fx.pres(g, -4); adlK(g, "reaya", -2);
  logEv(g, _t("Söz bozuldu"), why || s.t, "hukumdar", ["osm"]);
}

// ---------- sahneler
function muhacirScene(g, Z) {
  return { bg: "divan", t: _t("Endülüs muhacirleri"), who: ["kaptan"],
    x: _t("İspanya kralı Moriskoları, yani Endülüs'te kalmış son Müslümanları ülkesinden sürdü. Binlercesi Kuzey Afrika kıyılarına, Tunus'a, Cezayir'e döküldü; bir kısmı Selanik ve İstanbul limanlarında. Kimi usta dokumacı, kimi bahçıvan, kimi topçu. Hepsi padişahın kapısında."),
    ch: [
      { t: _t("Yerleştir, on yıl vergiden muaf tut"), cost: 6, main: true, fx: g => { Z.muh = { at: monthIdx(g), muaf: 1 }; sozAdd(g, "muhacir", _t("Endülüs muhacirlerine on yıl vergi muafiyeti"), monthIdx(g) + 120); fx.pres(g, 5); fx.rel(g, "isp", -10); adlK(g, "ulema", 3); usAdd(g, "uzlas", 2);
        return _t("Muhacirler Tunus'ta, Cezayir'de, Rumeli'nin boş köylerinde toprak aldı. Ferman okundu: on yıl hiçbir vergi istenmeyecek. Camilerde padişaha dua edildi."); } },
      { t: _t("Yerleştir, ama vergiyi herkes gibi versinler"), fx: g => { Z.muh = { at: monthIdx(g), muaf: 0 }; fx.pres(g, 2); fx.rel(g, "isp", -6); return _t("Muhacirler kıyı kasabalarına dağıtıldı. Vergi defterlerine yazıldılar; bazıları daha ilk yıl borca girdi."); } },
      { t: _t("Kapıyı kapat: herkesin derdi kendine"), fx: g => { fx.pres(g, -4); adlK(g, "ulema", -4); return _t("Gemiler limana yanaşamadı. Muhacirler Fas'a ve Fransa'ya dağıldı; ulema \"din kardeşlerini denize bıraktı\" diye söyleniyor."); } },
    ] };
}
function muafScene(g, Z) {
  return { bg: "divan", t: _t("Muhacirlerin muafiyeti"), ...kis(g, "muhacir"),
    x: _t("Defterdar arz etti: Endülüs muhacirlerinin köyleri bereketlendi, tezgâhları işliyor. \"Muafiyetin vadesi daha dolmadı ama hazine sıkışık; vergiye bağlayalım mı?\" diye soruyor."),
    ch: [
      { t: _t("Söz sözdür: muafiyet vadesine kadar sürsün"), main: true, fx: g => { grow(g, "sabir", 0.4); return _t("Defterdar boynunu büktü. Muhacirlerin kethüdası bunu duyunca saraya bir halı gönderdi."); } },
      { t: _t("Vergiye bağla"), fx: g => { Z.muh.muaf = 0; fx.gold(g, 6); sozBreak(g, "muhacir", _t("Endülüs muhacirlerine verilen on yıllık muafiyet vadesinden önce kaldırıldı.")); usAdd(g, "sert", 1); return _t("Tahsildarlar muhacir köylerine girdi. Kethüdaları divan kapısında bekledi, içeri alınmadı. \"Padişahın sözü buymuş\" dediler."); } },
    ] };
}
function ahdScene(g, Z, t, culus) {
  const c = t.a === "osm" ? t.b : t.a;
  return { bg: "divan", t: _t`Ahidname yenilemesi: ${CNc(c)}`, who: ["cavus"],
    x: (culus ? _t`Yeni padişahın cülusu kutlanırken ${DN(c)} elçisi geldi: âdet budur, ahidnameler her padişahla yenilenir.` : _t`${DN(c)} tüccarlarına verilen ahidnamenin süresi doluyor. Elçi yenilenmesini istiyor.`) + " " + _t("Esnaf ise yabancı tüccarın gümrük indiriminden şikâyetçi."),
    ch: [
      { t: _t("Aynı şartlarla yenile"), main: true, fx: g => { t.until = monthIdx(g) + 120; fx.rel(g, c, 6); sozAdd(g, "ahd_" + c, _t`${CNc(c)} ahidnamesi on yıl yenilendi`, monthIdx(g) + 120); return _t`Ahidname yeni tuğrayla mühürlendi. ${CNc(c)} elçisi sevinçle döndü.`; } },
      { t: _t("Yenile, ama gümrüğü artır"), fx: g => { t.until = monthIdx(g) + 120; t.amt = Math.round(t.amt * 0.8 * 10) / 10; fx.gold(g, 5); fx.rel(g, c, -4); adlK(g, "esnaf", 2); return _t("Pazarlık uzun sürdü; ahidname yenilendi ama gümrük yükseldi. Esnaf memnun, elçi somurtkan."); } },
      { t: _t("Yenileme: süresi dolsun"), fx: g => { t.until = Math.min(t.until, monthIdx(g) + 1); fx.rel(g, c, -10); adlK(g, "esnaf", 3); return _t`${CNc(c)} tüccarları limanlardan çekilecek. Esnaf bayram ediyor; gümrük emini gelirin azalacağını söylüyor.`; } },
    ] };
}
function sarrafScene(g, Z) {
  const C = g.court, d = Math.round(C.debt);
  return { bg: "divan", t: _t("Galata sarrafları kapıda"), ...kis(g, "sarraf"),
    x: _t`Galata'nın sarrafları divana arzuhal verdi: hazinenin onlara borcu ${d} bin altın; vade geçti, faiz işliyor. Paralarına karşılık bir şey istiyorlar: ya bir eyaletin iltizamı, ya tuz ve sabun tekeli.`,
    ch: [
      { t: _t("Bir eyaletin vergisini iltizama ver"), main: true, fx: g => { const cut = Math.round(d * 0.4); C.debt = Math.max(0, C.debt - cut); adlK(g, "reaya", -5); C.rusvet = clamp((C.rusvet ?? 20) + 2, 0, 100); sozAdd(g, "sarraf", _t("Galata sarraflarına üç yıllık iltizam"), monthIdx(g) + 36); return _t`Sarraflar mültezim oldu; borcun ${cut} bin altını silindi. Köylü artık vergiyi sarrafın adamına ödeyecek; o adam merhamet bilmez.`; } },
      { t: _t("Tuz ve sabun tekelini ver"), fx: g => { const cut = Math.round(d * 0.3); C.debt = Math.max(0, C.debt - cut); adlK(g, "esnaf", -5); if (C.sat) C.sat.ticaret = clamp(C.sat.ticaret - 4, 0, 100); return _t`Tekel fermanı yazıldı; borcun ${cut} bin altını silindi. Çarşıda tuzun fiyatı ertesi hafta iki katına çıktı.`; } },
      { t: _t("Borcun beşte birini öde, kalanına yeni vade iste"), fx: g => { const cut = Math.max(0, Math.min(Math.floor(g.c.osm.gold), Math.round(d * 0.2))); g.c.osm.gold -= cut; C.debt = Math.max(0, C.debt - cut); sozAdd(g, "sarrafVade", _t("Galata sarraflarına iki yıl içinde ödeme sözü"), monthIdx(g) + 24); Z.sarDebt = C.debt; return _t("Sarraflar keseyi aldı, yeni vadeyi deftere yazdı. İki yıl sonra yine kapıda olacaklar."); } },
      { t: _t("Müsadere et: hazineye borç değil, sarraf hazineye borçlu"), fx: g => { const was = C.debt; C.debt = 0; Z.sarBan = monthIdx(g) + 60; if (C.sat) C.sat.ticaret = clamp(C.sat.ticaret - 10, 0, 100); adlK(g, "esnaf", -6); usAdd(g, "sert", 3); fx.gold(g, 4); return _t`Sarrafların mallarına el kondu; ${Math.round(was)} bin altınlık borç bir gecede silindi. Galata'da kepenkler indi. Beş yıl kimse padişaha borç vermez.`; } },
    ] };
}

// ---------- mezalim içtihadı: aynı türden davada önceki hükümle karşılaştır
function ictihat(g, Z, R) {
  const A = g.court.adl; if (!A || !A.log) return;
  for (const e of A.log) {
    const key = e.i + "|" + e.t; if (Z.seen[key]) continue; Z.seen[key] = 1;
    const prev = Z.ict[e.t];
    if (prev && prev !== e.v) { Z.tsz++; A.v = clamp(A.v - 2, 0, 100); adlK(g, "ulema", -1);
      if (Z.tsz > 2) { if (R) (R.satir = R.satir || []).push(_t`İçtihat sarsıldı: ${e.t}`); }   // ilk ikisi pencereyle anlatılır, sonrası tek satır
      else if (R && R.events) R.events.push({ t: _t("İçtihat sarsıldı"), x: _t`Kazasker hatırlattı: geçen sefer "${e.t}" davasında başka hükmetmiştin. Kadılar hangi hükme uyacaklarını bilemiyor.` }); }
    else if (prev) { Z.tut++; A.v = clamp(A.v + 1.5, 0, 100); adlK(g, "ulema", 1); }
    Z.ict[e.t] = e.v;
  }
  const ks = Object.keys(Z.seen); if (ks.length > 60) for (const k of ks.slice(0, ks.length - 60)) delete Z.seen[k];
}

// ---------- aylık işler
export function hafizaMonth(g, R) {
  const C = g.court; if (!C || g.player !== "osm" || C.collapsed) return;
  const Z = ensureHz(g), now = monthIdx(g);
  ictihat(g, Z, R);
  // muhacirler: muafiyet sürerken hazineye az, sonra çok getirir; ticaret ve zanaat büyür
  if (Z.muh) { fx.gold(g, Z.muh.muaf && now - Z.muh.at < 120 ? 0.1 : 0.45); if (C.sat && now % 6 === 0) C.sat.ticaret = clamp(C.sat.ticaret + 0.5, 0, 100); if (Z.muh.muaf && now - Z.muh.at >= 120) Z.muh.muaf = 0; }
  // vadesi gelen sözler
  for (const s of Z.soz) if (!s.st && s.due != null && now >= s.due) {
    if (s.key === "sarrafVade" && C.debt > (Z.sarDebt || 0) * 0.6) { sozBreak(g, s.key, _t("Galata sarraflarına verilen ödeme sözü tutulmadı.")); if (C.sat) C.sat.ticaret = clamp(C.sat.ticaret - 4, 0, 100); continue; }
    s.st = "tutuldu"; s.end = now; fx.pres(g, 2); logEv(g, _t("Söz tutuldu"), s.t, "hukumdar", ["osm"]);
  }
  // bozulan sözler hatırlanır: elçiler ve muhacirler yıllar sonra anar
  if (!R || !R.events) return;
  if (R.events.filter(e => e.court).length >= 3) return;
  // cülus: ahidnameler yenilenmek ister
  if (C.culus != null && Z.culus !== C.culus) { Z.culus = C.culus; for (const t of g.trade || []) if ((t.a === "osm" || t.b === "osm") && t.until > now) { t.until = Math.min(t.until, now + 4); t.culus = 1; } }
  const exp = (g.trade || []).find(t => (t.a === "osm" || t.b === "osm") && t.until > now && t.until - now <= 3 && Z.ask[(t.a === "osm" ? t.b : t.a)] !== t.until);
  if (exp) { const c = exp.a === "osm" ? exp.b : exp.a; if (g.c[c] && g.c[c].alive) { Z.ask[c] = exp.until; const cul = !!exp.culus; exp.culus = 0; R.events.push({ court: ahdScene(g, Z, exp, cul) }); return; } }
  if (g.y >= 1609 && g.y <= 1614 && !Z.muhAsked && roll(0.15)) { Z.muhAsked = 1; R.events.push({ court: muhacirScene(g, Z) }); return; }
  if (Z.muh && Z.muh.muaf && now - Z.muh.at >= 36 && !Z.muh.asked && roll(0.08)) { Z.muh.asked = 1; R.events.push({ court: muafScene(g, Z) }); return; }
  const big = (C.debt || 0) > incomeBase(g, "osm") * 6;
  if (big && now - Z.sarAt >= 24 && roll(0.12)) { Z.sarAt = now; R.events.push({ court: sarrafScene(g, Z) }); return; }
}
export const sarrafBanned = g => { const Z = g.court && g.court.hz; return !!(Z && Z.sarBan && monthIdx(g) < Z.sarBan); };

export function hafizaHtml(g) {
  const Z = g.court && g.court.hz; if (!Z) return "";
  const now = monthIdx(g);
  const rows = Z.soz.slice(-6).reverse().map(s => {
    const st = s.st === "tutuldu" ? "✓ " + _t("tutuldu") : s.st === "bozuldu" ? "✗ " + _t("bozuldu") : s.due != null ? _t`${Math.max(0, s.due - now)} ay kaldı` : _t("sürüyor");
    return `<div class="hz-r${s.st === "bozuldu" ? " bad" : ""}"><span>${esc(s.t)}</span><em>${esc(st)}</em></div>`;
  }).join("");
  const ic = Z.tut + Z.tsz ? `<p class="rw-tip">${esc(_t`Mezalim içtihadı: ${Z.tut} tutarlı, ${Z.tsz} tutarsız hüküm. Aynı türden davada önceki hükmüne uyarsan kadılar güçlenir.`)}</p>` : "";
  if (!rows && !ic) return "";
  return `<div class="rw-pal hz-box"><b>📖 ${esc(_t("Söz defteri"))}</b>${rows || `<p class="rw-tip">${esc(_t("Henüz deftere yazılmış bir söz yok."))}</p>`}${ic}</div>`;
}
export const _hzScenes = { muhacirScene, muafScene, ahdScene, sarrafScene };
