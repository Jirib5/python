// Masa oyunlarının ortak penceresi: rakibin yüzü ve sözü, tahta, durum satırı, pes et. Oyun sürerken dünya saati durur.
import { _t } from "./i18n.js";
import { R } from "./state.js";
import { esc } from "./util.js";
import { talkerCanvas } from "./talker.js";
import { konus, sus } from "./konus.js";

export function overlay(kind, opp, oppName, title) {
  const ov = document.createElement("div");
  ov.className = "bov " + kind; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", title);
  ov.innerHTML = _t`<div class="bpanel">
    <div class="bhead"><canvas class="bopp" aria-hidden="true"></canvas><div class="bwho"><b>${esc(oppName)}</b><span class="bsay"></span></div></div>
    <div class="bboard"></div>
    <div class="bfoot"><span class="bstatus"></span><button type="button" class="b s bquit">Pes et</button></div>
  </div>`;
  document.body.appendChild(ov);
  const cv = ov.querySelector(".bopp"), st = ov.querySelector(".bstatus");
  let talkT = 0, raf = 0, alive = true;
  const loop = () => { if (!alive) return; talkerCanvas(cv, opp, { t: performance.now() / 1000, talk: performance.now() < talkT ? 1 : 0, expr: ov.dataset.expr || "" }); raf = requestAnimationFrame(loop); };
  loop();
  R.hold = true;
  return {
    ov, board: ov.querySelector(".bboard"), foot: ov.querySelector(".bfoot"), head: ov.querySelector(".bhead"),
    // rakip konuşur: sözü yazılır, sesi duyulur, ağzı sesi bitene kadar oynar
    say(t, expr) { ov.querySelector(".bsay").textContent = t; const sn = konus(t, opp); talkT = performance.now() + (sn ? sn * 1000 : Math.min(2500, 400 + t.length * 40)); if (expr) ov.dataset.expr = expr; },
    // sen oynayınca rakip susar: taşın sesi sözün altında kalmasın
    kes() { sus(.2); talkT = 0; },
    // durum satırı; uyar: "neden olmadı" gibi göze çarpması gereken söz
    status(t, uyar) { st.textContent = t; st.classList.toggle("uyar", !!uyar); if (uyar) { st.classList.remove("hop"); void st.offsetWidth; st.classList.add("hop"); } },
    // sor: yanlışlıkla dokunup oyunu kaybetmesin diye önce "Emin misin?" yazar, ikinci dokunuşta biter
    onQuit(fn, sor) {
      const b = ov.querySelector(".bquit"); let t = 0; if (!sor) { b.onclick = fn; return; }
      b.onclick = () => { if (t) { clearTimeout(t); return fn(); } const ad = b.textContent; b.textContent = _t("Emin misin?"); b.classList.add("emin"); t = setTimeout(() => { t = 0; b.textContent = ad; b.classList.remove("emin"); }, 3200); };
    },
    close() { alive = false; cancelAnimationFrame(raf); sus(); ov.remove(); R.hold = false; },
  };
}
// tahtanın üstünde bir an parlayan yazı ("Vezir düştü!"); el: hangi karenin ya da kuyunun üstünde
export function parla(el, yazi, kotu) {
  if (!el || !el.isConnected) return; const r = el.getBoundingClientRect(), d = document.createElement("b"); d.className = "bparla" + (kotu ? " kotu" : ""); d.textContent = yazi; d.style.top = r.top + r.height / 2 + "px"; d.style.left = "0"; document.body.appendChild(d);
  const g = d.offsetWidth * .63 + 12; d.style.left = Math.max(g, Math.min(innerWidth - g, r.left + r.width / 2)) + "px"; setTimeout(() => d.remove(), 1300);
}
// oyun bitince açıkça yazılır: kazandın mı, kaybettin mi; mangalada taş sayısıyla
export function resultLine(res, you, them, oppName) {
  const sc = you != null ? ` (${_t("sen")} ${you} · ${oppName} ${them})` : "";
  return res.resigned ? _t("Pes ettin: kaybettin.") : res.win ? _t("Kazandın!") + sc : res.draw ? _t("Berabere.") + sc : _t("Kaybettin.") + sc;
}
