/* NAL – Service Worker: zeigt Push-Benachrichtigungen und öffnet beim Antippen die passende Stelle.
   Er speichert nichts zwischen (kein Offline-Cache), damit immer die aktuelle Version geladen wird. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data ? e.data.text() : '' }; }
  const url = typeof d.url === 'string' && d.url.startsWith('/dashboard/') ? d.url : '/dashboard/';
  e.waitUntil(self.registration.showNotification(String(d.title || 'NAL'), {
    body: String(d.body || ''),
    icon: '/dashboard/icon-192.png',
    badge: '/dashboard/icon-192.png',
    tag: d.tag ? String(d.tag) : undefined,
    renotify: !!d.tag,
    data: { url },
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || '/dashboard/', self.location.origin);
  const open = url.hash.startsWith('#open=') ? url.hash.slice(6) : '';
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const win = wins.find((w) => new URL(w.url).pathname.startsWith('/dashboard'));
    if (win) { await win.focus(); if (open) win.postMessage({ nalOpen: open }); return; }
    await self.clients.openWindow(url.href);
  })());
});
