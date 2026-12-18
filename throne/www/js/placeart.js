// Her mekânın resmi: Bugün ekranındaki büyük resim ve sahne resmi aynı yerden gelir.
import { CHAR } from "./config.js";
import { S } from "./state.js";
import { placeNow, fatherAway } from "./sim.js";
import { drawRoom, drawGarden, drawDinner } from "./art.js";
import { drawFlat, hasFlat } from "./flat.js";
import { horseDraw } from "./horse.js";
import { drawClassroom, drawLibrary, drawTraining, drawStable, drawBath, drawCourtyard, drawSelamlik, drawInfirmary, drawKitchen } from "./art2.js";

const here = (id, loc) => placeNow(id) === loc;

export function drawPlace(ctx, w, h, m, id) {
  // haritadaki gibi sade, canlı mekânlar
  if (hasFlat(id)) {
    const o = { saddled: S && S.w.inv && S.w.inv.eyer > 0, horse: id === "ahir" && S ? horseDraw() : null, hoca: here("hoca", "ders"), anne: CHAR.anne.look, open: id === "baba" && !fatherAway(), asleep: S && S.p ? S.p.state === "uyuyor" : undefined };
    if (drawFlat(ctx, w, h, m, id, o)) return;
  }
  switch (id) {
    case "bahce": return drawGarden(ctx, w, h, m);
    case "anne": return drawDinner(ctx, w, h, m, { anne: CHAR.anne.look, baba: null });
    case "ders": return drawClassroom(ctx, w, h, m, { hoca: here("hoca", "ders") ? CHAR.hoca.look : null });
    case "kutuphane": return drawLibrary(ctx, w, h, m);
    case "talim": return drawTraining(ctx, w, h, m, { ferhad: here("ferhad", "talim") ? CHAR.ferhad.look : null });
    case "ahir": return drawStable(ctx, w, h, m, { saddled: S && S.w.inv && S.w.inv.eyer > 0 });
    case "hamam": return drawBath(ctx, w, h, m, performance.now() / 1000);
    case "avlu": return drawCourtyard(ctx, w, h, m, { open: m >= 360 && m < 1260 });
    case "sifahane": return drawInfirmary(ctx, w, h, m, { hekim: { robe: "#2f4a3a", trim: "#e8e0cc", head: "sarik" }, t: performance.now() });
    case "mutfak": return drawKitchen(ctx, w, h, m, { asci: m >= 300 && m < 1260 ? { robe: "#e8e0cc", trim: "#8a3a2a", head: "sarik" } : null, t: performance.now() });
    case "baba": return drawSelamlik(ctx, w, h, m, { empty: fatherAway() });
    default: return drawRoom(ctx, w, h, m, { asleep: S && S.p.state === "uyuyor" });
  }
}
