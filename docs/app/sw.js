// Luna offline: App-Dateien kommen zuerst frisch aus dem Netz, ohne Internet aus dem Speicher.
// Modelle und Bilder ändern sich selten – die kommen zuerst aus dem Speicher.
const NAME = "luna-1", KERN = ["./", "index.html", "style.css", "daten.json", "manifest.webmanifest", "js/app.js", "js/figur.js", "js/seiten.js", "js/netz.js", "js/klingel.js", "js/ki.js", "js/auge.js", "js/drive.js", "js/stimme.js", "js/spiele.js", "js/fotos.js", "js/feedback.js", "js/profil.js", "js/farm.js", "js/cafe.js", "js/reich.js",
  "logik/py.js", "logik/luna_chat.js", "logik/luna_daylight.js", "logik/luna_feelings.js", "logik/luna_farm.js", "logik/luna_cafe.js", "logik/luna_realm.js", "modelle/drache.luna", "modelle/bluse-und-rock.luna", "bilder/outfits/bluse-und-rock.webp", "bilder/app-192.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(NAME).then(c => c.addAll(KERN)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("luna-") && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const merken = r => { if (r.ok) { const k = r.clone(); caches.open(NAME).then(c => c.put(e.request, k)); } return r; };
  if (/\/(modelle|bilder|toene)\//.test(u.pathname)) e.respondWith(caches.match(e.request).then(r => r ?? fetch(e.request).then(merken)));
  else e.respondWith(fetch(e.request, { cache: "no-cache" }).then(merken).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r ?? (e.request.mode === "navigate" ? caches.match("index.html") : Response.error()))));
});
// ---- Benachrichtigungen: die PC-Luna schickt {t: Titel, x: Text, u: Ziel in der App, g: Gruppe}
const IOS = /iphone|ipad|ipod|macintosh/i.test(self.navigator.userAgent) && !/chrome|firefox/i.test(self.navigator.userAgent);
const fenster = () => self.clients.matchAll({ type: "window", includeUncontrolled: true });
self.addEventListener("push", e => e.waitUntil((async () => {
  let m = {}; try { m = e.data?.json() ?? {}; } catch { /* unlesbar: allgemeiner Text */ }
  if (!IOS && m.g !== "test" && (await fenster()).some(c => c.visibilityState === "visible")) return; // Luna ist offen und zeigt es selbst (Apple verlangt immer eine Anzeige)
  try { await (await caches.open("klingel")).put("letzte", new Response(JSON.stringify({ ts: Math.floor(Date.now() / 1000), g: m.g ?? "" }))); } catch { /* nur für die Anzeige in den Einstellungen */ }
  await self.registration.showNotification(String(m.t || "Luna 💜"), { body: String(m.x || "Schau mal bei mir vorbei!"), tag: "luna-" + (m.g || "x"), renotify: true, icon: "bilder/app-192.png", badge: "bilder/glocke.png", lang: "de", vibrate: [80, 60, 80], data: { u: String(m.u || "") } });
})()));
self.addEventListener("notificationclick", e => {
  e.notification.close(); const u = e.notification.data?.u ?? "";
  e.waitUntil((async () => {
    const c = (await fenster()).find(c => c.url.startsWith(self.registration.scope)); if (c) { try { await c.focus(); c.postMessage({ auf: u }); return; } catch { /* dann neu öffnen */ } }
    await self.clients.openWindow("./?auf=" + encodeURIComponent(u));
  })());
});
