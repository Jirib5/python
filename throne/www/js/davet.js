// Aniden gelen çağrılar (2.67): divan, bilmece, cirit, satranç… Hiçbiri Bugün'de önceden yazmaz; vakti gelince kim çağırıyorsa
// yüzüyle ekrana çıkar. Günde en çok iki çağrı gelir (divan ve cirit günlerinde önce onlar), hangisi ve kaçta geleceği güne göre değişir.
// "Sonra" denen çağrı, süresi bitene kadar Bugün'de "Seni bekliyorlar" kartında durur (events.js bekleyenler).
// Kayıt: S.w.davet = { iş: son çağrıldığı gün }.
import { _t } from "./i18n.js";
import { S, R, hooks, mod, dayIndex, isteMi } from "./state.js";
import { minuteListeners } from "./sim.js";
import { canInvite, davetGoster } from "./events.js";

// iş: { who: çağıran, yuz: ifadesi, ara: en az kaç gün ara, on: önce gelir, t: [sözler] }
const CAGRI = {
  sdivan: { who: "bayram", ara: 0, on: 1, t: [
    _t`Kethüda Bayram Ağa kapında, defterler koltuğunun altında: "Şehzadem, sancak divanı toplanıyor. Minderiniz serildi, herkes sizi bekler."`,
    _t`Bir çavuş nefes nefese geldi: "Kadı efendi oturdu, alaybeyi oturdu, bir tek sizin yeriniz boş, şehzadem."`,
    _t`Bayram Ağa bu kez kendisi gelmiş: "Bugünkü iş çetin, şehzadem. Sizin de bir sözünüz olsun isterim."`] },
  cirit: { who: "ferhad", yuz: "mutlu", ara: 0, on: 1, t: [
    _t`Uzaktan davul sesi geliyor. Ferhad Ağa elinde bir ciritle avluda: "Takımlar dizildi, şehzadem. Bir atlı eksik!"`,
    _t`Ahır tarafından toz kalkıyor, atlar kişniyor. Ferhad Ağa sesleniyor: "Cirit başladı. Seyredecek misiniz, binecek misiniz?"`,
    _t`Bir seyis koşarak geldi: "Karşı takım meydan okuyor, şehzadem. 'Şehzade korktu mu?' diyorlar." Ferhad Ağa arkasında bıyığını buruyor.`] },
  arzuhal: { who: "bayram", ara: 2, t: [
    _t`Selamlığın kapısında kalabalık var. Bayram Ağa eğiliyor: "Dilekçeciler geldi, şehzadem. İçlerinden biri dün geceden beri yolda."`,
    _t`"Bir kadın derdini yalnız size söyleyecekmiş," diyor Bayram Ağa. "Kapıdan ayırmak mümkün olmadı."`,
    _t`Bayram Ağa elinde katlanmış kâğıtlarla geldi: "Bugün dilekçe çok, şehzadem. Dinleyen kulak az."`] },
  akil: { who: "abdi", yuz: "mutlu", ara: 2, t: [
    _t`Kapının altından bir kâğıt kaydı. Üstünde tek satır: "Cevabını bilen kütüphaneye gelsin." Altında Abdi Efendi'nin titrek imzası.`,
    _t`Abdi Efendi eşikte belirdi, gözlüğünün üstünden bakıyor: "Dün gece aklıma bir soru düştü, şehzadem. Uyku tutmadı. Bir de siz deneyin."`,
    _t`Yahya koşarak geldi: "Abdi Efendi bir bilmece bulmuş, kimse çözemedi! 'Şehzade çözer' dedi, sonra da güldü."`] },
  babaoyun: { who: "baba", yuz: "mutlu", ara: 3, t: [
    _t`Babanın çavuşu gülümsüyor: "Efendimiz bahçede, gölgelikte. Tahtayı kurdurdu; 'Oğlum gelsin, bakalım babasını yenebiliyor mu' buyurdu."`,
    _t`Bahçeden babanın sesi duyuluyor. Musahipleri çekilmiş, karşısındaki minder boş. O minder sana ayrılmış.`] },
  hocasatranc: { who: "hoca", ara: 4, t: [
    _t`Hoca Sinan Efendi'nin kalfası geldi: "Hoca efendi satranç tahtasını dizdi. 'Bugün ders tahtanın üstünde' dedi, şehzadem."`,
    _t`Hocan kütüphanede tek başına oturuyor; karşısındaki taşlar dizili. Seni görünce şahını gösteriyor: "Koruyabilir misin?"`] },
  babahuzur: { who: "baba", ara: 3, ad: _t("Baban seni soruyor"), t: [
    _t`Babanın iç oğlanı kapında: "Efendimiz işini bitirdi, sizi soruyor. Yalnız." Son kelimeyi özellikle söyledi.`,
    _t`Selamlıkta kandiller yandı. Baban kapıyı açık bıraktırmış; senin için olduğunu herkes biliyor.`] },
  mangala: { who: "bostanci", yuz: "mutlu", ara: 4, t: [
    _t`Bahçıvan Yusuf Usta küreğini dayamış, avucunda taşları şıkırdatıyor: "Bir el mangala, şehzadem? Fidanlar bekler, ben beklemem."`,
    _t`Çınarın altında Yusuf Usta çukurları dizmiş bile. "Dün torunum yendi beni," diyor. "Bugün kendime gelmem lazım."`] },
  satranc: { who: "abdi", ara: 4, t: [
    _t`Abdi Efendi ceviz tahtasını silmiş, taşları dizmiş: "Bir oyun, şehzadem. Kitaplar yarına da kalır."`,
    _t`Kütüphaneden tık tık bir ses geliyor. Abdi Efendi kendi kendine satranç oynuyor; üstelik kaybediyor.`] },
  sehir: { who: "ferhad", ara: 4, t: [
    _t`Ferhad Ağa kapıda, yanında dört muhafız: "Şehre iniyoruz, şehzadem. Bugün çarşı kalabalık. Gelir misiniz?"`,
    _t`Avluda muhafızlar toplanmış. Ferhad Ağa kaftanını düz bir hırkayla değiştirmiş: "Bu hâlde sizi de kimse tanımaz, şehzadem."`] },
  perde: { who: "yahya", yuz: "mutlu", ara: 2, t: [
    _t`Yahya kapıdan başını uzatıyor, fısıldıyor: "Perde kuruldu! Karagöz bu gece ne yapacak, kimse bilmiyor. Koşun!"`,
    _t`Avludan bir def sesi, sonra bir kahkaha koptu. Yahya kolundan çekecek gibi oluyor, vazgeçiyor: "Başlıyor, şehzadem!"`] },
};
const rnd = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7 + 7.3) * 43758.5453; return v - Math.floor(v); };
const tane = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 9973; return h; };
const D = () => S.w.davet || (S.w.davet = {});

// Bugün kimler çağırır: önce divan ve cirit, sonra en uzun süredir ses çıkmayanlar
let gunun = -1, secili = null, kayit = null;
function sec() {
  const d = dayIndex(), v = D();
  if (gunun === d && kayit === S) return secili;
  gunun = d; kayit = S;
  const L = hooks.todayEvents().filter(e => e.daily && CAGRI[e.id] && e.to && (v[e.id] === undefined || d - v[e.id] > CAGRI[e.id].ara || v[e.id] === d));
  const puan = e => (CAGRI[e.id].on ? 100 : 0) + Math.min(9, v[e.id] === undefined ? 6 : d - v[e.id]) + rnd(d, tane(e.id)) * 6;
  const secim = [];
  for (const e of L.sort((a, b) => puan(b) - puan(a))) if (secim.length < 2 && !secim.some(o => Math.abs(o.dk - dkBul(e, d)) < 90)) secim.push({ id: e.id, dk: dkBul(e, d) });
  return secili = secim;
}
// aralığın ilk yarısında, her gün başka bir dakikada
function dkBul(e, d) { const en = Math.max(0, Math.min(150, (e.to - e.from) / 2)); return Math.round(e.from + (CAGRI[e.id].on ? Math.min(12, en) : en) * rnd(d + 5, tane(e.id))); }

minuteListeners.push(() => {
  if (!S || R.callout || R.scene || isteMi() || !canInvite()) return;
  const d = dayIndex(), m = mod(), v = D();
  for (const o of sec()) {
    if (m < o.dk || v[o.id] === d) continue;
    const e = hooks.todayEvents().find(x => x.daily && x.id === o.id);
    if (!e || !e.now || e.to - m < 20) continue;
    const C = CAGRI[o.id], n = (v["n_" + o.id] || 0);
    v[o.id] = d; v["n_" + o.id] = n + 1;
    hooks.sound("chime");
    davetGoster({ id: o.id, title: C.ad || e.title, who: C.who, yuz: C.yuz, place: e.place, from: e.from, to: e.to, invite: C.t[n % C.t.length] });
    return;
  }
});
