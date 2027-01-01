// arkasira.js (2.71): konuşma sahnesinde öndeki konuşanın gerisinde duranlar. İçeride duvar boyunca giden sedirde oturur (dizi, eli, dönüşü kişiye göre),
// dışarıda ayakta dururlar; boyları sahnenin ufkuna uyar. siraKur yerleri hesaplar, siraCiz çizer.
import { seated } from "./oturan.js";
import { person } from "./life.js";
import { kisi } from "./hareket.js";
import { VEZIR } from "./basliklar.js";
import { olcu } from "./sahne3.js";
import { azHareket, cik } from "./canli.js";

const IC = new Set(["divan", "harem", "gece", "kardes"]), AYAK = new Set(["kardes"]);
export const icMi = bg => IC.has(bg);
const DURUS = {   // oturuş, el: herkesin alışkanlığı başka (Kubbealtı sayfasıyla aynı)
  sokollu: ["bagdas", "tesbih"], lala: ["bagdas", "diz"], piyale: ["dik", "diz"], kilicali: ["bagdas", "sakal"], sinan: ["diz", "kavus"], ozdemir: ["dik", "diz"], ferhad: ["bagdas", "kusak"], siyavus: ["diz", "diz"], cigala: ["dik", "diz"],
  tiryaki: ["bagdas", "tesbih"], kuyucu: ["diz", "sakal"], nasuh: ["bagdas", "kusak"], halil: ["diz", "kavus"], okuz: ["bagdas", "diz"],
};
const say = id => [...String(id || "a")].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const durus = id => DURUS[id] || (DURUS[id] = (h => [["bagdas", "diz", "dik"][h % 3], ["diz", "kavus", "kusak", "tesbih", "sakal"][(h >> 3) % 5]])(say(id)));
// ayakta: hünkârın önünde el kavuşturulur; kiminin bir eli kuşağında
const EL = [{ armTo: [0.035, -0.5], backTo: [-0.03, -0.495] }, { armTo: [0.03, -0.565], backTo: [-0.035, -0.555] }, { armTo: [0.1, -0.49] }];
// başlığın tepesi (boyun katı): oturan · ayakta
const tepe = (L, ot) => { const b = VEZIR[L.hat] ? 0.94 : L.plume ? 0.98 : L.hat === "orfi" ? 0.92 : L.hat === "bork" || L.hat === "kulah" ? 0.9 : 0.87; return ot ? b : b + 0.2; };

// Kaç kişi, konuşan var mı: x (sahne içinde), boy ve ayağının/oturduğu yerin y'si
export function siraKur(w, h, bg, ids, konusan, look) {
  const { k, x: X, y: Y } = olcu(w, h), ot = IC.has(bg) && !AYAK.has(bg), n = ids.length, en = ot ? 0.38 : 0.3;
  const zemin = ot ? Y + 640 * k : Math.min(h * 0.995, Y + 792 * k), tam = ot ? 436 * k : 484 * k;
  const c0 = konusan ? w * 0.28 + h * 0.225 : w * 0.5 - Math.min(w * 0.5, tam * en * n * 0.62) + tam * en * 0.5, c1 = konusan ? w - tam * (ot ? 0.212 : 0.17) : w - c0, ara = c1 - c0;
  const s = Math.min(tam, n > 1 ? Math.max(tam * 0.74, (ara / (n - 1)) / en) : tam);
  return ids.map((id, i) => {
    const q = n === 1 ? (konusan ? 0.72 : 0.5) : konusan && n === 2 ? 0.24 + i * 0.72 : i / (n - 1), L = look(id) || {}, cocuk = L.age && L.age < 13 ? 0.72 : 1;
    return { id, L, x: c0 + ara * q, y: zemin - (ot ? 0 : (n > 2 && i % 2 ? 10 * k : 0)), s: s * cocuk, ot, tepe: s * cocuk * tepe(L, ot) };
  });
}
// g: 0→1 sahneye girişi · dinle: konuşan söz alırken başını sallar
export function siraCiz(c, P, { t, i, ex, g, dinle, w }) {
  const o = kisi(P.L, P.id), dir = P.x > w / 2 ? -1 : 1, z = t + i * 1.7, az = azHareket(); c.save(); c.globalAlpha *= Math.min(1, g * 1.6);
  if (P.ot) { const [oturus, el] = durus(P.id), kadin = o.hat === "yasmak"; c.translate(0, (1 - cik(g)) * P.s * 0.05); seated(c, P.x, P.y, P.s, { ...o, seed: say(P.id) % 23, t: z, dir, pose: "lap", oturus: kadin ? "diz" : oturus, el: kadin ? "kavus" : el, cushion: false, say: dinle ? false : undefined, expr: ex, yaka: o.yaka, des: P.L.des || o.des }); }
  else { const yuru = !az && g < 1; person(c, P.x + (1 - cik(g)) * w * 0.12, P.y, P.s, { ...o, seed: say(P.id) % 23, t: z, dir: yuru ? -1 : dir, act: yuru ? "walk" : "stand", look: 0.5, ...(yuru ? null : EL[o.hat === "yasmak" ? 0 : say(P.id) % 3]), say: dinle ? false : undefined, expr: ex, sade: 1 }); }
  c.restore();
}
