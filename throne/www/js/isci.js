// İşçi kapısı (2.14.0): ses hesabını sesisci.js'e gönderir. İşçi açılamazsa (eski tarayıcı, engelli sayfa) null döner,
// isteyen yer sesi eskisi gibi kendisi üretir.
let W, no = 0; const B = new Map();
const kapat = () => { if (W) W.terminate(); W = null; for (const f of B.values()) f(null); B.clear(); };
function ac() {
  if (W !== undefined) return W;
  try {
    W = new Worker(new URL("./sesisci.js", import.meta.url), { type: "module" }); const z = setTimeout(kapat, 8000);
    W.onmessage = e => { const [n, r] = e.data; if (!n) { clearTimeout(z); return; } const f = B.get(n); B.delete(n); if (f) f(r); };
    W.onerror = W.onmessageerror = () => { clearTimeout(z); kapat(); };
  } catch (e) { W = null; }
  return W;
}
export const isciVar = () => !!ac();
export const iste = (tur, ...a) => ac() ? new Promise(f => { B.set(++no, f); W.postMessage([no, tur, ...a]); }) : Promise.resolve(null);
