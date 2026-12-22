// Taht yolu: oyuncu padişah olmanın yollarını, o gecenin seçeneklerini ve
// her etkenin bugünkü değerini görür. Şanslar court.js'teki successionOdds ile aynıdır.
import { _t, isEN } from "./i18n.js";
import { S, dayIndex } from "./state.js";
import { isFree, LEARN_DAYS } from "./story.js";
import { esc } from "./util.js";
import { modal } from "./ui.js";
import { successionOdds } from "./court.js";
import { doneBooks } from "./books.js";

const avg = id => { const r = S.w.rels[id] || {}; return Math.round(((r.sevgi || 0) + (r.guven || 0)) / 2); };
const cnt = k => (S.w.counters || {})[k] || 0;
export const ADALET_NEED = 4;   // arzuhal meclisinde bu kadar adil hüküm "adil şehzade" şöhreti getirir

// Şehzade kaydından taht kavgasına geçen değerler (main.js reign de bunu kullanır)
export function throneRels() {
  const o = Object.fromEntries(["ferhad", "murad", "anne", "baba"].map(id => [id, avg(id)]));
  // Ablan İsmihan, Sokollu Paşa'nın eşi: onunla yakınlığın Paşa'ya da yansır
  o.sokollu = Math.round(avg("sokollu") + Math.max(0, avg("ismihan") - 60) * 0.8);
  o.zor = S.w.zor || "olagan";
  o.itibar = Math.round(S.w.itibar ?? 10);
  // Kütahya'dan gelenler (0.63): hocan, kütüphaneci Abdi Efendi ve kâtip padişahlıkta makam adayı olur
  o.hoca = avg("hoca"); o.abdi = avg("abdi"); o.katip = cnt("katip_defter") >= 3 ? 1 : 0;
  o.yemin = cnt("ferhad_yemin") ? 1 : 0;
  o.husrev = cnt("husrev_sag") ? 1 : 0;   // Zigetvar'dan kurtarılan Deli Hüsrev
  o.casus = cnt("casus_cift") ? 1 : 0;
  o.yol = cnt("yol_kanun") ? "kanun" : cnt("yol_merhamet") ? "merhamet" : cnt("yol_sukut") ? "sukut" : "";
  o.yoruk = cnt("yoruk_dost") ? 1 : 0;
  o.kardes = cnt("kardes_sozu") ? 1 : 0;   // 1. gün sofrada "Ağabeyimin yanında" dedin
  o.adalet = cnt("adalet") >= ADALET_NEED ? 1 : 0;
  o.kitap = doneBooks();
  const mz = ((S.w.vault || {}).mz) || {};
  o.kacis = mz.kacis ? 1 : 0;              // mahzendeki kaçış yolu: ölü taklidi
  o.muhbir = (mz.muhbir || 0) >= 3 ? 1 : 0;   // şehirdeki muhbir Kör Hasan   // bazı kitaplar taht yollarını kolaylaştırır
  // ilk günlerin izleri: 8 yıl sonra "Sen yokken olanlar" sayfasında anılır
  o.olay = { yorukCocuk: cnt("yoruk_cocuk"), yorukKin: cnt("yoruk_kin"), sipahiKin: cnt("sipahi_kin"), hakaretSus: cnt("hakaret_sustu"),
    hakaretKarsilik: cnt("hakaret_karsilik"), agop: cnt("agop_dost"), rusvet: cnt("rusvet_aldi"), hasta: cnt("hasta_ziyaret"), mutfak: cnt("mutfak_sohbet"), cesnigir: cnt("cesnigir") };
  return o;
}

const TR = { binicilik: _t("Binicilik"), siyasi: _t("Siyaset"), sosyal: _t("Sohbet becerisi"), cesaret: _t("Cesaret"), ikna: _t("İkna"), sabir: _t("Sabır") };
const word = c => c >= 0.7 ? _t("güçlü") : c >= 0.5 ? (isEN ? "good" : "iyi") : c >= 0.35 ? (isEN ? "fair" : "orta") : _t("zayıf");
function optRow(name, o, what) {
  const T = S.p.traits, need = o.need, have = need ? Math.floor(T[need[0]] || 0) : 0, ok = !need || have >= need[1];
  const pc = Math.round(o.chance * 100);
  return `<div class="ty-opt${ok ? "" : " lock"}"><div class="ty-h"><b>${esc(name)}</b>`
    + (need ? `<span class="ty-need ${ok ? "ok" : "no"}">${ok ? "✓" : "✗"} ${TR[need[0]]} ${have}/${need[1]}</span>` : "")
    + `</div><div class="ty-bar" role="img" aria-label="${isEN ? "Chance " + pc + "%" : "Şans yüzde " + pc}"><i style="width:${pc}%"></i></div>`
    + `<small>${ok ? (isEN ? "Your chance now: " + pc + "%" : _t("Şu an şansın: %") + pc) + " (" + word(o.chance) + ")" : _t("Bu yol kapalı: ") + TR[need[0]] + " " + need[1] + _t(" olmalı")} · ${esc(what)}</small></div>`;
}

export function showThrone() {
  const T = S.p.traits, R = throneRels(), O = successionOdds(T, R), t = id => Math.floor(T[id] || 0);
  const ready = isFree();
  const yolName = { kanun: _t("\"Kanun neyse o\""), merhamet: _t("\"Merhamet ederim\""), sukut: _t("\"Susarım\"") }[R.yol];
  const fac = [
    [_t("Binicilik"), t("binicilik"), _t("Ahırda at sür, at yarışlarına katıl.")],
    [_t("Dayanıklılık"), t("dayaniklilik"), _t("Talim, uzun binişler, okçuluk.")],
    [_t("Siyaset"), t("siyasi"), _t("Tarih dersi, divanı dinlemek, selamlıktaki arzuhal meclisi, büyük olaylardaki kararların.")],
    [_t("Sohbet becerin"), t("sosyal"), _t("İnsanlarla iyi konuşma ve geçinme. Sohbetler, sevilen hediyeler, sofrada konuşmak geliştirir.")],
    [_t("Gözlem"), t("gozlem"), _t("Bahçeyi keşfet, avludan izle, ipuçlarını topla.")],
    [_t("Kuvvet · Cesaret"), t("kuvvet") + " · " + t("cesaret"), _t("Ferhad Ağa'yla talim, ⚔ işaretli cesur seçimler.")],
    [_t("İtibar"), R.itibar, _t("At yarışları, cesur ve adil kararlar.")],
    [_t("Sokollu'nun gönlü"), R.sokollu, _t("Selamlıkta kâtiple ona hediye, sancak hesabı ya da açık bir söz yolla. Ablan İsmihan onun eşi: ona da mektup yaz.")],
    [_t("Annenle yakınlık"), R.anne, _t("Onunla konuş, sevdiği hediyeleri ver.")],
    [_t("İkna"), t("ikna"), _t("Pazarlık, aracılık, mektuplar, sohbetler ve fısıldaşmalar.")],
    [_t("Murad'la yakınlık"), R.murad, _t("Manisa'ya, ağabeyine mektup yaz. Ona yalvarırsan işe yarar.")],
    [_t("Ağabeyine verdiğin söz"), R.kardes ? _t("var ✓") : _t("yok"), _t("Sofrada geleceğini sorduklarında \"Ağabeyimin yanında\" de: Murad bunu duyar.")],
    [_t("Ferhad Ağa'nın yemini"), R.yemin ? _t("var ✓") : _t("yok"), _t("Ferhad Ağa'nın hikâyesini sonuna götür: Kütahya sipahisi arkanda olur.")],
    [_t("Deli Hüsrev"), R.husrev ? _t("yanında ✓") : _t("yok"), _t("Ferhad Ağa'nın ricasını babana arz et: Zigetvar'dan kurtulan gazi kılıcını sana adar.")],
    [_t("Murad'ın sarayındaki casusun"), R.casus ? _t("var ✓") : _t("yok"), _t("Kütahya sarayındaki Manisa casusunu bul ve kendi adamın yap: Murad'ın haberlerini önce sen alırsın.")],
    [_t("Hocanın son sorusu"), yolName || _t("henüz sorulmadı"), _t("Üçüncü bölümde hocan sorar. Cevabın zehir ya da merhamet yolunu etkiler.")],
    [_t("Yörük dostluğu"), R.yoruk ? _t("var ✓") : _t("yok"), _t("Avluya gelen Yörük beyini ağırla. O gece kaçarsan ya da savaşırsan Yörükler sana at ve atlı asker verir.")],
    [_t("Adil şehzade şöhreti"), R.adalet ? _t("var ✓") : Math.min(cnt("adalet"), ADALET_NEED) + "/" + ADALET_NEED + _t(" adil hüküm"), _t("Selamlıktaki arzuhal meclisinde hakkı gözeten kararlar ver.")],
    [_t("Mahzendeki kaçış yolu"), R.kacis ? _t("biliyorsun ✓") : _t("yok"), _t("Sarayın altında bir yerde surların dışına çıkan bir yol olduğu söylenir.")],
    [_t("Şehirdeki muhbirin"), R.muhbir ? _t("var ✓") : _t("yok"), _t("Şehirde her haberi duyan bir muhbirle gizlice buluş, güvenini kazan.")],
    [_t("Bitirdiğin kitaplar"), String(R.kitap.length), _t("Şehname, Siyer, Siyasetname, Hümayunname gibi kitaplar bitince bazı yolları kolaylaştırır. Kütüphanede kitabın üstünde yazar.")],
  ];
  const html = _t`<div class="ty-ways"><div><b>Şehzade yolu</b><span>Kütahya'da büyü. 1574 kışında baban ölür; Murad tahta çıkar ve kardeşlerini boğdurur. Tek sen kalırsın: tahtı ondan almanın birçok yolu var, her birinin bir bedeli.</span></div></div>`
    + `<p class="ty-now">${ready ? _t("✓ Öğrenme günlerin bitti: Bugün sekmesindeki \"Tahta çık\" düğmesiyle istediğin zaman tahta yürüyebilirsin. Ne kadar hazırlanırsan şansın o kadar yüksek.") : _t("Şu an öğrenme günlerindesin. Sarayın sırrını çözünce istediğin zaman tahta yürüyebilirsin.")}</p>`
    + _t`<h4 class="ni-g">O gece önüne çıkacak yollar</h4><div class="ty-opts">`
    + optRow(_t("🗡 Suikast"), O.suikast, _t("gözlem, siyaset, Murad'ın sarayındaki casusun, itibar"))
    + optRow(_t("⚗ Zehir"), O.zehir, _t("siyaset, gözlem, Murad'ın sarayındaki casusun, mutfaktaki dostların"))
    + optRow(_t("🙏 Abine yalvar"), O.yalvar, _t("sohbet becerin, ikna, Murad ve annenle yakınlık"))
    + optRow(_t("🤝 Fermana uy, ağabeyine biat et"), O.biat, _t("Murad'la yakınlık, sofrada verdiğin söz, \"Merhamet ederim\" cevabı"))
    + optRow(_t("🤝 Sadık kal (bağışlanırsan)"), O.sadakat, _t("Murad'la yakınlık, sabır, ağabeyine verdiğin söz"))
    + optRow(_t("🗣 Din âlimlerini (ulema) Murad'a karşı çevir"), O.ulema, _t("ikna, siyaset, adil şehzade şöhreti, itibar"))
    + optRow(_t("🗣 Yeniçeriyi kışkırt"), O.yeniceri, _t("sohbet becerin, ikna, itibar"))
    + optRow(_t("⚔ Kılıçla karşıla, Anadolu'yu kaldır"), O.savas, _t("kuvvet, cesaret, Ferhad Ağa'nın yemini, Yörük dostluğu"))
    + optRow(_t("🕊 Sokollu'yu ikna et"), O.sokollu, _t("ikna, siyaset, Sokollu'nun gönlü"))
    + optRow(_t("🕊 Annenden yardım iste"), O.valide, _t("ikna, annenle yakınlık"))
    + optRow(_t("⚰ Ölü taklidi yapıp saraydan kurtul"), O.olu, _t("sabır, gözlem, şifahanedeki hekim"))
    + _t`</div><p class="small">Bir yol tutmazsa her şey bitmez: plan açığa çıkar, bostancılar gelir, kaçabilir ya da savaşabilirsin. Bağışlanırsan sarayın içine girersin ve diğer yollar kolaylaşır. Her yolun bir bedeli var: güven, şan, hazine ya da annenin gönlü.</p>`
    + _t`<h4 class="ni-g">Etkenler ve nasıl gelişir</h4><div class="ty-fac">`
    + fac.map(([n, v, how]) => `<div><b>${esc(n)}</b><span class="v">${esc(String(v))}</span><small>${esc(how)}</small></div>`).join("")
    + _t`</div><p class="small">Özelliklerin padişahlığında da işe yarar: kuvvet ve cesaret ordu sevkini, siyaset hazineyi güçlendirir.</p>`;
  modal(_t("Taht yolu"), html, [{ text: _t("Kapat"), main: true }], "", true);
  document.getElementById("modal").classList.add("wide");
}
