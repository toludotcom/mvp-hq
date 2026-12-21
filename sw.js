// Lets the app open offline. Pages come from the network when online, from the saved copy when not.
const CACHE = 'mvp-hq-v1';
const SHELL = ['./', 'index.html', 'config.js', 'css/app.css', 'manifest.webmanifest', 'icons/icon-192.png',
  'js/app.js', 'js/store.js', 'js/util.js', 'js/logic.js', 'js/ui.js', 'js/milestones.js', 'js/catalogue.js',
  'js/views/hq.js', 'js/views/today.js', 'js/views/review.js', 'js/views/word.js', 'js/views/plan.js', 'js/views/progress.js',
  'js/views/milestones.js', 'js/views/icebox.js', 'js/views/settings.js', 'js/views/start.js', 'js/views/setup.js', 'js/views/login.js', 'js/views/install.js'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.hostname.endsWith('supabase.co') || url.hostname.includes('esv.org') || url.hostname.includes('bible-api')) return;
  e.respondWith(fetch(e.request).then((res) => { if (res.ok && (url.origin === location.origin || url.hostname.includes('fonts') || url.hostname.includes('jsdelivr'))) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); } return res; })
    .catch(() => caches.match(e.request).then((r) => r || caches.match('index.html'))));
});
