// Service worker: keeps the site installable and shows push notifications.
// Network-only on purpose - pages and API responses are never cached.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => { e.respondWith(fetch(e.request)); });

// A push arrives with no content; fetch the latest message summary using the admin's login cookie.
self.addEventListener('push', (e) => {
  e.waitUntil((async () => {
    let title = 'New website message';
    let body = 'Open the admin page to read it.';
    try {
      const r = await fetch('/api/push/latest', { credentials: 'include', cache: 'no-store' });
      if (r.ok) {
        const d = await r.json();
        if (d.latest) {
          title = 'New message from ' + d.latest.name;
          body = [d.latest.subject, d.latest.snippet].filter(Boolean).join(' - ') || body;
        }
      }
    } catch (err) { /* offline or logged out: show the generic text */ }
    await self.registration.showNotification(title, {
      body,
      icon: '/app/icon-192.png',
      badge: '/app/icon-192.png',
      tag: 'mh-new-message',
      renotify: true,
      data: { url: '/admin-dashboard.html#messages' }
    });
  })());
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '/admin-dashboard.html#messages';
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of wins) {
      if (c.url.includes('/admin-dashboard') && 'focus' in c) {
        await c.focus();
        c.postMessage({ go: 'messages' });
        return;
      }
    }
    await self.clients.openWindow(url);
  })());
});
