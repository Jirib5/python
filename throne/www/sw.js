// Basit çevrimdışı önbellek: oyun bir kez açıldıktan sonra internetsiz de çalışır.
const CACHE = "throne-1.22.2";
const FILES = [
  "./", "./index.html", "./style.css", "./manifest.json", "./icons/icon.svg",
  "./js/main.js", "./js/config.js", "./js/util.js", "./js/state.js", "./js/sim.js", "./js/ui.js", "./js/heybe.js", "./js/adalet.js", "./js/harem.js", "./js/ocak.js", "./js/mevsim.js", "./js/elci.js", "./js/art.js", "./js/scenes.js",
  "./js/art2.js", "./js/map.js", "./js/placeart.js", "./js/places.js", "./js/story.js", "./js/letters.js", "./js/minigame.js", "./js/audio.js", "./js/yerses.js", "./js/shop.js", "./js/icons.js", "./js/esyaart.js", "./js/duel.js", "./js/text.js", "./js/facts.js", "./js/anim.js", "./js/paint.js", "./js/life.js", "./js/face.js", "./js/flat.js", "./js/zar.js", "./js/ulak.js", "./js/iz.js", "./js/son.js", "./js/sokollu.js", "./js/olcum.js", "./js/zengin.js", "./js/sahne2.js", "./js/sahne3.js", "./js/hareket.js", "./js/tasvir.js", "./js/ruya2.js", "./js/ufuk.js", "./js/sarayart.js", "./js/sekizyil.js", "./js/flat2.js", "./js/bahceart.js", "./js/hamamart.js", "./js/meclis.js", "./js/saltanat.js", "./js/saray2.js", "./js/harp.js", "./js/ogretici.js", "./js/gece.js", "./js/istihbarat.js", "./js/sehir.js", "./js/sehirart.js", "./js/sehirart2.js", "./js/mevsimart.js", "./js/talker.js", "./js/duygu.js", "./js/world.js", "./js/realm.js", "./js/worldmap.js", "./js/battle.js", "./js/realmui.js", "./js/sarayview.js", "./js/padisah.js", "./js/enderun.js", "./js/vazife.js", "./js/makam.js", "./js/ahval.js", "./js/gun.js", "./js/tabi.js", "./js/seyir.js", "./js/celali.js", "./js/hanedan.js", "./js/imar.js", "./js/tahtodasi.js", "./js/kaos.js", "./js/kaos2.js", "./js/bulut.js", "./js/bulut-ayar.js", "./js/daire.js", "./js/kizlar.js", "./js/pano.js", "./js/eyalet.js", "./js/ahd.js", "./js/kriz.js", "./js/ikmal.js", "./js/donanma.js", "./js/yoklama.js", "./js/ilim.js", "./js/karne.js", "./js/hafiza.js", "./js/kanun.js", "./js/uzak.js", "./js/court.js", "./js/courtui.js", "./js/callout.js", "./js/dialog.js", "./js/devlet.js", "./js/horse.js", "./js/race.js", "./js/cirit.js", "./js/kitchen.js", "./js/soylenti.js", "./js/quiz.js", "./js/divan.js", "./js/vaults.js",
  "./js/rehber.js", "./js/kervan.js", "./js/yon.js", "./js/gardirop.js", "./js/gorevler.js", "./js/av.js", "./js/diyarlar.js", "./js/onizleme.js", "./js/lang.js", "./js/intro.js", "./js/dream.js", "./js/dreamart.js", "./js/talks.js", "./js/arcs.js", "./js/premium.js", "./js/rewards.js", "./js/taht.js", "./js/yillar.js", "./js/yanginart.js", "./js/culusart.js", "./js/ticker.js", "./js/advisor.js", "./js/books.js", "./js/shelf.js", "./js/karsilik.js", "./js/groom.js", "./js/events.js", "./js/calendar.js", "./js/canli.js", "./js/karagoz.js", "./js/boards.js", "./js/chars.js", "./js/i18n.js", "./js/i18n/en.js", "./js/harita.js", "./js/harita_geo.js", "./js/ambience.js", "./js/placeintro.js", "./js/sarik.js", "./js/basortu.js", "./js/insan.js", "./js/asker.js", "./js/cihanharita.js", "./js/el.js", "./js/gelenek.js",
  "./img/s/acilis.jpg",
];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request)));
});
