// Hediye veren hediye alır: sevdiği hediyeleri verdiğin kişi bir süre sonra sana karşılık verir.
// Her biri kendi kişiliğiyle seçer ve senin ne yaptığını görmüştür: okuyana kitap, ok atana ok kitabı, bulamayan akçe verir.
import { _t } from "./i18n.js";
import { CHAR } from "./config.js";
import { S, hooks, counter, journal, dayIndex } from "./state.js";
import { ITEM } from "./shop.js";
import { fatherAway } from "./sim.js";
import { sceneExtras } from "./scenes.js";
import { bookDone, doneBooks } from "./books.js";

const NEED = 3;                       // bu kadar "sevdi" puanında bir karşılık
const own = id => ((S.w.inv || {})[id] || 0) > 0;
const readMuch = () => doneBooks().length >= 1 || Object.values(S.w.books || {}).reduce((a, b) => a + b, 0) >= 3;

// Kişiye göre karşılık: { item?, akce?, text } — text, hediyeyi verirken söylediği söz
const PICK = {
  anne: () => readMuch() && !own("kitap_leyla")
    ? { item: "kitap_leyla", text: _t("Annen arkasından bir kitap çıkarıyor: \"Kitap sevdiğini biliyorum, oğlum. Bu benim rahlemden: Fuzuli'nin Leylâ vü Mecnun'u. Kenarlarındaki notları da oku, gülme ama.\"") }
    : !own("gulyagi") && Math.random() < 0.5
      ? { item: "gulyagi", text: _t("Annen küçük bir şişe uzatıyor: \"Edirne gül yağı. Kokusu üstünde olsun; bir yere gittiğinde beni hatırla.\"") }
      : { akce: 40, text: _t("Annen avucuna bir kese bırakıyor: \"Kethüdam sana alacak bir şey bulamadı, ben de bulamadım. Al bunu, çarşıda gönlün neyi çekerse onu al.\"") },
  hoca: () => readMuch() && !own("kitap_mukaddime")
    ? { item: "kitap_mukaddime", text: _t("Hoca Sinan Efendi bezden bir bohçayı açıyor: \"Kitapları bitirdiğini duydum, oğlum. Bunu Kahire'de bir sahaftan aldım, kimseye vermedim. İbn Haldun'un Mukaddime'si. Arapçası ağırdır, sabırla oku.\"") }
    : { item: "ebru", text: _t("Hoca bir deste ebru kâğıdı uzatıyor: \"Talebemin güzel yazması için. Mürekkebi bol, sözü az olsun.\"") },
  baba: () => !own("kitap_kanunname")
    ? { item: "kitap_kanunname", text: fatherAway()
      ? _t("İstanbul yolundan bir ulak geliyor, babanın mührüyle bir bohça uzatıyor. İçinde bir cilt ve tek satırlık bir not: \"Okumayı sevdiğini duydum, oğul. Bunu her şehzade okumalı: dedemizin kanunnamesi. Bir gün ne yapacağını orada bulacaksın. Ya da sana ne yapılacağını.\"")
      : _t("Baban mühürlü bir cildi masaya koyuyor: \"Okumayı sevdiğini duydum, oğul. Bunu her şehzade okumalı: dedemizin kanunnamesi. Bir gün ne yapacağını orada bulacaksın. Ya da sana ne yapılacağını.\"") }
    : { akce: 80, text: _t("Baban bir kese atıyor: \"Alacak hediye bulamadım, oğul. Hediyeyi seçen göz bende yok. Al bunu, ne istersen al.\"") },
  ferhad: () => counter("ok_toplam") >= 3 && !own("kitap_okculuk")
    ? { item: "kitap_okculuk", text: _t("Ferhad Ağa koltuğunun altından yıpranmış bir risale çıkarıyor: \"Okçulukla uğraştığını gördüm, şehzadem. Bunu bana ustam vermişti: kemankeşlerin risalesi. Ben okuyamam pek, siz okursunuz.\"") }
    : counter("ok_toplam") >= 3 && !own("zihgir")
      ? { item: "zihgir", text: _t("Ferhad Ağa bir yüzük uzatıyor: \"Gümüş zihgir. Başparmağın yaya alışsın diye. Okçu yüzüğünü çıkarmaz.\"") }
      : { akce: 30, text: _t("Ferhad Ağa bir avuç akçe sayıyor: \"Ben asker adamım, şehzadem, hediye seçmeyi bilmem. Bununla kendinize güzel bir kılıç kını alın.\"") },
  bostanci: () => !own("bulbul") && Math.random() < 0.6
    ? { item: "bulbul", text: _t("Yusuf Usta kafesli bir kuş getiriyor: \"Bu bülbülü bahçede kendim yakaladım, şehzadem. Sizi çok sevindirdi hediyeleriniz. Sesi sabahları odanızı doldursun. Ya da annenize verin, o da sever.\"") }
    : { item: "lale", text: _t("Yusuf Usta bir kese uzatıyor: \"Lale soğanı, şehzadem. En güzellerini ayırdım. Bahçemin en güzel köşesine sizin için dikeriz.\"") },
};
const DAT = { anne: _t("Annenin"), hoca: _t("Hoca Sinan Efendi'nin"), baba: _t("Babanın"), ferhad: _t("Ferhad Ağa'nın"), bostanci: _t("Yusuf Usta'nın") };

const st = () => (S.w.karsilik = S.w.karsilik || { puan: {}, bekleyen: {}, verdi: {} });

// Bir hediye verildi: sevdiyse puan birikir; eşik dolunca karşılık bekler
hooks.onGift = (to, taste) => {
  if (!PICK[to] || taste < 1) return;
  const k = st();
  if (k.bekleyen[to]) return;
  k.puan[to] = (k.puan[to] || 0) + (taste >= 2 ? 1.5 : 1);
  const need = bookDone("kitap_leyla") ? NEED - 1 : NEED;
  if (k.puan[to] >= need) { k.puan[to] = 0; k.bekleyen[to] = dayIndex() + 1; }   // ertesi gün hazırlar
};

export const pendingFrom = p => {
  const k = st();
  // Babana hediye verilmez; o, oğlunun kitap bitirdiğini duyunca kendiliğinden verir
  if (p === "baba") return doneBooks().length >= 2 && !k.verdi.baba;
  return k.bekleyen[p] != null && dayIndex() >= k.bekleyen[p];
};

export function receive(p) {
  const k = st(), g = PICK[p]();
  delete k.bekleyen[p]; k.verdi[p] = (k.verdi[p] || 0) + 1;
  S.w.inv = S.w.inv || {};
  let got;
  if (g.item) { S.w.inv[g.item] = (S.w.inv[g.item] || 0) + 1; got = ITEM[g.item].name + (ITEM[g.item].kind === "book" ? _t(" (kütüphanendeki rafa kondu)") : _t(" (heybende)")); }
  else { S.w.akce += g.akce; got = g.akce + _t(" akçe"); }
  journal(DAT[p] + _t(" hediyesi: ") + got, "aile", ["hediye"]);
  hooks.sound && hooks.sound(g.item ? "page" : "coin");
  return g.text + _t("\n\n🎁 Aldın: ") + got;
}

// Kişi buradaysa ve hediyesi hazırsa sahnede ilk seçenek olarak görünür
sceneExtras.push((sc, id, here) => {
  for (const p in PICK) {
    if (!CHAR[p] || !pendingFrom(p)) continue;
    const ulak = p === "baba" && fatherAway() && id === "oda";   // baban yoldaysa hediyesi ulakla odana gelir
    if (!ulak && !here(p, id)) continue;
    return { text: ulak ? _t("📜 Babandan bir ulak geldi") : "🎁 " + DAT[p] + _t(" sana bir hediyesi var"), main: true, fn: () => { sc.setText(receive(p)); sc.menu(); } };
  }
  return null;
});
