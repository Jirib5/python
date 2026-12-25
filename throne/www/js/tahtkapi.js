// Tahtın kapısı (2.24): padişahlığın yüz dosyası açılışta beklenmez. Oyun açılır açılmaz arka planda iner; tahta çıkarken hazır olur,
//  hazır değilse kısa bir bekleme perdesi iner. realmui.js'i yalnız bu dosya ister: başka yerden doğrudan import etme.
import { _t } from "./i18n.js";
import { simgeSvg } from "./simge.js";

let m = null, p = null;
export const TAHT = { get G() { return m ? m.REALM_TEST.G : null; }, get U() { return m ? m.REALM_TEST.U : null; }, get test() { return m ? m.REALM_TEST : null; }, get durum() { return m ? m.tahtDurum() : null; } };
export const tahtYukle = () => p || (p = import("./realmui.js").then(x => { x.initRealmUI(); return (m = x); }, e => { p = null; throw e; }));
export function openRealm(o) {
  if (m) return m.openRealm(o);
  const d = document.createElement("div"); d.id = "tkp"; d.setAttribute("role", "status");
  d.style.cssText = 'position:fixed;inset:0;z-index:99995;background:#1a0709;color:#f0d8a4;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;text-align:center;font:600 24px "Cormorant Garamond",Georgia,serif';
  const ik = document.createElement("div"); ik.innerHTML = simgeSvg("tac"); ik.style.cssText = "width:74px;height:74px;color:#e8c27a;filter:drop-shadow(0 0 18px rgba(232,194,122,.55))"; { const v = ik.firstElementChild; if (v) v.style.cssText = "width:100%;height:100%"; }
  ik.animate && ik.animate([{ opacity: .45 }, { opacity: 1 }, { opacity: .45 }], { duration: 1800, iterations: Infinity });
  const yz = document.createElement("div"); yz.textContent = _t("Taht odası hazırlanıyor"); d.append(ik, yz); document.body.appendChild(d);
  tahtYukle().then(() => { d.remove(); m.openRealm(o); }, () => {
    yz.textContent = _t("Bağlantı koptu. Kaydın duruyor."); const b = document.createElement("button"); b.type = "button"; b.textContent = _t("Yeniden dene"); b.style.cssText = "font:inherit;font-size:20px;min-height:48px;padding:4px 26px;border-radius:12px;border:1px solid #e8c27a;background:#8c2430;color:#fff0d0"; b.onclick = () => location.reload(); d.appendChild(b); b.focus();
  });
}
