// Giysi (2.72): yarım boy kişilerin üstündeki. Divana, çarşıya, kapıya gelen herkes işine göre giyinir: samur kürk yalnız beyin, tüccarın sırtında;
// hoca geniş devrik yakalı cübbeyle, köylü çapraz kapanan mintanla, esnaf gömleğinin üstünde yelekle, asker ilikli dolamayla gelir.
// giysiSec(id, L) → eklenecek { yaka, des, fur, yen, astar, dugme, gen } · caprazOn / cubbeOn: iki yeni yakanın çizimi (talker.js bustBody)
const ton = (h, k) => { const n = parseInt(h.slice(1), 16), c = v => Math.max(0, Math.min(255, Math.round(v * k))); return "#" + ((1 << 24) | (c(n >> 16) << 16) | (c((n >> 8) & 255) << 8) | c(n & 255)).toString(16).slice(1); };
const oz = id => { let h = 2166136261; for (const c of String(id)) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0; return Math.imul(h ^ (h >>> 13), 1540483477) >>> 0; };
const KETEN = ["#e6dcc6", "#ddd2b8", "#efe6d4", "#d6cbb2", "#dfd8cc"], ASTAR = ["#7a2a2a", "#2f4a5a", "#8a6a3a", "#3a5a44", "#5a3a5a", "#c9b48a"], KURK = ["#6a4a2e", "#4a3626", "#7a5a3a", "#3a2c24", "#8a6a48"];
const sec = (h, k, L) => L[(h >>> k) % L.length], BELLEK = new Map();

export function giysiSec(id, L) {
  const ak = [id, L.hat, L.robe, L.fur || "", L.skin, L.beard].join("|"); let g = BELLEK.get(ak); if (g) return g;
  const h = oz(ak), s = (k, l) => sec(h, k, l), kurklu = !!L.fur, H = L.hat || "", U = (h >>> 3) % 100;
  const kurk = () => U % 4 === 0 ? { yaka: "kakum", fur: "#efe8da" } : { yaka: "kurk", fur: kurklu ? L.fur : s(6, KURK) };
  const duz = des => ({ fur: null, des }), yelek = () => ({ fur: null, yaka: "kol", yen: s(9, KETEN), kolcak: false, des: s(12, ["yok", "nokta", "yok", "yok"]), dugme: s(5, ["top", "bag", "top"]) });
  const capraz = () => ({ fur: null, yaka: "capraz", des: s(12, ["yok", "cizgi", "serit", "yok", "nokta"]) }), cubbe = () => ({ fur: null, yaka: "cubbe", astar: s(9, ASTAR), des: "yok", dugme: "top" });
  if (L.woman) g = kurklu ? { des: s(8, ["lale", "nar", "bulut"]) } : { fur: null, des: s(8, ["yok", "nokta", "lale", "cizgi", "yok", "nar"]), dugme: s(5, [undefined, "top", "top"]) };
  else if (L.mail || H === "frenk") g = { fur: null, des: "yok", dugme: "top" };
  else if (/orfi|sikke/.test(H)) g = cubbe();
  else if (/kallavi|selimi|mucevveze|kavuk/.test(H)) g = kurklu || U < 46 ? { ...kurk(), des: s(12, ["nar", "bulut", "kaplan", "lale", "yaprak", "nokta", "hilal"]) } : U < 68 ? cubbe() : U < 84 ? { yaka: "dik", fur: null, des: s(12, ["bulut", "yok", "nokta", "nar"]) } : duz(s(12, ["yaprak", "serit", "nokta", "lale"]));
  else if (/bork|migfer/.test(H)) g = U < 55 ? { yaka: "dik", fur: null, des: "yok" } : duz(s(12, ["yok", "nokta", "cizgi"]));
  else if (kurklu) g = { ...kurk(), des: s(12, ["nokta", "serit", "nar", "yok", "lale"]) };
  else if (H === "sarik") g = U < 30 ? cubbe() : U < 52 ? capraz() : U < 66 ? yelek() : U < 78 ? kurk() : { ...duz(s(12, ["serit", "cizgi", "nokta", "yok"])), dugme: s(5, [undefined, "top", "bag"]) };
  else g = U < 36 ? capraz() : U < 70 ? yelek() : U < 80 ? cubbe() : { ...duz(s(12, ["yok", "cizgi", "serit"])), dugme: s(5, ["bag", "top", undefined]) };
  if (!L.woman) g.gen = s(17, [0.94, 1, 1.05, 0.98, 1.02, 0.96]);
  if (BELLEK.size > 500) BELLEK.clear(); BELLEK.set(ak, g); return g;
}
// sarayın ve şehrin bilinen yüzleri: her birinin kumaşı ve yakası kendinindir (talker.js LOOKS'a eklenir; ayaktaki küçük hâli de aynısını giyer)
const C = (astar, o) => ({ yaka: "cubbe", astar, des: "yok", dugme: "top", ...o }), M = (des = "yok", o) => ({ yaka: "capraz", des, ...o }), Y = (yen, o) => ({ yaka: "kol", yen, kolcak: false, des: "yok", dugme: "bag", ...o });
export const KADRO = {
  anne: { des: "nar" }, ismihan: { des: "lale" }, kethuda: { des: "yok", dugme: "top" }, baba: { yaka: "kurk", des: "kaplan" }, murad: { yaka: "kurk", des: "bulut" }, sokollu: { yaka: "kurk", des: "yaprak" },
  hoca: C("#6a6478"), kadi: C("#6a5a44"), muderris: C("#7a6a4a"), hamdi: C("#c2ad82"), abdi: C("#8a6a3a"), hekim: C("#7a3a2a"), muhtesip: C("#8a7a5a"), dervis: C("#857654", { dugme: "bag" }), musa: C("#8a5a2a"),
  ferhad: { yaka: "dik", des: "yok" }, subasi: { yaka: "dik", des: "yok" }, muhafiz: { yaka: "dik", des: "yok" }, davud: { des: "yok" }, alaybey: { yaka: "kurk", des: "nokta" }, hizir: { yaka: "kurk", des: "yok" },
  bayram: { yaka: "kurk", des: "lale" }, omer: { yaka: "kurk", des: "serit" }, huseyin: { yaka: "kurk", des: "yaprak" }, yoruk: { yaka: "kurk", fur: "#d2c3a0", des: "yok" }, tuccar: { des: "serit", dugme: "top" }, agop: { des: "cizgi", dugme: "top" }, katip: { des: "nokta", dugme: "top" }, talebe: { des: "cizgi", dugme: "top" },
  ali: M(), yahya: M("cizgi"), simitci: M("cizgi"), mahmud: M(), ulak: M(), kervanci: M("serit"), hasta: M(), arzuhalci: M(), bostanci: Y("#ddd2b8"), seyis: Y("#cfc2a4"), kerem: Y("#d8ccb0"), asci: { des: "yok", dugme: "top" },
};
// verilmeyen ne varsa giysiSec'ten tamamlanır; yakası ya da kumaşı elle seçilmiş kişiye dokunulmaz
export function giydir(id, L, ver = L) {
  if (L.yaka !== undefined || L.des !== undefined || L.plume) return L;
  const g = giysiSec(id, { ...L, fur: ver.fur }); for (const k in g) if (k === "fur" || L[k] === undefined) L[k] = g[k]; return L;
}

// çapraz kapanan mintan: sağ ön solun üstüne biner, boyunda gömlek üçgeni kalır. top: omuz hizası, sh: omuz genişliği
export function caprazOn(c, s, sh, top, L, line, lw) {
  const ax = -sh * 0.05, ay = top + s * 0.165, bx = -sh * 0.5, by = s * 0.03, trim = L.trim || "#b89a5a", inner = L.inner || "#e6dcc6", ust = top - s * 0.014;
  c.lineJoin = c.lineCap = "round";
  // biten önün gölgesi ve kumaşın çekilişi
  c.strokeStyle = "rgba(20,8,14,.16)"; c.lineWidth = s * 0.03; c.beginPath(); c.moveTo(ax - s * 0.014, ay); c.quadraticCurveTo(-sh * 0.26, top + s * 0.3, bx - s * 0.02, by); c.stroke();
  c.strokeStyle = "rgba(20,8,14,.2)"; c.lineWidth = lw * 0.8; for (const [x0, y0, x1, y1] of [[0.3, 0.16, 0.06, 0.36], [0.46, 0.26, 0.2, 0.44], [-0.44, 0.2, -0.4, 0.4]]) { c.beginPath(); c.moveTo(sh * x0, top + s * y0); c.quadraticCurveTo(sh * (x0 + x1) / 2 + s * 0.006, top + s * (y0 + y1) / 2 + s * 0.02, sh * x1, top + s * y1); c.stroke(); }
  // gömlek
  c.beginPath(); c.moveTo(-sh * 0.26, ust); c.lineTo(ax, ay); c.lineTo(sh * 0.26, ust); c.closePath(); const g = c.createLinearGradient(0, top, 0, ay); g.addColorStop(0, ton(inner, 0.78)); g.addColorStop(0.5, inner); g.addColorStop(1, ton(inner, 0.94)); c.fillStyle = g; c.fill();
  c.strokeStyle = ton(inner, 0.72); c.lineWidth = lw * 0.7; c.beginPath(); c.moveTo(0, top + s * 0.03); c.quadraticCurveTo(-s * 0.008, top + s * 0.09, ax + s * 0.004, ay - s * 0.016); c.stroke();
  // iki önün kenarı: şerit boyundan beline iner
  const kenar = yol => { c.lineCap = "butt"; c.strokeStyle = line; c.lineWidth = s * 0.027; yol(); c.stroke(); c.strokeStyle = trim; c.lineWidth = s * 0.018; c.stroke(); c.strokeStyle = ton(trim, 1.22); c.lineWidth = s * 0.004; c.stroke(); };
  kenar(() => { c.beginPath(); c.moveTo(-sh * 0.27, ust); c.quadraticCurveTo(-sh * 0.2, top + s * 0.08, ax, ay + s * 0.004); });
  kenar(() => { c.beginPath(); c.moveTo(sh * 0.27, ust); c.quadraticCurveTo(sh * 0.16, top + s * 0.1, ax, ay); c.quadraticCurveTo(-sh * 0.26, top + s * 0.3, bx, by); });
  // kenarı tutan iki kaytan bağ
  c.strokeStyle = ton(trim, 0.72); c.lineCap = "round"; c.lineWidth = s * 0.007; for (const [x, y] of [[-sh * 0.115, top + s * 0.212], [-sh * 0.3, top + s * 0.336]]) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - s * 0.02, y + s * 0.006, x - s * 0.034, y + s * 0.024); c.moveTo(x, y); c.quadraticCurveTo(x - s * 0.01, y + s * 0.02, x - s * 0.01, y + s * 0.038); c.stroke(); c.fillStyle = trim; c.beginPath(); c.arc(x, y, s * 0.0075, 0, Math.PI * 2); c.fill(); }
}
// cübbenin devrik yakası: omuzdan göğse geniş, aşağıda daralır; astarın rengi görünür
export function cubbeOn(c, s, sh, top, L, line, lw) {
  const as = L.astar || "#7a2a2a";
  for (const k of [-1, 1]) {
    const yol = () => { c.beginPath(); c.moveTo(k * sh * 0.22, top - s * 0.014); c.bezierCurveTo(k * sh * 0.4, top - s * 0.006, k * sh * 0.6, top + s * 0.03, k * sh * 0.64, top + s * 0.1); c.bezierCurveTo(k * sh * 0.6, top + s * 0.2, k * sh * 0.5, top + s * 0.3, k * sh * 0.43, s * 0.03); c.lineTo(k * sh * 0.3, s * 0.03); c.closePath(); };
    c.save(); c.translate(k * s * 0.008, s * 0.01); yol(); c.fillStyle = "rgba(20,8,14,.16)"; c.fill(); c.restore();
    yol(); const g = c.createLinearGradient(k * sh * 0.24, 0, k * sh * 0.62, 0); g.addColorStop(0, ton(as, 0.8)); g.addColorStop(0.5, as); g.addColorStop(1, ton(as, 0.9)); c.fillStyle = g; c.fill(); c.strokeStyle = line; c.lineWidth = lw; c.stroke();
    c.strokeStyle = ton(as, 1.24); c.lineWidth = lw * 0.9; c.beginPath(); c.moveTo(k * sh * 0.34, top + s * 0.004); c.bezierCurveTo(k * sh * 0.52, top + s * 0.02, k * sh * 0.58, top + s * 0.07, k * sh * 0.58, top + s * 0.11); c.bezierCurveTo(k * sh * 0.54, top + s * 0.2, k * sh * 0.46, top + s * 0.3, k * sh * 0.395, s * 0.03); c.stroke();
  }
}
