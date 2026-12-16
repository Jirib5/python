// Yeni oyun akışı: dil seçimi (arama çubuklu) → şehzadenin adı → kararmış ekranda kayan giriş yazısı.
// Ayrıca 5. gün gelen karanlık ölüm duyurusu.
import { _t, LOC } from "./i18n.js";
import { LANGS, lang, setLang } from "./lang.js";
import { isEN } from "./i18n.js";
import { sound } from "./audio.js";
import { PRINCE_NAMES } from "./config.js";

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function overlay() {
  let ov = document.getElementById("ng");
  if (!ov) { ov = document.createElement("div"); ov.id = "ng"; document.body.appendChild(ov); }
  ov.hidden = false; ov.className = "";
  return ov;
}
const close = () => { const ov = document.getElementById("ng"); if (ov) { ov.hidden = true; ov.innerHTML = ""; } };

// ---------- akış: dil → ad → giriş
export function newGameFlow(done, cancel, skipLang) {
  const named = () => nameStep(given => crawl(() => done(given)), () => newGameFlow(done, cancel));
  if (skipLang) { named(); return; }
  langStep(named, () => { close(); cancel && cancel(); });
}

function langStep(next, back) {
  const ov = overlay(); ov.className = "ng-lang";
  let sel = lang();
  const items = () => {
    const q = (ov.querySelector("#ng-q").value || "").toLocaleLowerCase(LOC).trim();
    return LANGS.filter(([c, n, t]) => !q || n.toLocaleLowerCase(LOC).includes(q) || t.toLocaleLowerCase(LOC).includes(q) || c.includes(q));
  };
  const list = () => {
    const L = items();
    ov.querySelector("#ng-list").innerHTML = L.length ? L.map(([c, n, t]) =>
      `<button type="button" class="ng-li${c === sel ? " on" : ""}" data-lang="${c}"><b>${esc(n)}</b><span>${esc(t)}</span><em>${c === "tr" || c === "en" ? _t("Tam destek") : _t("Mektuplar bu dilde")}</em></button>`).join("")
      : _t`<p class="ng-empty">Bu adla bir dil bulunamadı.</p>`;
  };
  ov.innerHTML = _t`<div class="ng-box"><p class="ng-kick">Yeni oyun · 1 / 3</p><h1>Dilini seç</h1>
    <p class="ng-sub">Oyun Türkçe ve İngilizce oynanır. Öteki dillerde anlatım Türkçe kalır; seçtiğin dil ve alfabe, kalemin kâğıda yazdığı mektuplarda kullanılır.</p>
    <label class="ng-search"><span aria-hidden="true">⌕</span><input id="ng-q" type="search" placeholder="Dil ara… (ör. English, Deutsch, العربية)" autocomplete="off" aria-label="Dil ara"></label>
    <div id="ng-list" class="ng-list" role="listbox"></div>
    <div class="ng-acts"><button type="button" class="b s" id="ng-back">Geri</button><button type="button" class="b main" id="ng-next">Devam</button></div></div>`;
  list();
  ov.querySelector("#ng-q").addEventListener("input", list);
  ov.querySelector("#ng-list").addEventListener("click", e => { const b = e.target.closest("[data-lang]"); if (!b) return; sel = b.dataset.lang; sound("click"); list(); });
  // Arayüz dili değişirse (Türkçe ↔ İngilizce) sayfa yenilenir; akış devlet seçiminden sürer.
  const go = () => { setLang(sel); if ((sel === "en") !== isEN) { try { sessionStorage.setItem("throne_ng", "1"); } catch (e) {} location.reload(); return; } next(); };
  ov.querySelector("#ng-list").addEventListener("dblclick", e => { const b = e.target.closest("[data-lang]"); if (b) { sel = b.dataset.lang; go(); } });
  ov.querySelector("#ng-next").addEventListener("click", () => { sound("click"); go(); });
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
  ov.innerHTML = _t`<div class="ng-box wide"><p class="ng-kick">Yeni oyun · 2 / 3</p><h1>Adın ne olsun?</h1>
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
  ["", _t("Osmanlı Devleti, üç kıtaya yayılmış gücünün doruğunda.")],
  ["", _t("Ama zirve, inişin başladığı yerdir.")],
  ["", _t("Hazine her yıl biraz daha boşalıyor. Yeniçeri huzursuz, sipahi yoksullaşıyor; şehzadeler birbirine kılıç biliyor.")],
  ["", _t("Kanunî Sultan Süleyman, yetmiş iki yaşında, son seferinde: Zigetvar önlerinde.")],
  ["gap", ""],
  ["", _t("Sen, Şehzade Selim'in küçük oğlusun. Kütahya'da, babanın sancağında büyüyorsun.")],
  ["gold", _t("Önündeki beş gün, sarayı ve kendini tanıman için.")],
  ["", _t("Hocanla ders yap. Ferhad Ağa'yla ok at, kılıç çal. Kırat'la koşuya çık. Çarşıda akçeni say. Ağabeyine mektup yaz.")],
  ["", _t("Her şeyi dene. Hata yapmaktan korkma.")],
  ["gap", ""],
  ["red", _t("Çünkü beşinci gün her şey değişecek.")],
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
  const end = () => { if (ended) return; ended = true; clearTimeout(tm); ov.classList.add("out"); setTimeout(() => { close(); done(); }, 700); };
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
  setTimeout(() => go.focus && go.focus(), 300);
}
