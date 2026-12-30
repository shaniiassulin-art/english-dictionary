/* notifications of the daily journey only – no caching, pages always come from the network */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json() } catch (x) {}
  e.waitUntil(self.registration.showNotification(d.title || 'המסע היומי', { body: d.body || 'לחצי כדי להתחיל', tag: d.tag || 'journey', renotify: true, icon: '/icon-192.png', lang: 'he', dir: 'rtl', data: { url: d.url || '/?part=now' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const url = (e.notification.data && e.notification.data.url) || '/?part=now';
  e.waitUntil((async () => {
    const L = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (L.length) { const c = L.find(x => x.visibilityState === 'visible') || L[0]; c.postMessage({ part: new URL(url, self.location.origin).searchParams.get('part') }); try { return await c.focus() } catch (x) {} }
    return self.clients.openWindow(url);
  })());
});
