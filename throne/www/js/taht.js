// Taht yolu: oyuncu padişah olmanın yollarını, o gecenin seçeneklerini ve
// her etkenin bugünkü değerini görür. Hazırlık court.js'teki yolHazirlik ile aynıdır.
import { _t, isEN, yuzde } from "./i18n.js";
import { S, hooks } from "./state.js";
import { esc } from "./util.js";
import { sound } from "./audio.js";
import { modal } from "./ui.js";
import { kapiKur, KAPILAR, KAPI_SIM } from "./dortkapi.js";
import { simgeSvg } from "./simge.js";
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

// Bugün sayfasındaki kart: dört küçük kapı; dokununca pencere o yolla açılır
export function tahtKart() {
  const O = yolHazirlik(S.p.traits, throneRels(), kavgaUyum()), sec = S.w.counters.taht_yol;
  return `<div class="dkk">` + KAPILAR.map(id => { const pc = Math.round(O[id] * 100), ac = Math.min(1, O[id] / TAHT_HAZIR), ad = YOLLAR[id].ad();
    return `<button type="button" class="dkk-k${sec === id ? " on" : ""}${ac >= 1 ? " ac" : ""}" data-act="taht" data-arg="${id}" style="--a:${ac.toFixed(2)}" aria-label="${esc(ad)}, ${esc(yuzde(pc))}">${simgeSvg(KAPI_SIM[id])}<i aria-hidden="true"><u></u><u></u></i><b>${esc(ad)}</b><small>${esc(yuzde(pc))}</small></button>`; }).join("") + `</div>`;
}
hooks.tahtKart = tahtKart;
export function showThrone(ilk) {
  const T = S.p.traits, R = throneRels(), O = yolHazirlik(T, R, kavgaUyum()), sec = S.w.counters.taht_yol, t = id => Math.floor(T[id] || 0);
  const yolName = { kanun: _t("\"Kanun neyse o\""), merhamet: _t("\"Merhamet ederim\""), sukut: _t("\"Susarım\"") }[R.yol];
  const fac = [
    [_t("Sabır"), t("sabir"), _t("Satranç oyna, kitap oku, uzun işi yarıda bırakma.")],
    [_t("Binicilik"), t("binicilik"), _t("Ahırda at sür, at yarışlarına katıl.")],
    [_t("Dayanıklılık"), t("dayaniklilik"), _t("Talim, uzun binişler, okçuluk.")],
    [_t("Siyaset"), t("siyasi"), _t("Tarih dersi, divanı dinlemek, selamlıktaki arzuhal meclisi, büyük olaylardaki kararların.")],
    [_t("Sohbet becerin"), t("sosyal"), _t("İnsanlarla iyi konuşma ve geçinme. Sohbetler, sevilen hediyeler, sofrada konuşmak geliştirir.")],
    [_t("Gözlem"), t("gozlem"), _t("Bahçeyi keşfet, avludan izle, ipuçlarını topla.")],
    [_t("Kuvvet · Cesaret"), t("kuvvet") + " · " + t("cesaret"), _t("Ferhad Ağa'yla talim, ⚔ işaretli cesur seçimler.")],
    [_t("İtibar"), R.itibar, _t("At yarışları, cesur ve adil kararlar.")],
    [_t("Sokollu'nun gönlü"), R.sokollu, _t("Selamlıkta kâtiple ona hediye, sancak hesabı ya da açık bir söz yolla. Odandan ona ölçülü mektuplar da yazabilirsin; yakınlaştıkça yazacak konun artar.")],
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
  // Her yolun kendi etkenleri (yolHazirlik ile aynı); en eksik olan öne çıkar, dokununca nasıl artacağı yazar
  const F = n => fac.find(f => f[0] === n), ET = {
    yeniceri: [_t("Kuvvet · Cesaret"), _t("Sohbet becerin"), _t("İtibar"), _t("Ferhad Ağa'nın yemini"), _t("Yörük dostluğu"), _t("Deli Hüsrev")],
    sokollu: [_t("İkna"), _t("Siyaset"), _t("Sokollu'nun gönlü"), _t("Annenle yakınlık"), _t("Adil şehzade şöhreti")],
    sadakat: [_t("Murad'la yakınlık"), _t("Sabır"), _t("Annenle yakınlık"), _t("Ağabeyine verdiğin söz"), _t("Hocanın son sorusu")],
    zehir: [_t("Siyaset"), _t("Gözlem"), _t("Murad'ın sarayındaki casusun"), _t("Mahzendeki kaçış yolu"), _t("Şehirdeki muhbirin")],
  };
  const eksik = v => { const x = String(v); return x === _t("yok") ? 25 : /✓/.test(x) || !/^\d/.test(x) ? 999 : /\//.test(x) ? 20 : parseInt(x, 10); };
  const st = { H: O, yol: sec, sec: KAPILAR.includes(ilk) ? ilk : sec || KAPILAR.reduce((a, b) => O[b] > O[a] ? b : a), et: null };
  const deger = v => { const x = String(v), n = parseInt(x, 10); return x === _t("yok") || x === _t("henüz sorulmadı") ? `<em class="tk-o"></em>` : /✓/.test(x) ? `<em class="tk-o on">✓</em>` : /^\d+( · \d+)?$/.test(x) ? `<i style="--k:${Math.min(100, n)}%"></i><em>${esc(x)}</em>` : `<em>${esc((/^\d+\/\d+/.exec(x) || [x])[0])}</em>`; };
  let e = null;
  const panel = () => {
    const id = st.sec, L = ET[id].map(F).sort((a, b) => eksik(a[1]) - eksik(b[1])), pc = Math.round(O[id] * 100), ok = O[id] >= TAHT_HAZIR; e = F(st.et) && ET[id].includes(st.et) ? F(st.et) : L[0];
    return `<div class="tk-b">${simgeSvg(KAPI_SIM[id])}<div><b>${esc(YOLLAR[id].ad())}${sec === id ? " ✓" : ""}</b><small>${esc(YOLLAR[id].alt())}</small></div></div>`
      + `<div class="tk-c${ok ? " ok" : ""}" role="img" aria-label="${esc(_t`Hazırlık yüzde ${pc}`)}"><i style="width:${pc}%"></i><u style="left:${Math.round(TAHT_HAZIR * 100)}%"></u></div><small class="tk-s">${ok ? esc(_t("Kapı açık: bedelsiz geçersin.")) : esc(_t("Çizgiye varınca kapı sonuna kadar açılır."))}</small>`
      + `<div class="tk-l">${L.map(f => `<button type="button" data-tk="${esc(f[0])}" class="${f === e ? "on" : ""}" aria-pressed="${f === e}"><b>${esc(f[0])}</b>${deger(f[1])}</button>`).join("")}</div>`;
  };
  const html = `<div class="tk"><div class="tk-r"><canvas id="tk-cv"></canvas><p class="tk-n" aria-live="polite"></p></div><div class="tk-p"></div></div>`
    + `<p class="ty-now">${sec ? _t("Yolunu seçtin. İpuçlarını birleştirdiğin gece yıllar akar ve taht gelir.") : _t("İpuçlarını topladıkça Murad'la taht kavgası büyür. Yolunu üçüncü karşılaşmada seçersin.")}</p>`
    + `<details class="tk-h"><summary>${esc(_t("Seni tahta taşıyanlar"))}</summary><div class="ty-l">` + fac.map(([n, v, how]) => `<details><summary><b>${esc(n)}</b><span class="v">${esc(String(v))}</span></summary><small>${esc(how)}</small></details>`).join("") + `</div></details>`;
  modal(_t("Taht yolu"), html, [{ text: _t("Kapat"), main: true }], "", true);
  document.getElementById("modal").classList.add("wide");
  const p = document.querySelector("#modal .tk-p"), yaz = () => { p.innerHTML = panel(); p.parentNode.querySelector(".tk-n").textContent = e[0] + ": " + e[2]; };
  yaz(); kapiKur(document.getElementById("tk-cv"), Object.assign(st, { secildi: () => { st.et = null; yaz(); } }));
  p.addEventListener("click", v => { const b = v.target.closest("[data-tk]"); if (b) { st.et = b.dataset.tk; sound("tik"); yaz(); } });
}
