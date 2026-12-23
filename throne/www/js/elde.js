// Oyuncunun eli ekranda mı? (2.0.1) Parmak basılıyken ya da yeni kalktıysa sayfa altından kaymasın: yoksa dokunuş yanlış düğmeye gider.
const D = { on: false, t: -1e9 };
for (const q of ["pointerdown", "pointerup", "pointercancel"]) addEventListener(q, () => { D.on = q === "pointerdown"; D.t = performance.now(); }, { capture: true, passive: true });
export const elde = (ms = 2600) => (D.on && performance.now() - D.t < 15000) || performance.now() - D.t < ms;
// el çekilince f çalışır; f çalışmadan önce hâlâ gerekli mi diye bakılır
let z = 0;
export function elCekilince(gerek, f, ms = 2600) { clearTimeout(z); const bak = () => { if (!gerek()) return; if (elde(ms)) z = setTimeout(bak, 350); else f(); }; bak(); }
