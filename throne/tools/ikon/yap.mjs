// Telefon simgelerini çizer ve www/icons içine yazar: node tools/ikon/yap.mjs   (playwright kurulu olmalı; python3 ve Pillow varsa dosyalar küçültülür)
import { createServer } from "node:http";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
const KOK = new URL("../../", import.meta.url).pathname, { chromium } = createRequire(import.meta.url)("playwright");
const TUR = { js: "text/javascript", html: "text/html", css: "text/css", json: "application/json", woff2: "font/woff2", svg: "image/svg+xml", png: "image/png" };
const sn = createServer(async (q, r) => { const y = decodeURIComponent(q.url.split("?")[0]); if (y === "/bos") { r.writeHead(200, { "content-type": "text/html" }); return r.end("<!doctype html><title>simge</title>"); } try { const v = await readFile(KOK + (y.startsWith("/tools/") ? y.slice(1) : "www" + y)); r.writeHead(200, { "content-type": TUR[y.split(".").pop()] || "application/octet-stream" }); r.end(v); } catch (e) { r.writeHead(404); r.end(); } }).listen(0, "127.0.0.1");
await new Promise(t => sn.once("listening", t));
const b = await chromium.launch(), s = await b.newPage(); await s.goto(`http://127.0.0.1:${sn.address().port}/bos`);
// [ad, boy, seçenek]
const L = [["ikon-512", 512, {}], ["ikon-192", 192, {}], ["ikon-maske-512", 512, { maske: true }], ["ikon-maske-192", 192, { maske: true }], ["ikon-180", 180, {}], ["ikon-64", 64, { kucuk: true }]];
await mkdir(KOK + "www/icons", { recursive: true });
for (const [ad, boy, o] of L) {
  const d = await s.evaluate(async ([boy, o]) => {
    const { ikonCiz } = await import("/tools/ikon/ciz.js"); let v = document.createElement("canvas"); v.width = v.height = 1536; const c = v.getContext("2d"); c.scale(3, 3); await ikonCiz(c, m => import(`/js/${m}.js`), o);
    while (v.width > boy) { const n = Math.max(boy, Math.ceil(v.width / 2)), z = document.createElement("canvas"); z.width = z.height = n; const e = z.getContext("2d"); e.imageSmoothingQuality = "high"; e.drawImage(v, 0, 0, n, n); v = z; }
    return v.toDataURL("image/png");
  }, [boy, o]);
  const yol = KOK + `www/icons/${ad}.png`; await writeFile(yol, Buffer.from(d.split(",")[1], "base64"));
  spawnSync("python3", ["-c", "import sys; from PIL import Image as I; p = sys.argv[1]; r = I.open(p).convert('RGB'); r.quantize(256, palette=r.quantize(256, method=I.Quantize.MAXCOVERAGE), dither=I.Dither.FLOYDSTEINBERG).save(p, optimize=True)", yol]);
  console.log(ad, boy, (await readFile(yol)).length);
}
await b.close(); sn.close();
