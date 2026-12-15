// Çarşıdaki eşyaların küçük resimleri (kodla çizilir).
import { drawFigure } from "./art.js";
import { gallopHorse } from "./anim.js";

function E(ctx, c, x, y, rx, ry) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); }
function book(ctx, w, h, col) {
  ctx.fillStyle = "#3a1a10"; ctx.fillRect(w * .24, h * .2, w * .56, h * .62);
  ctx.fillStyle = col; ctx.fillRect(w * .2, h * .18, w * .54, h * .6);
  ctx.strokeStyle = "#e3c06a"; ctx.lineWidth = 2; ctx.strokeRect(w * .26, h * .25, w * .42, h * .46);
  E(ctx, "#e3c06a", w * .47, h * .48, w * .08, h * .1);
}

export function drawItem(ctx, w, h, it) {
  // zemin: altın çerçeveli bordo
  const g = ctx.createRadialGradient(w / 2, h * .4, 2, w / 2, h / 2, w * .7);
  g.addColorStop(0, "#5a1a26"); g.addColorStop(1, "#22070d");
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  const id = it.id;
  if (it.kind === "outfit") { drawFigure(ctx, w / 2, h * .96, h * .5, { ...it.look, head: "kavuk" }, false); return; }
  if (id === "sorguc") { drawFigure(ctx, w / 2, h * 1.88, h * .7, { robe: "#2f6b55", trim: "#e3c06a", head: "kavuk", plume: "#f4efe4" }, false); return; }
  if (id === "at_turkmen") { gallopHorse(ctx, w * .42, h * .78, h * .5, 0.4, { coat: "#7a4a2a", mane: "#2a1a10" }); return; }
  if (id === "at_arap") { gallopHorse(ctx, w * .42, h * .78, h * .5, 1.1, { coat: "#f0ebe0", mane: "#9a9284" }); E(ctx, "#7a1f2b", w * .4, h * .5, w * .1, h * .045); return; }
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  switch (id) {
    case "cini_kase":
      ctx.fillStyle = "#f2efe6"; ctx.beginPath(); ctx.moveTo(w * .18, h * .45); ctx.quadraticCurveTo(w * .5, h * .95, w * .82, h * .45); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#2a5ea8"; for (let i = 0; i < 5; i++) E(ctx, "#2a5ea8", w * (.3 + i * .1), h * (.56 + (i % 2) * .06), w * .035, h * .03);
      E(ctx, "#2a5ea8", w * .5, h * .45, w * .32, h * .04); E(ctx, "#f2efe6", w * .5, h * .44, w * .3, h * .03);
      ctx.fillStyle = "#c33"; ctx.fillRect(w * .44, h * .74, w * .12, h * .05); break;
    case "tespih":
      for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; E(ctx, "#d9902a", w * .5 + Math.cos(a) * w * .25, h * .45 + Math.sin(a) * h * .22, w * .045, w * .045); }
      ctx.strokeStyle = "#a8641a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(w * .5, h * .67); ctx.lineTo(w * .5, h * .88); ctx.stroke(); E(ctx, "#c33", w * .5, h * .88, w * .05, w * .05); break;
    case "kalemlik":
      ctx.fillStyle = "#3a2414"; ctx.fillRect(w * .14, h * .42, w * .72, h * .22);
      for (let i = 0; i < 7; i++) E(ctx, i % 2 ? "#e8f0ff" : "#ffe8f4", w * (.22 + i * .095), h * .53, w * .03, h * .05);
      ctx.strokeStyle = "#d8c8a0"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(w * .3, h * .4); ctx.lineTo(w * .7, h * .22); ctx.stroke(); break;
    case "bicak":
      ctx.fillStyle = "#cfd6de"; ctx.beginPath(); ctx.moveTo(w * .2, h * .7); ctx.quadraticCurveTo(w * .5, h * .25, w * .78, h * .2); ctx.quadraticCurveTo(w * .6, h * .45, w * .3, h * .75); ctx.fill();
      ctx.strokeStyle = "#e3c06a"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(w * .14, h * .86); ctx.lineTo(w * .28, h * .72); ctx.stroke();
      ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(w * .2, h * .64); ctx.lineTo(w * .36, h * .8); ctx.stroke(); break;
    case "lale":
      ctx.strokeStyle = "#4f8a3a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(w * .5, h * .9); ctx.lineTo(w * .5, h * .45); ctx.stroke();
      ctx.fillStyle = "#d23a3a"; ctx.beginPath(); ctx.moveTo(w * .5, h * .5); ctx.quadraticCurveTo(w * .3, h * .45, w * .36, h * .15); ctx.lineTo(w * .44, h * .28); ctx.lineTo(w * .5, h * .1); ctx.lineTo(w * .56, h * .28); ctx.lineTo(w * .64, h * .15); ctx.quadraticCurveTo(w * .7, h * .45, w * .5, h * .5); ctx.fill();
      E(ctx, "#4f8a3a", w * .38, h * .7, w * .12, h * .04); break;
    case "kitap_fuzuli": book(ctx, w, h, "#7a1424"); break;
    case "kitap_bahriye": book(ctx, w, h, "#1f4a6e"); break;
    case "kitap_mesnevi": book(ctx, w, h, "#2f5a3a"); break;
    case "yay":
      ctx.strokeStyle = "#7a4a22"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(w * .3, h * .12); ctx.bezierCurveTo(w * .9, h * .3, w * .9, h * .7, w * .3, h * .88); ctx.stroke();
      ctx.strokeStyle = "#e8e0c8"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(w * .3, h * .12); ctx.lineTo(w * .3, h * .88); ctx.stroke();
      ctx.strokeStyle = "#e3c06a"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(w * .7, h * .45); ctx.lineTo(w * .7, h * .55); ctx.stroke(); break;
    case "oklar":
      for (let i = 0; i < 3; i++) {
        const dx = (i - 1) * w * .12;
        ctx.strokeStyle = "#a07a4a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(w * .5 + dx, h * .85); ctx.lineTo(w * .5 + dx, h * .2); ctx.stroke();
        ctx.fillStyle = "#cfd6de"; ctx.beginPath(); ctx.moveTo(w * .5 + dx, h * .1); ctx.lineTo(w * .46 + dx, h * .22); ctx.lineTo(w * .54 + dx, h * .22); ctx.fill();
        ctx.fillStyle = "#6a4a2a"; ctx.beginPath(); ctx.moveTo(w * .5 + dx, h * .72); ctx.lineTo(w * .43 + dx, h * .86); ctx.lineTo(w * .57 + dx, h * .86); ctx.fill();
      } break;
    case "eyer":
      ctx.fillStyle = "#7a1f2b"; ctx.beginPath(); ctx.moveTo(w * .15, h * .5); ctx.quadraticCurveTo(w * .5, h * .25, w * .85, h * .5); ctx.lineTo(w * .78, h * .72); ctx.lineTo(w * .22, h * .72); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#e3c06a"; ctx.lineWidth = 3; ctx.stroke();
      ctx.strokeStyle = "#5a3a22"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(w * .4, h * .72); ctx.lineTo(w * .4, h * .88); ctx.stroke(); ctx.fillStyle = "#c9a24a"; ctx.fillRect(w * .34, h * .86, w * .12, h * .05); break;
    case "kalkan":
      E(ctx, "#8a8f98", w * .5, h * .52, w * .3, w * .3); E(ctx, "#5e6470", w * .5, h * .52, w * .24, w * .24);
      ctx.strokeStyle = "#e3c06a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(w * .5, h * .52, w * .27, 0, Math.PI * 2); ctx.stroke();
      E(ctx, "#c9a24a", w * .5, h * .52, w * .07, w * .07);
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; E(ctx, "#d8dce2", w * .5 + Math.cos(a) * w * .17, h * .52 + Math.sin(a) * w * .17, w * .02, w * .02); } break;
    case "yulaf":
      ctx.fillStyle = "#b89a62"; ctx.beginPath(); ctx.moveTo(w * .28, h * .3); ctx.quadraticCurveTo(w * .14, h * .9, w * .5, h * .9); ctx.quadraticCurveTo(w * .86, h * .9, w * .72, h * .3); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#7a5a32"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(w * .3, h * .32); ctx.lineTo(w * .7, h * .32); ctx.stroke();
      for (let i = 0; i < 5; i++) E(ctx, "#e8d090", w * (.36 + i * .07), h * .25, w * .025, h * .06); break;
    case "serbet":
      ctx.fillStyle = "rgba(240,240,250,.35)"; ctx.fillRect(w * .32, h * .25, w * .36, h * .55);
      ctx.fillStyle = "#d8547a"; ctx.fillRect(w * .34, h * .4, w * .32, h * .38);
      E(ctx, "#f2a0b8", w * .5, h * .4, w * .16, h * .03); E(ctx, "#e86a8a", w * .62, h * .2, w * .07, h * .07); break;
    case "helva":
      E(ctx, "#d8d0c0", w * .5, h * .7, w * .38, h * .1);
      ctx.fillStyle = "#c8903a"; ctx.beginPath(); ctx.moveTo(w * .22, h * .66); ctx.quadraticCurveTo(w * .5, h * .2, w * .78, h * .66); ctx.closePath(); ctx.fill();
      for (let i = 0; i < 4; i++) E(ctx, "#6a8a3a", w * (.36 + i * .09), h * (.48 - (i % 2) * .05), w * .025, h * .02); break;
    case "macun":
      ctx.fillStyle = "#3a6a8a"; ctx.fillRect(w * .3, h * .35, w * .4, h * .48);
      ctx.fillStyle = "#e3c06a"; ctx.fillRect(w * .28, h * .28, w * .44, h * .1);
      ctx.fillStyle = "#f2efe6"; ctx.fillRect(w * .36, h * .5, w * .28, h * .18);
      ctx.fillStyle = "#7a1f2b"; ctx.fillRect(w * .42, h * .56, w * .16, h * .06); break;
    case "ulak":
      ctx.fillStyle = "#efe2c2"; ctx.save(); ctx.translate(w * .5, h * .5); ctx.rotate(-.15); ctx.fillRect(-w * .3, -h * .2, w * .6, h * .4); ctx.restore();
      E(ctx, "#a01a24", w * .5, h * .52, w * .1, w * .1);
      ctx.strokeStyle = "#e3c06a"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(w * .12, h * .2); ctx.lineTo(w * .3, h * .2); ctx.moveTo(w * .08, h * .3); ctx.lineTo(w * .24, h * .3); ctx.stroke(); break;
  }
}
