// Törenler ve kafes (1.41): saltanatın büyük günleri kısa bir ara sahneyle açılır, içinde tek bir karar taşır.
//  kılıç kuşanma · Cuma selamlığı · sefer çıkışı · bayramlaşma · sünnet düğünü · kafesin ardından dinleme
import { _t } from "./i18n.js";
import { monthIdx } from "./realm.js";
import { courtFx as fx, alivePashas, reignMonths, whoName, PASHA_LOOK, buyukKarar } from "./court.js";
import { clamp } from "./util.js";
import { oynat } from "./gerilim.js";
import { rs } from "./istanbul.js";
import { person } from "./life.js";
import { tahtCiz } from "./tahtodasi.js";
import { KAPI, yolY, boyu } from "./tahtart.js";
import { kisi } from "./hareket.js";
import { kilicYol, kilicKusan, cumaAlayi, seferAlayi } from "./filmalay.js";
import { senlikMeydan, kafesArdi, kafesAcilir, gizliHat, tebdilGiyin, tebdilYuru } from "./filmsaray.js";
import { FILM2 } from "./film.js";
import { FILM3 } from "./acilis.js";

const TAU = Math.PI * 2;
const adl = (g, k, v) => { const A = g.court.adl; if (A && A.k && A.k[k] != null) A.k[k] = clamp(A.k[k] + v, 0, 100); };
const nizam = (g, v) => { g.court.nizam = clamp((g.court.nizam || 50) + v, 0, 100); };
const ocak = (g, v) => { g.court.disiplin = clamp((g.court.disiplin || 55) + v, 0, 100); };
const sec = L => L[Math.floor(Math.random() * L.length)];
function karistir(L) { const A = L.slice(); for (let i = A.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [A[i], A[j]] = [A[j], A[i]]; } return A; }

// ============================================================ sahneler
const kilic = () => ({
  bg: "liman", film: "kilic", t: _t("Kılıç kuşanma"), who: ["dervis", "yeniceri"], x: _t("Eyüp'te Osman Gazi'nin kılıcı getirildi. Kim kuşatsın?"),
  ch: [
    ...buyukKarar("kilic"),
    { t: _t("Mevlevî şeyhi kuşatsın"), main: true, fx: g => { fx.unrest(g, -0.03); adl(g, "ulema", 3); return _t("Dualar yükseldi. Halk kapılara çıktı."); } },
    { t: _t("Şeyhülislam kuşatsın"), fx: g => { nizam(g, 3); adl(g, "ulema", 8); return _t("Ulema memnun: kanun seninle."); } },
    { t: _t("Yeniçeri ağası kuşatsın"), fx: g => { ocak(g, 9); adl(g, "ulema", -6); return _t("Ocak gürledi. Ulema başını çevirdi."); } },
  ],
});
const DILEK = [
  ["🌾", _t("Köylünün vergisi ağır"), g => { fx.gold(g, -14); fx.unrest(g, -0.04); adl(g, "reaya", 7); return _t("Köyün bir yıllık vergisi silindi."); }],
  ["🛡", _t("Yaşlı asker aç kalmış"), g => { fx.gold(g, -8); ocak(g, 6); return _t("İhtiyara maaş bağlandı. Ocak bunu duydu."); }],
  ["⚖", _t("Kadı rüşvet istemiş"), g => { nizam(g, 3); adl(g, "reaya", 4); adl(g, "ulema", -3); return _t("Kadı görevden alındı."); }],
  ["🧵", _t("Çarşıya mal gelmiyor"), g => { fx.gold(g, 10); adl(g, "esnaf", 6); return _t("Yol açıldı, çarşı canlandı."); }],
  ["📚", _t("Medrese yıkılıyor"), g => { fx.gold(g, -10); fx.pres(g, 3); adl(g, "ulema", 5); return _t("Medresenin kubbesi onarıldı."); }],
  ["💧", _t("Mahallenin çeşmesi kurumuş"), g => { fx.gold(g, -9); fx.unrest(g, -0.03); fx.pres(g, 1); return _t("Su yeniden aktı. Çocuklar koşuştu."); }],
];
const cuma = () => ({
  bg: "sehir", film: "cuma", t: _t("Cuma selamlığı"), who: ["yoruk", "bostanci"], x: _t("Yol kenarında üç kâğıt uzandı. Atın durmadan yalnız birini alabilirsin."),
  ch: karistir(DILEK).slice(0, 3).map((d, i) => ({ t: d[0] + " " + d[1], main: i === 0, fx: d[2] })),
});
const seferCikis = g => ({
  bg: "sefer", film: "sefer", t: _t("Sefer çıkışı"), who: ["yeniceri", g.court.sadr].filter(Boolean), x: _t("Tuğlar dikildi, davullar vuruyor. Ordu senden bir söz bekliyor."),
  ch: [
    { t: _t("Ganimet askerin olacak!"), main: true, fx: g => { fx.mor(g, 0.1); ocak(g, 3); fx.gold(g, -10); return _t("Kılıçlar havaya kalktı."); } },
    { t: _t("Köylünün malına dokunan asılır!"), fx: g => { fx.mor(g, 0.03); nizam(g, 3); fx.unrest(g, -0.02); return _t("Sessizlik çöktü. Ordu düzenle yürüdü."); } },
    { t: _t("Herkese birer altın"), cost: 25, fx: g => { fx.mor(g, 0.16); ocak(g, 6); return _t("Keseler açıldı, moral tavana çıktı."); } },
  ],
});
function bayram(g) {
  const P = karistir(alivePashas(g)).slice(0, 3); if (P.length < 2) return null;
  return {
    bg: "divan", film: "bayram", t: _t("Bayramlaşma"), who: P, x: _t("Paşalar sıraya girdi. Samur kürk tek; kime giydireceksin?"),
    ch: P.map((id, i) => ({ t: "🧥 " + whoName(g, id), main: i === 0, fx: g => { fx.sad(g, id, 14); for (const q of P) if (q !== id) fx.sad(g, q, -4); return _t`${whoName(g, id)} yere kapandı. Ötekiler gülümsedi, ama gözleri kürkteydi.`; } }))
      .concat([{ t: _t("Kürkü hazineye kaldır"), fx: g => { fx.gold(g, 6); nizam(g, 1); return _t("Kimse kırılmadı, kimse sevinmedi."); } }]),
  };
}
const sunnet = () => ({
  bg: "sehir", film: "sunnet", t: _t("Sünnet düğünü"), who: ["valide", "hasoda"], x: _t("At Meydanı hazır. Şehzadenin düğünü nasıl olsun?"),
  ch: [
    { t: _t("Kırk gün kırk gece"), cost: 45, main: true, fx: g => { fx.unrest(g, -0.08); fx.pres(g, 8); return _t("Havai fişekler Üsküdar'dan göründü. Şehir yıllarca bunu konuşacak."); } },
    { t: _t("Üç gün yeter"), cost: 15, fx: g => { fx.unrest(g, -0.03); fx.pres(g, 3); return _t("Halk doydu, hazine de ayakta kaldı."); } },
    { t: _t("Parayı fakire dağıt"), cost: 20, fx: g => { fx.unrest(g, -0.05); adl(g, "reaya", 6); fx.pres(g, 1); return _t("Bin yoksul çocuk da o gün giydirildi."); } },
  ],
});
// kafes: iki paşa sen yokken konuşur. a suçlayan, b suçlanan
const SIR = [
  [_t("Hazineyi sen boşaltıyorsun!"), _t("Sus! Padişah duyarsa ikimiz de biteriz."), g => { fx.gold(g, 30); return _t("Saklanan keseler geri geldi."); }],
  [_t("Ocağı kışkırtan senin adamların."), _t("Padişah genç. Korkarsa bizi dinler."), g => { ocak(g, 8); return _t("Kışkırtıcılar o gece toplandı."); }],
  [_t("Mührü istiyorsun, gizleme."), _t("Bu mühür bana daha çok yakışır."), g => { nizam(g, 4); return _t("Divanda herkes yerini bildi."); }],
  [_t("Köylünün ambarını satmışsın!"), _t("Kıtlık başkasının derdi."), g => { fx.unrest(g, -0.04); adl(g, "reaya", 5); return _t("Buğday köylere döndü."); }],
];
function kafes(g) {
  const P = karistir(alivePashas(g)).slice(0, 2); if (P.length < 2) return null; const [a, b] = P, S = sec(SIR);
  return {
    bg: "divan", film: "kafes", soz: S, t: _t("Kafesin ardında"), who: [a, b], adv: [[a, S[0]], [b, S[1]]], x: _t("Seni görmüyorlar. Ne yapacaksın?"),
    ch: [
      { t: _t("Kafesi aç!"), main: true, film: "kafesac", fx: g => { fx.sad(g, a, 4); fx.sad(g, b, -16); nizam(g, 2); return S[2](g); } },
      { t: _t("Kendi elinle gizli emir yaz"), film: "hat", chance: 0.75, fx: (g, ok) => { if (ok) { fx.sad(g, a, 8); fx.sad(g, b, -4); return S[2](g); } if (g.court.sadr) fx.sad(g, g.court.sadr, -8); return _t("Emir sadrazamın eline geçti. Gücendi."); } },
      { t: _t("Sus ve aklında tut"), fx: g => { const T = g.court.traits; if (T) T.gozlem = clamp((T.gozlem || 10) + 2, 0, 100); fx.sad(g, b, 5); return _t("Artık kimin ne olduğunu biliyorsun."); } },
    ],
  };
}

export function torenMonth(g, R) {
  const C = g.court; if (!C || !C.sehzade) return; const m = monthIdx(g), rm = reignMonths(g), T = C.toren || (C.toren = { son: m - 6, kilic: rm > 12 ? 1 : 0, sunnet: 0, sefer: 0 });
  const ver = s => { if (!s) return false; T.son = m; R.events.push({ court: s }); return true; };
  const S = C.pad && C.pad.sefer; if (S && T.sefer !== S.start && m - S.start <= 2) { T.sefer = S.start; if (m - (T.seferSon || -99) >= 18) { T.seferSon = m; ver(seferCikis(g)); return; } }
  if (!T.kilic && rm >= 2) { T.kilic = 1; ver(kilic()); return; }
  if (m - T.son < (g.y >= 1700 ? 54 : g.y >= 1660 ? 26 : 8) || C.dead) return;   // ikinci yüzyılda (2.67) tören seyrekleşir, yerini yeni devrin sahneleri alır
  const cocuk = !T.sunnet && C.harem && C.harem.kids && C.harem.kids.some(k => k.alive && k.g === "e" && m - k.born >= 84);
  if (cocuk) { T.sunnet = 1; ver(sunnet()); return; }
  if (Math.random() < 0.24) { const L = [cuma, kafes, bayram].filter((_, i) => i !== T.ne), f = sec(L); if (ver(f(g))) T.ne = [cuma, kafes, bayram].indexOf(f); }
}

// ============================================================ ara sahneler
function yaprak(c, w, h, t, renk = ["#d8354a", "#f07a8a", "#ffd9a0"]) { for (let i = 0; i < 34; i++) { const u = (t * (0.09 + rs(i) * 0.08) + rs(i + 40)) % 1; c.save(); c.translate(((rs(i + 7) + u * 0.18) % 1) * w, u * h); c.rotate(t * 1.6 + i); c.fillStyle = renk[i % renk.length]; c.beginPath(); c.ellipse(0, 0, h * 0.011, h * 0.006, 0, 0, TAU); c.fill(); c.restore(); } }
const FILM = {
  kilic: g => [
    { len: 5.6, yazi: [[0.4, _t("Alay Eyüp'e yürüyor.")]], ses: [[0.1, "kalabalik"], [1.2, "davul"], [3, "davul"]], ciz: (c, w, h, t) => kilicYol(c, w, h, t, g) },
    { len: 4.8, yazi: [[0.3, _t("Osman Gazi'nin kılıcı.")]], ses: [[1.6, "clang"], [2.4, "chime"]], ciz: (c, w, h, t) => kilicKusan(c, w, h, t, g) }],
  cuma: g => [{ len: 6, yazi: [[0.4, _t("Halk kâğıtlarını uzatıyor.")]], ses: [[0.1, "kalabalik"], [1.5, "nal"], [3.4, "nal"]], ciz: (c, w, h, t) => cumaAlayi(c, w, h, t, g) }],
  sefer: g => [{ len: 5.6, yazi: [[0.4, _t("Ordu yola çıkıyor.")]], ses: [[0.1, "davul"], [1, "davul"], [1.9, "davul"], [2.8, "nareke"], [3.8, "davul"]], ciz: (c, w, h, t) => seferAlayi(c, w, h, t, g) }],
  bayram: (g, s) => [
    { len: 5.4, yazi: [[0.4, _t("Bayram sabahı.")]], ses: [[0.2, "chime"], [2, "alkis"]],
      ciz(c, w, h, t) { const S = Math.min(h / 560, Math.max(w / 820, h / 760)); const v = { s: S, ox: w / 2 - 500 * S, oy: h - 700 * S }; tahtCiz(c, w, h, t, g, v); c.save(); c.translate(v.ox, v.oy); c.scale(S, S); const YERI = [268, 386, 614, 732], G = s.who.slice(0, 4).map((id, i) => { const hx = YERI[(i + (s.who.length < 3 ? 1 : 0)) % 4], x = Math.min(hx, KAPI - 24 + Math.max(0, t - i * 0.45) * 250); return { id, i, x, hx, y: yolY(x) }; }).filter(q => q.x > KAPI - 20); for (const q of G.sort((a, b) => a.y - b.y)) { const dur = q.x >= q.hx, k = t - (q.hx - KAPI) / 250 - q.i * 0.45; c.globalAlpha = Math.min(1, (q.x - KAPI + 22) / 26); person(c, q.x, q.y, boyu(q.y), { ...kisi(PASHA_LOOK(q.id), q.id), t: t + q.i, seed: q.i, dir: q.x > 500 ? -1 : 1, act: dur ? (k > 0.5 && k < 1.6 ? "bend" : "stand") : "walk", ...(dur && !(k > 0.5 && k < 1.6) ? { armTo: [0.035, -0.5], backTo: [-0.03, -0.495] } : null) }); c.globalAlpha = 1; } c.restore(); yaprak(c, w, h, t); } }],
  sunnet: g => [{ len: 6.4, yazi: [[0.4, _t("At Meydanı'nda şenlik.")]], ses: [[0.1, "kalabalik"], [1, "gok"], [2.2, "gok"], [3.4, "gok"], [4, "alkis"]], ciz: (c, w, h, t) => senlikMeydan(c, w, h, t, g) }],
  kafes: (g, s) => [{ len: 6.4, yazi: [[0.5, s.soz[0], whoName(g, s.who[0])], [3.2, s.soz[1], whoName(g, s.who[1])]], ses: [[0.1, "nefes"], [2.8, "kalp"], [4.6, "kalp"]], ciz: (c, w, h, t) => kafesArdi(c, w, h, t, g, s.who) }],
  kafesac: (g, s) => [{ len: 3, yazi: [[0.9, _t("Hepsini duydum.")]], ses: [[0.2, "kapi"], [0.5, "stone"]], ciz: (c, w, h, t) => kafesAcilir(c, w, h, t, g, s.who) }],
  hat: g => [{ len: 4.2, yazi: [[0.4, _t("Kimse bilmeyecek.")]], ses: [[0.3, "kalem"], [1.6, "kalem"], [3, "stone"]], ciz: (c, w, h, t) => gizliHat(c, w, h, t, g) }],
  // tebdil-i kıyafet: Has Oda'da kavuk çıkar, aba kapanır; sonra fenerle gece sokağı
  tebdil: g => [
    { len: 3.4, yazi: [[0.3, _t("Bu gece padişah değilsin.")]], ses: [[0.2, "nefes"], [1.3, "page"]], ciz: (c, w, h, t) => tebdilGiyin(c, w, h, t, g) },
    { len: 5, yazi: [[0.4, _t("Seni kimse tanımıyor.")]], ses: [[0.1, "kapi"], [1.4, "nefes"]], ciz: (c, w, h, t) => tebdilYuru(c, w, h, t, g) }],
};
Object.assign(FILM, FILM2, FILM3);
export const filmVar = id => !!FILM[id];
export const filmOynat = (id, g, s) => FILM[id] ? oynat(FILM[id](g, s)) : Promise.resolve();
export const TOREN_TEST = { kilic, cuma, seferCikis, bayram, sunnet, kafes, FILM };
