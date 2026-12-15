// Basit çevrimdışı önbellek: oyun bir kez açıldıktan sonra internetsiz de çalışır.
const CACHE = "throne-0.9.2";
const FILES = [
  "./", "./index.html", "./style.css", "./manifest.json", "./icons/icon.svg",
  "./js/main.js", "./js/config.js", "./js/util.js", "./js/state.js", "./js/sim.js", "./js/ui.js", "./js/art.js", "./js/scenes.js",
  "./js/art2.js", "./js/map.js", "./js/placeart.js", "./js/places.js", "./js/story.js", "./js/letters.js", "./js/minigame.js", "./js/audio.js", "./js/shop.js", "./js/icons.js", "./js/duel.js", "./js/text.js", "./js/facts.js", "./js/anim.js",
];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request)));
});
