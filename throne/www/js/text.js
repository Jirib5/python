// Anlatımı okunur kılmak: paragrafları ayır, konuşmaları vurgula, kazanımları ve ipuçlarını rozet yap, sesli oku.
import { _t, isEN } from "./i18n.js";
import { esc } from "./util.js";
import { settings } from "./audio.js";


// Puanlar ve kazanımlar anlatımdan ayrı gösterilsin: sahnede yalnız hikâye, kazanımlar alttaki şeritte.
export const SIDE = /^(Gelişim|Tekrar|Kritik|Durum|Gains|Repeat|Critical|Status):/;
export function splitNarr(text) {
  const paras = String(text || "").split(/\n{2,}/).map(p => p.trim()).filter(Boolean);
  const side = paras.filter(p => SIDE.test(p));
  // Yalnızca son kazanım öbeği (en yeni) gösterilir; eskileri hikâyeyi kalabalıklaştırmasın.
  const lastStory = paras.reduce((a, p, i) => SIDE.test(p) ? a : i, -1);
  const fresh = paras.filter((p, i) => SIDE.test(p) && i > lastStory - 1);
  return { story: formatNarr(paras.filter(p => !SIDE.test(p)).join("\n\n")), side: formatNarr((fresh.length ? fresh : side.slice(-1)).join("\n\n")), has: side.length > 0 };
}

// "Zekâ 15,0 → 14,9" ya da "Zekâ −": kazanç değil, kayıp rozeti
const deger = s => parseFloat(s.replace(",", "."));
const dustu = g => { const d = g.match(/([\d.,]+) → ([\d.,]+)$/); return d ? deger(d[2]) < deger(d[1]) : / −$/.test(g); };
export function formatNarr(text) {
  const paras0 = String(text || "").split(/\n{2,}/).map(p => p.trim()).filter(Boolean);
  // Bir söz birkaç paragrafa yayılıyorsa her paragrafta ayrı tırnağa al (yoksa ikinci paragraf anlatım gibi küçük görünür)
  let carry = false;
  const paras = paras0.map(p => {
    if (carry) p = '"' + p;
    const odd = ((p.match(/"/g) || []).length % 2) === 1;
    if (odd) p += '"';
    carry = odd;
    return p;
  });
  const story = paras.filter(p => !/^(Gelişim|İpucu|Kritik|Durum|Öğrendin|Tekrar|Yetmedi|Gains|Clue|Critical|Status|Learned|Repeat|Not enough):/.test(p)).length;
  let n = 0;
  return paras.map(p => {
    let m;
    if ((m = p.match(/^(?:Gelişim|Gains): (.*?)(?: \((.*)\))?$/))) {
      const chips = m[1].split(", ").map(g => { const k = g.match(/^(.*) ([+−])([\d.,]+)$/); return k ? `<span class="gain${k[2] === "−" ? " loss" : ""}"><b>${k[2]}${esc(k[3])}</b> ${esc(k[1])}</span>` : `<span class="gain${dustu(g) ? " loss" : ""}">${esc(g)}</span>`; }).join("");
      return `<div class="gains">${chips}${m[2] ? `<span class="gain low">${esc(m[2])}</span>` : ""}</div>`;
    }
    if ((m = p.match(/^(?:Öğrendin|Learned): (.*)$/))) return _t`<div class="clue fact"><b>Öğrendin</b><span>${esc(m[1])}</span></div>`;
    if ((m = p.match(/^(?:Yetmedi|Not enough): (.*)$/))) return `<div class="need-warn"><b>⚠</b><span>${esc(m[1])}</span></div>`;
    if ((m = p.match(/^(?:Tekrar|Repeat): (.*)$/))) return `<div class="gains"><span class="gain low">${esc(m[1])}</span></div>`;
    if ((m = p.match(/^(?:İpucu|Clue): (.*)$/))) return _t`<div class="clue"><b>İpucu</b><span>${esc(m[1])}</span></div>`;
    if ((m = p.match(/^(?:Durum|Status): (.*)$/))) return `<div class="gains">${m[1].split(" · ").map(x => `<span class="gain stat">${esc(x)}</span>`).join("")}</div>`;
    if (/^(?:Kritik|Critical):/.test(p)) return `<div class="gains">${p.split(" · ").map(x => `<span class="gain stat">${esc(x)}</span>`).join("")}</div>`;
    n++;
    const old = story > 2 && n <= story - 2;
    const br = x => esc(x).split("\n").join("<br>");
    if (!/"/.test(p)) return `<p class="tell${old ? " old" : ""}">${br(p)}</p>`;
    // Konuşma: anlatım italik, uzun alıntılar ayrı bir söz balonu; kısa alıntılar satır içinde vurgulanır
    // tırnakları derinliğe göre ayır: iç içe alıntılar ("… \"Zigetvar\" …") sözün içinde kalır
    const parts = []; { let cur = "", d = 0;
      for (let i = 0; i < p.length; i++) {
        const c = p[i];
        if (c !== '"') { cur += c; continue; }
        const prev = p[i - 1] || " ", next = p[i + 1] || " ";
        const opening = d === 0 || (/[\s(—:]/.test(prev) && /\S/.test(next));
        if (d === 0) { if (cur) parts.push(cur); cur = '"'; d = 1; }
        else if (opening) { cur += "“"; d++; }
        else if (d > 1) { cur += "”"; d--; }
        else { parts.push(cur + '"'); cur = ""; d = 0; }
      }
      if (cur) parts.push(d ? cur + '"' : cur); }
    kuruAt(parts); const blocks = []; let line = "";
    const flush = () => { if (line.trim()) blocks.push(`<span class="dlg-n">${line.trim()}</span>`); line = ""; };
    for (const s of parts) {
      if (/^"[^"]+"$/.test(s) && s.length > 26) { flush(); blocks.push(`<q class="dlg-q">${br(s.slice(1, -1))}</q>`); }
      else if (/^"[^"]+"$/.test(s)) line += `<span class="say">“${br(s.slice(1, -1))}”</span>`;
      else line += br(s);
    }
    flush();
    return `<div class="dlg talk${old ? " old" : ""}">${blocks.join("")}</div>`;
  }).join("");
}

// "Sabır," diyor. "Acele etme." → "Sabır. Acele etme."  Uzun söz kendi satırında durur; ardındaki "diyor." / "he says." tek başına satır olmaz.
const KURU = /^\s*(?:diyor|dedi|der|diyorlar|dediler|diye (?:soruyor|ekliyor|cevap veriyor)|(?:he|she|they) (?:says?|said|asks?|asked|adds?|answers?))([.,:;])(?=\s|$)\s*/;
function kuruAt(P) {   // P: ["anlatım", "\"söz\"", …]
  const soz = x => /^"[^"]+"$/.test(x || ""), kapa = (x, u) => x.slice(0, -1).replace(/,$/, "").replace(/([^.!?…])$/, "$1" + u);
  for (let i = 0; i < P.length - 1; i++) {
    const m = soz(P[i]) && P[i + 1].match(KURU); if (!m) continue; const kalan = P[i + 1].slice(m[0].length);
    if (!kalan && soz(P[i + 2])) { if (/they|ler|lar/.test(m[0])) continue; /* soran başka, cevap veren başka */ const y = kapa(P[i], m[1] === "," ? "," : ".") + " " + P[i + 2].slice(1); if (y.length > 28) P.splice(i--, 3, y); }
    else if (P[i].length > 28 && m[1] !== ",") { P[i] = kapa(P[i], ".") + '"'; if (kalan) P[i + 1] = kalan; else P.splice(i + 1, 1); }
  }
  return P;
}

// Seçenek metnindeki "(20 dk)" kısmı ayrı bir rozet olur.
export function formatChoice(text) {
  text = String(text).replace(/"([^"]*)"/g, "“$1”").replace(/^[\u{1F3F9}\u{1F5FA}\u265F]\uFE0F?\s*/u, "");   // yay, harita ve piyon zaten düğmenin yuvarlak simgesinde
  const m = text.match(/^(.*?)\s*\(([^()]*\b(?:dk|sa|saat|akçe|min|h|hr|hrs|hours?)\b[^()]*)\)$/);
  if (!m) return esc(text);
  // "5 akçe, 10 dk": her parça kendi simgesiyle; akçe parayla, süre saatle
  return `<span>${esc(m[1])}</span>` + (/^\d+ akçe, \d+ \S+$/.test(m[2]) ? m[2].split(", ") : [m[2]]).map(p => `<span class="dur${/akçe/.test(p) ? " pr" : ""}">${esc(p)}</span>`).join("");
}
