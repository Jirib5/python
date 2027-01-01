// gorevli.js (2.71): divanın altı adamı (isler.js KAPI kimlikleri). Her birinin kendi kavuğu, kumaşı ve elinde kendi işinin eşyası vardır.
// gorevliCiz(c, id, x, y, s, o): ayakta kişi; o person() seçenekleridir (t, dir, act, say, seed…). Yürürken eşyası koltuğunun altında kalır.
import { person } from "./life.js";
import { drawHand } from "./el.js";
import { cizgi, cokgen, kut, oval, yatay, koyu, acik } from "./mimari.js";

export const GOREVLI = {
  para: { robe: "#2f5a44", trim: "#d9b25a", inner: "#efe0bc", sash: "#c98a3a", hat: "mucevveze", hatColor: "#2f4a72", beard: "#6a5a4a", beardLen: 0.8, skin: "#dca884", des: "nar", yaka: "kurk", fur: "#5a3a22", kol: [0.06, -0.55], esya: "defter" },
  ordu: { robe: "#a8282a", trim: "#e0b54e", inner: "#f0e2c0", sash: "#e8d8a0", hat: "bork", beard: null, biyik: "#241610", skin: "#c98e66", des: "bulut", kemer: true, asa: true, asaR: "#5a3418" },
  halk: { robe: "#2c4a7a", trim: "#c9d2dc", inner: "#efe8d6", sash: "#e8e0cc", hat: "sarik", rank: "alim", beard: "#e8e4dc", beardLen: 1, skin: "#e2b48e", yaka: "kurk", fur: "#8a7a66", kol: [0.075, -0.5], esya: "tesbih" },
  yapi: { robe: "#8a5a24", trim: "#e8cf94", inner: "#f0e6cc", sash: "#2f6a6a", hat: "selimi", hatColor: "#8a2f2a", beard: "#cfc8ba", beardLen: 0.7, skin: "#cf9a72", des: "yaprak", yaka: "dik", kol: [0.105, -0.5], esya: "plan" },
  dunya: { robe: "#4a2f66", trim: "#d8c080", inner: "#ece0c4", sash: "#b0482e", hat: "kavuk", rank: "aga", cap: "#2f6a5a", hatColor: "#2f6a5a", beard: "#3a2a1a", beardLen: 0.5, skin: "#e8bc98", des: "lale", yaka: "dik", kol: [0.06, -0.56], esya: "mektup" },
  sen: { robe: "#c9a24a", trim: "#7a1f2b", inner: "#f4e8cc", sash: "#7a1f2b", hat: "kulah", hatColor: "#f0e8d4", beard: null, biyik: "", skin: "#6a4430", des: "kaplan", yaka: "kakum", fur: "#efe8da", kol: [0.035, -0.5], arka: [-0.03, -0.495] },
};
const EL = { defter: [2.5, "rest"], tesbih: [1.9, "fist"], plan: [2.2, "fist"], mektup: [2.6, "fist"] };
const CIZ = {
  defter(c, s) {   // göğsüne dayadığı hesap defteri: bez cilt, meşin sırt, miklep
    c.rotate(-0.1); const w = s * 0.13, h = s * 0.165; kut(c, "rgba(20,8,6,.3)", -w * 0.5 + s * 0.008, -h * 0.72 + s * 0.01, w, h); kut(c, "#efe2c4", -w * 0.5 + s * 0.008, -h * 0.72 + s * 0.006, w, h); kut(c, yatay(c, -w / 2, w / 2, "#5a1e1a", [0.16, "#8a322a"], [1, "#74281f"]), -w / 2, -h * 0.72, w * 0.96, h * 0.97); kut(c, "#3a1410", -w / 2, -h * 0.72, w * 0.13, h * 0.97);
    c.strokeStyle = "#d9b25a"; c.lineWidth = Math.max(0.6, s * 0.004); c.strokeRect(-w * 0.3, -h * 0.64, w * 0.68, h * 0.81); oval(c, "#d9b25a", w * 0.05, -h * 0.24, w * 0.12, h * 0.15); oval(c, "#8a322a", w * 0.05, -h * 0.24, w * 0.07, h * 0.09);
  },
  tesbih(c, s, t) { const k = Math.sin(t * 1.1) * 0.04; c.rotate(k); for (let i = 0; i < 17; i++) { const a = i / 16 * Math.PI * 2 - Math.PI / 2, X = Math.cos(a) * s * 0.03, Y = s * 0.075 + Math.sin(a) * s * 0.075; oval(c, i % 8 === 0 ? "#d9b25a" : "#2f6a5a", X, Y, s * 0.0085); oval(c, "rgba(255,255,255,.4)", X - s * 0.002, Y - s * 0.003, s * 0.003); } cizgi(c, "#7a1f2b", s * 0.009, [0, s * 0.15], [k * s * 0.2, s * 0.19]); },
  plan(c, s) {   // rulo hâlinde yapı planı ve arşın çubuğu
    c.rotate(0.24); cizgi(c, "#4a2c14", s * 0.014, [s * 0.03, -s * 0.23], [s * 0.03, s * 0.2]); for (let i = 0; i < 9; i++) cizgi(c, "#e8cf94", s * 0.004, [s * 0.024, -s * 0.2 + i * s * 0.045], [s * 0.036, -s * 0.2 + i * s * 0.045]); kut(c, yatay(c, -s * 0.03, s * 0.024, "#c4ac7c", [0.35, "#f6ecd0"], [1, "#a8905e"]), -s * 0.03, -s * 0.2, s * 0.054, s * 0.34); oval(c, "#8a744a", -s * 0.003, -s * 0.2, s * 0.027, s * 0.009); oval(c, "#e8dcb8", -s * 0.003, -s * 0.2, s * 0.019, s * 0.006); kut(c, "#a8323c", -s * 0.031, -s * 0.09, s * 0.056, s * 0.014);
  },
  mektup(c, s) {   // katlanmış name: kırmızı mühür, sarkan ipek
    c.rotate(-0.16); const w = s * 0.17, h = s * 0.095; kut(c, "rgba(20,8,6,.28)", -w / 2 + s * 0.006, -h * 0.8 + s * 0.008, w, h); kut(c, "#f4ead0", -w / 2, -h * 0.8, w, h); cizgi(c, "rgba(120,90,50,.55)", s * 0.004, [-w / 2, -h * 0.8], [0, -h * 0.22], [w / 2, -h * 0.8]); cizgi(c, "rgba(120,90,50,.4)", s * 0.003, [-w / 2, h * 0.2], [-w * 0.1, -h * 0.28]); cizgi(c, "rgba(120,90,50,.4)", s * 0.003, [w / 2, h * 0.2], [w * 0.1, -h * 0.28]); oval(c, "#a8242c", 0, -h * 0.26, s * 0.017); oval(c, "#d8585a", -s * 0.004, -h * 0.32, s * 0.006); },
};
export function gorevliCiz(c, id, x, y, s, o = {}) {
  const { kol, arka, esya, ...G } = GOREVLI[id], git = o.act === "walk" || o.act === "carry", d = o.dir || 1, tut = kol && !git;
  person(c, x, y, s, { sade: true, ...G, ...o, ...(git ? { asa: G.asa } : null), ...(tut ? { act: "stand", armTo: kol, backTo: arka || null } : null) });
  if (!esya || git) return; const [a, poz] = EL[esya]; c.save(); c.translate(x, y); c.scale(d, 1); c.save(); c.translate(kol[0] * s - s * 0.028, kol[1] * s + s * 0.018); CIZ[esya](c, s, o.t || 0); c.restore(); drawHand(c, kol[0] * s, kol[1] * s, a, s * 0.1, poz, { skin: G.skin, side: 1 }); c.restore();
}
