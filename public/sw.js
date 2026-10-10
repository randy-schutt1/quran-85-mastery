// Retires the service worker that earlier builds installed.
//
// Until this change a production build kept the whole app in the browser
// (vite-plugin-pwa, Workbox) and served it from there. The app is now loaded
// from the server every time, so this file is all that is left: a browser that
// still has the old worker fetches this one as its update, and this one removes
// the stored copy and then itself. A browser that never had the old worker
// never asks for this file. The development server never registered one.
//
// The old worker took over as soon as it was fetched, so this one does too, and
// then loads each open page again from the server. The content pack, progress
// and library files live in IndexedDB and are not touched.
//
// Keep this file for as long as a browser might still hold the old copy, and
// serve it uncached.
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names.filter((n) => n.startsWith('workbox-')).map((n) => caches.delete(n)),
      );
      await self.registration.unregister();
      const pages = await self.clients.matchAll({ type: 'window' });
      await Promise.all(pages.map((page) => page.navigate(page.url).catch(() => undefined)));
    })(),
  );
});
