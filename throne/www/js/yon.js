// Ekran yönü (1.22): oyun yatay oynanır. Telefon dik tutulursa "yan çevir" ekranı çıkar ve oyunda zaman durur.
// Destekleyen tarayıcıda tek dokunuşla tam ekran açılır ve ekran yatayda kilitlenir.
import { _t, isEN } from "./i18n.js";

const kok = document.documentElement, D = { ov: null, gec: false };
const dik = typeof matchMedia === "function" ? matchMedia("(orientation: portrait) and (max-width: 760px) and (pointer: coarse)") : null;
try { D.gec = sessionStorage.getItem("empeira.dik") === "1"; } catch (e) { /* özel gezinme */ }

export const tamEkranVar = () => !!(kok.requestFullscreen && document.fullscreenEnabled);
export const tamEkranda = () => !!document.fullscreenElement;
export const yonAcik = () => !!D.ov;

// Tam ekranı açar ve yatayda kilitler. Sonuç: "acik" | "kilitsiz" (yön elle çevrilmeli) | "yok" (tam ekran açılamadı)
export async function tamEkranAc() {
  try { await kok.requestFullscreen({ navigationUI: "hide" }); } catch (e) { return "yok"; }
  try { await screen.orientation.lock("landscape"); return "acik"; } catch (e) { return "kilitsiz"; }
}
export function tamEkranKapat() { try { document.exitFullscreen().catch(() => {}); } catch (e) { /* zaten kapalı */ } }

// Süreli bir mini oyunun ortasında araya girilmez; oyun bitince gösterilir
const oyunda = () => document.body.classList.contains("mg-on") && !kok.classList.contains("realm-on") && document.getElementById("title").hidden;
function kapat() {
  const o = D.ov; if (!o) return; D.ov = null; o.classList.add("git"); setTimeout(() => o.remove(), 320);
}
function ac() {
  const o = D.ov = document.createElement("div"); o.id = "yon"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-labelledby", "yon-b");
  o.innerHTML = `<div class="yon-t" aria-hidden="true"><i></i></div><h2 id="yon-b"></h2><p></p><button type="button" class="b main" data-yon="ac"></button><button type="button" class="yon-g" data-yon="gec"></button><button type="button" class="yon-d" data-set="lang:${isEN ? "tr" : "en"}" lang="${isEN ? "tr" : "en"}">${isEN ? "Türkçe" : "English"}</button>`;
  o.querySelector("h2").textContent = _t("Telefonu yan çevir");
  o.querySelector("p").textContent = _t("Empeira yatay ekranda oynanır. Oyun seni bekliyor.");
  const b = o.querySelector("[data-yon=ac]"); b.textContent = _t("Tam ekran yatay aç"); b.hidden = !tamEkranVar();
  o.querySelector("[data-yon=gec]").textContent = _t("Dik devam et");
  o.addEventListener("click", async e => {
    const k = e.target.closest("[data-yon]"); if (!k) return;
    if (k.dataset.yon === "gec") { D.gec = true; try { sessionStorage.setItem("empeira.dik", "1"); } catch (x) { /* özel gezinme */ } return kapat(); }
    const s = await tamEkranAc(); if (s === "acik" || !D.ov) return;
    b.hidden = true; o.querySelector("p").textContent = s === "yok" ? _t("Bu görünümde tam ekran açılamadı. Telefonu elinle yan çevir.") : _t("Şimdi telefonu elinle yan çevir.");
  });
  document.body.appendChild(o);
}
function bak() { const gerek = !!dik && dik.matches && !D.gec; if (!gerek) kapat(); else if (!D.ov && !oyunda()) ac(); }
export function yonBaslat() {
  if (!dik) return;
  if (dik.addEventListener) dik.addEventListener("change", bak);
  setInterval(bak, 700); bak();
}
