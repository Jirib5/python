// Hızlı çift dokunuş korkuluğu. Parmak iki kez değince ikinci dokunuş oyuncunun görmediği bir şeye gitmesin:
// 1) ilk dokunuşla açılan pencere, sahne ya da karara · 2) aynı yerde yeni beliren başka düğmeye · 3) bedeli olan işe ya da
// aç/kapa çalışan karara ikinci kez.
const SURE = 320, UZAK = 30, TEKIL = "[data-ock]";   // ocak kararları aç/kapa çalışır: ikinci dokunuş kararı geri alırdı
let son = null;
const dugme = t => t && t.closest ? t.closest("button, a[href], summary, [role=button], [data-act], [data-rw], [data-ch], [data-choice], [data-adv], [data-sor], [data-next]") : null;
const yazi = e => (e.innerText || e.textContent || "").replace(/\s+/g, " ").trim();
const imza = e => e.tagName + "#" + e.id + "|" + JSON.stringify(e.dataset).replace(/\d+/g, "#") + "|" + yazi(e).replace(/\d[\d.,]*/g, "#").slice(0, 60);
const bedelli = s => /\D.*\d[\d.,]*( akçe)?$/.test(s) && !/\/\s*\d+$/.test(s);   // "Kereste al 64"; tuş takımı "3" ve sayaç "1/3" değil
const katman = t => t.closest("#modal, #rw-court") || t.closest("#scene") || t.closest("body > *");
const acik = () => new Set([...document.body.children, document.getElementById("modal"), document.getElementById("rw-court"), document.getElementById("scene")].filter(e => e && !e.hidden));

// ilk dokunuşta kapalı olan katmana gelen ikinci dokunuş
const yeniKat = (e, now) => { if (!son || now - son.t >= SURE || !e.target.closest) return false; const k = katman(e.target); return !!k && !son.acik.has(k); };

window.addEventListener("pointerdown", e => { if (e.isTrusted && yeniKat(e, e.timeStamp)) { e.stopImmediatePropagation(); if (e.pointerType === "mouse") e.preventDefault(); } }, true);
window.addEventListener("click", e => {
  if (!e.isTrusted || !e.detail) return;   // klavye ve kodla basılanlar karışmasın
  const d = dugme(e.target), o = son, now = e.timeStamp, s = d ? yazi(d) : "";
  if (o && now - o.t < SURE) {
    const ayniYer = Math.hypot(e.clientX - o.x, e.clientY - o.y) < UZAK;
    if (yeniKat(e, now) || (d && ayniYer && (d !== o.d && imza(d) !== o.im || (bedelli(s) || d.matches(TEKIL)) && o.d && imza(d) === o.im))) {
      if (now - o.t0 < 700) o.t = now;   // art arda beş altı kez basan parmak da sayılır; ama en çok bir saniye
      e.preventDefault(); e.stopImmediatePropagation(); return;
    }
  }
  son = { t: now, t0: now, x: e.clientX, y: e.clientY, d, im: d ? imza(d) : "", acik: acik() };
}, true);
