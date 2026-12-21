// Lets the app open offline. Pages come from the network when online, from the saved copy when not.
const CACHE = 'mvp-hq-v3';
const SHELL = ['./', 'index.html', 'config.js', 'app.css', 'manifest.webmanifest', 'icon-192.png', 'app.js', 'store.js', 'util.js', 'logic.js', 'ui.js', 'milestones.js', 'catalogue.js', 'hq.js', 'today.js', 'review.js', 'word.js', 'plan.js', 'progress.js', 'milestones-page.js', 'icebox.js', 'settings.js', 'start.js', 'setup.js', 'login.js', 'install.js', 'daylist.js'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.hostname.endsWith('supabase.co') || url.hostname.includes('esv.org') || url.hostname.includes('bible-api')) return;
  e.respondWith(fetch(e.request).then((res) => { if (res.ok && (url.origin === location.origin || url.hostname.includes('fonts') || url.hostname.includes('jsdelivr'))) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); } return res; })
    .catch(() => caches.match(e.request).then((r) => r || caches.match('index.html'))));
});
