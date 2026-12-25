// Luna offline: App-Dateien kommen zuerst frisch aus dem Netz, ohne Internet aus dem Speicher.
// Modelle und Bilder ändern sich selten – die kommen zuerst aus dem Speicher.
const NAME = "luna-1", KERN = ["./", "index.html", "style.css", "daten.json", "manifest.webmanifest", "js/app.js", "js/figur.js", "js/seiten.js", "js/netz.js", "js/stimme.js", "js/spiele.js", "js/farm.js", "js/cafe.js", "js/reich.js",
  "logik/py.js", "logik/luna_chat.js", "logik/luna_daylight.js", "logik/luna_feelings.js", "logik/luna_farm.js", "logik/luna_cafe.js", "logik/luna_realm.js", "modelle/drache.luna", "modelle/bluse-und-rock.luna", "bilder/outfits/bluse-und-rock.webp", "bilder/app-192.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(NAME).then(c => c.addAll(KERN)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("luna-") && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const merken = r => { if (r.ok) { const k = r.clone(); caches.open(NAME).then(c => c.put(e.request, k)); } return r; };
  if (/\/(modelle|bilder)\//.test(u.pathname)) e.respondWith(caches.match(e.request).then(r => r ?? fetch(e.request).then(merken)));
  else e.respondWith(fetch(e.request, { cache: "no-cache" }).then(merken).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r ?? (e.request.mode === "navigate" ? caches.match("index.html") : Response.error()))));
});
