// Sonların canlı tabloları: on üç sonun her birinin kendi resmi vardır. Saltanat kartı bir kareyi alır, son ekranı aynı tabloyu arkada oynatır.
//  sonTablo(c, W, H, id, t, look): tuvali baştan boyar. t saniye; look tahttaki padişahın görünüşü (yoksa varsayılan).
//  Dışarıda geçenler sondis.js'te, içeride geçenler sonic.js'te; ikisi de 972 × 640 birim çizer.
import { DIS, W as EN, H as BOY } from "./sondis.js";
import { IC } from "./sonic.js";

export function sonTablo(c, W, H, id, t = 4, look = null) {
  c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip(); c.lineJoin = c.lineCap = "round"; c.save(); c.scale(W / EN, H / BOY); (DIS[id] || IC[id] || DIS.sessiz)(c, t, look); c.restore();
  const v = c.createRadialGradient(W / 2, H * 0.5, H * 0.46, W / 2, H * 0.5, W * 0.76); v.addColorStop(0, "rgba(10,4,8,0)"); v.addColorStop(1, "rgba(10,4,8,.42)"); c.fillStyle = v; c.fillRect(0, 0, W, H); c.restore();
}
