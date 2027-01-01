// Çıkma (2.31): Enderun'dan çıkan vezir, mektebe girdiği günkü huyuyla gelir. İki sahne: tuğu aldığı gün ve yıllar sonra huyunun kendini gösterdiği gün.
//  enderun.js çağırır: cikmaSahne(huy, g, id, ad) · devamSahne(huy, g, id, ad). Huyu yazılmamış eski kayıtlarda null döner, sıradan sahne kalır.
import { _t } from "./i18n.js";
import { courtFx as fx, T, grow } from "./court.js";
import { clamp } from "./util.js";

const pl = (g, v) => { g.court.plot = clamp((g.court.plot || 0) + v, 0, 100); };
const art = (g, id, k, v) => { const P = g.court.p[id]; if (P) P[k] = Math.min(10, (P[k] || 0) + v); };
const san = (g, k, b) => clamp(b + T(g, k) / 250, 0.25, 0.85);
const sadrYap = (g, id) => { const C = g.court, eski = C.sadr; if (C.kaptan === id) C.kaptan = null; C.sadr = id; if (eski && eski !== id) fx.sad(g, eski, -25); };

const CIKMA = {
  sadik: (g, id, ad) => ({ t: _t("Kırmızı külah"), nes: "kulah", x: _t`${ad} tuğu almadan önce sana yürüdü; elinde mektebe girdiği gün giydiği kırmızı külah var. Dört yıldır saklamış.`, adv: [id, _t("Bunu başıma koyduğunuz gün adımı bile bilmiyordunuz, hünkârım.")],
    ch: [{ t: _t("Külahı al, Has Oda'da sakla"), main: true, fx: g => { fx.sad(g, id, 10); return _t("Çekmeceye kendi elinle koydun. Yeni vezir divanda ilk sözünü söylerken sesi titredi."); } },
      { t: _t("Kapının anahtarını ona ver"), fx: g => { fx.sad(g, id, 4); pl(g, -8); return _t("O gece saray kapısını o kilitledi. Sabaha kadar başından ayrılmamış."); } }] }),
  hirsli: (g, id, ad) => ({ t: _t("Mühre bakan göz"), nes: "muhur", x: _t`${ad} tuğu öptü, sonra gözü sadrazamın mührüne kaydı. Bir an sürdü; ama sen gördün.`, adv: [id, _t("Affedin hünkârım, dalmışım. Çok… parlak.")],
    ch: [{ t: _t("\"O da bir gün olur\""), main: true, fx: g => { fx.sad(g, id, 14); pl(g, 3); return _t("Yüzü aydınlandı. Sadrazam o gün mührünü iki kez yokladı."); } },
      { t: _t("Onu en zor sınıra yolla"), fx: g => { fx.sad(g, id, -4); fx.mor(g, 0.04); art(g, id, "sevk", 1); return _t("Altı ayda üç kale onarttı. Her mektubun altına adını biraz daha büyük yazdı."); } },
      { t: _t("\"Önce beklemeyi öğren\""), chance: san(g, "ikna", 0.4), fx: (g, ok) => { if (ok) { fx.sad(g, id, 8); art(g, id, "siyaset", 1); return _t("Eğildi. Beklemeyi de herkesten hızlı öğrenmeye karar verdi."); } fx.sad(g, id, -10); return _t("Eğildi. Dişlerini sıktığını en arkadaki bile duydu."); } }] }),
  kardes: (g, id, ad) => ({ t: _t("Kapıda bekleyen kardeş"), nes: "kapidan", x: _t`${ad} tuğu alırken ikide bir kapıya bakıyor. Mektebe el ele girdiği kardeşi orada, parmak uçlarında onu görmeye çalışıyor.`, adv: [id, _t("O olmasa ilk gece kaçardım, hünkârım.")],
    ch: [{ t: _t("Kardeşini de içeri çağır"), main: true, fx: g => { fx.sad(g, id, 14); fx.pres(g, 1); return _t("İkisi yan yana durdu. Yaşlı vezirler birden önlerindeki kâğıtlara daldı; gözleri dolmuştu."); } },
      { t: _t("Biri divana, biri sınıra"), fx: g => { fx.sad(g, id, -5); fx.mor(g, 0.03); return _t("Kapıda sarıldılar. O günden sonra her sınır postasında iki ayrı mühür vardı."); } }] }),
  hizli: (g, id, ad) => ({ t: _t("Defterdeki üç hata"), nes: "divit", x: _t`${ad} tuğu almak için masanın yanından geçerken açık duran hazine defterine göz attı. Üç adımda üç hata buldu.`, adv: [id, _t("Yedinci satır iki kez yazılmış. Bir de… ama belki sırası değil.")],
    ch: [{ t: _t("Hataları şimdi düzelttir"), main: true, fx: g => { fx.gold(g, 6); art(g, id, "siyaset", 1); fx.sad(g, id, 5); return _t("Kayıp altınlar o akşam bulundu. Kâtipler bundan sonra defteri onun önünde açık bırakmadı."); } },
      { t: _t("Akşam yalnızken anlatsın"), fx: g => { fx.sad(g, id, 8); fx.allSad(g, 2, id); grow(g, "zeka", 0.3); return _t("Kimse utanmadı. Gece yarısına kadar defterin başında oturdunuz; sen de iki hata buldun."); } }] }),
  sakin: (g, id, ad) => ({ t: _t("Top atılırken"), nes: "top", x: _t`Yeni vezir için yirmi bir pare top atıldı. Kuşlar kalktı, iki paşa yere çöktü, bir hokka devrildi. ${ad} gözünü bile kırpmadı.`, adv: [id, _t("Yirmi bir oldu, hünkârım. Saydım.")],
    ch: [{ t: _t("\"Yanımdan ayrılma\""), main: true, fx: g => { fx.sad(g, id, 8); pl(g, -6); return _t("O günden sonra tahtın iki adım gerisinde sessiz bir gölge durdu. Kimse arkandan yaklaşmadı."); } },
      { t: _t("Onu denize ver"), fx: g => { art(g, id, "deniz", 2); fx.sad(g, id, 3); return _t("İlk fırtınada kaptanlar bağırırken o yalnız dümeni gösterdi. Gemi döndü."); } }] }),
};
const DEVAM = {
  sadik: (g, id, ad) => ({ bg: "gece", t: _t("Açılmamış kese"), nes: "kese", x: _t`${ad} Paşa'nın kapısına gece biri bir kese altın bırakmış. Paşa keseyi hiç açmadan önüne getirdi.`, adv: [id, _t("Bunun bir sahibi var, hünkârım. Benden ne istediğini söylememiş.")],
    ch: [{ t: _t("Keseyi yem yap, geleni bekle"), main: true, chance: san(g, "gozlem", 0.5), fx: (g, ok) => { if (ok) { pl(g, -15); fx.sad(g, id, 6); return _t("Üçüncü gece adam geri geldi: \"Paşa düşündü mü?\" Karşısında sen oturuyordun."); } pl(g, -3); return _t("Kimse gelmedi. Ama o kapıya bir daha kese de bırakılmadı."); } },
      { t: _t("\"Senin olsun, hak ettin\""), fx: g => { fx.sad(g, id, 14); return _t("Keseyi mektebe verdi. O kış bütün oğlanların yeni kaftanı oldu."); } },
      { t: _t("Hazineye koy"), vezir: true, fx: g => { fx.gold(g, 5); return _t("Altın sayıldı, deftere yazıldı. Sahibi hiç sormadı."); } }] }),
  hirsli: (g, id, ad) => ({ bg: "gece", t: _t("Gece yarısı mühür"), nes: "muhur", x: _t`Bekçiler ${ad} Paşa'yı gece yarısı sadrazamlık mührünün başında buldu. Hiçbir şey mühürlememiş; avucuna alıp ağırlığını tartıyormuş.`, adv: [id, _t("Basmadım, hünkârım. Yalnız merak ettim.")],
    ch: [...(g.court.sadr !== id ? [{ t: _t("\"Madem elinde, senin olsun\""), main: true, fx: g => { sadrYap(g, id); fx.sad(g, id, 30); pl(g, 4); return _t("Mührü tuttuğu eli titredi. Ertesi sabah divana herkesten önce geldi; eski sadrazam hiç gelmedi."); } }] : []),
      { t: _t("\"Ağırmış, değil mi?\" de, gülüp geç"), main: g.court.sadr === id, chance: san(g, "ikna", 0.45), fx: (g, ok) => { if (ok) { fx.sad(g, id, 16); return _t("O da güldü. Mührü yerine koyarken iki eliyle tuttu."); } pl(g, 8); return _t("Gülmedi. Neden güldüğünü haftalarca düşündü."); } },
      { t: _t("Sabah uzak bir eyalete yola çıksın"), vezir: true, fx: g => { fx.sad(g, id, -18); pl(g, -7); return _t("Atı şafakta kapıdaydı. Giderken bir kez dönüp Kubbealtı'nın kubbesine baktı."); } }] }),
  kardes: (g, id, ad) => ({ bg: "sehir", t: _t("Esirlerin arasında bir yüz"), nes: "zincir", x: _t`Sınırdan gelen esirlerin arasında ${ad} Paşa'ya tıpatıp benzeyen biri var. Köyde kalan ağabeyiymiş; yirmi yıldır birbirlerini ölü sanıyorlarmış.`, adv: [id, _t("Hünkârım, ben… bir şey diyemeyeceğim.")],
    ch: [{ t: _t("Zinciri kendi elinle çöz"), main: true, fx: g => { fx.sad(g, id, 25); fx.pres(g, 2); return _t("İki adam avlunun ortasında birbirine baktı. Aynı anda aynı köy türküsünü mırıldanmaya başladılar."); } },
      { t: _t("İkisi aynı kaleyi tutsun"), fx: g => { fx.sad(g, id, 12); fx.mor(g, 0.04); return _t("O kalenin iki burcunda iki aynı adam nöbet tuttu. Düşman birini vurup ötekini görünce kaçtı."); } },
      { t: _t("Herkes gibi fidyesini ödesin"), vezir: true, fx: g => { fx.gold(g, 6); fx.sad(g, id, -18); return _t("Fidyeyi Paşa kendi ödedi. Senden tek kelime istemedi; bu daha ağırdı."); } }] }),
  hizli: (g, id, ad) => ({ bg: "divan", t: _t("Kâğıttan köprü"), nes: "kopru", x: _t`${ad} Paşa divana bir kutu getirdi; içinden kâğıttan bir köprü çıktı. Üstüne koca hokkayı koydu, köprü eğilmedi.`, adv: [id, _t("Taştan olursa üstünden ordu geçer, hünkârım. Hesabı arkasında.")],
    ch: [{ t: _t("Taştan yaptır"), main: true, cost: 12, fx: g => { fx.unrest(g, -0.03); fx.pres(g, 5); fx.sad(g, id, 10); return _t("Köprüden ilk geçen bir keçi oldu. Sonra kervanlar, sonra bütün Rumeli."); } },
      { t: _t("Orduya sökülüp takılanını yap"), cost: 6, fx: g => { fx.mor(g, 0.06); fx.sad(g, id, 6); return _t("Sefer köprüsü on iki deveye sığdı. Nehrin öte yanında bekleyenler bunu hesaba katmamıştı."); } },
      { t: _t("Mektepte ders olsun"), vezir: true, fx: g => { fx.sad(g, id, 4); grow(g, "zeka", 0.4); return _t("Enderun'un tavanı o yıl kâğıt köprülerle doldu."); } }] }),
  sakin: (g, id, ad) => ({ bg: "divan", t: _t("Divanda yangın"), nes: "yangin", x: _t`Divan toplanmışken perde tutuştu. Paşalar kapıya yığıldı; ${ad} Paşa yerinden kalkıp halıyı ateşin üstüne attı, sonra gündemin üçüncü maddesini okudu.`, adv: [id, _t("Üçüncü madde: ambar kapıları. Bir de perdeler, sanırım.")],
    ch: [{ t: _t("Kapıya yığılanların adını yaz"), main: true, fx: g => { fx.allSad(g, -3, id); fx.sad(g, id, 6); pl(g, -10); return _t("Liste yüksek sesle okundu. O günden sonra divanda herkes biraz daha dik oturdu."); } },
      { t: _t("Yanık halıyı ona hediye et"), fx: g => { fx.sad(g, id, 16); fx.pres(g, 1); return _t("Halıyı konağının en güzel duvarına astı. Misafirler deliği sorunca susuyormuş."); } },
      { t: _t("Gündeme devam et"), vezir: true, fx: g => { if (g.court.nizam != null) g.court.nizam = clamp(g.court.nizam + 2, 0, 100); return _t("Altı madde daha görüşüldü. İs kokusunu kimse ağzına almadı."); } }] }),
};
const kur = (L, bg) => (huy, g, id, ad) => { const F = L[huy]; if (!F) return null; const s = F(g, id, ad); return { bg, ...s, who: [id], adv: [s.adv] }; };
export const cikmaSahne = kur(CIKMA, "divan"), devamSahne = kur(DEVAM, "divan");
if (typeof window !== "undefined") window.__ck = { cikmaSahne, devamSahne };
