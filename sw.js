// Service worker: keeps the site installable and shows push notifications.
// Network-only on purpose - pages and API responses are never cached.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => { e.respondWith(fetch(e.request)); });

// A push arrives with no content; fetch the latest message summary using the admin's login cookie.
self.addEventListener('push', (e) => {
  e.waitUntil((async () => {
    const get = async (url) => {
      try {
        const r = await fetch(url, { credentials: 'include', cache: 'no-store' });
        return r.ok ? await r.json() : {};
      } catch (err) { return {}; }
    };
    // Admin devices can read messages; everyone can read the latest notice
    const [{ notice }, { latest }] = await Promise.all([get('/api/notice'), get('/api/push/latest')]);
    let title = 'Mentors Hub', body = 'You have a new update.', url = '/';
    if (latest && (!notice || latest.created > notice.created)) {
      title = 'New message from ' + latest.name;
      body = [latest.subject, latest.snippet].filter(Boolean).join(' - ') || body;
      url = '/admin-dashboard.html#messages';
    } else if (notice) {
      title = notice.title; body = notice.body;
    }
    await self.registration.showNotification(title, {
      body, icon: '/app/icon-192.png', badge: '/app/icon-192.png',
      tag: url === '/' ? 'mh-notice' : 'mh-new-message', renotify: true, data: { url }
    });
  })());
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '/';
  e.waitUntil((async () => {
    if (!url.startsWith('/admin')) { await self.clients.openWindow(url); return; }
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
