// Ten renginin tonları (surat.js kullanır): ten #rrggbb
const n3 = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }, sk = v => Math.max(0, Math.min(255, Math.round(v)));
export const koy = (h, k) => { if (!h || h[0] !== "#") return h; const [a, b, c] = n3(h); return `rgb(${sk(a * k)},${sk(b * k)},${sk(c * k)})`; };
// gölgesi sıcak: ten koyulurken kırmızısı en az, mavisi en çok azalır
export const golge = (h, k) => { if (!h || h[0] !== "#") return h; const [a, b, c] = n3(h); return `rgb(${sk(a * (k + (1 - k) * 0.22))},${sk(b * k)},${sk(c * (k - (1 - k) * 0.06))})`; };
export const kar = (h, g, k) => { const a = n3(h), b = n3(g); return "#" + a.map((v, i) => sk(v + (b[i] - v) * k).toString(16).padStart(2, "0")).join(""); };
