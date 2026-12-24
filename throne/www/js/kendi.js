// Şehzadenin kendi sözü: düğmede kendi yüzü, lakabı ve kaftanının rengi durur; ★ (o an önemli iş) ve ⚔ (cesur söz) ile karışmaz.
// Seçeneğe "kendi: Ad" yazılınca scenes.js bu görünüşü verir. Sözlerin kendisi huyolay.js, huysohbet.js, huydusun.js ve huysoz.js'te.
import { drawTalker } from "./talker.js";
import { benKim, sehzade, kat } from "./sehzadeler.js";
import { playerLook } from "./shop.js";
import { hooks, tahtta } from "./state.js";
import { huy } from "./huy.js";
import { simge } from "./simge.js";
import { esc } from "./util.js";
import { _t } from "./i18n.js";

const YUZ = {};
export function kendiYuz() {   // üstündeki kaftan ve taht değişince yüz de yeniden çizilir
  const l = tahtta() ? hooks.tahtLook() : playerLook(), k = [benKim(), l.robe, l.trim, l.des, tahtta()].join();
  if (YUZ[k]) return YUZ[k];
  const c = document.createElement("canvas"), x = c.getContext("2d"), s = 172; c.width = c.height = 96;
  const g = x.createRadialGradient(48, 38, 4, 48, 48, 60); g.addColorStop(0, "#f0d79a"); g.addColorStop(1, "#8a5a22"); x.fillStyle = g; x.fillRect(0, 0, 96, 96);
  drawTalker(x, 48, 52 + s * 0.605, s, "sen", { t: 0.4, expr: huy().ifade, talk: 0, look: tahtta() ? l : { robe: l.robe, trim: l.trim } });
  return (YUZ[k] = c.toDataURL("image/png"));
}
export const kendiSimge = c => { try { return `<i class="sm-k yz ken"><img alt="" src="${kendiYuz()}"></i>`; } catch (e) { return simge(c.text); } };
export const kendiEtiket = dk => { const h = huy(); return `<small class="ch-huy"><i>${h.im}</i>${esc(h.ad)}${dk ? `<span class="dur">${esc(_t`${dk} dk`)}</span>` : ""}</small>`; };   // dk: işin süresi
export const kendiStil = () => { const b = sehzade(benKim()); return ` style="--kn:${kat(b.robe, "#170609", 0.34)};--kd:${kat(b.robe, "#170609", 0.68)}"`; };
