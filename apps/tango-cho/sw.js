// 電波がないときも開けるようにする。教材と記録はここには入れない（Firestoreの控えが持つ）
const C = "tango-cho-928f2959", F = ["./", "index.html", "words.js", "study.css", "study.js", "plus.css", "plus.js", "widget.js", "ie.js", "ie-h1.webp", "ie-h2.webp", "ie-h3.webp", "ie-h4.webp", "ie-h5.webp", "ie-h6.webp", "ie-h7.webp", "ie-h8.webp", "cloud.js", "backend.js", "manifest.webmanifest", "icon-192.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url), lib = u.href.startsWith("https://www.gstatic.com/firebasejs/");
  if (e.request.method !== "GET" || !(lib || u.origin === location.origin) || u.pathname.startsWith("/__/")) return;
  const net = () => fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; });
  e.respondWith(lib ? caches.match(e.request).then(r => r || net()) : net().catch(() => caches.match(e.request, { ignoreSearch: true })));
});
