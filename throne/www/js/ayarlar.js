// ayarlar.js (2.72): ayarlar penceresi. Solda (dik telefonda üstte) resimli bölümler, yanında o bölümün seçenekleri; her seçeneğin resmi ayarresim.js'te.
// Düğmelerin işi main.js'tedir (data-set); burada yalnız görünüş ve hangi bölümün açık olduğu durur.
import { _t, isEN } from "./i18n.js";
import { settings } from "./audio.js";
import { modal } from "./ui.js";
import { LANGS, lang } from "./lang.js";
import { resimleriBoya } from "./ayarresim.js";
import { ucVar, ucIstek } from "./ucyukle.js";

const D = { sek: "ses", o: null }, $ = id => document.getElementById(id);
const acikMi = () => !$("modal").hidden && $("modal").classList.contains("setm");
const resim = (ad, ek = "") => `<canvas class="ayr-r" data-ayr="${ad}"${ek} aria-hidden="true"></canvas>`;
const yaz = (ad, alt) => `<span class="ayr-y"><b>${ad}</b>${alt ? `<small>${alt}</small>` : ""}</span>`;
// aç kapa · iş · yan yana iki seçenek
const anahtar = (id, ad, alt, on, kapali) => `<button type="button" class="ayr-s" data-set="${id}" role="switch" aria-checked="${on}"${kapali ? " disabled" : ""}>${resim(id === "sound" ? "ses" : id)}${yaz(ad, alt)}<i class="st-sw${on ? " on" : ""}" aria-hidden="true"></i></button>`;
const is = (id, ad, alt, cls = "") => `<button type="button" class="ayr-s ${cls}" data-set="${id}">${resim(id)}${yaz(ad, alt)}</button>`;
const kart = (set, on, ic, ad) => `<button type="button" class="ayr-k${on ? " on" : ""}" data-set="${set}" aria-pressed="${on}">${ic}<b>${ad}</b></button>`;
const grup = (ad, ic, cls = "") => `<section class="ayr-g ${cls}"><h4>${ad}</h4>${ic}</section>`;

const SEK = {
  ses: () => [_t("Ses"), "ses"], dil: () => [_t("Dil ve yazı"), "dil"], oyun: () => [_t("Oyun"), "oyun"], odul: () => [_t("Ödüller"), "odul"],
};
const IC = {
  ses(o) {
    const on = !!settings.sound, n = settings.duzey || 5;
    return anahtar("sound", _t("Ses"), o.ios ? _t("Ses gelmiyorsa telefonun sessiz düğmesini kapat") : _t("Bütün sesleri açar, kapatır"), on)
      + `<div class="ayr-s ayr-d${on ? "" : " sus"}">${resim("duzey")}<span class="ayr-y"><b>${_t("Ses yüksekliği")}</b><span class="ayr-cub" role="group" aria-label="${_t("Ses yüksekliği")}">${[1, 2, 3, 4, 5].map(i => `<button type="button" data-set="duzey:${i}" class="${i <= n ? "on" : ""}" aria-pressed="${i === n}" aria-label="${i} / 5"${on ? "" : " disabled"}><i style="--n:${i}"></i></button>`).join("")}</span></span></div>`
      + anahtar("ortam", _t("Arka plan sesleri"), _t("Kuş, rüzgâr, çeşme, çarşı kalabalığı"), on && settings.ortam !== false, !on)
      + anahtar("muzik", _t("Müzik"), _t("Ut, kanun ve ney ezgileri"), on && settings.muzik !== false, !on)
      + (o.titrer ? anahtar("titresim", _t("Titreşim"), _t("Şah çekilince telefon titrer"), settings.titresim !== false) : "");
  },
  dil() {
    const b = !!settings.bigText, aa = k => `<i class="ayr-aa${k ? " iri" : ""}" aria-hidden="true">Aa</i>`;
    return grup(isEN ? "Language · Dil" : "Dil · Language", `<div class="ayr-iki">${kart("lang:tr", !isEN, resim("tr"), "Türkçe")}${kart("lang:en", isEN, resim("en"), "English")}</div>`)
      + grup(_t("Yazı boyutu"), `<div class="ayr-iki">${kart("text:n", !b, aa(0), _t("Normal"))}${kart("text:b", b, aa(1), _t("Büyük"))}</div>`)
      + grup(_t("Mektup dili"), `<div class="ayr-mek">${resim("mektup", ` data-dil="${lang()}"`)}<label><small>${_t("Kalemin yazdığı mektuplar bu dilde ve alfabede görünür")}</small><select id="st-mlang" class="st-sel">${LANGS.map(([c, n, t]) => `<option value="${c}"${c === lang() ? " selected" : ""}>${n === t ? n : n + " · " + t}</option>`).join("")}</select></label></div>`, "tam");
  },
  oyun(o) {
    const uc = anahtar("uc", _t("3B sahneler"), ucVar() ? _t("Savaşlar, şantiyeler ve şehirler üç boyutlu görünür") : _t("Bu cihaz 3B çizemiyor"), ucIstek() && ucVar(), !ucVar());
    return uc + (o.saltanat ? "" : anahtar("kisa", _t("Kısa saltanat"), _t("Padişahlık iki cevaplı kararlarla ilerler"), settings.kisa === true))
      + (o.sehzade ? anahtar("guide", _t("Başlangıç görevleri"), _t("İlk günlerde birer birer verilen görevler"), settings.guide !== false) : "")
      + is("kelime", _t("Eski kelimeler"), _t("Oyunda geçen Osmanlı sözlerinin anlamı"))
      + (o.sehzade ? is("ogretici", _t("Ekran rehberi"), _t("Düğmeleri tek tek yeniden gösterir")) + is("preview", _t("Oyun özeti"), _t("Oyunun kısa tanıtımını yeniden gösterir")) + is("olcum", _t("Oyun izi"), _t("Ne kadar oynadığını gösterir"))
        + is("save", _t("Şimdi kaydet"), _t("Oyun kendini de kaydeder")) + is("title", _t("Ana ekran"), _t("Giriş ekranına döner")) + is("new", _t("Yeni oyun"), _t("Baştan başlar, önce sana sorar"), "ayr-kir")
        + (o.dev ? is("speed", _t("Saat hızı (geliştirici): ×") + o.hiz, "") : "") : "");
  },
  odul(o) {
    return `<button type="button" class="ayr-s ayr-p${o.prem ? " on" : ""}" data-set="premium">${resim("premium")}<span class="ayr-y"><b>Empeira Premium</b><small>${o.prem ? _t("Açık · desteğin için teşekkürler") : _t("3×·5× hız, reklamsız ödüller, tek seferlik")}</small></span><em>${o.prem ? "✓" : _t("İncele")}</em></button>`
      + is("nisan", _t("Nişanlar"), _t("Kazandığın nişanlar")) + (o.sehzade || o.saltanat ? is("ihsan", _t("Günlük ihsan"), _t("Her gün küçük bir hediye")) : "");
  },
};
const govde = () => `<div class="ayr"><div class="ayr-sek" role="tablist">${Object.keys(SEK).map(k => { const [ad, r] = SEK[k](), on = k === D.sek; return `<button type="button" role="tab" data-ay="${k}" aria-selected="${on}" class="${on ? "on" : ""}">${resim(r)}<span>${ad}</span></button>`; }).join("")}</div>`
  + `<div class="ayr-ic ayr-${D.sek}" role="tabpanel" aria-label="${SEK[D.sek]()[0]}">${IC[D.sek](D.o)}</div><p class="ayr-not">${_t("Oyun kendini bu cihaza kaydeder.")} · Empeira ${D.o.surum}</p></div>`;
const boya = () => resimleriBoya($("m-body"));

// o: { sehzade, saltanat, prem, surum, titrer, ios, dev, hiz } · açıksa yalnız içi yenilenir, pencere kıpırdamaz
export function ayarlarAc(o) {
  D.o = o; const acik = acikMi(), h = govde();
  if (acik) { const a = document.activeElement, s = a && a.dataset && (a.dataset.set || a.dataset.ay); $("m-body").innerHTML = h; const y = s && $("m-body").querySelector(`[data-set="${s}"],[data-ay="${s}"]`); if (y) y.focus({ preventScroll: true }); }
  else { D.sek = "ses"; modal(_t("Ayarlar"), h, [{ text: _t("Kapat"), small: true, main: true }], "", true); $("modal").classList.add("setm"); }
  boya(); if (document.fonts && document.fonts.ready && !D.yazi) document.fonts.ready.then(() => { D.yazi = 1; if (acikMi()) { for (const c of $("m-body").querySelectorAll("canvas")) c.dataset.an = ""; boya(); } });
}
document.addEventListener("click", e => { const b = e.target.closest("[data-ay]"); if (!b || b.dataset.ay === D.sek) return; D.sek = b.dataset.ay; ayarlarAc(D.o); const x = $("modal").querySelector(".box"); if (x) x.scrollTop = 0; });
document.addEventListener("change", e => { if (e.target.id !== "st-mlang") return; const c = $("m-body").querySelector("canvas[data-dil]"); if (c) { c.dataset.dil = e.target.value; boya(); } });
let cev = 0; window.addEventListener("resize", () => { clearTimeout(cev); cev = setTimeout(() => { if (acikMi()) boya(); }, 120); });
