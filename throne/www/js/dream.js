// Rüyalar: hangi gece ne görülür, uyanınca ne kalır, sabah kime anlatılır (rüya tabiri).
// Bazı geceler rüyasız geçer: deliksiz uyku zihni daha iyi dinlendirir.
import { ruyaUyan } from "./ruyadokun.js";
import { _t, isEN } from "./i18n.js";
import { S, R, hooks, dayIndex, journal, counter } from "./state.js";
import { growTrait, changeRel } from "./sim.js";
import { BOOKS } from "./config.js";
import { sceneExtras } from "./scenes.js";

const T = id => S.p.traits[id] || 0;
const ch = () => S.w.chapter;
const mentalDown = v => { S.p.mental = Math.max(0, S.p.mental - v); };
const mentalUp = v => { S.p.mental = Math.min(100, S.p.mental + v); };
const bond = v => { S.w.horse.bond = Math.max(0, Math.min(100, S.w.horse.bond + v)); };
const booksDone = () => BOOKS.filter(b => (S.w.books[b.id] || 0) >= b.days).length;

// cap: uyurken ekranda görünen söz · wake: günlüğe düşen · tabir: anne/hoca yorumu
export const DREAMS = {
  savas: {
    name: _t("Savaş meydanı"), cap: _t("Rüyanda bir savaş meydanındasın; toplar gürlüyor, sancağın önünde sen varsın…"),
    wake: _t("Rüyanda bir savaş meydanındaydın. Toplar gürlüyordu; sancağın önünde sen vardın."),
    fx: () => growTrait("cesaret", 0.4),
    w: () => 1 + (T("cesaret") >= 25 ? 0.5 : 0) + (counter("duello") ? 0.3 : 0),
    tabir: {
      anne: [_t("Annen ellerini dizine koyuyor: \"Savaş rüyası iyiye yorulmaz derler, oğlum. Ama sen öndeysen, kılıcın havadaysa…\" Gülümsüyor. \"Allah seni kılıçtan korusun; kılıcı da sana muhtaç etmesin. Baban gençken bu rüyayı çok görürdü.\""), () => changeRel("anne", "sevgi", 1)],
      hoca: [_t("Hoca sakalını sıvazlıyor: \"Rüyada savaş, insanın kendi nefsiyle cengine işarettir derler. Asıl meydan içimizdedir, şehzadem. Kılıcını önce öfkene çekmeyi öğren.\""), () => growTrait("sabir", 0.3)],
    },
  },
  ulak: {
    name: _t("Gece atlısı"), cap: _t("Rüyanda karanlık bir yolda bir atlı dörtnala gidiyor; kucağında mühürlü bir mektup…"),
    wake: _t("Rüyanda bir atlı, mühürlü bir mektupla geceyi yarıyordu. Ufukta kubbeli bir şehir belirdi."),
    fx: () => growTrait("gozlem", 0.25),
    w: () => ch() === 2 ? 1.2 : 0.3,
    tabir: {
      anne: [_t("Annen bir an donup kalıyor. \"Gece atlısı… mühürlü mektup…\" Sesi titriyor: \"Bu rüyayı kimseye anlatma.\" Sonra yumuşuyor: \"Atlı haber demektir. Hayırlı olsun inşallah.\""), () => changeRel("anne", "guven", 1)],
      hoca: [_t("Hoca gözlerini kısıyor: \"Atlı haberdir, mühür devlettir. Batıya, kubbeli bir şehre gidiyordu, öyle mi?\" Bir süre susuyor. \"Rüyanı defterine yaz, şehzadem. Bazı rüyalar sonradan anlaşılır.\""), () => growTrait("gozlem", 0.3)],
    },
  },
  cinar: {
    name: _t("Koca çınar"), cap: _t("Rüyanda koca bir çınarın altındasın; yaprakları birer birer dökülüyor…"),
    wake: _t("Koca bir çınarın yapraklarını döktüğünü, tepesinden bir ışığın göğe yükseldiğini gördün. İçinde bir sıkıntıyla uyandın."),
    fx: () => mentalUp(3),
    w: () => ch() === 2 && dayIndex() >= 2 ? (seen("cinar") ? 0.4 : 2.5) : 0,
    tabir: {
      anne: [_t("Annenin yüzü bembeyaz oluyor. \"Çınar… Dedene ne derler bilir misin? 'Koca çınar.'\" Tespihini sıkıyor. \"Dua et, oğlum. Çok dua et.\""), () => changeRel("anne", "guven", 2)],
      hoca: [_t("Hoca uzun süre susuyor. \"Osman Gazi rüyasında göbeğinden bir ağaç çıktığını, gölgesinin cihanı kapladığını görmüş. Ağaç devlettir, şehzadem. Bir çınar devrilirse…\" Cümlesini bitirmiyor. \"Hayırdır inşallah.\""), () => growTrait("siyasi", 0.4)],
    },
  },
  manisa: {
    name: _t("Manisa'da bir akşam"), cap: _t("Rüyanda Manisa'dasın; Murad'la tahta kılıçlarla oynuyorsunuz…"),
    wake: _t("Rüyanda Manisa'daydın; Murad'la tahta kılıçlarla oynuyordunuz. Sonra o bir kapıdan girdi ve kapı kapandı."),
    fx: () => {},
    w: () => ch() >= 2 ? 1.1 : 0.4,
    tabir: {
      anne: [_t("Annen gülümsüyor, gözleri doluyor: \"O uçurtmayı Murad yapmıştı. Sen ipi bırakmazdın, o da sana kızardı.\" Sonra ciddileşiyor: \"Kapı kapandı, dedin. Kardeşinin kapısını hiçbir zaman kendine kapatma, oğlum.\""), () => { changeRel("anne", "sevgi", 2); changeRel("anne", "guven", 1); }],
      hoca: [_t("Hoca kitabını kapatıyor: \"Hanedanın en ağır imtihanı kardeştir, şehzadem. Fatih'in kanunnamesini biliyorsun.\" Gözlerinin içine bakıyor. \"Rüyandaki kapı sana bir şey soruyor. Cevabını bugün vermek zorunda değilsin.\""), () => { growTrait("siyasi", 0.3); growTrait("sabir", 0.2); }],
    },
  },
  deniz: {
    name: _t("Kadırgalar"), cap: _t("Rüyanda bir kadırganın burnundasın; kürekler aynı anda suya giriyor…"),
    wake: _t("Rüyanda şafakta kadırgalar kürek çekiyordu; martılar başının üstündeydi. Dinlenmiş uyandın."),
    fx: () => { mentalDown(3); growTrait("sabir", 0.2); },
    w: () => 0.8 + (ch() === 3 ? 0.5 : 0),
    tabir: {
      anne: [_t("Annen gülüyor: \"Deniz mi? Sen daha İstanbul'u görmedin bile.\" Sonra dalıyor: \"Deniz geniş gönül ve uzun yol demektir. Yolun açık olsun.\""), () => changeRel("anne", "sevgi", 1)],
      hoca: [_t("Hoca: \"Kürekler aynı anda suya giriyordu, öyle mi? Devlet de böyledir: kürekçiler birlikte çekmezse gemi olduğu yerde döner.\""), () => growTrait("siyasi", 0.3)],
    },
  },
  harfler: {
    name: _t("Uçan harfler"), cap: _t("Rüyanda açık bir kitaptan altın harfler yükseliyor, kuş olup uçuyor…"),
    wake: _t("Rüyanda harfler kitaptan kuş olup göğe dağıldı. Kafan berrak uyandın."),
    fx: () => growTrait("zeka", 0.3),
    w: () => 0.5 + booksDone() * 0.3 + (T("zeka") >= 20 ? 0.4 : 0),
    tabir: {
      anne: [_t("Annen başını okşuyor: \"Hocanın dersleri rüyana girmiş. Babana benziyorsun; o da harfleri sever.\""), () => changeRel("anne", "sevgi", 1)],
      hoca: [_t("Hocanın yüzü aydınlanıyor: \"Harfler kuş olmuş, öyle mi? İlim insanı uçurur, şehzadem. Bu rüyayı gören tembellik edemez.\" O gün seni fazladan bir sayfa okutuyor."), () => { growTrait("zeka", 0.5); changeRel("hoca", "sevgi", 2); }],
    },
  },
  kabus: {
    name: _t("Kâbus"), cap: _t("Kâbus: karanlık bir koridor, tek bir mum; uçta gölgeler yaklaşıyor…"),
    wake: _t("Kâbus gördün: karanlık bir koridor, ipek bir kement, yaklaşan gölgeler. Ter içinde uyandın; iyi dinlenemedin."),
    fx: () => mentalUp(8),
    w: () => ch() === 3 ? (counter("anne_haber") || counter("hoca_haber") ? 1.4 : 0.6) : 0.12,
    tabir: {
      anne: [_t("Annen seni bir süre hiç konuşmadan dinliyor. Sonra çocukken yaptığı gibi kollarına alıyor. \"Kimse sana dokunamaz. Ben yaşadıkça kimse.\" Sesi sert ama elleri titriyor."), () => { changeRel("anne", "guven", 3); changeRel("anne", "sevgi", 2); mentalDown(6); }],
      hoca: [_t("Hoca yüzünü buruşturuyor: \"Kâbus şeytandandır, anlatılmaz derler.\" Sonra yumuşuyor: \"Korkunu bil, şehzadem; ama korkunun seni yönetmesine izin verme.\" Sana kısa bir dua öğretiyor."), () => { growTrait("cesaret", 0.4); mentalDown(3); }],
    },
  },
  at: {
    name: _t("Altın tarla"), cap: _t("Rüyanda atın altın bir ekin tarlasında özgürce koşuyor…"),
    wake: _t("Rüyanda atın altın bir tarlada özgürce koşuyordu. Uyanınca ilk işin onu görmek istemek oldu."),
    fx: () => bond(2),
    w: () => (S.w.horse.bond >= 55 || Object.keys((S.w.race && S.w.race.won) || {}).length) ? 1.2 : 0.3,
    tabir: {
      anne: [_t("Annen gülüyor: \"Atını rüyanda görmüşsün; demek gündüz de ondan başka bir şey düşünmüyorsun.\""), () => changeRel("anne", "sevgi", 1)],
      hoca: [_t("Hoca: \"At, rüyada murattır derler. Murada ermek sabır ister; at da sabırla eğitilir.\""), () => { growTrait("sabir", 0.3); bond(2); }],
    },
  },
  dede: {
    name: _t("Otağdaki ihtiyar"), cap: _t("Rüyanda bir otağdasın; mum ışığında ak sakallı bir padişah sana bakıyor…"),
    wake: _t("Rüyanda bir otağda ak sakallı bir padişah gördün. Mum sönmeden önce sana 'Adaletten ayrılma' dedi sanki."),
    fx: () => growTrait("siyasi", 0.4),
    w: () => ch() === 3 && !seen("dede") ? 3 : 0,
    tabir: {
      anne: [_t("Annen sessizce ağlamaya başlıyor. \"Rüyana gelmiş… Demek seni sevmiş.\" Gözlerini siliyor. \"Onun sözünü unutma.\""), () => { changeRel("anne", "sevgi", 2); changeRel("anne", "guven", 2); }],
      hoca: [_t("Hoca gözlerini kapatıyor: \"'Adaletten ayrılma,' demiş. Kanuni kırk altı yıl bu sözle hükmetti. Ölüler rüyada doğruyu söyler, şehzadem.\""), () => growTrait("siyasi", 0.6)],
    },
  },
};
export const NO_DREAM_CAP = _t("Deliksiz bir uyku. Rüya görmüyorsun… ");

const book = () => (S.w.dreams = S.w.dreams || { last: [], seen: {}, none: 0 });
const seen = id => !!book().seen[id];

// Yatarken gecenin rüyası seçilir (null: rüyasız gece)
export function pickDream(minutes) {
  const b = book(), day = dayIndex(), nth = Object.values(b.seen).reduce((a, v) => a + v, 0) + b.none;
  if (minutes < 90) return null;
  // tarihin kurduğu geceler
  if (day === 0 && !seen("ulak")) return "ulak";
  if (ch() === 2 && day === 4 && !seen("cinar")) return "cinar";
  if (ch() === 3 && !seen("dede")) return "dede";
  let pNone = minutes < 300 ? 0.55 : 0.32;
  if (b.lastNone) pNone = 0.15;
  if (nth < 2) pNone = 0;
  if (Math.random() < pNone) return null;
  const pool = Object.entries(DREAMS).filter(([id]) => !b.last.slice(-2).includes(id)).map(([id, d]) => [id, Math.max(0, d.w())]).filter(x => x[1] > 0);
  let tot = pool.reduce((a, x) => a + x[1], 0), r = Math.random() * tot;
  for (const [id, wt] of pool) { r -= wt; if (r <= 0) return id; }
  return pool.length ? pool[0][0] : null;
}
export const dreamCaption = id => id && DREAMS[id] ? DREAMS[id].cap + " " : NO_DREAM_CAP;

// Uyanınca: rüyanın izi günlüğe ve bedene düşer
export function dreamWake(id, slept) {
  const b = book();
  if (slept < 120) return;
  if (!id) {
    b.none++; b.lastNone = true;
    mentalDown(4);
    journal(_t("Deliksiz uyudun; rüya görmedin. Sabah dinç kalktın."), "ruya", ["ruya"]);
    S.w.dream = null;
    return;
  }
  const d = DREAMS[id];
  b.seen[id] = (b.seen[id] || 0) + 1; b.lastNone = false;
  b.last.push(id); if (b.last.length > 4) b.last.shift();
  d.fx();
  S.w.dream = { id, day: dayIndex(), told: {} };
  journal(d.wake, "ruya", ["ruya", id]);
  const iz = ruyaUyan();
  if (hooks.notice) hooks.notice(_t("Rüya: ") + d.name, d.wake + (iz ? "\n\n" + iz : "") + "\n\n" + _t("Sabah annene ya da hocana anlatabilirsin."), "news");
  else hooks.toast(_t("Rüya: ") + d.name + _t(". Sabah annene ya da hocana anlatabilirsin."));
}
hooks.dreamPick = minutes => { R.dream = pickDream(minutes); return R.dream; };
hooks.dreamWake = slept => { dreamWake(R.dream, slept); R.dream = null; };

// Sabah, gördüğün rüyayı annene ya da hocana anlat: her biri başka türlü yorumlar.
const LISTENER = { anne: ["anne", _t("Annene")], ders: ["hoca", _t("Hocana")], kutuphane: ["hoca", _t("Hocana")] };
sceneExtras.push((sc, place, here) => {
  const L = LISTENER[place], dr = S.w.dream;
  if (!L || !dr || dr.day !== dayIndex() || !DREAMS[dr.id]) return null;
  const [who, to] = L;
  if (dr.told[who] || !here(who === "hoca" ? "hoca" : "anne", place)) return null;
  return { text: to + _t(" rüyanı anlat (10 dk)"), fn: async () => {
    const r = await sc.run({ title: to + _t(" rüyanı anlatıyorsun"), minutes: 10, kind: "sosyal", mental: 0, physical: 0, traits: { sosyal: 0.2 } });
    const [text, fx] = DREAMS[dr.id].tabir[who];
    dr.told[who] = 1; fx();
    journal(isEN ? "You told " + (who === "anne" ? "your mother" : "your tutor") + " your dream (" + DREAMS[dr.id].name + ")." : (who === "anne" ? _t("Annene") : _t("Hocana")) + _t(" rüyanı (") + DREAMS[dr.id].name + _t(") anlattın."), "ruya", ["ruya"]);
    sc.after(text, r);
  } };
});
