// Taht yolu: oyuncu padişah olmanın yollarını, o gecenin seçeneklerini ve
// her etkenin bugünkü değerini görür. Hazırlık court.js'teki yolHazirlik ile aynıdır.
import { _t, isEN } from "./i18n.js";
import { S, dayIndex } from "./state.js";
import { esc } from "./util.js";
import { modal } from "./ui.js";
import { yolHazirlik, TAHT_HAZIR } from "./court.js";
import { YOLLAR, kavgaUyum } from "./gerilim.js";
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
  o.kardes = cnt("kardes_sozu") ? 1 : 0;   // sofrada ağabeyinin yanında duracağını söyledin
  o.kardesSoz = S.w.kardesSoz || (o.kardes ? "yan" : "");   // hangi sözle: "yan" ya da kendi cevabının adı (huycevap.js gelecek_…)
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

function optRow(id, c, what, sec) {
  const pc = Math.round(c * 100), ok = c >= TAHT_HAZIR;
  return `<div class="ty-opt"><div class="ty-h"><b>${esc(YOLLAR[id].ad())}${sec ? " ✓" : ""}</b></div><div class="ty-bar" role="img" aria-label="${esc(_t`Hazırlık yüzde ${pc}`)}"><i style="width:${pc}%"></i></div>`
    + `<small>${_t`Hazırlık %${pc}`} · ${ok ? _t("bedelsiz geçersin") : _t`%${Math.round(TAHT_HAZIR * 100)} olunca bedelsiz`} · ${esc(what)}</small></div>`;
}

export function showThrone() {
  const T = S.p.traits, R = throneRels(), O = yolHazirlik(T, R, kavgaUyum()), sec = S.w.counters.taht_yol, t = id => Math.floor(T[id] || 0);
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
    [_t("Murad'la yakınlık"), R.murad, _t("Manisa'ya, ağabeyine mektup yaz. Kan dökmeden geçmene yarar.")],
    [_t("Ağabeyine verdiğin söz"), R.kardes ? _t("var ✓") : _t("yok"), _t("Sofrada geleceğini sorduklarında \"Ağabeyimin yanında\" de: Murad bunu duyar.")],
    [_t("Ferhad Ağa'nın yemini"), R.yemin ? _t("var ✓") : _t("yok"), _t("Ferhad Ağa'nın hikâyesini sonuna götür: Kütahya sipahisi arkanda olur.")],
    [_t("Deli Hüsrev"), R.husrev ? _t("yanında ✓") : _t("yok"), _t("Ferhad Ağa'nın ricasını babana arz et: Zigetvar'dan kurtulan gazi kılıcını sana adar.")],
    [_t("Murad'ın sarayındaki casusun"), R.casus ? _t("var ✓") : _t("yok"), _t("Kütahya sarayındaki Manisa casusunu bul ve kendi adamın yap: Murad'ın haberlerini önce sen alırsın.")],
    [_t("Hocanın son sorusu"), yolName || _t("henüz sorulmadı"), _t("Hocan sorar. Cevabın zehir ya da merhamet yolunu etkiler.")],
    [_t("Yörük dostluğu"), R.yoruk ? _t("var ✓") : _t("yok"), _t("Avluya gelen Yörük beyini ağırla. Kılıç yolunda Yörükler sana atlı asker verir.")],
    [_t("Adil şehzade şöhreti"), R.adalet ? _t("var ✓") : Math.min(cnt("adalet"), ADALET_NEED) + "/" + ADALET_NEED + _t(" adil hüküm"), _t("Selamlıktaki arzuhal meclisinde hakkı gözeten kararlar ver.")],
    [_t("Mahzendeki kaçış yolu"), R.kacis ? _t("biliyorsun ✓") : _t("yok"), _t("Sarayın altında bir yerde surların dışına çıkan bir yol olduğu söylenir.")],
    [_t("Şehirdeki muhbirin"), R.muhbir ? _t("var ✓") : _t("yok"), _t("Şehirde her haberi duyan bir muhbirle gizlice buluş, güvenini kazan.")],
    [_t("Bitirdiğin kitaplar"), String(R.kitap.length), _t("Şehname, Siyer, Siyasetname, Hümayunname gibi kitaplar bitince bazı yollara hazırlar. Kütüphanede kitabın üstünde yazar.")],
  ];
  // Her gün en eksik üç etken öne çıkar; bütün açıklamalar bir anda dökülmez, adına dokununca açılır
  const eksik = v => { const x = String(v); return x === _t("yok") ? 25 : /✓/.test(x) || !/^\d/.test(x) ? 999 : /\//.test(x) ? 20 : parseInt(x, 10); };
  const sira = fac.filter(f => eksik(f[1]) < 60).sort((x, y) => eksik(x[1]) - eksik(y[1])), gun = Math.max(0, dayIndex());
  const oneri = sira.length > 3 ? [0, 1, 2].map(i => sira[(gun * 3 + i) % sira.length]) : sira;
  const html = `<p class="ty-now">${sec ? _t("Yolunu seçtin. İpuçlarını birleştirdiğin gece yıllar akar ve taht gelir.") : _t("İpuçlarını topladıkça Murad'la taht kavgası büyür. Yolunu üçüncü karşılaşmada seçersin.")}</p><div class="ty-opts">`
    + optRow("yeniceri", O.yeniceri, _t("cesaret, kuvvet, itibar, Ferhad Ağa'nın yemini"), sec === "yeniceri")
    + optRow("sokollu", O.sokollu, _t("ikna, siyaset, Sokollu'nun gönlü"), sec === "sokollu")
    + optRow("sadakat", O.sadakat, _t("Murad'la yakınlık, sabır, ağabeyine verdiğin söz"), sec === "sadakat")
    + optRow("zehir", O.zehir, _t("gözlem, siyaset, Murad'ın sarayındaki casusun"), sec === "zehir") + `</div>`
    + `<h4 class="ni-g">${esc(_t("Şimdi ne yapsan iyi olur?"))}</h4><div class="ty-fac">${oneri.map(([n, v, how]) => `<div><b>${esc(n)}</b><span class="v">${esc(String(v))}</span><small>${esc(how)}</small></div>`).join("")}</div>`
    + `<h4 class="ni-g">${esc(_t("Seni tahta taşıyanlar"))}</h4><div class="ty-l">` + fac.map(([n, v, how]) => `<details><summary><b>${esc(n)}</b><span class="v">${esc(String(v))}</span></summary><small>${esc(how)}</small></details>`).join("") + `</div>`;
  modal(_t("Taht yolu"), html, [{ text: _t("Kapat"), main: true }], "", true);
  document.getElementById("modal").classList.add("wide");
}
