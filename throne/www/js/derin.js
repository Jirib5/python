// derin.js (2.71): göz hizasından bakılan avlu, sokak ve kıyı resimlerinin ölçüsü. Metreyle düşünülür: X sağa, Y yukarı, Z uzağa.
// const B = derin(vx, vy, f, goz): vx, vy ufkun ortası (resim birimi) · f: 1 metre uzaktaki 1 metrenin boyu · goz: gözün yerden yüksekliği
// B.P(X, Y, Z) → resimdeki nokta · B.m(Z): o uzaklıkta bir metrenin boyu · B.on / B.yan / B.yer: öne bakan, yan ve yatay yüzey (1 metre = U birim) · B.yerde(x, y): yerdeki resim noktası → [X, Z]
import { yanYuz, yerYuz, cokgen } from "./mimari.js";
export function derin(vx, vy, f, goz = 1.65, U = 40) {
  const P = (X, Y, Z) => [vx + X * f / Z, vy + (goz - Y) * f / Z], m = Z => f / Z;
  return {
    P, m, vx, vy, f, U, goz, z: y => goz * f / (y - vy), boy: (y, met = 1.8) => (y - vy) / goz * met,   // boy: ayağı y'de basan, met metre boyundaki kişinin resimdeki boyu
    on(c, X, Z, ciz, Y = 0) { const [x, y] = P(X, Y, Z), k = f / Z / U; c.save(); c.translate(x, y); c.scale(k, k); ciz(c); c.restore(); },
    yan(c, X, Z0, Z1, Y0, Y1, ciz) { const a = P(X, Y0, Z0), b = P(X, Y1, Z0), p = P(X, Y0, Z1), q = P(X, Y1, Z1); yanYuz(c, [a[0], b[1], a[1]], [p[0], q[1], p[1]], (Z1 - Z0) * U, (Y1 - Y0) * U, ciz); },   // ciz(g, en, boy): x yakından uzağa, y yukarıdan aşağı
    yer(c, X0, X1, Z0, Z1, ciz, Y = 0) { const a = P(X0, Y, Z1), b = P(X1, Y, Z1), p = P(X0, Y, Z0), q = P(X1, Y, Z0); yerYuz(c, [a[1], a[0], b[0]], [p[1], p[0], q[0]], (X1 - X0) * U, (Z1 - Z0) * U, ciz); },   // ciz(g, en, boy): y uzaktan yakına
    cok(c, r, ...L) { cokgen(c, r, L.map(q => P(...q))); },
  };
}
