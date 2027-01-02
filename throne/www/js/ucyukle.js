// 3B sahnelerin kapısı: motor ve sahneler yalnız ilk gerektiğinde iner; açılışta tek bayt istenmez.
// İnmezse (internet yok), WebGL2 yoksa ya da oyuncu kapattıysa eski 2B çizim sürer.
import { _t } from "./i18n.js";
import { toast } from "./ui.js";
const AD = "empeira_uc"; let var2 = null, kotu = 0;
export const ucVar = () => { if (var2 == null) { try { const c = document.createElement("canvas"), g = c.getContext("webgl2"); var2 = !!g; const e = g && g.getExtension("WEBGL_lose_context"); if (e) e.loseContext(); } catch (e) { var2 = false; } } return var2; };
export const ucIstek = () => { try { return localStorage.getItem(AD) !== "0"; } catch (e) { return true; } };
export const ucAcik = () => ucIstek() && kotu < 3 && ucVar();
export function ucKoy(a) { kotu = 0; try { localStorage.setItem(AD, a ? "1" : "0"); } catch (e) { /* kayıt kapalı */ } }
const YOL = { meydan: () => import("./uc/meydan3.js"), savas: () => import("./uc/savas3.js"), yapi: () => import("./uc/yapi3.js"), imar: () => import("./uc/imar3.js"), atlas: () => import("./uc/atlas3.js"), sefer: () => import("./uc/sefer3.js"), payitaht: () => import("./uc/payitaht3.js"), ordugah: () => import("./uc/ordugah3.js"), kusat: () => import("./uc/kusat3.js"), cihan: () => import("./uc/cihan3.js"), kusam: () => import("./uc/kusam3.js"), menzil: () => import("./uc/menzil3.js") };
export const ucAl = ad => YOL[ad]();
// 3B düştü: hata konsola yazılır, oyun 2B ile sürer
export function ucHata(yer, e) { kotu++; console.warn("3B kapandı (" + yer + "):", e && e.message || e); }
export const ucYavasSoz = () => toast(_t("3B bu telefonda ağır. Ayarlardan kapatabilirsin."));
