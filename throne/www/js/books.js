// Kitaplar bir işe yarar: her bölüm oyunla ilgili gerçek bir şey öğretir, kitap bitince kalıcı bir fayda verir.
import { _t } from "./i18n.js";
import { BOOKS } from "./config.js";
import { S } from "./state.js";
import { BOOK_ITEMS } from "./shop.js";

// tips: her okuma gününde bir sayfa (sırayla); perk: kitap bitince kazanılan fayda; author: kitabın kapağında
export const BOOK_INFO = {
  kabusname: { author: _t("Keykâvus"), color: "#8a3a1e", perk: _t("Hediyelerin %20 daha çok sevindirir."), tips: [
    _t("Hediye, alanın gönlüne göre seçilir. Annen çini kâse ve gül yağı sever, Ferhad Ağa bıçak ve av doğanı, hocan hat levhası ve kehribar tespih."),
    _t("Aynı hediyeyi üç gün geçmeden aynı kişiye yeniden verme. İkinci seferde yarısı kadar bile sevindirmez."),
    _t("Sözü güzel olanın hediyesi de güzel görünür: sosyal becerin arttıkça hediyelerin daha çok sevindirir."),
  ] },
  sehname: { author: _t("Firdevsî"), color: "#2b4f86", perk: _t("Taht kavgasında kılıçla karşılama yolu +%5."), tips: [
    _t("Rüstem gibi yiğit olmak için talim meydanına git: ok atmak kuvvetini, kılıç talimi cesaretini büyütür."),
    _t("Taht gecesinde boğmaya gelenleri kılıçla karşılamak için cesaret 18 gerekir. Ferhad Ağa'nın yemini bu yolu çok kolaylaştırır."),
    _t("Yiğit tek başına savaşmaz: Yörük beyi Karaca Bey'i ağırlarsan dağdaki atlılar senin olur."),
  ] },
  gulistan: { author: _t("Sâdî"), color: "#3f7a3a", perk: _t("Bahşişi reddeden azalır; gücenenin gönlünü almak için ikna 8 yeter."), tips: [
    _t("Herkes akçe almaz. Bilgili bir adama bahşiş uzatırsan gücenir; ertesi gün özür dileyip gönlünü al."),
    _t("Sabrın sonu selamettir: yorgunken okunan sayfa akılda kalmaz. Önce dinlen, sonra oku."),
    _t("İkna ve itibarın arttıkça, bahşişi geri itmeye niyetli olanlar bile yumuşar."),
  ] },
  siyer: { author: _t("Kazerûnî"), color: "#0f6a5e", perk: _t("Hocanın sevgisi artar; taht kavgasında ulema yolu +%5."), tips: [
    _t("Hocanın sevdiği kitapları bitir: Siyer'i bitirdiğini duyan Hoca Sinan Efendi'nin sana sevgisi artar."),
    _t("Ders odasında her sabah ders almak zekânı en hızlı büyüten yoldur."),
    _t("Bir kitap her gün bir bölüm okunur; aynı kitap aynı gün iki kez okunmaz. Birkaç kitabı birlikte götürebilirsin."),
  ] },
  tarih: { author: _t("Âşıkpaşazâde"), color: "#7a5a1e", perk: _t("Taht kavgasında bütün yollar +%2."), tips: [
    _t("Fatih'ten beri tahta çıkan, kardeşlerini boğdurur. Hazırlıksız şehzade ölür: \"Taht yolu\" penceresinde şanslarını izle."),
    _t("Padişahın ölümünü vezir saklar, haber şehzadeye en son ulaşır. Manisa'da bir kulağın olursa haber sana önce gelir."),
    _t("Cem Sultan kaçtı ve gurbette öldü. Kaçmak da bir yoldur, ama bedeli ağırdır."),
  ] },
  siyasetname: { author: _t("Nizâmülmülk"), color: "#5a2050", perk: _t("Taht kavgasında suikast ve zehir +%5."), tips: [
    _t("Devlet casussuz yönetilmez: aracılarla konuş, sarayda kimin ne düşündüğünü öğren."),
    _t("Adil hüküm halkı sana bağlar: selamlıktaki arzuhal meclisinde hakkı gözet."),
    _t("Vezirini iyi tanı: Sokollu'nun gönlünü kazanan divanı kazanır."),
  ] },
  kitap_fuzuli: { author: _t("Fuzûlî"), color: "#b0476e", perk: _t("Taht kavgasında annenden yardım yolu +%5."), tips: [
    _t("Annenin sofrasına git, ona mektup yaz: annenle yakınlığın, taht gecesinde ondan yardım istemeni kolaylaştırır."),
    _t("Söz de bir hediyedir: annenle sohbet etmek ikna becerini büyütür."),
    _t("Kırdığın birinin gönlünü akçeyle değil, sözle alırsın."),
  ] },
  kitap_bahriye: { author: _t("Pîrî Reis"), color: "#1f7fa0", perk: _t("Taht kavgasında kaçış ve ölü taklidi +%5."), tips: [
    _t("Dünya haritasında ülkeleri ve denizleri görebilirsin. Limanları bilen, kaçış yolunu da bilir."),
    _t("Ölü taklidi yapıp kaçmak için sabır 14 gerekir. Gözlemin de işe yarar."),
    _t("Şifahanedeki hekimin dostluğu, ölü taklidi yolunda en büyük yardımdır: hastaları ziyaret et."),
  ] },
  kitap_ahlak: { author: _t("Kınalızâde"), color: "#5e4632", perk: _t("Arzuhal meclisinde verdiğin her adil hüküm iki sayılır."), tips: [
    _t("Adalet mülkün temelidir: selamlıktaki arzuhal meclisinde dört adil hüküm verirsen Kütahya'da \"adil şehzade\" diye anılırsın."),
    _t("Adil şehzade şöhreti, taht gecesinde ulemayı ve yeniçeriyi senden yana çevirir."),
    _t("Aile de küçük bir devlettir: annenin ve babanın gönlünü kazanmak sarayda sana kapı açar."),
  ] },
  kitap_humayun: { author: _t("Ali Çelebi"), color: "#9c861e", perk: _t("Taht kavgasında Sokollu'yu ikna yolu +%5."), tips: [
    _t("Aslanın sarayı gibi Kütahya sarayı da dedikoduyla döner: mutfaktaki aşçılar her haberi ilk duyar."),
    _t("Kurnaz vezir sözle kazanır: ikna 15 olmadan Sokollu'yu ikna etmeyi deneyemezsin."),
    _t("Kementçileri bile sözle durdurabilirsin, ama bunun için ikna 18 gerekir."),
  ] },
  kitap_mesnevi: { author: _t("Mevlânâ"), color: "#7a6a9a", perk: _t("Kitap okumak zihnini yarı yarıya daha az yorar."), tips: [
    _t("Sabır her kapıyı açar: uzun kitaplar on gün sürer ama en büyük kazancı verir."),
    _t("Hamama girmek ve bahçede oturmak yorgunluğu alır. Yorgun zihin öğrenmez."),
    _t("Hastalara geçmiş olsun demek gönülleri kazanır ve itibarını artırır."),
  ] },
  // Çarşıda satılmayan, hediye gelen kitaplar
  kitap_leyla: { author: _t("Fuzûlî"), color: "#c4602a", perk: _t("İnsanlar hediyelerine daha çabuk karşılık verir."), tips: [
    _t("Hediye veren hediye alır: insanlara gönüllerine göre hediye verirsen onlar da sana hediye verir."),
    _t("Herkes hediyesini kendi gözüyle seçer: ne yaptığını görürler. Okursan kitap, ok atarsan ok kitabı gelir."),
    _t("Sevdiğin birini kırdıysan, sevdiği bir hediye en kısa yoldur."),
  ] },
  kitap_mukaddime: { author: _t("İbn Haldûn"), color: "#33336e", perk: _t("Taht kavgasında yeniçeri ve Anadolu'yu kaldırma yolları +%5."), tips: [
    _t("Asabiyet: devleti kuran, birbirine bağlı insanlardır. Sipahiler, Yörükler ve ocak senin asabiyetin olabilir."),
    _t("Yeniçeriyi kışkırtmak itibar ve sosyal beceri ister: ocak, sevilen şehzadenin peşinden gider."),
    _t("Devletler de insan gibi doğar, büyür, yaşlanır. Tahta çıkınca hazineye ve halkın huzuruna dikkat et."),
  ] },
  kitap_kanunname: { author: _t("Fatih Sultan Mehmed"), color: "#2a1a12", perk: _t("Taht kavgasında ulema ve abine yalvarma yolları +%4."), tips: [
    _t("\"Nizâm-ı âlem için kardeş katli\": kanun budur. Ama kanunu ulema yorumlar; ulemayı çeviren kanunu da çevirir."),
    _t("Divanı dinlemek ve arzuhal meclisine katılmak siyaset becerini büyütür."),
    _t("Babanın gönlünü kazan: selamlığın kapısı ona yakın olana açılır."),
  ] },
  kitap_okculuk: { author: _t("Kemankeşler"), color: "#556b2f", perk: _t("Okçulukta nişanın daha sabit, rüzgâr daha az etkili."), tips: [
    _t("Yayı gerince nefesini tut; nişangâh hedefin ortasına geldiğinde bırak."),
    _t("Rüzgârı oku: iyi oklar rüzgârın etkisini azaltır, iyi bir yay nişanı sabitler."),
    _t("Okçuluk becerin kuvvetine ve gözlemine bağlıdır. Her gün biraz atmak, bir gün çok atmaktan iyidir."),
  ] },
};

export const allBooks = () => [...BOOKS, ...BOOK_ITEMS];
export const bookById = id => allBooks().find(b => b.id === id);
export function bookDone(id) { const b = bookById(id); return !!b && S && (S.w.books[id] || 0) >= b.days; }
export const doneBooks = () => allBooks().filter(b => bookDone(b.id)).map(b => b.id);
// Bugünkü sayfanın öğrettiği şey: okunan gün sayısına göre sırayla
export function bookTip(id, n) { const t = (BOOK_INFO[id] || {}).tips || []; return t.length ? t[n % t.length] : ""; }
export function learnedTips(id) { const t = (BOOK_INFO[id] || {}).tips || [], n = Math.floor((S.w.books || {})[id] || 0); return t.slice(0, Math.min(n, t.length)); }

// Her kitabın kendi kapak süsü: çarşıdaki resimde ve raftaki kapakta aynı süs görünür.
const EMB = { kabusname: "tac", sehname: "kilic", gulistan: "gul", siyer: "kubbe", tarih: "kumsaati", siyasetname: "anahtar",
  kitap_fuzuli: "lale", kitap_bahriye: "gemi", kitap_ahlak: "terazi", kitap_humayun: "kus", kitap_mesnevi: "sema",
  kitap_leyla: "hurma", kitap_mukaddime: "usturlap", kitap_kanunname: "tugra", kitap_okculuk: "yay" };
export function bookEmblem(ctx, cx, cy, s, id, col = "#e3c06a") {
  const k = EMB[id] || "gul", L = (pts, close) => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(cx + x * s, cy + y * s) : ctx.moveTo(cx + x * s, cy + y * s)); if (close) ctx.closePath(); };
  ctx.save(); ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = Math.max(1.5, s * .09); ctx.lineCap = "round"; ctx.lineJoin = "round";
  const C = (x, y, r, fill = true) => { ctx.beginPath(); ctx.arc(cx + x * s, cy + y * s, r * s, 0, Math.PI * 2); fill ? ctx.fill() : ctx.stroke(); };
  switch (k) {
    case "tac": L([[-.8, .5], [-.8, -.2], [-.4, .15], [0, -.6], [.4, .15], [.8, -.2], [.8, .5]], true); ctx.fill(); C(0, -.7, .12); break;
    case "kilic": L([[-.7, .7], [.6, -.6]]); ctx.stroke(); L([[-.45, .25], [-.15, .55]]); ctx.stroke(); C(-.75, .75, .12); break;
    case "gul": for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; C(Math.cos(a) * .38, Math.sin(a) * .38, .3); } ctx.fillStyle = "rgba(0,0,0,.25)"; C(0, 0, .22); break;
    case "kubbe": ctx.beginPath(); ctx.arc(cx, cy + .3 * s, .6 * s, Math.PI, 0); ctx.fill(); ctx.fillRect(cx - .7 * s, cy + .3 * s, 1.4 * s, .3 * s); L([[0, -.3], [0, -.6]]); ctx.stroke(); ctx.beginPath(); ctx.arc(cx, cy - .75 * s, .15 * s, .5, Math.PI * 2 - .5); ctx.stroke(); break;
    case "kumsaati": L([[-.5, -.7], [.5, -.7], [0, 0], [.5, .7], [-.5, .7], [0, 0]], true); ctx.stroke(); L([[-.25, .55], [.25, .55], [0, .2]], true); ctx.fill(); break;
    case "anahtar": C(-.4, -.35, .3, false); L([[-.2, -.15], [.65, .7]]); ctx.stroke(); L([[.35, .4], [.55, .2]]); ctx.stroke(); L([[.5, .55], [.7, .35]]); ctx.stroke(); break;
    case "lale": L([[0, .75], [0, .05]]); ctx.stroke(); L([[0, .1], [-.42, -.15], [-.32, -.7], [-.12, -.4], [0, -.78], [.12, -.4], [.32, -.7], [.42, -.15]], true); ctx.fill(); break;
    case "gemi": L([[-.8, .25], [.8, .25], [.5, .6], [-.5, .6]], true); ctx.fill(); L([[0, .25], [0, -.75]]); ctx.stroke(); L([[.05, -.7], [.6, .1], [.05, .1]], true); ctx.fill(); break;
    case "terazi": L([[0, -.7], [0, .65]]); ctx.stroke(); L([[-.7, -.45], [.7, -.45]]); ctx.stroke(); L([[-.4, .65], [.4, .65]]); ctx.stroke();
      for (const x of [-.6, .6]) { ctx.beginPath(); ctx.arc(cx + x * s, cy - .1 * s, .22 * s, 0, Math.PI); ctx.fill(); L([[x, -.45], [x - .2, -.1]]); ctx.stroke(); L([[x, -.45], [x + .2, -.1]]); ctx.stroke(); } break;
    case "kus": L([[-.8, .1], [-.2, -.1], [.2, -.6], [.3, -.1], [.8, -.25], [.4, .15], [.1, .55], [-.2, .2]], true); ctx.fill(); break;
    case "sema": ctx.beginPath(); for (let i = 0; i <= 60; i++) { const a = i * .35, r = .05 + i * .012; const x = cx + Math.cos(a) * r * s, y = cy + Math.sin(a) * r * s; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); break;
    case "hurma": L([[0, .75], [.05, -.3]]); ctx.stroke(); for (const a of [-2.6, -2, -1.2, -.6]) { L([[.05, -.3], [.05 + Math.cos(a) * .6, -.3 + Math.sin(a) * .45 + .25]]); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(cx + .55 * s, cy - .55 * s, .22 * s, 0, Math.PI * 2); ctx.fill(); ctx.save(); ctx.globalCompositeOperation = "destination-out"; ctx.beginPath(); ctx.arc(cx + .65 * s, cy - .6 * s, .18 * s, 0, Math.PI * 2); ctx.fill(); ctx.restore(); break;
    case "usturlap": C(0, 0, .65, false); C(0, 0, .35, false); L([[-.65, 0], [.65, 0]]); ctx.stroke(); L([[0, -.65], [0, .65]]); ctx.stroke(); C(0, -.8, .1); break;
    case "tugra": ctx.beginPath(); ctx.ellipse(cx - .2 * s, cy + .1 * s, .5 * s, .35 * s, 0, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.ellipse(cx - .1 * s, cy + .1 * s, .3 * s, .2 * s, 0, 0, Math.PI * 2); ctx.stroke();
      for (const x of [.15, .3, .45]) { L([[x, .3], [x, -.8]]); ctx.stroke(); } L([[.3, .2], [.85, -.1]]); ctx.stroke(); break;
    case "yay": ctx.beginPath(); ctx.moveTo(cx - .4 * s, cy - .75 * s); ctx.bezierCurveTo(cx + .5 * s, cy - .5 * s, cx + .5 * s, cy + .5 * s, cx - .4 * s, cy + .75 * s); ctx.stroke(); ctx.lineWidth = Math.max(1, s * .04); L([[-.4, -.75], [-.4, .75]]); ctx.stroke(); ctx.lineWidth = Math.max(1.5, s * .08); L([[-.6, 0], [.75, 0]]); ctx.stroke(); L([[.75, 0], [.55, -.12], [.55, .12]], true); ctx.fill(); break;
  }
  ctx.restore();
}
