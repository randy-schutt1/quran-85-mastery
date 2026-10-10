// Keeps the app current with nothing for the learner to do.
//
// Nothing of the app is kept in the browser: every opening loads it from the
// server, so an opening always gets the published build. What is left is a
// copy that stays open. On a phone an app on the Home Screen is hardly ever
// closed, only sent to the back, and a page that is brought back is not loaded
// again. So each time the app comes to the front it asks the server which
// build is published, and loads itself again, once, when that is not the build
// that is running and nothing would be lost by it.
//
// It asks only when brought to the front, never while loading, so it cannot
// load itself again in a loop. The development server is left alone.

const TEXT_TYPES = ['text', 'search', 'number', 'date', 'time', 'email', 'url'];
let typedInto: HTMLInputElement | HTMLTextAreaElement | null = null;

/**
 * Whether loading the page again right now would cost the learner anything:
 * a review session, a dialog that is open, or text typed into a field that is
 * still on screen and may not have been saved.
 */
export function busy(): boolean {
  // A review session keeps its place in memory only.
  if (window.location.pathname.startsWith('/review/session')) return true;
  if (
    document.querySelector('dialog[open], [role="dialog"], [aria-modal="true"]')
  )
    return true;
  return !!typedInto && typedInto.isConnected && typedInto.value !== '';
}

/** `running` is the name of the build this page was loaded from; the server's is in /version.json. */
export function keepCurrent(running: string): void {
  let stale = false;
  let reloading = false;

  const settle = () => {
    if (!stale || reloading || busy()) return;
    reloading = true;
    window.location.reload();
  };
  const look = async () => {
    if (stale) return settle();
    try {
      const answer = await fetch('/version.json', { cache: 'no-store' });
      if (!answer.ok) return;
      const published: unknown = ((await answer.json()) as { build?: unknown })
        .build;
      if (typeof published === 'string' && published !== running) {
        stale = true;
        settle();
        // Nothing announces the end of a session or of typing, so look again shortly.
        window.setInterval(settle, 2_000);
      }
    } catch {
      // No connection: the copy that is open carries on.
    }
  };

  // Remember the last field typed into. React keeps a field's default in step
  // with its value, so typed text cannot be read off the page afterwards.
  document.addEventListener(
    'input',
    (event) => {
      const field = event.target;
      if (
        field instanceof HTMLTextAreaElement ||
        (field instanceof HTMLInputElement && TEXT_TYPES.includes(field.type))
      ) {
        typedInto = field;
      }
    },
    true,
  );
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void look();
  });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) void look();
  });
  window.addEventListener('online', () => void look());
}

/**
 * Removes the copy of the app that earlier production builds kept in the
 * browser, and the service worker that served it. public/sw.js does the same
 * from the other side. IndexedDB, where the content pack and all progress
 * live, is not touched.
 */
export function dropOfflineCopy(): void {
  void navigator.serviceWorker
    ?.getRegistrations()
    .then((found) =>
      Promise.all(found.map((registration) => registration.unregister())),
    )
    .catch(() => undefined);
  if (typeof caches === 'undefined') return;
  void caches
    .keys()
    .then((names) =>
      Promise.all(
        names
          .filter((n) => n.startsWith('workbox-'))
          .map((n) => caches.delete(n)),
      ),
    )
    .catch(() => undefined);
}
