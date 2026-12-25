// Yayın paketi (madde 27): www/ klasörünü dist/ içine küçültür; bütün modüller birkaç dosyada birleşir.
// Kullanım: npm install && npm run build   (oyunun kendisi paketsiz de çalışır: npm run serve)
import { build, transform } from "esbuild";
import { createHash } from "node:crypto";
import { cp, rm, readFile, writeFile, readdir, stat } from "node:fs/promises";
const W = new URL("../www/", import.meta.url).pathname, D = new URL("../dist/", import.meta.url).pathname;
await rm(D, { recursive: true, force: true });
await cp(W, D, { recursive: true, filter: s => !s.startsWith(W + "js") });
// ses işçisi ayrı bir dosyadır; adı ana pakete içerik damgasıyla yazılır
const ORTAK = { outdir: D + "js", bundle: true, format: "esm", minify: true, target: "es2022", charset: "utf8", logLevel: "warning" };
await build({ ...ORTAK, entryPoints: [W + "js/sesisci.js"], entryNames: "[name]-[hash]" });
const ISCI = (await readdir(D + "js")).find(f => f.startsWith("sesisci-"));
const isciAdi = { name: "isci", setup: b => b.onLoad({ filter: /\/isci\.js$/ }, async a => ({ contents: (await readFile(a.path, "utf8")).replace("./sesisci.js\", import", ISCI ? `./${ISCI}", import` : ""), loader: "js" })) };
await build({ plugins: [isciAdi], entryPoints: [W + "js/main.js"], outdir: D + "js", bundle: true, splitting: true, format: "esm", minify: true, target: "es2022", charset: "utf8", entryNames: "[name]-[hash]", chunkNames: "p-[hash]", logLevel: "warning" });
// Dosya adına içeriğin damgası eklenir: tarayıcıda kalmış eski bir dosya yeni sürümün sayfasıyla karışmaz
const AD = {}, koy = async (ad, veri) => { const n = ad.lastIndexOf("."), yeni = ad.slice(0, n) + "-" + createHash("sha256").update(veri).digest("hex").slice(0, 8) + ad.slice(n); await rm(D + ad, { force: true }); await writeFile(D + yeni, veri); AD[ad] = yeni; };
await koy("simge.woff2", await readFile(W + "simge.woff2")); const SIMGE = AD["simge.woff2"]; delete AD["simge.woff2"];
for (const c of ["style.css", "oyunlar.css"]) await koy(c, (await transform((await readFile(W + c, "utf8")).replace("simge.woff2", SIMGE), { loader: "css", minify: true })).code);
// Yükleme ekranı klasik betiktir, main.js'e bağlı değildir: ayrıca konur; çubuğun ölçüsü paketin kendi boyudur
await koy("js/yukle.js", (await transform(await readFile(W + "js/yukle.js", "utf8"), { minify: true, target: "es2020" })).code);
const bul = async bas => (await readdir(D + "js")).find(f => f.startsWith(bas)), ana = await bul("main-"), kb = async p => Math.round((await stat(D + "js/" + p)).size / 1000);
AD["js/main.js"] = "js/" + ana;
let html = (await readFile(D + "index.html", "utf8")).replace(/data-kb="\d+" data-en="\d+"/, `data-kb="${await kb(ana)}" data-en="${await kb(await bul("p-"))}"`);
for (const [eski, yeni] of Object.entries(AD)) { if (html.split(`"${eski}"`).length !== 2) throw new Error("index.html içinde bir kez geçmeli: " + eski); html = html.replace(`"${eski}"`, `"${yeni}"`); }
await writeFile(D + "index.html", html);
const js = (await readdir(D + "js")).map(f => `"./js/${f}"`).join(", ");
let sw = await readFile(D + "sw.js", "utf8");
sw = sw.replace(/const FILES = \[[\s\S]*?\n\];/, `const FILES = ["./", "./index.html", "./${AD["style.css"]}", "./${AD["oyunlar.css"]}", "./${SIMGE}", "./manifest.json", "./icons/icon.svg", "./img/s/acilis.jpg", ${js}];`);
await writeFile(D + "sw.js", sw);
console.log("dist/ hazır:", js.split(",").length, "js dosyası");
