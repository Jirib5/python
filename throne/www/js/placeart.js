// Her mekânın resmi: Bugün ekranındaki büyük resim ve sahne resmi aynı yerden gelir.
import { CHAR, C } from "./config.js";
import { S, dayIndex } from "./state.js";
import { placeNow, fatherAway } from "./sim.js";
import { drawFlat, hasFlat } from "./flat.js";
import { horseDraw } from "./horse.js";

// divan.js burada içe aktarılamaz (döngü); aynı kural: haftada iki gün
const divanGunu = () => { const d = dayIndex(); return d >= 3 && [0, 3].includes((((C.START_WEEKDAY + d) % 7) + 7) % 7); };
const here = (id, loc) => placeNow(id) === loc;

export function drawPlace(ctx, w, h, m, id, ek) {   // ek: küçük kartlar için { noTalk, zoom }
  // haritadaki gibi sade, canlı mekânlar
  if (hasFlat(id)) {
    const o = { saddled: S && S.w.inv && S.w.inv.eyer > 0, horse: id === "ahir" && S ? horseDraw() : null, hoca: here("hoca", "ders"), anne: CHAR.anne.look, open: id === "baba" && !fatherAway() && ((m >= 1050 && m < 1140) || (m >= 1230 && m < 1260) || (divanGunu() && m >= 420 && m < 600)), asleep: S && S.p ? S.p.state === "uyuyor" : undefined, ...ek };
    if (drawFlat(ctx, w, h, m, id, o)) return;
  }
  drawFlat(ctx, w, h, m, "oda", { asleep: S && S.p.state === "uyuyor", ...ek });
}
