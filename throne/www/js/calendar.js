// THRONE — Hicrî takvim, mübarek günler ve kandiller.
// Tablo usulü Hicrî takvim: oyunun ilk günü (16 Eylül 1566) = 29 Safer 974.
// Doğum günü kutlanmazdı; sevgi bayram ziyaretinde, el öpmede ve harçlıkta gösterilirdi.
import { S, R, hooks, dayIndex, mod, isBetween, flag, setFlag, journal, addCounter } from "./state.js";
import { changeRel, growTrait, minuteListeners } from "./sim.js";
import { sceneExtras } from "./scenes.js";
import { earn, pay, akce } from "./shop.js";
import { addItibar } from "./horse.js";
import { weekday } from "./util.js";

export const HMONTHS = ["Muharrem", "Safer", "Rebiülevvel", "Rebiülahir", "Cemaziyelevvel", "Cemaziyelahir", "Recep", "Şaban", "Ramazan", "Şevval", "Zilkade", "Zilhicce"];
const LEAP = [2, 5, 7, 10, 13, 16, 18, 21, 24, 26, 29];
const isLeap = y => LEAP.includes(((y - 1) % 30) + 1);
const yearLen = y => isLeap(y) ? 355 : 354;
const monthLen = (y, m) => m === 12 ? (isLeap(y) ? 30 : 29) : (m % 2 ? 30 : 29);
const START = { y: 974, m: 2, d: 29 };

export function hijri(di = dayIndex()) {
  let { y, m, d } = START, r = di;
  // Yıl başına kadar say
  while (r > 0) {
    const left = monthLen(y, m) - d;
    if (r <= left) { d += r; r = 0; }
    else { r -= left + 1; d = 1; m++; if (m > 12) { m = 1; y++; } }
  }
  return { y, m, d };
}
export const fmtHijri = (di = dayIndex()) => { const h = hijri(di); return h.d + " " + HMONTHS[h.m - 1] + " " + h.y; };

// Bir günün mübarek adı (yoksa null). kind: bayram | kandil | gun | ay
export function holy(di = dayIndex()) {
  const { m, d } = hijri(di);
  if (m === 1 && d === 1) return { id: "yilbasi", name: "Hicrî yılbaşı", kind: "gun", short: "Yeni Hicrî yıl başladı." };
  if (m === 1 && d === 10) return { id: "asure", name: "Aşure Günü", kind: "gun", short: "Kazanlarda aşure kaynıyor; komşuya dağıtılır." };
  if (m === 3 && d === 12) return { id: "mevlid", name: "Mevlid Kandili", kind: "kandil", short: "Peygamber Efendimizin doğduğu gece. Mevlid okunur." };
  if (m === 7 && d <= 6 && weekday(di) === "Perşembe") return { id: "regaib", name: "Regaib Kandili", kind: "kandil", short: "Üç Ayların ilk kandili." };
  if (m === 7 && d === 26) return { id: "mirac", name: "Miraç Kandili", kind: "kandil", short: "Miraç gecesi; camiler kandillerle donanır." };
  if (m === 8 && d === 14) return { id: "berat", name: "Berat Kandili", kind: "kandil", short: "Berat gecesi; dualar edilir, helva dağıtılır." };
  if (m === 9 && d === 1) return { id: "ramazan", name: "Ramazan'ın ilk günü", kind: "ay", short: "Oruç başladı. Akşam sofrası iftar sofrasıdır." };
  if (m === 9 && d === 26) return { id: "kadir", name: "Kadir Gecesi", kind: "kandil", short: "Bin aydan hayırlı gece." };
  if (m === 9 && d === 29) return { id: "arefe1", name: "Ramazan Bayramı arefesi", kind: "gun", short: "Yarın bayram. Saray temizleniyor, bayramlıklar hazır." };
  if (m === 10 && d <= 3) return { id: "rbayram", name: "Ramazan Bayramı · " + d + ". gün", kind: "bayram", short: "Bayram namazı, el öpme, harçlık." };
  if (m === 12 && d === 9) return { id: "arefe2", name: "Kurban Bayramı arefesi", kind: "gun", short: "Yarın Kurban Bayramı." };
  if (m === 12 && d >= 10 && d <= 13) return { id: "kbayram", name: "Kurban Bayramı · " + (d - 9) + ". gün", kind: "bayram", short: "Kurbanlar kesiliyor, eti fakire dağıtılıyor." };
  if (m === 9) return { id: "ramazan", name: "Ramazan · " + d + ". gün", kind: "ay", short: "Oruç ayı." };
  return null;
}
export const ucAylar = (di = dayIndex()) => { const m = hijri(di).m; return m >= 7 && m <= 9; };

// Önümüzdeki mübarek günler (aynı adlıları tekrarlamadan)
export function upcoming(n = 3, from = dayIndex() + 1, horizon = 400) {
  const out = [], seen = new Set();
  for (let di = from; di < from + horizon && out.length < n; di++) {
    const h = holy(di);
    if (!h || h.kind === "ay" && h.id === "ramazan" && hijri(di).d !== 1) continue;
    const key = h.id;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ ...h, name: h.name.replace(/ · \d\. gün$/, ""), in: di - dayIndex() });
  }
  return out;
}

// Bugün sekmesindeki takvim kartı için
hooks.calendar = () => {
  const h = holy();
  return { hijri: fmtHijri(), today: h, ucAylar: ucAylar(), next: upcoming(3) };
};

// Sabah haberi: mübarek gün açılınca bir kez
minuteListeners.push(() => {
  if (!S || mod() !== 420) return;
  const h = holy();
  if (!h || (h.kind === "ay" && hijri().d !== 1)) return;
  hooks.sound("chime");
  hooks.toast(h.name + ": " + h.short);
  journal(fmtHijri() + " — " + h.name + ". " + h.short, "takvim", ["takvim"]);
});

// ============================================================ mübarek günlerin seçenekleri
const done = k => flag("tk_" + k);
const mark = k => setFlag("tk_" + k);
const lock = (text, reason) => ({ text, disabled: true, reason });

function gift(sc, text, fx) {
  fx();
  hooks.sound("coin");
  sc.after(text);
}

sceneExtras.push((sc, place) => {
  const h = holy();
  if (!h) return [];
  const out = [];
  const bayram = h.kind === "bayram", day = isBetween(480, 1140), kandil = h.kind === "kandil";
  const first = bayram && /1\. gün/.test(h.name);

  if (bayram && place === "anne" && day) {
    out.push(done("el_anne") ? lock("Annenin elini öp", "Bugün annenle bayramlaştın.") : { text: "Annenin elini öp, bayramlaş", main: true, fn: () => gift(sc,
      `Annenin elini öpüp alnına götürüyorsun. Seni kucaklıyor, saçını kokluyor: "Bayramın mübarek olsun, aslanım." Avucuna bir kese bırakıyor.` + (first ? ` "Bu senin bayram harçlığın. Hepsini bir günde harcama."` : ""),
      () => { mark("el_anne"); changeRel("anne", "sevgi", 4); changeRel("anne", "guven", 1); earn(first ? 30 : 10, "Bayram harçlığı:"); addCounter("bayramlas"); }) });
  }
  if (bayram && place === "baba" && day) {
    out.push(done("el_baba") ? lock("Babanın elini öp", "Bugün babanla bayramlaştın.") : { text: "Babanın elini öp", main: true, fn: () => gift(sc,
      `Babanın elini öpüyorsun. Bir an duraklıyor, sonra elini başına koyuyor: "Bayramın kutlu olsun. Bu yıl sana bir kese, bir de nasihat: verdiğin sözü bayramda da tut."`,
      () => { mark("el_baba"); changeRel("baba", "sevgi", 3); changeRel("baba", "saygi", 2); earn(first ? 50 : 15, "Babanın bayram harçlığı:"); addCounter("bayramlas"); }) });
  }
  if (bayram && place === "ders" && day) {
    out.push(done("el_hoca") ? lock("Hocanın elini öp", "Hocanla bayramlaştın.") : { text: "Hocanın elini öp", fn: () => gift(sc,
      `Hocanın elini öpüyorsun. Gözleri doluyor: "Allah seni ilmin yolundan ayırmasın." Cebinden bir şeker çıkarıp avucuna koyuyor, çocukmuşsun gibi.`,
      () => { mark("el_hoca"); changeRel("hoca", "sevgi", 4); growTrait("sosyal", .2); addCounter("bayramlas"); }) });
  }
  if (bayram && place === "ahir" && day) {
    out.push(done("harc_seyis") ? lock("Seyise bayram harçlığı ver", "Bugün verdin.") : { text: "Seyise bayram harçlığı ver (10 akçe)", disabled: akce() < 10, reason: akce() < 10 ? "Kesende 10 akçe yok." : "", fn: () => {
      if (!pay(10)) return;
      gift(sc, `Yusuf Usta keseyi alıp elini göğsüne koyuyor: "Bayram şehzadenin elinden gelince bayram olur." Ahırın çırakları da başlarını eğiyor.`,
        () => { mark("harc_seyis"); growTrait("sosyal", .2); addItibar(1, "Hizmetkârlar cömertliğini konuşuyor:"); addCounter("bayramlas"); });
    } });
  }
  if (h.id === "kbayram" && first && place === "avlu" && isBetween(480, 840)) {
    out.push(done("kurban") ? lock("Kurban etini dağıt", "Bugün kurban eti dağıtıldı.") : { text: "Kurban etini kapıdaki fakirlere dağıt (30 dk)", main: true, fn: async () => {
      const r = await sc.run({ title: "Kurban eti dağıtılıyor", minutes: 30, kind: "bedensel", physical: 2, traits: { sosyal: .4, sabir: .2 } });
      mark("kurban"); addItibar(2, "Kütahya şehzadenin eliyle et dağıttığını konuşuyor:");
      sc.after(`Saray kapısında uzun bir kuyruk. Her pay bir avuç et, bir somun ekmek. Yaşlı bir kadın elini tutuyor: "Annene dua edeceğim, böyle evlat yetiştirdiği için."`, r);
    } });
  }
  if (h.id === "asure" && (place === "anne" || place === "avlu") && day) {
    out.push(done("asure") ? lock("Aşure dağıt", "Bugün aşure dağıttın.") : { text: "Annenin kazanından aşure dağıt (20 dk)", main: true, fn: async () => {
      const r = await sc.run({ title: "Aşure dağıtılıyor", minutes: 20, kind: "bedensel", traits: { sosyal: .3 } });
      mark("asure"); changeRel("anne", "sevgi", 2); addItibar(1, "Aşure kâseleri mahalleye ulaştı:");
      sc.after(`Kırk çeşit yemişle kaynamış aşure, kâse kâse dağılıyor. Annen her kâsenin üstüne nar tanesi serptiriyor: "Komşu komşunun külüne muhtaçtır."`, r);
    } });
  }
  if (kandil && isBetween(1140, 1380) && (place === "oda" || place === "anne")) {
    out.push(done("kandil") ? lock("Kandil gecesi dua et", "Bu gece duanı ettin.") : { text: place === "anne" ? "Annenle " + h.name.replace(" Kandili", "") + " duasına otur (20 dk)" : "Kandil gecesi dua et (20 dk)", fn: async () => {
      const r = await sc.run({ title: h.name, minutes: 20, kind: "zihinsel", traits: { sabir: .4 }, who: place === "anne" ? "anne" : null });
      mark("kandil");
      if (place === "anne") changeRel("anne", "sevgi", 3);
      const ilahi = h.id !== "mevlid" ? "" : place === "anne" ? ` Annenin cariyesi Süleyman Çelebi'nin mevlidini okuyor: "Allah adın zikredelim evvela…" Annenin gözleri doluyor.` : ` Uzaktan, camiden mevlid sesi geliyor: "Allah adın zikredelim evvela…"`;
      sc.after(`Pencereden şehrin minarelerine bakıyorsun; şerefeler kandillerle donanmış.` + ilahi + ` İçine tuhaf bir huzur doluyor.`, r);
    } });
  }
  if (h.id === "ramazan" && place === "anne" && isBetween(1080, 1150) && !done("iftar")) {
    // Sofra zaten iftar sofrası; burada sadece hurmayla oruç açılır
    out.push({ text: "Hurmayla orucunu aç", small: true, fn: () => gift(sc, `Top sesi! Annen bir hurma uzatıyor, sen bir yudum suyla orucunu açıyorsun. Sofra az sonra kurulacak.`, () => { mark("iftar"); growTrait("sabir", .3); }) });
  }
  return out;
});
