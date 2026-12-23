// Yayın paketi (madde 27): www/ klasörünü dist/ içine küçültür; bütün modüller birkaç dosyada birleşir.
// Kullanım: npm install && npm run build   (oyunun kendisi paketsiz de çalışır: npm run serve)
import { build, transform } from "esbuild";
import { cp, rm, readFile, writeFile, readdir, stat } from "node:fs/promises";
const W = new URL("../www/", import.meta.url).pathname, D = new URL("../dist/", import.meta.url).pathname;
await rm(D, { recursive: true, force: true });
await cp(W, D, { recursive: true, filter: s => !s.startsWith(W + "js") });
await build({ entryPoints: [W + "js/main.js"], outdir: D + "js", bundle: true, splitting: true, format: "esm", minify: true, target: "es2022", chunkNames: "p-[hash]", logLevel: "warning" });
for (const c of ["style.css", "oyunlar.css"]) await writeFile(D + c, (await transform(await readFile(W + c, "utf8"), { loader: "css", minify: true })).code);
// Yükleme ekranı klasik betiktir, main.js'e bağlı değildir: ayrıca konur; çubuğun ölçüsü paketin kendi boyudur
await writeFile(D + "js/yukle.js", (await transform(await readFile(W + "js/yukle.js", "utf8"), { minify: true, target: "es2020" })).code);
const kb = async p => Math.round((await stat(D + "js/" + p)).size / 1000), sozluk = (await readdir(D + "js")).find(f => f.startsWith("p-"));
await writeFile(D + "index.html", (await readFile(D + "index.html", "utf8")).replace(/data-kb="\d+" data-en="\d+"/, `data-kb="${await kb("main.js")}" data-en="${await kb(sozluk)}"`));
const js = (await readdir(D + "js")).map(f => `"./js/${f}"`).join(", ");
let sw = await readFile(D + "sw.js", "utf8");
sw = sw.replace(/const FILES = \[[\s\S]*?\n\];/, `const FILES = ["./", "./index.html", "./style.css", "./oyunlar.css", "./manifest.json", "./icons/icon.svg", "./img/s/acilis.jpg", ${js}];`);
await writeFile(D + "sw.js", sw);
console.log("dist/ hazır:", js.split(",").length, "js dosyası");
