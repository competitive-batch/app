// Offline cache for the app shell. Bump VERSION when index.html or config.js changes.
// Paid note images in live mode come from signed URLs and are not cached here.
const VERSION='competitive-v13-5a';
const FILES = ['./', 'index.html', 'config.js', 'manifest.json', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== IMG && k !== LIB).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// Note images (cards, topic pages, thumbnails) never change once uploaded, so keep them on the phone:
// a note opened once is not downloaded again. Keyed by file path, ignoring the short-lived signed-URL token.
const IMG = 'notes-img-v1', IMG_MAX = 400;
const isNoteImg = u => /\.supabase\.co$/.test(u.hostname) && /^\/storage\/v1\/object\/(sign|public)\/(notes|thumbs)\//.test(u.pathname);
async function noteImg(req) {
  const u = new URL(req.url), key = u.origin + u.pathname.replace('/object/sign/', '/object/x/').replace('/object/public/', '/object/x/');
  const c = await caches.open(IMG), hit = await c.match(key);
  if (hit) return hit;
  const r = await fetch(new Request(req.url, { mode: 'cors', credentials: 'omit' }));
  if (r.ok) {
    await c.put(key, r.clone());
    c.keys().then(ks => { if (ks.length > IMG_MAX) ks.slice(0, ks.length - IMG_MAX).forEach(k => c.delete(k)); });
  }
  return r;
}
// The sign-in library comes from a CDN at a fixed version, so once saved it never needs downloading again.
const LIB = 'libs-v1';
const isLib = u => u.hostname === 'cdn.jsdelivr.net' && /\/npm\/@supabase\/supabase-js@[\d.]+\//.test(u.pathname);
// App files: open at once from the saved copy, and fetch a fresh copy in the background for next time
// (the app's own update bar tells the user when a new version is ready).
async function shell(e) {
  const c = await caches.open(VERSION), hit = await c.match(e.request);
  const net = fetch(e.request).then(r => { if (r.ok && r.type === 'basic') c.put(e.request, r.clone()); return r; });
  if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
  return net.catch(() => c.match('index.html'));
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method === 'GET' && isNoteImg(u)) { e.respondWith(noteImg(e.request).catch(() => fetch(e.request))); return; }
  if (e.request.method === 'GET' && isLib(u)) {
    e.respondWith(caches.open(LIB).then(c => c.match(e.request).then(m => m || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }))));
    return;
  }
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (/\.(mp4|webm)$/i.test(u.pathname) || /\/videos\//.test(u.pathname)) return; // video files and the video list: straight from the network
  // Anything with a query (update checks, invite and note links, password reset) always goes to the network first.
  if (u.search) { e.respondWith(fetch(e.request).catch(() => caches.match('index.html'))); return; }
  e.respondWith(shell(e));
});

// Push notifications: new notes and Mentor's Desk posts.
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Competitive: 2027 Batch', {
    body: d.body || 'A new note is up.', icon: 'icon-192.png', badge: 'icon-192.png',
    tag: d.tag || 'note', renotify: true, data: { url: d.url || './' }, vibrate: [80, 40, 80]
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => {
    for (const w of ws) if (w.url.startsWith(self.registration.scope)) { w.focus(); return w.navigate(url).catch(() => {}); }
    return clients.openWindow(url);
  }));
});
