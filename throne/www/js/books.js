// Kitaplar bir işe yarar: her bölüm oyunla ilgili gerçek bir şey öğretir, kitap bitince kalıcı bir fayda verir.
import { _t } from "./i18n.js";
import { BOOKS } from "./config.js";
import { S } from "./state.js";
import { BOOK_ITEMS } from "./shop.js";

// tips: her okuma gününde bir sayfa (sırayla); perk: kitap bitince kazanılan fayda; author: kitabın kapağında
// Kitaplar oyunu öğretir: ne yaparsan ne olur. Kimin neyi sevdiği kitapta yazmaz; onu tanıyanlardan öğrenilir.
// Her okuma en fazla bir şey öğretir; uzun kitaplarda bazı günler dünkü konu pekişir.
export const BOOK_INFO = {
  kabusname: { author: _t("Keykâvus"), color: "#8a3a1e", perk: _t("Hediyelerin %20 daha çok sevindirir."), tips: [
    _t("Kimin neyi sevdiğini kitaplar söylemez; onu yakından tanıyanlar söyler. Annenin kethüdasına, Ferhad Ağa'nın sipahisine, kütüphaneci Abdi Efendi'ye sor."),
    _t("Aynı hediyeyi aynı kişiye üç gün dolmadan yeniden verirsen sevinci yarıya bile varmaz."),
    _t("Babana çarşı pazar malı götürme: yirmi akçeden ucuz bir hediye onu sevindirmez, kırar."),
  ] },
  sehname: { author: _t("Firdevsî"), color: "#2b4f86", perk: _t("Taht kavgasında kılıçla karşılama yolu +%5."), tips: [
    _t("Talim meydanında ok atmak kuvvetini, kılıç talimi cesaretini büyütür. Yorgunken çalışırsan az kazanırsın."),
    _t("Zırhlı sipahiyle düelloda vuruş bölgesi kuvvetin ve kılıcın iyileştikçe genişler. Önce kuvvet, sonra düello."),
    _t("Kılıç on talimde bir körelir. Çarşıdaki demirciye bileyletmezsen gücü yarıya iner."),
    _t("Boğmaya gelenleri kılıçla karşılamak yürek ister; korkak el kılıcı tutamaz."),
    _t("Yiğit tek başına savaşmaz: Yörük beyi Karaca Bey'i ağırlarsan dağdaki atlılar senin olur."),
  ] },
  gulistan: { author: _t("Sadi"), color: "#3f7a3a", perk: _t("Bahşişi reddeden azalır; gücenenin gönlünü tatlı sözle almak kolaylaşır."), tips: [
    _t("Sadi der ki: herkes akçe almaz. Kâhya ile sipahi bahşişi alır; ilim ehli akçeyi hakaret sayar, gücenir ve itibarın düşer."),
    _t("Bahşişi geri iten birinin gönlünü ertesi gün akçeyle değil, sözle alırsın: özür dile, rica et."),
    _t("Yorgunken okunan sayfa akılda kalmaz ve o gün sayılmaz. Önce dinlen, sonra oku."),
  ] },
  siyer: { author: _t("Kazerûnî"), color: "#0f6a5e", perk: _t("Hocanın sevgisi artar; taht kavgasında ulema yolu +%5."), tips: [
    _t("Hoca Sinan Efendi 07:30–12:00 ve 13:00–15:30 arası dershanededir. Cuma günleri ders yapılmaz."),
    _t("Derse her gün aksatmadan gidersen kazancın artar; bir gün kaçırırsan devamlılık baştan başlar."),
    _t("Hocanın sert olduğu gün ders daha çok yorar, ama daha çok öğretir."),
    _t("Bitirdiğin kitabı hocana anlatırsan rozetini alırsın."),
    _t("Siyer'i bitirdiğini duyan Hoca Sinan Efendi'nin sana sevgisi artar."),
  ] },
  tarih: { author: _t("Aşıkpaşazade"), color: "#7a5a1e", perk: _t("Taht kavgasında bütün yollar +%2."), tips: [
    _t("Fatih'ten beri tahta çıkan, kardeşlerini boğdurur. Hazırlıksız şehzade ölür: \"Taht yolu\" penceresinde şanslarını izle."),
    _t("Tahta çıkmak bir gecede olur, hazırlığı yıllar sürer: her gün bir beceriyi biraz büyütmek, bir günde hepsini zorlamaktan iyidir."),
    _t("O gecenin şansları yalnız becerine bağlı değildir: annen, Ferhad Ağa ve hocan seni sevdikçe yeni yollar açılır."),
    _t("Padişahın ölümünü vezir saklar, haber şehzadeye en son ulaşır. Manisa'da bir kulağın olursa haber sana önce gelir."),
    _t("Cem Sultan kaçtı ve gurbette öldü. Kaçmak da bir yoldur, ama bedeli ağırdır."),
  ] },
  siyasetname: { author: _t("Nizâmülmülk"), color: "#5a2050", perk: _t("Taht kavgasında suikast ve zehir +%5."), tips: [
    _t("Sancak divanı Pazartesi ve Perşembe 08:00'de selamlıkta toplanır. Vaktinde gidersen babanın yanında oturursun."),
    _t("Gözü keskin olan, divandan önce perde arkasından dinleyip kimin gizli bir çıkarı olduğunu öğrenir."),
    _t("Divanda desteklediğin görüşün sonucu iki gün sonra haber olarak gelir: iyi, kötü ya da karışık."),
    _t("Kafesli pencereden divanı izlersen söz söyleyemezsin; ama kimse seni görmeden herkesi görürsün."),
    _t("Dilekçe meclisi 09:00–12:00 arası selamlıkta toplanır. Adil hüküm halkı sana bağlar."),
  ] },
  kitap_fuzuli: { author: _t("Fuzuli"), color: "#b0476e", perk: _t("Taht kavgasında annenden yardım yolu +%5."), tips: [
    _t("Akşam sofrası 19:00'da annenin dairesinde kurulur. Geç kalırsan annen söylenir."),
    _t("Annenle yakınlaştıkça taht gecesinde ondan yardım istemek kolaylaşır."),
    _t("Kırdığın birinin gönlünü akçeyle değil, sözle alırsın."),
  ] },
  kitap_bahriye: { author: _t("Piri Reis"), color: "#1f7fa0", perk: _t("Taht kavgasında kaçış ve ölü taklidi +%5."), tips: [
    _t("Dünya haritasında ülkeleri ve denizleri görebilirsin. Limanları bilen, kaçış yolunu da bilir."),
    _t("Ölü taklidi yapıp kaçmak büyük sabır ister. Keskin göz de işe yarar."),
    _t("Şifahanedeki hekimin dostluğu ölü taklidi yolunda en büyük yardımdır: hastaları ziyaret et."),
    _t("Atına iyi bakarsan seni yarı yolda bırakmaz: Kırat'ı ahırda tımar et."),
    _t("Hacı Ömer'in kervanı on günde bir avluya gelir ve iki gün kalır; uzak diyarların malı ve haberi onunla gelir."),
  ] },
  kitap_ahlak: { author: _t("Kınalızade"), color: "#5e4632", perk: _t("Dilekçe meclisinde verdiğin her adil hüküm iki sayılır."), tips: [
    _t("Selamlıktaki dilekçe meclisinde dört adil hüküm verirsen Kütahya'da \"adil şehzade\" diye anılırsın."),
    _t("Adil şehzade şöhreti, taht gecesinde ulemayı ve yeniçeriyi senden yana çevirir."),
    _t("İtibar adaletle ve cömertlikle büyür; geri itilen bir bahşiş itibarını düşürür."),
    _t("Hastalara geçmiş olsun demek gönülleri kazanır ve itibarını artırır."),
    _t("Aile de küçük bir devlettir: annenin ve babanın gönlünü kazanmak sarayda sana kapı açar."),
  ] },
  kitap_humayun: { author: _t("Ali Çelebi"), color: "#9c861e", perk: _t("Taht kavgasında Sokollu'yu ikna yolu +%5."), tips: [
    _t("Sarayda haber önce mutfağa ulaşır: aşçılarla konuşan, olanı ilk duyar."),
    _t("Babanın kâtibi bazen bahşiş alır, bazen gücenir. İkna ve itibarın arttıkça kabul etmesi kolaylaşır."),
    _t("Yakın adamlar sırlarını yavaş açar: biriyle aranız ısındıkça onu tanıyanlar sana daha çok şey anlatır."),
    _t("Kurnaz vezir sözle kazanır: dili güçlü olmayan Sokollu'yu ikna etmeyi deneyemez."),
    _t("Kementçileri bile sözle durdurabilirsin; ama bunun için dilin çok güçlü olmalı."),
  ] },
  kitap_mesnevi: { author: _t("Mevlânâ"), color: "#7a6a9a", perk: _t("Kitap okumak zihnini yarı yarıya daha az yorar."), tips: [
    _t("Sabır her kapıyı açar: uzun kitaplar on gün sürer ama en büyük kazancı verir."),
    _t("Hamama girmek yorgunluğu alır. Yorgun zihin öğrenmez, yorgun beden güçlenmez."),
    _t("Boş oturmanın da bir sınırı var: havuz başında ve bahçede dinlenme süren gün içinde azalır."),
    _t("Vaktinde yat: uykusuz geçen gece ertesi günün bütün işlerinden az kazandırır."),
    _t("Rüyalar boşuna gelmez: sabah rüyanı annene ya da hocana anlatmak sana yol gösterir."),
  ] },
  // Çarşıda satılmayan, hediye gelen kitaplar
  kitap_leyla: { author: _t("Fuzuli"), color: "#c4602a", perk: _t("İnsanlar hediyelerine daha çabuk karşılık verir."), tips: [
    _t("Hediye veren hediye alır: insanlara gönüllerine göre hediye verirsen onlar da sana hediye verir."),
    _t("Herkes hediyesini kendi gözüyle seçer: ne yaptığını görürler. Okursan kitap, ok atarsan ok kitabı gelir."),
    _t("Herkesin gizli bir favorisi vardır. Onu ilk kez verirsen etkisi iki kat olur ve bağınız kalıcı güçlenir."),
    _t("Birine bir hediye verince tepkisi çarşıda o eşyanın üstüne işlenir; bir kez öğrendiğini unutmazsın."),
    _t("Sevdiğin birini kırdıysan, sevdiği bir hediye en kısa yoldur."),
  ] },
  kitap_mukaddime: { author: _t("İbn Haldun"), color: "#33336e", perk: _t("Taht kavgasında yeniçeri ve Anadolu'yu kaldırma yolları +%5."), tips: [
    _t("Asabiyet: devleti kuran, birbirine bağlı insanlardır. Sipahiler, Yörükler ve ocak senin asabiyetin olabilir."),
    _t("Yeniçeriyi kışkırtmak itibar ve sosyal beceri ister: ocak, sevilen şehzadenin peşinden gider."),
    _t("Devletler de insan gibi doğar, büyür, yaşlanır. Tahta çıkınca hazineye ve halkın huzuruna dikkat et."),
    _t("Hazine boşalırsa ulufe gecikir; ulufesi geciken ocak kazan kaldırır."),
    _t("Hasat ağustosta kalkar. Ambar dolu değilse kıtlık yılında ekmek pahalanır, halk huzursuzlanır."),
  ] },
  kitap_kanunname: { author: _t("Fatih Sultan Mehmed"), color: "#2a1a12", perk: _t("Taht kavgasında ulema ve abine yalvarma yolları +%4."), tips: [
    _t("\"Dünyanın düzeni için kardeş katli\": kanun budur. Ama kanunu ulema yorumlar; ulemayı çeviren kanunu da çevirir."),
    _t("Divanı dinlemek ve dilekçe meclisine katılmak siyaset becerini büyütür."),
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
// Bilgiler kitabın günlerine eşit yayılır: her okuma en fazla bir yeni şey öğretir, bazı günler dünkü konu pekişir.
const tipsOf = id => (BOOK_INFO[id] || {}).tips || [];
const daysOf = id => { const b = bookById(id); return b ? b.days : tipsOf(id).length || 1; };
const tipAt = (id, n) => Math.floor(n * tipsOf(id).length / Math.max(daysOf(id), tipsOf(id).length));
// n: bu okumadan önce okunmuş gün sayısı. Yeni bir şey yoksa "" döner.
export function bookTip(id, n) { const t = tipsOf(id); if (!t.length) return ""; const i = tipAt(id, n); return i < t.length && (n === 0 || tipAt(id, n - 1) !== i) ? t[i] : ""; }
export function learnedTips(id) { const t = tipsOf(id), n = Math.floor((S.w.books || {})[id] || 0); return n ? t.slice(0, Math.min(t.length, tipAt(id, n - 1) + 1)) : []; }

// Her kitabın kendi kapak süsü: çarşıdaki resimde ve raftaki kapakta aynı süs görünür.
const EMB = { kabusname: "tac", sehname: "kilic", gulistan: "gul", siyer: "kubbe", tarih: "kumsaati", siyasetname: "anahtar",
  kitap_fuzuli: "lale", kitap_bahriye: "gemi", kitap_ahlak: "terazi", kitap_humayun: "kus", kitap_mesnevi: "sema",
  kitap_leyla: "hurma", kitap_mukaddime: "usturlap", kitap_kanunname: "tugra", kitap_okculuk: "yay" };
export function bookEmblem(ctx, cx, cy, s, id, col = "#e3c06a") {
  const k = EMB[id] || "gul", L = (pts, close) => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(cx + x * s, cy + y * s) : ctx.moveTo(cx + x * s, cy + y * s)); if (close) ctx.closePath(); };
  ctx.save(); ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = Math.max(1.5, s * .09); ctx.lineCap = "round"; ctx.lineJoin = "round";
  const C = (x, y, r, fill = true) => { ctx.beginPath(); ctx.arc(cx + x * s, cy + y * s, r * s, 0, Math.PI * 2); fill ? ctx.fill() : ctx.stroke(); };
  switch (k) {
    case "tac": { // padişah kavuğu: dilimli sarık, tepelik ve sorguç
      ctx.beginPath(); ctx.ellipse(cx, cy - .34 * s, .34 * s, .4 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(cx, cy + .16 * s, .76 * s, .44 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(60, 10, 10, .55)"; ctx.lineWidth = Math.max(1, s * .045); for (const x of [-.5, -.25, 0, .25, .5]) { ctx.beginPath(); ctx.moveTo(cx + x * .5 * s, cy - .24 * s); ctx.quadraticCurveTo(cx + x * 1.35 * s, cy + .12 * s, cx + x * s, cy + .52 * s); ctx.stroke(); }
      ctx.strokeStyle = col; ctx.lineWidth = Math.max(1.5, s * .08); for (const a of [-.16, 0, .16]) { ctx.beginPath(); ctx.moveTo(cx + .02 * s, cy - .5 * s); ctx.quadraticCurveTo(cx + a * s, cy - .85 * s, cx + (a * 1.9 + .06) * s, cy - 1.02 * s); ctx.stroke(); }
      ctx.fillStyle = "#c8322a"; C(0, -.06, .12); break; }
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
