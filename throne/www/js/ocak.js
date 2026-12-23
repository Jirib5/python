// Ocak, ulema ve külliye (0.40): yeniçerinin ulufesi ve morali, Şeyhülislam ve fetva, kanunname, sultan külliyesi.
// Ulufe üç ayda bir dağıtılır; geciken ya da bozuk akçeyle ödenen ulufe kazan kaldırtır.
// Yeni kanunlar Şeyhülislam'ın fetvasını ister; ulemayla aran ne kadar iyiyse fetva o kadar kolay çıkar.
import { _t, yuzde } from "./i18n.js";
import { ek } from "./ek.js";
import { monthIdx, logEv, incomeBase, fmtN } from "./realm.js";
import { PROV } from "./world.js";
import { courtFx as fx, WHO_NAME, EXTRA_LOOKS, scaledCost, T, alivePashas, PASHAS } from "./court.js";
import { kapali, satir, bedel } from "./pano.js";
import { esc, sayi } from "./util.js";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const roll = p => Math.random() < p;
const pick = a => a[Math.floor(Math.random() * a.length)];

EXTRA_LOOKS.seyhulislam = { full: true, age: 66, skin: "#dcae8c", robe: "#f0ece2", trim: "#c9a24a", inner: "#e8e0cc", hat: "orfi", beard: "#f2f0ea", beardLen: 1.25 };
EXTRA_LOOKS.mimar = { full: true, age: 60, skin: "#d2a07a", robe: "#5a4a3a", trim: "#b89a5a", inner: "#ece0c4", hat: "takke", cap: "#e8dcc4", beard: "#d8d4cc", beardLen: 0.9 };
EXTRA_LOOKS.orta = { full: true, age: 32, skin: "#c98e68", robe: "#7a2a2a", trim: "#c9a24a", inner: "#d8c8a8", hat: "kulah", cap: "#efe6d0", mustache: true, beard: "#2a1a10", beardLen: 0.2 };
WHO_NAME.seyhulislam = _t("Şeyhülislam");
WHO_NAME.mimar = _t("Mimarbaşı");
WHO_NAME.orta = _t("Orta çorbacısı");

export const ULUFE = { tam: [_t("Tam ve vaktinde"), _t("Ocak memnun; hazine üç ayda bir öder.")], bozuk: [_t("Bozuk akçeyle"), _t("Hazine yarısını kazanır. Asker fark ederse kıyamet kopar.")], gecik: [_t("Geciktir"), _t("Bu dönem ödeme yok. Her gecikme moral kırar.")] };
const SEYH = [
  { name: _t("Hâmid Efendi"), tutum: "ilimli" }, { name: _t("Kadızade Ahmed Şemseddin Efendi"), tutum: "muhafazakar" }, { name: _t("Çivizade Mehmed Efendi"), tutum: "muhafazakar" },
  { name: _t("Malul Emir Efendi"), tutum: "ilimli" }, { name: _t("Bostanzade Mehmed Efendi"), tutum: "ilimli" }, { name: _t("Sunullah Efendi"), tutum: "muhafazakar" },
  { name: _t("Hoca Sadeddin Efendi"), tutum: "saray" }, { name: _t("Zekeriyazade Yahya Efendi"), tutum: "saray" },
];
export const TUTUM = { ilimli: _t("ılımlı"), muhafazakar: _t("muhafazakâr"), saray: _t("saraya yakın") };

// kanunname: her kanun bir kez ilan edilir; fetva ister; her ay katmanlara ve devlete küçük ama kalıcı etki
export const LAWS = [
  { id: "ihtisab", t: _t("İhtisab kanunu"), x: _t("Narh ve terazi denetimi sıkılaşır; muhtesiplerin rüşveti cezalanır."), zor: 0, k: { reaya: 0.4, esnaf: -0.2 }, rusvet: -0.03 },
  { id: "kahve", t: _t("Kahvehaneler kapatılsın"), x: _t("Kahvehaneler fitne yuvası diyen ulemaya uyulur. Ulema sevinir, esnaf ve halk kızar."), zor: -0.05, pref: { muhafazakar: 0.25, ilimli: -0.12 }, k: { ulema: 0.6, esnaf: -0.45, reaya: -0.2 } },
  { id: "gumruk", t: _t("Ecnebi tüccara ek gümrük"), x: _t("Venedik, Fransa ve Ragusa tüccarı daha fazla öder. Hazine kazanır, dostluklar soğur."), zor: 0.05, k: { esnaf: 0.2 }, gold: 0.02, rel: -0.08 },
  { id: "azap", t: _t("Reayadan azap yazımı"), x: _t("Her köyden sefere yaya asker yazılır. Ordunun kaynağı artar, köylü huzursuz olur."), zor: 0.1, k: { reaya: -0.5, asker: 0.2 }, mp: 350 },
  { id: "timar", t: _t("Tımar babadan oğula"), x: _t("Sipahinin oğlu babasının tımarına doğrudan geçer. Sipahi memnun; ama ehliyetsiz ellere toprak düşer."), zor: 0.15, pref: { muhafazakar: -0.1 }, k: { asker: 0.5 }, nizam: -0.03 },
];
const KULLIYE = [
  { id: "cami", t: _t("Cami"), cost: 60, mo: 10 }, { id: "medrese", t: _t("Medrese"), cost: 30, mo: 6 }, { id: "imaret", t: _t("İmaret"), cost: 18, mo: 4 },
  { id: "darussifa", t: _t("Darüşşifa"), cost: 22, mo: 5 }, { id: "hamam", t: _t("Hamam"), cost: 12, mo: 3 },
];
export const KUL_CITY = ["istanbul", "edirne", "bursa", "konya"];
const KUL_IN = { istanbul: _t("İstanbul'da"), edirne: _t("Edirne'de"), bursa: _t("Bursa'da"), konya: _t("Konya'da") };

export function ensureOcak(g) {
  const C = g.court; if (!C) return null;
  if (!C.ocak) C.ocak = { mevcud: 12000, moral: 60, pol: "tam", next: monthIdx(g) + 3, gecik: 0, tufek: 0, evlilik: false, bozukSeen: 0, kazan: -99 };
  if (!C.ulema) { const s = SEYH[0]; C.ulema = { seyh: { ...s, since: monthIdx(g), age: 64 }, rel: 58, laws: {}, used: [s.name], ask: {} }; }
  if (C.kul === undefined) C.kul = null;
  return C.ocak;
}
const A_ = g => g.court.adl;
const mod = (g, k, v) => { const A = A_(g); if (A) A.mod[k] = clamp(A.mod[k] + v, -30, 30); };

// ---------- sahneler
function kazanScene(g) {
  const C = g.court, O = C.ocak;
  const victim = C.sadr && PASHAS[C.sadr] ? C.sadr : null;
  return { bg: "gece", film: "kazan", t: _t("Kazan kaldırdılar!"), who: ["orta", "yeniceri", "bostanci"],
    x: _t("Atmeydanı'nda ortaların kazanları ters çevrildi: yeniçeri padişahın çorbasını içmeyecek. Binlerce asker saray kapısına yürüyor; ellerinde bozuk akçeler, ağızlarında tek söz: \"Bu akçeyi verenin başını isteriz!\""),
    adv: [["orta", _t("Ulufemiz ya tam ya hiç! Bizi kalaycı akçesiyle mi kandıracaksınız?")], ["bostanci", _t("Saray kapıları sağlam, padişahım. Ama içeride kaç kişinin onlardan yana olduğunu bilmiyorum.")]],
    ch: [
      { t: _t("Hazineden tam ulufe ve bahşiş dağıt"), cost: 45, fx: g => { O.moral = clamp(O.moral + 35, 0, 100); O.gecik = 0; O.bozukSeen = 0; return _t("Keseler Atmeydanı'na taşındı. Kazanlar yeniden doğruldu; ama ocak bir kez daha öğrendi: bağırınca para geliyor."); } },
      ...(victim ? [{ t: _t`İstediklerini ver: ${PASHAS[victim].short} feda edilsin`, fx: g => { const P = C.p[victim]; P.alive = false; P.cause = "idam"; if (C.sadr === victim) C.sadr = null; if (C.kaptan === victim) C.kaptan = null; for (const a of g.armies) if (a.gen === victim) a.gen = null; O.moral = clamp(O.moral + 28, 0, 100); C.nizam = clamp(C.nizam - 3, 0, 100); fx.allSad(g, -10); const A = A_(g); if (A) A.v = clamp(A.v - 10, 0, 100); logEv(g, PASHAS[victim].short + _t(" ocağa feda edildi"), _t`Asker ${PASHAS[victim].name} için idam istedi ve aldı.`, "hukumdar", ["osm"]); return _t`Kesik baş saray kapısından Atmeydanı'na atıldı. Asker dağıldı. Bütün paşalar artık biliyor: padişah onları korumaz.`; } }] : []),
      { t: _t("Ağalarını tek tek kazan"), need: ["siyasi", 40], cost: 15, fx: g => { O.moral = clamp(O.moral + 20, 0, 100); return _t("Ortaların çorbacıları gece gece saraya getirildi, birer kese ve birer söz aldılar. Sabaha karşı kazanlar doğruldu."); } },
      { t: _t("Bostancılar ve sipahilerle direnin"), chance: g => clamp(0.25 + (g.court.guard > 0 ? 0.15 : 0) + T(g, "cesaret") / 300 + (g.court.disiplin - 40) / 200, 0.1, 0.7), fx: (g, ok) => { if (ok) { O.moral = clamp(O.moral + 8, 0, 100); C.disiplin = clamp(C.disiplin + 12, 0, 100); return _t("Sipahiler Atmeydanı'nı kuşattı; elebaşları yakalandı. Ocak sindi. Ama bu kin unutulmaz."); } C.nizam = clamp(C.nizam - 8, 0, 100); fx.unrest(g, 0.08, 12); O.moral = clamp(O.moral + 10, 0, 100); fx.gold(g, -40); return _t("Asker sarayın dış kapısını kırdı, hazine yağmalandı. Sonunda ulufe zorla ödendi. Devletin başı eğildi."); } },
    ] };
}
function fetvaScene(g, law) {
  const C = g.court, U = C.ulema, ch = fetvaChance(g, law);
  return { bg: "divan", t: _t`Fetva: ${law.t}`, who: ["seyhulislam", ...(C.sadr && PASHAS[C.sadr] ? [C.sadr] : [])],
    x: _t`${law.x}\n\nKanun ilan edilmeden önce Şeyhülislam ${ek(U.seyh.name, "den")} fetva istenir. Ulemayla ilişkin ve Şeyhülislam'ın meşrebi cevabı belirler.`,
    adv: [["seyhulislam", U.seyh.tutum === "muhafazakar" ? _t("Kanun-ı kadîmi değiştirmek kolay iş değildir, padişahım. Gerekçeleri dinleyelim.") : U.seyh.tutum === "saray" ? _t("Padişahımızın maslahatı neyse, şer-i şerife aykırı olmadıkça biz de onu görürüz.") : _t("Halkın maslahatına uygunsa, şeriat yol bulur.")]],
    ch: [
      { t: _t("Fetva iste"), chance: ch, main: true, fx: (g, ok) => { U.ask[law.id] = monthIdx(g); if (ok) { U.laws[law.id] = monthIdx(g); U.rel = clamp(U.rel + 2, 0, 100); logEv(g, law.t, _t`Şeyhülislam fetva verdi; kanun ilan edildi.`, "hukumdar", ["osm"]); return _t`"Olur." Tek kelimelik fetva divanda okundu. ${law.t} artık devletin kanunudur.`; }
        return { text: _t`"Olmaz." Şeyhülislam fetva vermedi. Kanundan vazgeçebilir ya da onu azledip yerine fetva verecek birini getirebilirsin.`, next: { bg: "divan", t: _t("Fetva çıkmadı"), who: ["seyhulislam"], x: _t("Divanda sessizlik. Şeyhülislam'ı azletmek ulemayı kızdırır; ama yeni gelen fetvayı verir."),
          ch: [{ t: _t("Kanundan vazgeç"), fx: g => { U.rel = clamp(U.rel + 3, 0, 100); return _t("Kanun rafa kalktı. Ulema senin şeriata saygını konuşuyor."); } },
            { t: _t("Şeyhülislam'ı azlet, kanunu çıkar"), fx: g => { newSeyh(g, "saray"); U.rel = clamp(U.rel - 15, 0, 100); mod(g, "ulema", -6); U.laws[law.id] = monthIdx(g); logEv(g, law.t, _t("Şeyhülislam azledildi; yerine gelen fetvayı verdi."), "hukumdar", ["osm"]); return _t`Yeni Şeyhülislam ${U.seyh.name} ilk iş fetvayı yazdı. Medreselerde öfke var: "Fetva saraydan satın alınır oldu."`; } }] } };
      } },
      { t: _t("Şimdilik vazgeç"), fx: () => _t("Mesele bir süre daha bekleyecek.") },
    ] };
}
export const fetvaChance = (g, law) => { const U = g.court.ulema; return clamp(0.22 + U.rel / 160 + (U.seyh.tutum === "ilimli" ? 0.12 : U.seyh.tutum === "saray" ? 0.3 : -0.05) + ((law.pref || {})[U.seyh.tutum] || 0) - law.zor, 0.1, 0.95); };
function newSeyh(g, want) {
  const U = g.court.ulema;
  const pool = SEYH.filter(s => !U.used.includes(s.name) && (!want || s.tutum === want));
  const s = pool.length ? pick(pool) : pick(SEYH.filter(x => !want || x.tutum === want));
  U.seyh = { ...s, since: monthIdx(g), age: 58 + Math.floor(Math.random() * 10) }; U.used.push(s.name);
}
function seyhScene(g, died) {
  const U = g.court.ulema;
  const cands = ["ilimli", "muhafazakar", "saray"].map(t => SEYH.find(s => s.tutum === t && !U.used.includes(s.name)) || SEYH.find(s => s.tutum === t));
  return { bg: "divan", t: _t("Meşihat makamı boş"), who: ["kazasker"],
    x: (died ? _t`Şeyhülislam ${U.seyh.name} vefat etti. ` : "") + _t("Ulemanın başına kimi getireceksin? Meşihat makamı her fetvanın kapısıdır; seçimin ulemanın gönlünü ve kanunlarının yolunu belirler."),
    ch: cands.map(s => ({ t: _t`${s.name} (${TUTUM[s.tutum]})`, fx: g => { U.seyh = { ...s, since: monthIdx(g), age: 60 + Math.floor(Math.random() * 8) }; U.used.push(s.name); if (s.tutum === "muhafazakar") U.rel = clamp(U.rel + 6, 0, 100); if (s.tutum === "saray") U.rel = clamp(U.rel - 6, 0, 100); return _t`${s.name} meşihat makamına getirildi.`; } })) };
}
function kulliyeDone(g, K) {
  const city = KUL_IN[K.p] || K.p;
  return { bg: "divan", t: _t("Külliye tamamlandı"), who: ["mimar", "seyhulislam"],
    x: _t`${city} yaptırdığın külliye bitti: kubbesi şehrin üstünde yükseliyor; medresesinde talebe, imaretinde yoksul, darüşşifasında hasta. Kitabesinde senin adın yazılı. Açılış cuması için ne emredersin?`,
    ch: [
      { t: _t("Büyük bir açılış: ziyafet ve sadaka"), cost: 20, fx: g => { fx.pres(g, 8); mod(g, "reaya", 8); mod(g, "ulema", 6); return _t("Binlerce kişi imaretten pilav yedi. Cuma namazında hutbe senin adınla okundu; kalabalık caminin avlusuna sığmadı."); } },
      { t: _t("Sade bir cuma namazı yeter"), fx: g => { fx.pres(g, 4); mod(g, "ulema", 3); return _t("İlk cuma namazı kılındı. Taş, adını senden sonrakilere de söyleyecek."); } },
    ] };
}

// ---------- aylık işleyiş
export function ocakMonth(g, R) {
  const C = g.court; if (!C || g.player !== "osm" || C.collapsed) return;
  const O = ensureOcak(g), U = C.ulema, now = monthIdx(g), k = g.c.osm;
  // mevcud: devşirme ve kışla büyütür, savaş kayıpları azaltır (aşağıda)
  if (g.m === 3) O.mevcud = Math.round(O.mevcud * 1.015 + ({ az: 200, olagan: 500, agir: 900 }[C.pol.devsirme] || 500));
  // kul kardeşi: ocağa dışarıdan kayıt; her ay asker kaynağı ve mevcud artar, disiplin ve rüşvet bozulur
  // meydan muharebesinde düşen kapıkulu: kayıpların yaklaşık beşte biri yeniçeri sayılır (0.62.0)
  for (const b of R.battles || []) if (b.kind === "land") for (const sd of ["A", "B"]) if (b[sd].o === "osm") {
    const lost = Math.max(0, b[sd].n0 - b[sd].n1); if (!lost) continue;
    const yen = Math.round(lost * 0.2); O.mevcud = Math.max(4000, O.mevcud - yen);
    if (yen >= 1500) O.moral = clamp(O.moral - Math.min(6, yen / 1500), 0, 100);
  }
  if (O.ecnebi) { O.mevcud += 150; k.mp += 300; C.disiplin = clamp(C.disiplin - 0.18, 0, 100); C.rusvet = clamp(C.rusvet + 0.06, 0, 100); }
  // ulufe günü
  if (now >= O.next) {
    O.next = now + 3;
    const cost = scaledCost(g, O.mevcud / 2000);
    if (O.pol === "tam" && k.gold >= cost) { k.gold -= cost; O.moral = clamp(O.moral + 2, 0, 100); O.gecik = 0; }
    else if (O.pol === "bozuk") { k.gold -= Math.round(cost / 2); O.moral = clamp(O.moral - 5, 0, 100); mod(g, "esnaf", -3); if (roll(0.35)) { O.bozukSeen++; O.moral = clamp(O.moral - 18, 0, 100); logEv(g, _t("Bozuk akçe"), _t("Yeniçeriler ulufelerindeki akçelerin bakır olduğunu fark etti."), "olay", ["osm"]); } }
    else { O.gecik++; O.moral = clamp(O.moral - 10 - O.gecik * 3, 0, 100); }
  }
  // moral her ay hafifçe dengeye kayar; tüfek talimi ve evlilik izni etkiler
  O.moral = clamp(O.moral + (55 - O.moral) * 0.04 + (O.evlilik ? 0.15 : 0) - (k.wars && k.wars.length > 1 ? 0.2 : 0), 0, 100);
  C.disiplin = clamp(C.disiplin + (O.moral - 55) / 400 - (O.evlilik ? 0.08 : 0), 0, 100);
  mod(g, "asker", (O.moral - 55) / 160);
  for (const a of g.armies) if (a.o === "osm") a.mor = clamp(a.mor + (O.moral - 50) / 6000, 0.1, 1);
  // ulema: medrese, adalet ve kanunlar
  let med = 0; for (const p in C.bld) if (g.owner[p] === "osm" && C.bld[p].medrese) med++;
  const tgt = 46 + Math.min(16, med * 3) + (A_(g) ? (A_(g).k.ulema - 50) * 0.3 : 0) + (U.seyh.tutum === "saray" ? -6 : 0);
  U.rel = clamp(U.rel + (tgt - U.rel) * 0.03, 0, 100);
  mod(g, "ulema", (U.rel - 50) / 220);
  C.nizam = clamp(C.nizam + (U.rel - 50) / 2500, 0, 100);
  // kanunların kalıcı etkileri
  for (const L of LAWS) if (U.laws[L.id] != null) {
    for (const key in L.k) mod(g, key, L.k[key]);
    if (L.rusvet) C.rusvet = clamp(C.rusvet + L.rusvet, 0, 100);
    if (L.gold) k.gold += Math.round(incomeBase(g, "osm") * L.gold);
    if (L.mp) k.mp += L.mp;
    if (L.nizam) C.nizam = clamp(C.nizam + L.nizam, 0, 100);
    if (L.rel) for (const c of ["ven", "fra"]) if (g.c[c]) { k.rel[c] = (k.rel[c] || 0) + L.rel; g.c[c].rel.osm = (g.c[c].rel.osm || 0) + L.rel; }
  }
  // külliye
  const K = C.kul;
  if (K && !K.done) {
    const part = KULLIYE.find(x => !K.parts[x.id]);
    if (part) { K.prog = (K.prog || 0) + (g.y < 1588 ? 1.25 : 1); if (K.prog >= part.mo) { if (k.gold >= scaledCost(g, part.cost)) { k.gold -= scaledCost(g, part.cost); K.parts[part.id] = now; K.prog = 0; logEv(g, _t`Külliye: ${part.t}`, _t`Külliyenin ${part.t.toLowerCase()} bölümü bitti.`, "olay", ["osm"]); } else K.wait = 1; } }
    else { K.done = now; (C.bld[K.p] = C.bld[K.p] || {}).cami = 1; C.bld[K.p].medrese = 1; C.bld[K.p].imaret = 1; U.rel = clamp(U.rel + 8, 0, 100); K.scene = 1; }
  }
  if (K && K.done) { mod(g, "reaya", 0.15); mod(g, "ulema", 0.15); if (K.scene && R.events.filter(e => e.court).length < 2) { K.scene = 0; R.events.push({ court: kulliyeDone(g, K) }); } }
  // şeyhülislam yaşlanır
  if (g.m === 0) U.seyh.age++;
  if (U.seyh.age >= 70 && roll(0.006 * (U.seyh.age - 68))) { const sc = seyhScene(g, true); R.events.push({ court: sc }); return; }
  // kazan kaldırma
  if (R.events.filter(e => e.court).length >= (O.moral < 12 ? 3 : 2)) return;
  if ((O.moral < 12 || (O.moral < 25 && roll(0.15))) && now - O.kazan > 8) { O.kazan = now; R.events.push({ court: kazanScene(g) }); }
}

// ---------- panel eylemleri
export function ocakAct(g, kind, arg) {
  const C = g.court, O = ensureOcak(g), U = C.ulema, now = monthIdx(g);
  if (kind === "ulufe" && ULUFE[arg]) { O.pol = arg; return { text: _t`Ulufe: ${ULUFE[arg][0]}` }; }
  if (kind === "tufek") {
    if (O.tufek >= 3) return { err: _t("Ocak zaten tüfekte usta.") };
    const cost = scaledCost(g, 14 + O.tufek * 8); if (g.c.osm.gold < cost) return { err: _t("Hazine yetmiyor.") };
    g.c.osm.gold -= cost; O.tufek++; O.moral = clamp(O.moral - 6, 0, 100); C.disiplin = clamp(C.disiplin + 4, 0, 100);
    if ((C.tech.tufek || 0) < 3 && O.tufek >= 2 && !O.tufekTech) { C.tech.tufek = Math.min(3, (C.tech.tufek || 0) + 1); O.tufekTech = 1; }
    return { text: _t("Ortalara yeni tüfekler dağıtıldı; atış talimi başladı. Eski usulcüler homurdanıyor.") };
  }
  if (kind === "ecnebi") { O.ecnebi = !O.ecnebi; O.moral = clamp(O.moral + (O.ecnebi ? 4 : -6), 0, 100); return { text: O.ecnebi ? _t("Ocağın kapısı dışarıya açıldı: esnaf oğulları, Türk köylüler, kul kardeşleri deftere yazılıyor. Asker çoğalıyor; ama ocak eski ocak değil.") : _t("Dışarıdan kayıt yasaklandı. Ocağa yine yalnız devşirme girecek.") }; }
  if (kind === "evlilik") { O.evlilik = !O.evlilik; O.moral = clamp(O.moral + (O.evlilik ? 8 : -12), 0, 100); return { text: O.evlilik ? _t("Yeniçerilere evlenme izni verildi. Ocak sevindi; ama kışlalar boşalıyor.") : _t("Evlenme izni kaldırıldı. Ocakta homurtu var.") }; }
  if (kind === "ihsan") {
    if (U.ask.ihsan === now) return { err: _t("Bu ay medreselere zaten ihsan edildi.") };
    const cost = scaledCost(g, 8); if (g.c.osm.gold < cost) return { err: _t("Hazine yetmiyor.") };
    g.c.osm.gold -= cost; U.ask.ihsan = now; U.rel = clamp(U.rel + 4, 0, 100); return { text: _t("Medreselere kitap, müderrislere kese gönderildi.") };
  }
  if (kind === "azl") { const old = U.seyh.name; newSeyh(g); U.rel = clamp(U.rel - 12, 0, 100); return { text: _t`${old} azledildi; yerine ${U.seyh.name} getirildi.` }; }
  if (kind === "kanun") { const L = LAWS.find(x => x.id === arg); if (!L || U.laws[L.id] != null) return {}; if (U.ask[L.id] != null && now - U.ask[L.id] < 6) return { err: _t("Bu kanun için fetva yakın zamanda istendi. Biraz bekle.") }; return { scene: fetvaScene(g, L) }; }
  if (kind === "kulliye") {
    if (C.kul) return { err: _t("Bir külliye zaten yapılıyor.") };
    if (!KUL_IN[arg] || g.owner[arg] !== "osm") return { err: _t("Burası senin toprağın değil.") };
    C.kul = { p: arg, parts: {}, prog: 0, start: now }; logEv(g, _t("Külliyenin temeli atıldı"), _t`${KUL_IN[arg]} padişah adına bir külliyenin temeli atıldı.`, "olay", ["osm"]); fx.pres(g, 2);
    return { text: _t`${KUL_IN[arg]} temel atıldı. Mimarbaşı çizimleri getirdi.` };
  }
  return {};
}

// ---------- pencere
const bar = (v, col) => `<span class="rw-bar"><i style="width:${Math.round(clamp(v, 0, 100))}%;background:${col}"></i></span>`;
const b = (t, data, on, dis) => `<button type="button" class="b s${on ? " main" : ""}" data-ock="${data}"${kapali(dis)}>${t}</button>`;
export function ocakHtml(g) {
  const C = g.court, O = ensureOcak(g), U = C.ulema, now = monthIdx(g);
  const m = Math.round(O.moral), mw = m >= 70 ? _t("şevkli") : m >= 45 ? _t("idare eder") : m >= 25 ? _t("söylenip duruyor") : _t("kazan kaldırmak üzere");
  let h = `<div class="hk-adl"><div><b>${esc(_t("Yeniçeri Ocağı"))}</b> <span>${esc(_t`Mevcut ${fmtN(O.mevcud)} nefer`)}</span></div>
    <div><span>${esc(_t("Moral"))}</span> ${bar(m, m < 25 ? "#c0392b" : "#c97a5a")} <span>${m} · ${esc(mw)}</span></div>
    <p class="rw-tip">${esc(_t("Moral ordunun cesaretine ve ocağın disiplinine yansır. 25'in altında ocak kazan kaldırabilir."))}</p></div>
    <div class="pn-satlar">`
    + satir("💰", _t("Ulufe (asker maaşı)"), _t`${Math.max(0, O.next - now)} ay sonra ${scaledCost(g, O.mevcud / 2000)} bin altın ödenecek`, Object.keys(ULUFE).map(k => b(esc(ULUFE[k][0]), "ulufe:" + k, O.pol === k)).join(""), ULUFE[O.pol][1] + (O.gecik ? " " + _t`${O.gecik} kez gecikti.` : ""))
    + satir("🔫", _t("Tüfek talimi"), _t`Seviye ${O.tufek}/3`, b(esc(_t("Talim yaptır")) + (O.tufek < 3 ? bedel(scaledCost(g, 14 + O.tufek * 8)) : ""), "tufek:x", false, O.tufek >= 3 && _t("Ocak tüfekte ustalaştı.")), _t("Disiplin artar. Eski usulcüler homurdanır, moral biraz düşer."))
    + satir("💍", _t("Evlenme izni"), O.evlilik ? _t("Verildi") : _t("Yasak"), b(esc(O.evlilik ? _t("İzni kaldır") : _t("İzin ver")), "evlilik:x"), _t("Moral yükselir; ama kışlalar boşalır, disiplin yavaşça aşınır."))
    + satir("📝", _t("Dışarıdan asker kaydı"), O.ecnebi ? _t("Açık") : _t("Kapalı"), b(esc(O.ecnebi ? _t("Kaydı kapat") : _t("Kaydı aç")), "ecnebi:x"), _t("Her ay asker artar; ama disiplin aşınır, kayıtlarda rüşvet döner."))
    + `</div>`;
  const r = Math.round(U.rel);
  h += `<div class="hk-adl"><div><b>${esc(_t("Ulema"))}</b> ${bar(r, r < 30 ? "#c0392b" : "#7fa6c9")} <span>${r} · ${esc(r >= 60 ? _t("yanında") : r >= 30 ? _t("mesafeli") : _t("küskün"))}</span></div>
    <p class="rw-tip">${esc(_t("Ulemayla ilişkin fetvanın çıkmasını, nizamı ve ulemanın gönlünü belirler. Medreseler ve adil hükümler yükseltir; Şeyhülislam azli düşürür."))}</p></div>
    <div class="pn-satlar">`
    + satir("📚", _t("Medreselere ihsan"), _t("Ulemayla aranı düzeltir"), b(esc(_t("İhsan gönder")) + bedel(scaledCost(g, 8)), "ihsan:x", false, U.ask.ihsan === now && _t("Bu ay ihsan verildi.")), _t("Ayda bir kez."))
    + satir("📿", _t`Şeyhülislam ${U.seyh.name}`, _t`${TUTUM[U.seyh.tutum]} · ${U.seyh.age} yaşında`, b(esc(_t("Azlet")), "azl:x"), _t("Fetvaları o verir. Azledersen ulema kırılır, yerine yenisi gelir."))
    + `</div>`;
  h += `<h3 class="hk-h">${esc(_t("Kanunname"))}</h3><div class="hk-ks">` + LAWS.map(L => {
    const on = U.laws[L.id] != null;
    return `<div class="hk-k ok-law${on ? " heir" : ""}"><b>${esc(L.t)}</b><small>${esc(L.x)}</small>${on ? `<span>${esc(_t("Yürürlükte"))}</span>` : `<span>${esc(_t("Fetva ihtimali"))} ${yuzde(Math.round(fetvaChance(g, L) * 100))}</span>${b(esc(_t("Fetva iste ve ilan et")), "kanun:" + L.id)}`}</div>`;
  }).join("") + `</div>`;
  const K = C.kul;
  h += `<h3 class="hk-h">${esc(_t("Sultan külliyesi"))}</h3>`;
  if (!K) h += `<p class="pn-not">${esc(_t`Adını yaşatacak cami, medrese, imaret, darüşşifa ve hamam. Yaklaşık ${Math.ceil(KULLIYE.reduce((s, x) => s + x.mo, 0) / (g.y < 1588 ? 1.25 : 1))} ay sürer, toplam ${sayi(KULLIYE.reduce((s, x) => s + scaledCost(g, x.cost), 0))} bin altın tutar. Para her bölüm bitince ödenir; halk ve ulema her ay biraz daha memnun olur.`)}</p><div class="hm-mas">${KUL_CITY.filter(p => g.owner[p] === "osm" && PROV[p]).map(p => b(esc(_t`${KUL_IN[p]} temel at`), "kulliye:" + p)).join("")}</div>`;
  else {
    const city = PROV[K.p] ? PROV[K.p].name : K.p;
    h += `<div class="hk-adl"><b>${esc(city)}</b>${K.done ? ` <em class="hk-lak ok">${esc(_t("Tamamlandı"))}</em>` : ""}<div class="kl-parts">` + KULLIYE.map(x => {
      const done = K.parts[x.id] != null, cur = !done && !K.done && KULLIYE.find(y => !K.parts[y.id]) === x;
      return `<span class="kl-p${done ? " ok" : cur ? " cur" : ""}">${esc(x.t)}${cur ? ` <small>${Math.floor(K.prog || 0)}/${x.mo} ${esc(_t("ay"))}${K.wait ? " · " + esc(_t("para bekliyor")) : ""}</small>` : done ? " ✓" : ""}</span>`;
    }).join("") + `</div><p class="rw-tip">${esc(g.y < 1588 ? _t("Koca Mimar Sinan'ın ekibi çalışıyor; iş hızlı ilerliyor.") : _t("Mimarbaşı ve kalfaları çalışıyor."))}</p></div>`;
  }
  return h;
}
void alivePashas;
