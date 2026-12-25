// Paşanın öğüdü (1.67): karışık ekranların başlığında tek cümle ve tek düğme. Düğme, ekrandaki asıl düğmenin aynısıdır.
import { _t } from "./i18n.js";
import { esc } from "./util.js";
import { yuzUrl } from "./simge.js";
import { sound } from "./audio.js";
import { COUNTRIES as WORLD } from "./world.js";
import { monthIdx } from "./realm.js";
import { eyName } from "./eyalet.js";

const q = s => document.querySelector("#m-body " + s);
// düğmenin adı ve bedeli: bedel ya .bd içindedir ya da yazının sonundaki sayıdır
const oku = b => { const k = b.cloneNode(true); let p = ""; k.querySelectorAll(".bd").forEach(x => { p = x.textContent.trim(); x.remove(); }); let t = k.textContent.replace(/[^\p{L}\p{N}\s'’.,-]/gu, "").replace(/\s+/g, " ").trim(); const m = t.match(/\s*(\d[\d.,]*)$/); if (m) { p = p || m[1]; t = t.slice(0, m.index); } return [t, p, parseFloat(p.replace(/\./g, "").replace(",", ".")) || 0]; };
// her öğüt: [koşul, söz, basılacak düğme]. İlk uyan ve düğmesi açık olan söylenir; düğmesiz olan son sözdür.
const AD = { finance: () => _t("Hazine ve devlet idaresi"), halk: () => _t("Halk ve adalet"), ocak: () => _t("Ocak ve ulema"), tech: () => _t("Ordu ve donanma"), rels: () => _t("Dış ilişkiler"), harem: () => _t("Harem ve hanedan"), fleet: () => _t("Tersâne-i Amire"), hassa: () => _t("Hassa Mimarları"), eyalet: () => _t("Eyaletler") };
const O = {
  finance: (g, C, k) => [
    [C.debt > 0 && k.gold > 60, _t("Borç faiz yiyor. Kapatalım."), '[data-fin="repay"]'],
    [C.rusvet >= 25 && C.lastInspect !== monthIdx(g), _t("Rüşvet vergini yiyor. Çarşıyı denetlet."), '[data-fin="inspect"]'],
    [k.gold < 80 && C.pol.saray !== "tasarruf", _t("Kese boşalıyor. Sarayın masrafını kıs."), '[data-pol="saray:tasarruf"]'],
    [k.gold > 400, _t("Kese dolu. Parayı yapıya çevir."), '[data-rw="hassa"]'],
    [1, _t("Hazine yolunda, hünkârım.")]],
  halk: (g, C) => [
    [C.adl.v < 65, _t("Halk seni bekliyor. Davaları dinle."), '[data-rw="mezalim"]'],
    [C.rusvet >= 25, _t("Bazı kadılar para alıyor. Müfettiş yolla."), '[data-rw="teftis"]'],
    [1, _t("Halk adaletinden memnun.")]],
  ocak: (g, C) => [
    [C.ocak.pol !== "tam", _t("Asker maaşını tam ister."), '[data-ock="ulufe:tam"]'],
    [C.ulema.rel < 50, _t("Ulema küskün. Medreselere ihsan et."), '[data-ock="ihsan:x"]'],
    [C.ocak.tufek < 3, _t("Tüfek talimi ocağı güçlendirir."), '[data-ock="tufek:x"]'],
    [C.ulema.rel < 75, _t("Ulemanın gönlünü almak iyi olur."), '[data-ock="ihsan:x"]'],
    [1, _t("Ocak sakin, hünkârım.")]],
  tech: g => [
    [Object.keys(g.c[g.player].wars).length, _t("Savaştayız. Önce toplar."), '[data-tech="top"]'],
    [1, _t("Toplar kale düşürür. Topçuluğu geliştir."), '[data-tech="top"]'], [1, _t("Tüfekli asker her savaşta üstündür."), '[data-tech="tufek"]'],
    [1, _t("Denizde söz sahibi olalım."), '[data-tech="tersane"]'], [1, _t("Leventlerin talimi eksik."), '[data-tech="bahriye"]'], [1, _t("Bu çağın silahları tamam.")]],
  rels: (g, C, k) => { const L = [...document.querySelectorAll('#m-body [data-rwd^="gift:"]:not([disabled])')].map(b => b.dataset.rwd.slice(5)).filter(c => !k.wars.includes(c)), ad = c => (WORLD[c] && WORLD[c].short) || c, dost = L.filter(c => q(`[data-rwd="ally:${c}"]:not([disabled])`) && k.rel[c] >= 5).sort((a, b) => k.rel[b] - k.rel[a])[0], soguk = L.filter(c => k.rel[c] > -60 && k.rel[c] < 0).sort((a, b) => k.rel[a] - k.rel[b])[0];
    return [[k.wars.length, _t("Savaş sürüyor. Yeni düşman edinme.")], [dost, dost && _t`${ad(dost)} dost olabilir. Hediye yolla.`, `[data-rwd="gift:${dost}"]`], [soguk, soguk && _t`${ad(soguk)} bize soğuk. Hediye yolla.`, `[data-rwd="gift:${soguk}"]`], [1, _t("Komşularla aramız iyi.")]]; },
  harem: (g, C) => [
    [C.harem.huzur < 45 && C.harem.masraf === "az", _t("Harem sıkıntıda. Masrafı aç."), '[data-hrm="masraf:olagan"]'],
    [(C.harem.done || {}).z_valide !== monthIdx(g), _t("Valide'n seni özlemiş."), '[data-hrm="ziyaret:valide"]'], [C.harem.huzur < 45, _t("Haremde huzur az. Masrafı artır."), '[data-hrm="masraf:bol"]'], [1, _t("Harem huzurlu.")]],
  fleet: () => [
    [1, _t("Gövdeler yıpranmış. Kalafat gerek."), '[data-arg="kalafat"]'], [1, _t("Kereste azalıyor. Ambarı doldur."), '[data-arg="kereste"]'], [1, _t("Donanma sağlam, hünkârım.")]],
  hassa: (g, C) => [
    [C.pad.work.length > 1, _t("Bütün ustalar işbaşında.")], [1, q('[data-rw="proj"]:not([disabled])') ? _t("Boşta usta var. Bir temel at.") : _t("Yeni yapı için para biriktir."), '[data-hub="hassa:yap"]', _t("Yapılara bak")]],
  eyalet: (g, C) => { const E = C.ey.e, id = Object.keys(E).sort((a, b) => E[b].sk - E[a].sk)[0], now = monthIdx(g);
    return [[id && E[id].sk >= 2, id && _t`${eyName(id)}: en çok şikâyet buradan.`, `[data-eyd="${id}"]`, _t("Aç")], [now - C.ey.seyAt >= 24, _t("Seyahate çık, gerçeği gözünle gör."), '[data-ey="sey:edirne"]'], [1, _t("Eyaletler sakin.")]]; },
};
const KIM = { finance: ["katip"], halk: ["kadi"], ocak: ["ferhad"], tech: ["bali"], rels: ["ulak"], harem: ["bostanci"], fleet: ["hizir"], hassa: ["omer"], eyalet: ["alaybey"] };

export function ogutKoy(g, baslik) {
  const eski = document.getElementById("m-og"); if (eski) eski.remove(); document.getElementById("modal").classList.remove("ogt");
  const id = Object.keys(AD).find(k => AD[k]() === baslik); if (!id || !g || !g.court) return;
  let L; try { L = O[id](g, g.court, g.c[g.player]); } catch (e) { return; }
  const kese = g.c[g.player].gold; let sec = null, dug = null, pahali = false;
  for (const o of L) { if (!o[0]) continue; if (!o[2]) { sec = pahali ? [1, _t("Kese yetmiyor. Biraz altın biriktir.")] : o; break; } const b = q(o[2]); if (!b || b.disabled || b.classList.contains("on") || b.classList.contains("main") && /ulufe|masraf/.test(o[2])) continue; if (oku(b)[2] > kese) { pahali = true; continue; } sec = o; dug = b; break; }
  if (!sec) return;
  const y = KIM[id].map(yuzUrl).find(Boolean), e = document.createElement("div"); e.id = "m-og";
  const [ad0, bd] = dug ? oku(dug) : [], ad = sec[3] || ad0;
  e.innerHTML = `${y ? `<img alt="" src="${y}">` : ""}<q>${esc(sec[1])}</q>${dug ? `<button type="button" class="b s main">${esc(ad)}${bd ? ` <small class="bd">${esc(bd)}</small>` : ""}</button>` : ""}`;
  if (dug) e.querySelector("button").addEventListener("click", ev => { ev.stopPropagation(); if (dug.isConnected && !dug.disabled) { dug.click(); if (dug.dataset.hub) ev.currentTarget.remove(); } else sound("hit"); });
  document.getElementById("m-title").after(e); document.getElementById("modal").classList.add("ogt");
  // yatay telefonda öğüt başlığın yanında durur; başlık uzunsa üstüne binmesin, başlığa yer kalacak kadar daralır
  const yr = document.createRange(); yr.selectNodeContents(document.getElementById("m-title")); const b = yr.getBoundingClientRect(), k = e.getBoundingClientRect(), z = k.width / e.offsetWidth || 1;
  if (k.top < b.bottom - 6 && k.left < b.right + 10) e.style.maxWidth = Math.max(150, Math.floor((k.right - b.right - 12) / z)) + "px";
}
