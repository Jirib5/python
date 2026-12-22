// Cihaz içi ölçüm (madde 34): oyuncu nerede bırakıyor, ilk seçim kaçıncı saniyede? Hiçbir yere gönderilmez; yalnız bu cihazda durur.
import { _t } from "./i18n.js";
const KEY = "empeira_olcum", oku = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
let D = oku(), t0 = Date.now(), son = "", ilk = false, durumF = () => ({});
const yaz = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} };
const artir = (o, k) => { const x = D[o] = D[o] || {}; x[k] = (x[k] || 0) + 1; };
export function olcumBaslat(durum) {   // durum(): { yer, gun, bolum }
  durumF = durum; D.oturum = (D.oturum || 0) + 1; D.ilkGun = D.ilkGun || new Date().toISOString().slice(0, 10); yaz();
  document.addEventListener("click", e => {
    if (ilk || !e.target.closest("[data-choice],[data-ch],[data-modal]")) return; ilk = true;
    if (D.ilkSecim == null) { D.ilkSecim = Math.round((Date.now() - t0) / 1000); yaz(); }
  }, true);
  setInterval(() => { if (document.hidden) return; D.dk = Math.round(((D.dk || 0) + 0.5) * 10) / 10; const s = durumF(); if (s.gun) D.gun = Math.max(D.gun || 0, s.gun); if (s.bolum) D.bolum = Math.max(D.bolum || 0, s.bolum); if (s.yer) { son = s.yer; artir("yer", s.yer); } yaz(); }, 30000);
  addEventListener("pagehide", () => { const s = durumF(); if (s.yer || son) { artir("cikis", s.yer || son); yaz(); } });
}
const enCok = o => Object.entries(o || {}).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => k + " (" + v + ")").join(", ") || "–";
export function olcumMetni() {
  const r = [[_t("Oynanan süre"), _t`${Math.round(D.dk || 0)} dakika, ${D.oturum || 0} oturum`], [_t("İlk seçim"), D.ilkSecim != null ? _t`${D.ilkSecim}. saniyede` : "–"], [_t("Gelinen gün"), String(D.gun || 1)], [_t("Gelinen bölüm"), String(D.bolum || 1)], [_t("En çok vakit geçirilen yerler"), enCok(D.yer)], [_t("Oyunun en çok kapatıldığı yerler"), enCok(D.cikis)]];
  return r.map(([a, b]) => a + ": " + b).join("\n");
}
export const olcumSil = () => { D = {}; yaz(); };
