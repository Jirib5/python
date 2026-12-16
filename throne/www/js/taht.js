// Taht yolu: oyuncu padişah olmanın yollarını, o gecenin seçeneklerini ve
// her etkenin bugünkü değerini görür. Şanslar court.js'teki successionOdds ile aynıdır.
import { S } from "./state.js";
import { esc } from "./util.js";
import { modal } from "./ui.js";
import { successionOdds } from "./court.js";

const avg = id => { const r = S.w.rels[id] || {}; return Math.round(((r.sevgi || 0) + (r.guven || 0)) / 2); };
const cnt = k => (S.w.counters || {})[k] || 0;
export const ADALET_NEED = 4;   // arzuhal meclisinde bu kadar adil hüküm "adil şehzade" şöhreti getirir

// Şehzade kaydından taht kavgasına geçen değerler (main.js reign de bunu kullanır)
export function throneRels() {
  const o = Object.fromEntries(["ferhad", "murad", "anne", "baba"].map(id => [id, avg(id)]));
  // Ablan İsmihan, Sokollu Paşa'nın eşi: onunla yakınlığın Paşa'ya da yansır
  o.sokollu = Math.round(avg("sokollu") + Math.max(0, avg("ismihan") - 60) * 0.8);
  o.itibar = Math.round(S.w.itibar ?? 10);
  o.yemin = cnt("ferhad_yemin") ? 1 : 0;
  o.casus = cnt("casus_cift") ? 1 : 0;
  o.yol = cnt("yol_kanun") ? "kanun" : cnt("yol_merhamet") ? "merhamet" : cnt("yol_sukut") ? "sukut" : "";
  o.yoruk = cnt("yoruk_dost") ? 1 : 0;
  o.adalet = cnt("adalet") >= ADALET_NEED ? 1 : 0;
  return o;
}

const TR = { binicilik: "Binicilik", siyasi: "Siyaset", sosyal: "Sosyal", cesaret: "Cesaret" };
const word = c => c >= 0.7 ? "güçlü" : c >= 0.5 ? "iyi" : c >= 0.35 ? "orta" : "zayıf";
function optRow(name, o, what) {
  const T = S.p.traits, need = o.need, have = need ? Math.floor(T[need[0]] || 0) : 0, ok = !need || have >= need[1];
  const pc = Math.round(o.chance * 100);
  return `<div class="ty-opt${ok ? "" : " lock"}"><div class="ty-h"><b>${esc(name)}</b>`
    + (need ? `<span class="ty-need ${ok ? "ok" : "no"}">${ok ? "✓" : "✗"} ${TR[need[0]]} ${have}/${need[1]}</span>` : "")
    + `</div><div class="ty-bar" role="img" aria-label="Şans yüzde ${pc}"><i style="width:${pc}%"></i></div>`
    + `<small>${ok ? "Şu an şansın: %" + pc + " (" + word(o.chance) + ")" : "Bu yol kapalı: " + TR[need[0]] + " " + need[1] + " olmalı"} · ${esc(what)}</small></div>`;
}

export function showThrone() {
  const T = S.p.traits, R = throneRels(), O = successionOdds(T, R), t = id => Math.floor(T[id] || 0);
  const chap = S.w.chapter || 1, ready = !!cnt("bolum_bitti_3");
  const yolName = { kanun: "\"Kanun neyse o\"", merhamet: "\"Merhamet ederim\"", sukut: "\"Susarım\"" }[R.yol];
  const fac = [
    ["Binicilik", t("binicilik"), "Ahırda at sür, at yarışlarına katıl."],
    ["Dayanıklılık", t("dayaniklilik"), "Talim, uzun binişler, okçuluk."],
    ["Siyaset", t("siyasi"), "Tarih dersi, divanı dinlemek, selamlıktaki arzuhal meclisi, büyük olaylardaki kararların."],
    ["Sosyal", t("sosyal"), "Sohbetler, sevilen hediyeler, sofrada konuşmak."],
    ["Gözlem", t("gozlem"), "Bahçeyi keşfet, avludan izle, ipuçlarını topla."],
    ["Kuvvet · Cesaret", t("kuvvet") + " · " + t("cesaret"), "Ferhad Ağa'yla talim, ⚔ işaretli cesur seçimler."],
    ["İtibar", R.itibar, "At yarışları, cesur ve adil kararlar."],
    ["Sokollu'nun gönlü", R.sokollu, "Ablan İsmihan, Paşa'nın eşi: ona mektup yaz."],
    ["Annenle yakınlık", R.anne, "Onunla konuş, sevdiği hediyeleri ver."],
    ["Murad'la yakınlık", R.murad, "Manisa'ya, ağabeyine mektup yaz. Teslim olursan işe yarar."],
    ["Ferhad Ağa'nın yemini", R.yemin ? "var ✓" : "yok", "Ferhad Ağa'nın hikâyesini sonuna götür: Kütahya sipahisi arkanda olur."],
    ["Manisa'daki kulak", R.casus ? "senin adamın ✓" : "yok", "Saraydaki casusu bul ve kendi adamın yap: Murad'ın haberini önce sen alırsın."],
    ["Hocanın son sorusu", yolName || "henüz sorulmadı", "Üçüncü bölümde hocan sorar. Cevabın zehir ya da merhamet yolunu etkiler."],
    ["Yörük dostluğu", R.yoruk ? "var ✓" : "yok", "Avluya gelen Yörük beyini ağırla: yol boyu taze at, dağda atlı."],
    ["Adil şehzade şöhreti", R.adalet ? "var ✓" : Math.min(cnt("adalet"), ADALET_NEED) + "/" + ADALET_NEED + " adil hüküm", "Selamlıktaki arzuhal meclisinde hakkı gözeten kararlar ver."],
  ];
  const html = `<p>Padişah olmanın iki yolu var:</p>`
    + `<div class="ty-ways"><div><b>1 · Cihan Hâkimiyeti</b><span>Ana menüden doğrudan padişah olarak başlarsın (Eylül 1566). Hikâye yok, devlet senin.</span></div>`
    + `<div><b>2 · Şehzade yolu</b><span>Kütahya'da büyü. Üçüncü bölümü bitirince Bugün sekmesinde "Yıllar geçsin" kartı açılır. 1574 kışında baban ölür; tahtı İstanbul'a ilk varan alır. Murad tahta çıkarsa kardeşlerini yaşatmaz.</span></div></div>`
    + `<p class="ty-now">${ready ? "✓ Hazırsın: Bugün sekmesindeki \"Yıllar geçsin\" kartından tahta çıkabilirsin." : "Şu an " + chap + ". bölümdesin. Tahta çıkmak için 3. bölümü bitirmelisin. Kalan günlerde aşağıdakileri geliştir."}</p>`
    + `<h4 class="ni-g">O gece önüne çıkacak yollar</h4><div class="ty-opts">`
    + optRow("⚔ At sür, Murad'dan önce İstanbul'a var", O.at, "binicilik, dayanıklılık, itibar, kulak, yemin, Yörük atları")
    + optRow("Sokollu'ya, eniştene mektup yaz", O.mektup, "siyaset, Sokollu'nun gönlü, itibar, kulak, adalet şöhreti")
    + optRow("Yeniçeri ağalarına bahşiş vaat et", O.bahsis, "sosyal, siyaset, itibar, adalet şöhreti")
    + `</div><p class="small">İlk yol tutmazsa Murad tahta çıkar ve ikinci bir şansın olur: saray içinden suikast (şimdi %${Math.round(O.zehir.chance * 100)}), Kütahya'da ayaklanma (cesaret 30 gerekir; şimdi %${Math.round(O.isyan.chance * 100)}), merhamet dilemek (%${Math.round(O.teslim.chance * 100)}) ya da Safevî sarayına kaçmak.</p>`
    + `<h4 class="ni-g">Etkenler ve nasıl gelişir</h4><div class="ty-fac">`
    + fac.map(([n, v, how]) => `<div><b>${esc(n)}</b><span class="v">${esc(String(v))}</span><small>${esc(how)}</small></div>`).join("")
    + `</div><p class="small">Özelliklerin padişahlığında da işe yarar: kuvvet ve cesaret ordu sevkini, siyaset hazineyi güçlendirir.</p>`;
  modal("Taht yolu", html, [{ text: "Kapat", main: true }], "", true);
  document.getElementById("modal").classList.add("wide");
}
