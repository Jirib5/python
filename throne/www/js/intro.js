// Yeni oyun akışı: dil seçimi (arama çubuklu) → devlet ve dönem → şehzadenin adı → kararmış ekranda kayan giriş yazısı.
// Ayrıca 5. gün gelen karanlık ölüm duyurusu.
import { _t, LOC } from "./i18n.js";
import { LANGS, lang, setLang } from "./lang.js";
import { isEN } from "./i18n.js";
import { sound } from "./audio.js";
import { PRINCE_NAMES } from "./config.js";

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// Her devletin kendi çöküş dönemi. Şimdilik yalnızca Osmanlı oynanır; ötekiler sırada.
export const ERAS = [
  { id: "osm", name: _t("Osmanlı Devleti"), era: _t("1566 · Kanunî'nin son seferi"), col: "#7a1f2b", open: true,
    pitch: _t("Üç kıtaya yayılmış bir cihan devleti zirvede. Ama hazine boşalıyor, ocak huzursuz, taht kavgası kapıda. Çöküşü durdurabilir misin?") },
  { id: "biz", name: _t("Bizans"), era: _t("1449 · Konstantinopolis'in son günleri"), col: "#5a2a6e", pitch: _t("Surların ardında bin yıllık bir imparatorluğun son kıvılcımı.") },
  { id: "rom", name: _t("Batı Roma"), era: _t("455 · Vandallar kapıda"), col: "#8a1a1a", pitch: _t("Roma'yı yağmadan kurtar, lejyonları yeniden topla.") },
  { id: "mis", name: _t("Mısır (Ptolemaioslar)"), era: _t("MÖ 51 · Kleopatra'nın tahtı"), col: "#b8892e", pitch: _t("Nil'in son firavunları ile Roma'nın gölgesi arasında.") },
  { id: "fra", name: _t("Fransa"), era: _t("1774 · Devrimden önce"), col: "#24406e", pitch: _t("Versay şatafatta, halk açlıkta. Devrimi önleyebilir misin?") },
  { id: "abb", name: _t("Abbâsî Halifeliği"), era: _t("1242 · Moğol fırtınası"), col: "#1f4a3a", pitch: _t("Bağdat ilimle parlıyor; doğudan bir kasırga geliyor.") },
  { id: "isp", name: _t("İspanya"), era: _t("1665 · Son Habsburg"), col: "#b0222e", pitch: _t("Gümüş filoları geliyor ama hazine iflasta, tahtın varisi hasta.") },
  { id: "saf", name: _t("Safevî Devleti"), era: _t("1694 · İsfahan'ın son baharı"), col: "#2a6ab8", pitch: _t("Yarı dünya İsfahan; ama ordular paslı, Afgan sınırı kaynıyor.") },
];

function overlay() {
  let ov = document.getElementById("ng");
  if (!ov) { ov = document.createElement("div"); ov.id = "ng"; document.body.appendChild(ov); }
  ov.hidden = false; ov.className = "";
  return ov;
}
const close = () => { const ov = document.getElementById("ng"); if (ov) { ov.hidden = true; ov.innerHTML = ""; } };

// ---------- akış: dil → devlet → ad → giriş
export function newGameFlow(done, cancel, skipLang) {
  const named = () => nameStep(given => crawl(() => done(given)), era);
  const era = () => eraStep(named, () => newGameFlow(done, cancel));
  if (skipLang) { era(); return; }
  langStep(era, () => { close(); cancel && cancel(); });
}

function langStep(next, back) {
  const ov = overlay(); ov.className = "ng-lang";
  let sel = lang();
  const items = () => {
    const q = (ov.querySelector("#ng-q").value || "").toLocaleLowerCase(LOC).trim();
    return LANGS.filter(([c, n, t]) => !q || n.toLocaleLowerCase(LOC).includes(q) || t.toLocaleLowerCase(LOC).includes(q) || c.includes(q));
  };
  const li = ([c, n, t]) => `<button type="button" class="ng-li${c === sel ? " on" : ""}" data-lang="${c}"><b>${esc(n)}</b><span>${esc(t)}</span><em>${c === "tr" || c === "en" ? _t("Tam destek") : _t("Mektuplar bu dilde")}</em></button>`;
  const list = () => {
    const L = items().filter(l => l[0] !== "tr" && l[0] !== "en");
    ov.querySelector("#ng-main").innerHTML = LANGS.filter(l => l[0] === "tr" || l[0] === "en").map(li).join("");
    ov.querySelector("#ng-list").innerHTML = L.length ? L.map(li).join("") : _t`<p class="ng-empty">Bu adla bir dil bulunamadı.</p>`;
  };
  ov.scrollTop = 0;   // önceki adımda aşağı kaydırılmışsa yeni adım başlığından başlasın
  ov.innerHTML = _t`<div class="ng-box"><p class="ng-kick">Yeni oyun · 1 / 4</p><h1>Dilini seç</h1>
    <p class="ng-sub">Oyun Türkçe ve İngilizce oynanır.</p>
    <div id="ng-main" class="ng-list ng-main" role="listbox"></div>
    <details class="ng-more"${sel !== "tr" && sel !== "en" ? " open" : ""}><summary>Mektuplar için başka dil ve alfabe</summary>
    <p class="ng-sub">Anlatım Türkçe kalır; seçtiğin dil yalnız kalemin yazdığı mektuplarda kullanılır.</p>
    <label class="ng-search"><span aria-hidden="true">⌕</span><input id="ng-q" type="search" placeholder="Dil ara… (ör. Deutsch, العربية)" autocomplete="off" aria-label="Dil ara"></label>
    <div id="ng-list" class="ng-list" role="listbox"></div></details>
    <div class="ng-acts"><button type="button" class="b s" id="ng-back">Geri</button><button type="button" class="b main" id="ng-next">Devam</button></div></div>`;
  list();
  ov.querySelector("#ng-q").addEventListener("input", list);
  const pickL = e => { const b = e.target.closest("[data-lang]"); if (!b) return; sel = b.dataset.lang; sound("click"); list(); };
  ov.querySelector("#ng-list").addEventListener("click", pickL);
  ov.querySelector("#ng-main").addEventListener("click", pickL);
  // Arayüz dili değişirse (Türkçe ↔ İngilizce) sayfa yenilenir; akış devlet seçiminden sürer.
  const go = () => { setLang(sel); if ((sel === "en") !== isEN) { try { sessionStorage.setItem("throne_ng", "1"); } catch (e) {} location.reload(); return; } next(); };
  const dbl = e => { const b = e.target.closest("[data-lang]"); if (b) { sel = b.dataset.lang; go(); } };
  ov.querySelector("#ng-list").addEventListener("dblclick", dbl);
  ov.querySelector("#ng-main").addEventListener("dblclick", dbl);
  ov.querySelector("#ng-next").addEventListener("click", () => { sound("click"); go(); });
  ov.querySelector("#ng-back").addEventListener("click", () => { sound("click"); back(); });
}

function eraStep(next, back) {
  const ov = overlay(); ov.className = "ng-era";
  ov.scrollTop = 0;   // önceki adımda aşağı kaydırılmışsa yeni adım başlığından başlasın
  ov.innerHTML = _t`<div class="ng-box wide"><p class="ng-kick">Yeni oyun · 2 / 4</p><h1>Hangi devleti kurtaracaksın?</h1>
    <p class="ng-sub">Her devlet, kendi çöküş döneminde başlar. Tarih bildiğin gibi akar; ta ki senin kararların onu değiştirene dek.</p>
    <div class="ng-eras">${ERAS.filter(e => e.open).map(e => `<button type="button" class="ng-era-c" data-era="${e.id}" style="--ec:${e.col}">
      <span class="ng-flag" aria-hidden="true"></span><b>${esc(e.name)}</b><span class="ng-when">${esc(e.era)}</span><span class="ng-pitch">${esc(e.pitch)}</span>
      <em>${_t("Oyna")}</em></button>`).join("")}${(() => { const L = ERAS.filter(e => !e.open); return L.length ? `<button type="button" class="ng-era-c lock ng-locked" data-era="${L[0].id}" aria-disabled="true" style="--ec:#555">
      <span class="ng-flag" aria-hidden="true"></span><b>${esc(_t`🔒 ${L.length} devlet daha yakında`)}</b><span class="ng-pitch">${L.map(e => esc(e.name)).join(" · ")}</span></button>` : ""; })()}</div>
    <div class="ng-acts"><button type="button" class="b s" id="ng-back">Geri</button></div></div>`;
  ov.querySelector(".ng-eras").addEventListener("click", e => {
    const b = e.target.closest("[data-era]"); if (!b) return;
    const era = ERAS.find(x => x.id === b.dataset.era);
    if (!era.open) { b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); sound("click"); return; }
    sound("story"); next();
  });
  ov.querySelector("#ng-back").addEventListener("click", () => { sound("click"); back(); });
}

function nameStep(next, back) {
  const ov = overlay(); ov.className = "ng-era";
  let sel = "Korkud";
  const draw = () => {
    ov.querySelector(".ng-eras").innerHTML = PRINCE_NAMES.map(n => `<button type="button" class="ng-era-c ng-name${n.id === sel ? " on" : ""}" data-name="${n.id}" aria-pressed="${n.id === sel}" style="--ec:#7a1f2b">
      <span class="ng-flag" aria-hidden="true"></span><b>${esc(_t("Şehzade"))} ${esc(n.id)}</b><span class="ng-pitch">${esc(n.note)}</span>
      <em>${n.id === sel ? _t("✓ Seçildi") : _t("Seç")}</em></button>`).join("");
  };
  ov.scrollTop = 0;   // önceki adımda aşağı kaydırılmışsa yeni adım başlığından başlasın
  ov.innerHTML = _t`<div class="ng-box wide"><p class="ng-kick">Yeni oyun · 3 / 4</p><h1>Adın ne olsun?</h1>
    <p class="ng-sub">Sen, Şehzade Selim'in küçük oğlusun. Doğduğunda kulağına bu adlardan biri okundu. Hangisi?</p>
    <div class="ng-eras"></div>
    <div class="ng-acts"><button type="button" class="b s" id="ng-back">Geri</button><button type="button" class="b main" id="ng-next">Devam</button></div></div>`;
  draw();
  ov.querySelector(".ng-eras").addEventListener("click", e => { const b = e.target.closest("[data-name]"); if (!b) return; sel = b.dataset.name; sound("click"); draw(); });
  ov.querySelector(".ng-eras").addEventListener("dblclick", e => { const b = e.target.closest("[data-name]"); if (b) { sel = b.dataset.name; sound("story"); next(sel); } });
  ov.querySelector("#ng-next").addEventListener("click", () => { sound("story"); next(sel); });
  ov.querySelector("#ng-back").addEventListener("click", () => { sound("click"); back(); });
}

const CRAWL = [
  ["big", _t("1566 güzü.")],
  ["", _t("Devletler de insanlar gibidir: doğar, büyür, yükselir; sonra yaşlanır ve ölür.")],
  ["", _t("Osmanlı Devleti bugün, üç kıtaya yayılmış, gücünün doruğunda. Ama zirve, inişin başladığı yerdir.")],
  ["", _t("Yaşlılığın ilk izleri görünüyor: hazine her yıl biraz daha boşalıyor, yeniçeri huzursuz, sipahi yoksullaşıyor; şehzadeler birbirine kılıç biliyor.")],
  ["", _t("Devleti zirveye taşıyan padişah da yaşlandı. Kanunî Sultan Süleyman, yetmiş iki yaşında, son seferinde: Zigetvar önlerinde.")],
  ["gap", ""],
  ["", _t("Sen, Şehzade Selim'in küçük oğlusun. Kütahya'da, babanın sancağında büyüyorsun.")],
  ["gold", _t("Önündeki beş gün, sarayı ve kendini tanıman için.")],
  ["", _t("Hocanla ders yap. Ferhad Ağa'yla ok at, kılıç talimi yap. Kırat'la koşuya çık. Çarşıda akçeni say. Ağabeyine mektup yaz.")],
  ["", _t("Her şeyi dene. Hata yapmaktan korkma.")],
  ["gap", ""],
  ["red", _t("Ama saray hiçbir zaman uzun süre aynı kalmaz.")],
  ["", _t("Ve bir gün, çökmekte olan bu devleti ayakta tutup tutamayacağın, senin kararlarına kalacak.")],
];
function crawl(done) {
  const ov = overlay(); ov.className = "ng-crawl";
  ov.innerHTML = _t`<div class="ng-stars" aria-hidden="true"></div><div class="ng-roll"><div class="ng-txt">${CRAWL.map(([k, t]) => `<p class="${k}">${esc(t)}</p>`).join("")}</div></div>
    <button type="button" class="b s ng-skip" id="ng-skip">Geç ▸</button>`;
  const txt = ov.querySelector(".ng-txt"), dur = 34;
  txt.style.animationDuration = dur + "s";
  sound("story");
  let ended = false;
  const end = () => { if (ended) return; ended = true; clearTimeout(tm); done(); ov.classList.add("out"); setTimeout(close, 700); };
  const tm = setTimeout(end, dur * 1000);
  ov.querySelector("#ng-skip").addEventListener("click", end);
  const key = e => { if (e.key === "Escape" || e.key === "Enter") { document.removeEventListener("keydown", key, true); e.preventDefault(); end(); } };
  document.addEventListener("keydown", key, true);
}

// ---------- karanlık duyuru: ekran birden kararır, çan çalar, satırlar tek tek belirir
export function darkAnnounce({ kicker, title, lines, button }, done) {
  const ov = overlay(); ov.className = "ng-dark";
  ov.innerHTML = `<div class="ng-ash" aria-hidden="true">${Array.from({ length: 26 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--d:${6 + (i % 7)}s;--w:${(i * 13) % 9}s"></i>`).join("")}</div>
    <div class="ng-dbox"><p class="ng-dk">${esc(kicker || "")}</p><h1>${esc(title)}</h1><div class="ng-rule"></div>
    ${lines.map((l, i) => `<p class="ng-dl" style="animation-delay:${1.6 + i * 1.5}s">${esc(l)}</p>`).join("")}
    <button type="button" class="b main ng-dgo" style="animation-delay:${1.8 + lines.length * 1.5}s">${esc(button || _t("Devam"))}</button></div>`;
  sound("toll");
  const go = ov.querySelector(".ng-dgo");
  go.addEventListener("click", () => { sound("click"); ov.classList.add("out"); setTimeout(() => { close(); done && done(); }, 600); });
  setTimeout(() => go.focus && go.focus({ preventScroll: true }), 300);
}
