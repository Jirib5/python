// Bir yere ilk girişte resmin üstünde kısa bir tanıtım kartı belirir: yerin adı ve bir cümlelik havası.
// Her oyunda her yer için bir kez çıkar; dokununca ya da birkaç saniye sonra kaybolur.
import { _t } from "./i18n.js";
import { PLACES } from "./config.js";
import { S, R } from "./state.js";
import { sceneEnterHooks } from "./scenes.js";
import { esc } from "./util.js";

const LINES = {
  oda: _t("Ceviz dolap, yer yatağı, pencerede Kütahya'nın damları. Sarayda yalnız kalabildiğin tek yer."),
  ders: _t("Rahlelerin üstünde açık kitaplar, köşede mürekkep hokkası. Hocanın sesi taş duvarlarda yankılanır."),
  kutuphane: _t("Raflar tavana kadar yazma kitapla dolu. Burada herkes fısıltıyla konuşur."),
  anne: _t("Yastıklar, sedef kakmalı sandıklar, ince bir gül kokusu. Bu daireye girmeden önce kapıyı çalarsın."),
  hamam: _t("Kubbedeki göz pencerelerden süzülen ışık, mermere vuran su, ağır buhar."),
  bahce: _t("Havuzun başında selviler, tarhlarda lale soğanları. Sarayın bütün odaları bu avluya bakar."),
  baba: _t("Kalın halılar, duvarda asılı kılıçlar, kapıda bekleyen çavuşlar. Burada sesler alçalır."),
  talim: _t("Toz kalkan bir meydan, uzakta hedefler, bir köşede kılıç ve kalkan dizili."),
  mutfak: _t("Duvarlarda soğan dizileri, tezgâhların arasında koşturan çıraklar. Sarayın en gürültülü yeri burası."),
  ahir: _t("Yemliklerin başında kişneyen atlar, bir köşede nal çakan bir usta."),
  sifahane: _t("Hekimin masasında açık bir tıp kitabı durur. Hastaların başında alçak sesle dua edilir."),
  avlu: _t("Taş döşeli geniş avlu. Ana kapıdan girip çıkanlar, tezgâhını kuran tüccar, nöbet tutan muhafızlar."),
  sehir_carsi: _t("Attarın baharatı, fırının sıcak ekmeği, çinicinin firuzesi, bağıran dellallar. Sarayın duvarlarının ardında başka bir dünya."),
  sehir_cami: _t("Serin bir avlu, şadırvanın şırıltısı, kubbenin üstünde güvercinler."),
  sehir_han: _t("Develer çöküp yüklerini indiriyor. Kervancıların dilinde uzak şehirlerin adları."),
};

const seen = () => (S.w.introSeen ||= {});

// key: yer kimliği; name: görünen ad
export function placeIntro(key, name) {
  if (!S || !LINES[key] || seen()[key]) return;
  seen()[key] = 1;
  const art = document.querySelector("#scene .art"); if (!art) return;
  art.querySelectorAll(".pintro").forEach(e => e.remove());
  const el = document.createElement("div");
  el.className = "pintro"; el.setAttribute("role", "status");
  el.innerHTML = `<p>${esc(LINES[key])}</p>`;
  art.appendChild(el);
  const off = () => { el.classList.add("out"); setTimeout(() => el.remove(), 700); };
  el.addEventListener("click", off, { once: true });
  setTimeout(off, 6500);
  // bir iş başlayınca ya da karşına biri çıkınca (adının üstüne binmesin) kart çekilir
  const ilk = R.scene && R.scene.speaker;
  const iv = setInterval(() => { const sc = R.scene; if (!el.isConnected) return clearInterval(iv); if (!sc || sc.anim || sc.busy || sc.speaker && sc.speaker !== ilk || document.querySelector("#story.dlg-play")) { clearInterval(iv); off(); } }, 200);
}

sceneEnterHooks.push(id => {
  document.querySelectorAll("#scene .pintro").forEach(e => e.remove());   // önceki yerin kartı yeni yerde kalmasın
  if (PLACES[id] && R.scene) placeIntro(id, PLACES[id].name);
});
