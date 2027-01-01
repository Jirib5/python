// Şehzade karnesi (1.05.0). Kerem Kaya'nın 100 fikrinden 81, 82, 83 ve 84.
//  Sancak karnesi: sancaktaki her yetişkin şehzadenin yılda bir (Ekim'de) karnesi gelir: adalet, vergi, asayiş, hane.
//   Karne şehzadenin ilim, kılıç ve siyaset değerlerinden ve o yılki işlerinden çıkar.
//  Lala: karneyi okuyunca şehzadeye tecrübeli bir lala gönderebilirsin; iki yıl boyunca siyaseti hızlı artar,
//   hanesi yavaş büyür (lala gözü üstündedir), ama şehzade biraz kırılır.
//  Şehzade hanesi: sancakta şehzadenin çevresinde kapıkulları, sancak beyleri, ulema toplanır (k.hane, 0-100).
//   Veliahtın hanesi tahtı sağlamlaştırır; veliaht olmayanın büyük hanesi saraydaki fesadı besler.
//  Veliaht sınavı: üç yılda bir sancaktaki şehzadeye zor bir iş düşer; ona mı bırakırsın, yanına paşa mı verirsin?
//   Sonuç karnesine yazılır.
// Durum her şehzadenin kaydında (k.kr: karneler, k.hane, k.lalaTo, k.sinavAt); aylık işler karneMonth, satır karneHtml.
import { _t } from "./i18n.js";
import { monthIdx, logEv } from "./realm.js";
import { courtFx as fx, scaledCost, grow } from "./court.js";
import { esc, clamp } from "./util.js";

const roll = p => Math.random() < p;
const pick = a => a[Math.floor(Math.random() * a.length)];
const nm = k => _t`Şehzade ${k.name}`;
const ageOf = (g, k) => Math.floor((monthIdx(g) - k.born) / 12);
const inSancak = k => k.alive && k.g === "e" && k.sancak && !["saray", "isyan"].includes(k.sancak);
const SN = { manisa: () => _t("Manisa"), amasya: () => _t("Amasya"), konya: () => _t("Konya"), kutahya: () => _t("Kütahya") };
const sn = p => (SN[p] ? SN[p]() : p);
const NOT = v => v >= 75 ? _t("pek iyi") : v >= 55 ? _t("iyi") : v >= 38 ? _t("orta") : _t("zayıf");

// ---------- karne
function makeKarne(g, k) {
  const r = () => Math.random() * 16 - 8, lala = k.lalaTo && monthIdx(g) < k.lalaTo ? 6 : 0;
  const adl = clamp(Math.round(k.ilim * 0.5 + k.siyaset * 0.4 + 10 + r() + lala), 0, 100);
  const ver = clamp(Math.round(k.siyaset * 0.7 + 15 + r() + lala), 0, 100);
  const asa = clamp(Math.round(k.kilic * 0.6 + k.siyaset * 0.2 + 12 + r() + (k.sancak === "konya" ? -6 : 0)), 0, 100);
  return { y: g.y, adl, ver, asa, hane: Math.round(k.hane || 0) };
}
function karneScene(g, H, k, K) {
  const heir = H.veliaht === k.id, avg = Math.round((K.adl + K.ver + K.asa) / 3);
  const praise = avg >= 60 ? _t("Kadıların mektupları övgü dolu.") : avg >= 40 ? _t("Kadıların mektupları ne övüyor ne yeriyor.") : _t("Kadıların mektuplarında şikâyet var: vergi geç geliyor, yollar tekin değil.");
  return { bg: "divan", t: _t`${nm(k)}: ${sn(k.sancak)} karnesi`, who: ["slala"],
    x: _t`${sn(k.sancak)} kadısının ve defterdarının yıllık raporu geldi.\n\nAdalet: ${NOT(K.adl)} (${K.adl}) · Vergi: ${NOT(K.ver)} (${K.ver}) · Asayiş: ${NOT(K.asa)} (${K.asa}) · Hanesi: ${K.hane}\n\n` + praise + (heir ? "" : (k.hane || 0) >= 55 ? "\n\n" + _t("Şehzadenin kapısında adamı çok; sancak beyleri ona yanaşıyor.") : ""),
    ch: [
      { t: _t("Tebrik et, hil'at gönder"), cost: 2, main: avg >= 50, fx: g => { k.sad = clamp(k.sad + 8, 0, 100); k.hane = clamp((k.hane || 0) + 4, 0, 100); return _t("Ulak, padişahın mektubunu ve hil'atini sancağa götürdü. Şehzade mektubu herkesin önünde okuttu."); } },
      { t: _t("Sert bir öğüt mektubu yaz"), main: avg < 50, fx: g => { k.siyaset = clamp(k.siyaset + 3, 0, 100); k.sad = clamp(k.sad - 5, 0, 100); return _t("\"Sancak sana emanettir, oğul.\" Mektup kısaydı; şehzade onu kimseye göstermedi."); } },
      ...(k.lalaTo && monthIdx(g) < k.lalaTo ? [] : [{ t: _t("Yanına tecrübeli bir lala gönder"), cost: 3, fx: g => { k.lalaTo = monthIdx(g) + 24; k.sad = clamp(k.sad - 4, 0, 100); grow(g, "siyasi", 0.3); return _t("Divan'ın en tecrübeli beylerinden biri lala olarak sancağa gitti. Şehzadeye her sabah arzları okuyacak, her akşam hesabını soracak."); } }]),
    ] };
}

// ---------- veliaht sınavı
const SINAV = [
  { id: "celali", t: () => _t("Sancakta eşkıya"), x: k => _t`${sn(k.sancak)} dağlarında bir eşkıya çetesi köyleri basıyor. Kadı şehzadeden yardım istedi; şehzade sana yazdı: "Bu işi bana bırakır mısınız, babacığım?"`, s: "kilic" },
  { id: "kitlik", t: () => _t("Sancakta kıtlık"), x: k => _t`${sn(k.sancak)} ovasında harman kötü kalktı; köylü tohumluğunu yiyor. Şehzade sana yazdı: ambarı açmak, vergiyi ertelemek onun elinde olsun mu?`, s: "siyaset" },
  { id: "dava", t: () => _t("Sancakta büyük dava"), x: k => _t`${sn(k.sancak)} kadısıyla şehrin ayanı birbirine düştü; iki taraf da şehzadenin kapısında. Kim haklı, kim haksız? Şehzade bu davayı kendi görmek istiyor.`, s: "ilim" },
];
function sinavScene(g, H, k) {
  const S = pick(SINAV), sk = k[S.s], ok = clamp(0.25 + sk / 120 + (k.lalaTo && monthIdx(g) < k.lalaTo ? 0.1 : 0), 0.15, 0.9);
  const note = (good, txt) => { (k.sinav = k.sinav || []).push({ y: g.y, id: S.id, ok: good ? 1 : 0 }); return txt; };
  return { bg: "divan", t: _t`Veliaht sınavı: ${S.t()}`, who: ["slala"],
    x: S.x(k) + "\n\n" + _t("Divan'da paşalar bekliyor: şehzade bu işi nasıl çıkarırsa, tahta o kadar layık görülecek."),
    ch: [
      { t: _t`Kendi başına bıraksın (başarı ihtimali %${Math.round(ok * 100)})`, main: true, fx: g => {
        if (roll(ok)) { k[S.s] = clamp(k[S.s] + 6, 0, 100); k.siyaset = clamp(k.siyaset + 3, 0, 100); k.hane = clamp((k.hane || 0) + 8, 0, 100); k.sad = clamp(k.sad + 6, 0, 100); fx.pres(g, 2);
          logEv(g, _t`${nm(k)} sınavı geçti`, S.t(), "hukumdar", ["osm"]); return note(true, _t`${nm(k)} işi tek başına bitirdi. Sancakta adı dilden dile dolaşıyor; Divan'da "babasının oğlu" diyenler çoğaldı.`); }
        k.sad = clamp(k.sad - 6, 0, 100); fx.unrest(g, 0.01, 6); return note(false, _t`${nm(k)} işin altından kalkamadı; sonunda beylerbeyi araya girdi. Şehzade mahcup, ama bir şey öğrendi.`); } },
      { t: _t("Yanına bir paşa ver"), cost: 3, fx: g => { k[S.s] = clamp(k[S.s] + 3, 0, 100); k.hane = clamp((k.hane || 0) + 3, 0, 100); return note(true, _t("Paşa ile şehzade işi birlikte çözdü. Şerefin çoğu paşaya kaldı; ama şehzade nasıl yapıldığını gördü.")); } },
      { t: _t("Saraydan hallet, şehzade karışmasın"), fx: g => { k.sad = clamp(k.sad - 8, 0, 100); return _t("Divan'dan çavuşlar gönderildi, iş kapandı. Şehzade kendisine güvenilmediğini anladı."); } },
    ] };
}

// ---------- aylık işler
export function karneMonth(g, R) {
  const C = g.court, H = C && C.harem; if (!H || C.collapsed) return;
  const now = monthIdx(g), plotAdd = [];
  for (const k of H.kids) {
    if (!inSancak(k) || ageOf(g, k) < 15) continue;
    if (k.hane == null) k.hane = 10;
    const heir = H.veliaht === k.id, lala = k.lalaTo && now < k.lalaTo;
    // hane büyür: sancak, siyaset ve veliahtlık çeker; lala gözetimi frenler
    k.hane = clamp(k.hane + (0.15 + k.siyaset / 400 + (heir ? 0.15 : 0) + (k.sancak === "manisa" ? 0.1 : 0)) * (lala ? 0.5 : 1), 0, 100);
    if (lala) k.siyaset = clamp(k.siyaset + 0.25, 0, 100);
    if (!heir && k.hane >= 60) plotAdd.push(k);
    if (heir && k.hane >= 50) C.plot = Math.max(0, (C.plot || 0) - 0.05);   // güçlü veliaht, sakin saray
  }
  for (const k of plotAdd) C.plot = Math.min(100, (C.plot || 0) + 0.06);
  if (!R || !R.events || R.events.filter(e => e.court).length >= 4) return;
  const ks = H.kids.filter(k => inSancak(k) && ageOf(g, k) >= 15);
  if (!ks.length) return;
  // Ekim–Aralık: yıllık karne (her ay en çok bir şehzade; ay kalabalıksa sonraki aya kalır)
  if (g.m >= 9) { const k = ks.find(x => !(x.kr || []).some(K => K.y === g.y)); if (k) { const K = makeKarne(g, k); (k.kr = k.kr || []).push(K); if (k.kr.length > 8) k.kr.shift(); R.events.push({ court: karneScene(g, H, k, K) }); return; } }
  // veliaht sınavı: 17 yaşından büyük, üç yılda bir
  if (g.m >= 3 && g.m <= 7 && roll(0.08)) { const k = ks.find(x => ageOf(g, x) >= 17 && now - (x.sinavAt ?? -99) >= 36); if (k) { k.sinavAt = now; R.events.push({ court: sinavScene(g, H, k) }); } }
}

export function karneHtml(g, k) {
  if (!inSancak(k) && !(k.kr && k.kr.length)) return "";
  const K = k.kr && k.kr[k.kr.length - 1], now = monthIdx(g);
  const sv = (k.sinav || []).slice(-3).map(s => s.ok ? "✓" : "✗").join(" ");
  const bits = [K ? _t`Karne ${K.y}: adalet ${K.adl} · vergi ${K.ver} · asayiş ${K.asa}` : "", k.hane != null ? _t`Hanesi ${Math.round(k.hane)}` : "", k.lalaTo && now < k.lalaTo ? _t("lala yanında") : "", sv ? _t`sınavlar ${sv}` : ""].filter(Boolean);
  return bits.length ? `<span class="kr-l">📋 ${esc(bits.join(" · "))}</span>` : "";
}
export const _krScenes = { karneScene, sinavScene, makeKarne };
