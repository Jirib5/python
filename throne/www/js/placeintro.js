// Bir yere ilk girişte resmin üstünde kısa bir tanıtım kartı belirir: yerin adı ve bir cümlelik havası.
// Her oyunda her yer için bir kez çıkar, birkaç saniye sonra kaybolur; ardından şehzadenin kendi düşüncesi gelir.
import { _t } from "./i18n.js";
import { PLACES } from "./config.js";
import { S, R, hooks } from "./state.js";
import { sceneEnterHooks } from "./scenes.js";
import { esc } from "./util.js";
import { dusun } from "./huydusun.js";
import { kendiYuz, kendiStil, kendiEtiket } from "./kendi.js";

const LINES = {
  oda: _t("Ceviz dolap, yer yatağı, pencerede Kütahya'nın damları. Sarayda yalnız kalabildiğin tek yer."),
  ders: _t("Rahlelerin üstünde açık kitaplar, köşede mürekkep hokkası. Hocanın sesi taş duvarlarda yankılanır."),
  kutuphane: _t("Raflar tavana kadar yazma kitapla dolu. Burada herkes fısıltıyla konuşur."),
  anne: _t("Yastıklar, sedef kakmalı sandıklar, ince bir gül kokusu. Bu daireye girmeden önce kapıyı çalarsın."),
  hamam: _t("Kubbedeki göz pencerelerden süzülen ışık, mermere vuran su, ağır buhar."),
  bahce: _t("Havuzun başında selviler, tarhlarda lale soğanları. Sarayın bütün odaları bu avluya bakar."),
  baba: _t("Kalın halılar, kandil ışığı, kapıda bekleyen çavuşlar. Burada sesler alçalır."),
  talim: _t("Geniş bir meydan, uzakta hedefler, bir köşede kılıç ve kalkan dizili."),
  mutfak: _t("Duvarlarda soğan dizileri, tezgâhların arasında koşturan çıraklar. Sarayın en gürültülü yeri burası."),
  ahir: _t("Yemliklerin başında kişneyen atlar, bir köşede nal çakan bir usta."),
  sifahane: _t("Hekimin masasında açık bir tıp kitabı durur. Hastaların başında alçak sesle dua edilir."),
  avlu: _t("Taş döşeli geniş avlu. Ana kapıdan girip çıkanlar, tezgâhını kuran tüccar, nöbet tutan muhafızlar."),
  sehir_carsi: _t("Attarın baharatı, fırının sıcak ekmeği, çinicinin firuzesi, bağıran dellallar. Sarayın duvarlarının ardında başka bir dünya."),
  sehir_cami: _t("Serin bir avlu, şadırvanın şırıltısı, kubbenin üstünde güvercinler."),
  sehir_han: _t("Develer çöküp yüklerini indiriyor. Kervancıların dilinde uzak şehirlerin adları."),
};

const seen = () => (S.w.introSeen ||= {}), dusSeen = () => (S.w.dusunSeen ||= {});

// küçük ekranda bildirim kartın üstüne binerse kart, bildirim gidene kadar bekler
const ortulu = el => { const r = el.getBoundingClientRect(); return [...document.querySelectorAll("#toasts .toast")].some(t => { const q = t.getBoundingClientRect(); return q.height > 0 && q.bottom > r.top + 6 && q.top < r.bottom - 6 && q.right > r.left && q.left < r.right; }); };
// key: yer kimliği. Kartta önce yerin havası, sonra şehzadenin aklından geçen (huydusun.js) okunur. Düşünce okunmadan iş başlarsa bir sonraki gelişte çıkar.
export function placeIntro(key) {
  if (!S) return;
  const art = document.querySelector("#scene .art"); if (!art) return;
  const dus = dusSeen()[key] ? "" : dusun(key), ilk = !!LINES[key] && !seen()[key]; if (!ilk && !dus) return;
  art.querySelectorAll(".pintro").forEach(e => e.remove());
  const el = document.createElement("div"); el.setAttribute("role", "status");
  const dusunce = () => { el.className = "pintro dus" + (R.scene && R.scene.speaker ? " ust" : ""); el.innerHTML = `<div class="pi-d"${kendiStil()}><img alt="" src="${kendiYuz()}"><div>${kendiEtiket()}<p>“${esc(dus)}”</p></div></div>`; };
  if (ilk) { el.className = "pintro"; el.innerHTML = `<p>${esc(LINES[key])}</p>`; } else dusunce();
  const ust = () => el.classList.toggle("ust", !!(R.scene && R.scene.speaker));   // karşında biri varsa kart üstte durur
  ust(); art.appendChild(el);
  let sira = ilk ? 0 : 1, ms = 0;
  const off = () => { clearInterval(iv); el.classList.add("out"); setTimeout(() => el.remove(), 700); };
  // bir iş başlayınca ya da karşına biri çıkınca (adının üstüne binmesin) kart çekilir; pencere, rehber ya da "bunu hatırlayacak" işareti varken süresi işlemez
  const kim = R.scene && R.scene.speaker;
  const iv = setInterval(() => {
    const sc = R.scene; if (!el.isConnected) return clearInterval(iv);
    if (!sc || sc.anim || sc.busy || sc.speaker && sc.speaker !== kim || document.querySelector("#story.dlg-play")) return off();
    if (hooks.mesgul && hooks.mesgul() || document.querySelector(".iz") || ortulu(el)) return;
    ms += 200;
    if (ms >= 1400) (sira ? dusSeen() : seen())[key] = 1;
    if (sira ? ms < 6000 : ms < (dus ? 4800 : 6500)) return;
    if (sira || !dus) return off();
    sira = 1; ms = -300; el.classList.add("gec"); setTimeout(() => el.isConnected && dusunce(), 260);
  }, 200);
}

sceneEnterHooks.push(id => {
  document.querySelectorAll("#scene .pintro").forEach(e => e.remove());   // önceki yerin kartı yeni yerde kalmasın
  if (PLACES[id] && R.scene) placeIntro(id);
});
