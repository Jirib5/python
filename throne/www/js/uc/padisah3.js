// Ordunun önünde padişah (2.80): ak atı, sorguçlu kavuğu, arkasında ak tuğlar ve al sancak. Yeri çağıran sahne söyler.
import * as T from "./three.js";
import { Kalip } from "./kalip.js";
import { padAtli, ILK } from "./padfig3.js";
import { atMat } from "./at3.js";
// gor: kusam.js padGor'un tarifi; verilmezse eski hazır kılık
export function padisahKur(S, { renk = "#a2263f", yon = 0, olcek = 1.9, gor = null } = {}) {
  const mK = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), mM = new T.MeshPhongMaterial({ vertexColors: true, specular: "#fff0d0", shininess: 46 }), aK = mK.clone(), aM = mM.clone(), U = atMat(aK), ana = new T.Group(), kisi = new T.Group(), L = []; atMat(aM, U);
  const koy = (g, k, m) => { if (!k.p.length) return; const x = new T.Mesh(k.bitir(), m); x.castShadow = !!S.K.golge; x.receiveShadow = true; g.add(x); L.push(x); };
  const F = padAtli(gor && gor.at ? gor : ILK, 1); koy(ana, F.A.K, aK); koy(ana, F.A.M, aM); koy(kisi, F.K, mK); koy(kisi, F.M, mM); ana.add(kisi); let H = 0, fz = 0;
  // üç ak tuğ ve sancak direği
  const D = new Kalip(); for (const [x, h] of [[-1.15, 3.1], [-1.5, 2.7], [1.15, 3.1]]) { D.cubuk([x, 0, -1.7], [x, h, -1.7], 0.025, "#7a4a28", { n: 7 }); D.kure(0.085, "#e2b04a", { x, y: h + 0.05, z: -1.7, n: 9, m: 7 }); for (let i = 0; i < 9; i++) { const a = i * 0.7; D.cubuk([x + Math.cos(a) * 0.05, h - 0.06, -1.7 + Math.sin(a) * 0.05], [x + Math.cos(a) * 0.12, h - 0.66, -1.7 + Math.sin(a) * 0.12], 0.035, "#f3eee0", { n: 5 }); } } D.cubuk([0, 0, -2], [0, 4.3, -2], 0.032, "#7a4a28", { n: 7 }); D.kure(0.1, "#e2b04a", { y: 4.36, z: -2, n: 9, m: 7 }); koy(ana, D, mK);
  const fg = new T.PlaneGeometry(1.9, 1.25, 12, 5), fp = fg.attributes.position, f0 = fp.array.slice(), fm = new T.MeshLambertMaterial({ color: renk, side: T.DoubleSide }), fl = new T.Mesh(fg, fm); fl.position.set(-0.95, 3.6, -2); fl.castShadow = !!S.K.golge; ana.add(fl); L.push(fl);
  const cv = document.createElement("canvas"); cv.width = 190; cv.height = 125; const c = cv.getContext("2d"); c.fillStyle = renk; c.fillRect(0, 0, 190, 125); c.strokeStyle = "#e2b04a"; c.lineWidth = 7; c.strokeRect(6, 6, 178, 113); c.fillStyle = "#f6e9c8"; c.beginPath(); c.arc(88, 62, 36, 0, 7); c.fill(); c.fillStyle = renk; c.beginPath(); c.arc(103, 62, 29, 0, 7); c.fill(); const dk = new T.CanvasTexture(cv); dk.colorSpace = T.SRGBColorSpace; fm.color.set("#fff"); fm.map = dk;
  ana.scale.setScalar(olcek); ana.rotation.y = yon; ana.visible = false; S.s.add(ana); let X = null, Z = 0;
  return { ana, kare(x, z, yuk, t, dt, sakin, sev) {
    if (x == null) { ana.visible = false; X = null; return; } if (X == null) { X = x; Z = z; } const a = 1 - Math.exp(-dt * 6), vx = (x - X) * a, vz = (z - Z) * a, yur = Math.hypot(x - X, z - Z) > 0.15; X += vx; Z += vz; ana.visible = true; H += ((yur ? 1 : 0) - H) * a; fz += dt * 11 * (sakin ? 0 : 1); U.uF.value = fz; U.uH.value = sakin ? 0 : H; kisi.position.y = sakin ? 0 : Math.max(0, Math.sin(fz + 1.5)) * 0.07 * H;
    ana.position.set(X, yuk(X, Z) + (yur && !sakin ? Math.max(0, Math.sin(fz + 0.6)) * 0.14 * olcek : 0), Z); ana.rotation.y = yon + (sakin ? 0 : Math.sin(t * 0.6) * 0.05); ana.rotation.x = yur && !sakin ? -Math.sin(fz + 0.6) * 0.05 : sev && !sakin ? -0.12 : 0;
    if (!sakin) { for (let i = 0; i < fp.count; i++) { const k = (0.95 - f0[i * 3]) / 1.9; fp.setZ(i, Math.sin(k * 5 - t * 5) * 0.16 * k); } fp.needsUpdate = true; fg.computeVertexNormals(); }
  } };
}
