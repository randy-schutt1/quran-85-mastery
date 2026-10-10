// Checks, in a real browser, that the app is always the published build with nothing for the
// learner to do, and that nothing of the app is kept in the browser:
//
//  1. a build published while the app is open arrives by itself when the app comes to the front,
//     once, never during a review session, and never leaves a blank page;
//  2. (when given an old build) a browser that holds the service worker and stored copy of a
//     build made with vite-plugin-pwa drops both and moves to this version, with its data kept.
//
//   node e2e/update.mjs [old-dist] [webkit|chromium]
//
// It builds this version three times into a temporary folder, serves the builds itself on port
// 3059 and "publishes" by changing which one it serves. [old-dist] is the `dist` folder of a build
// from before the plugin was removed (commit 7d6a7c9). Requests to any other address are cut off.
import { execSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// WebKit is the engine iPhone Safari uses. This project's Playwright has only Chromium installed;
// `npx playwright install webkit` adds it, or PLAYWRIGHT_FROM can name another copy of Playwright
// that already has it (the path of its index.mjs).
const { chromium, devices, webkit } = await import(process.env.PLAYWRIGHT_FROM ?? '@playwright/test');

const args = process.argv.slice(2);
const engine = args.find((a) => a === 'webkit' || a === 'chromium') ?? 'webkit';
const oldArg = args.find((a) => a !== 'webkit' && a !== 'chromium');
const oldDist = oldArg ? resolve(oldArg) : null;
if (oldDist && !existsSync(join(oldDist, 'sw.js'))) {
  console.error('The old build has no sw.js: ' + oldDist);
  process.exit(2);
}
const root = fileURLToPath(new URL('..', import.meta.url));
const work = mkdtempSync(join(tmpdir(), 'quran85-update-'));
const APP = 'http://localhost:3059';

const buildThis = (name) => {
  const out = join(work, name);
  execSync(`npx vite build --outDir "${out}" --emptyOutDir`, { cwd: root, stdio: 'pipe' });
  return out;
};
const builds = { first: buildThis('first'), second: buildThis('second'), third: buildThis('third') };
const scriptOf = (dist) => /<script[^>]+src="([^"]+)"/.exec(readFileSync(join(dist, 'index.html'), 'utf8'))[1];

// ---- the server: whichever build is published; any path that is not a file is the app itself
let published = builds.first;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png' };
const isFile = (path) => existsSync(path) && statSync(path).isFile();
const server = createServer((request, response) => {
  const path = normalize(new URL(request.url, APP).pathname);
  const wanted = join(published, path);
  // A missing script or stylesheet is a 404, as on a real host; only pages fall back to the app.
  if (!isFile(wanted) && extname(path)) {
    response.writeHead(404, { 'content-type': 'text/plain' });
    response.end('not found');
    return;
  }
  const file = isFile(wanted) ? wanted : join(published, 'index.html');
  response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-cache' });
  response.end(readFileSync(file));
});
await new Promise((ready) => server.listen(3059, '127.0.0.1', ready));

let failed = 0;
const check = (name, ok, detail = '') => {
  if (!ok) failed += 1;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  — ${detail}` : ''}`);
};
const browser = await (engine === 'chromium' ? chromium : webkit).launch();

/** One browser, opened on whichever build is published, with the demo course and one card graded. */
async function device() {
  const context = await browser.newContext({ ...devices['iPhone 14'] });
  const strays = [];
  await context.route((url) => url.origin !== APP, (route) => {
    strays.push(route.request().url());
    return route.abort();
  });
  const d = { context, strays, page: await context.newPage() };
  d.page.setDefaultTimeout(10_000);
  d.kept = () => d.page.evaluate(async () => `${(await navigator.serviceWorker.getRegistrations()).length} service workers, ${(await caches.keys()).length} caches`).catch(() => 'unreadable');
  d.running = () => d.page.evaluate(() => document.querySelector('script[type=module]')?.getAttribute('src')).catch(() => null);
  d.runs = async (dist) => (await d.running()) === scriptOf(dist);
  d.notBlank = async () => ((await d.page.locator('#root').innerText().catch(() => '')).trim().length > 20);
  // Everything the app has saved: the number of records in each store of its database.
  d.data = () =>
    d.page.evaluate(
      () =>
        new Promise((done, fail) => {
          const open = indexedDB.open('quran-85-mastery');
          open.onerror = () => fail(open.error);
          open.onsuccess = async () => {
            const db = open.result;
            const out = [];
            for (const store of [...db.objectStoreNames].sort()) {
              out.push(`${store}:${await new Promise((r) => { const q = db.transaction(store).objectStore(store).count(); q.onsuccess = () => r(q.result); q.onerror = () => r('?'); })}`);
            }
            db.close();
            done(out.join(' '));
          };
        }),
    );
  d.toFront = () => d.page.evaluate(() => void document.dispatchEvent(new Event('visibilitychange'))).catch(() => undefined);
  d.until = async (test, ms = 12_000) => {
    for (const end = Date.now() + ms; Date.now() < end; ) {
      if (await test()) return true;
      await d.page.waitForTimeout(200);
    }
    return false;
  };
  let loads = 0;
  d.watchLoads = () => {
    loads = 0;
    d.page.on('load', () => (loads += 1));
  };
  d.loads = () => loads;
  d.openSession = async () => {
    await d.page.goto(`${APP}/review`);
    await d.page.getByRole('link', { name: /Mixed review/ }).click();
    await d.page.getByRole('button', { name: /Reveal/ }).waitFor();
  };

  await d.page.goto(`${APP}/`);
  await d.page.getByText('Explore the synthetic demo').click();
  // Let the demo course finish installing before going anywhere else.
  await d.page.getByText('Demo content for interface testing only.', { exact: false }).first().waitFor();
  await d.openSession();
  await d.page.getByRole('button', { name: /Reveal/ }).click();
  await d.page.getByRole('button', { name: /Good/ }).click();
  await d.page.waitForTimeout(500);
  await d.page.goto(`${APP}/`);
  await d.page.getByText('Demo content for interface testing only.', { exact: false }).first().waitFor();
  return d;
}

try {
  // ---- 1. A build published while the app is open
  let d = await device();
  let before = await d.data();
  check('this version keeps nothing of the app in the browser', (await d.runs(builds.first)) && (await d.kept()) === '0 service workers, 0 caches', await d.kept());
  d.watchLoads();
  await d.toFront();
  await d.page.waitForTimeout(1_500);
  check('brought to the front with nothing new published: the page does not load itself again', d.loads() === 0);

  published = builds.second;
  await d.page.waitForTimeout(1_500);
  check('nothing changes until the app looks for a new build', d.loads() === 0 && (await d.runs(builds.first)));
  await d.toFront();
  check('brought to the front: the new build takes over without the app being closed', await d.until(() => d.runs(builds.second)));
  check('it did so by loading itself again once, and is not blank', d.loads() === 1 && (await d.until(d.notBlank)));
  check('everything saved is as it was', (await d.data()) === before, await d.data());
  await d.toFront();
  await d.page.waitForTimeout(1_500);
  check('it does not load itself again', d.loads() === 1);

  // A build published during a review session.
  await d.openSession();
  d.watchLoads();
  published = builds.third;
  await d.toFront();
  await d.page.waitForTimeout(3_500);
  check('during a review session nothing is interrupted', d.loads() === 0 && (await d.runs(builds.second)) && (await d.page.getByRole('button', { name: /Reveal/ }).isVisible()));
  await d.page.getByRole('button', { name: /Reveal/ }).click();
  await d.page.getByRole('button', { name: /Good/ }).click();
  await d.page.waitForTimeout(500);
  before = await d.data();
  await d.page.getByRole('link', { name: /Today/ }).first().click();
  check('when the session is left, the new build takes over', await d.until(() => d.runs(builds.third)) && (await d.until(d.notBlank)));
  check('with the answer given during the wait kept', (await d.data()) === before, await d.data());

  // The network goes while the app is open.
  d.watchLoads();
  await d.context.setOffline(true);
  await d.toFront();
  await d.page.waitForTimeout(2_000);
  check('with no network, coming to the front changes nothing and breaks nothing', d.loads() === 0 && (await d.until(d.notBlank)));
  await d.context.setOffline(false);
  check('no other address was tried', d.strays.length === 0, d.strays.slice(0, 3).join(' '));
  await d.context.close();

  // A build published while the app is closed.
  published = builds.first;
  d = await device();
  await d.page.close();
  published = builds.second;
  d.page = await d.context.newPage();
  await d.page.goto(`${APP}/`);
  check('opened after a new build: the new build is there at once', (await d.runs(builds.second)) && (await d.until(d.notBlank)));
  await d.context.close();

  // ---- 2. A browser that holds the old service worker and stored copy
  if (oldDist) {
    published = oldDist;
    d = await device();
    await d.page.evaluate(() => navigator.serviceWorker.ready);
    await d.until(async () => (await d.kept()) !== '1 service workers, 0 caches' && (await d.kept()).startsWith('1 service workers'));
    before = await d.data();
    check('the old build is installed, with a service worker and a stored copy', (await d.runs(oldDist)) && /^1 service workers, [1-9]/.test(await d.kept()), await d.kept());
    published = builds.first;
    // The old build looks for an update only when the page is loaded.
    await d.page.reload();
    check('loaded again: it moves to this version and the page is not blank', (await d.until(() => d.runs(builds.first))) && (await d.until(d.notBlank)), String(await d.running()));
    check('the stored copy and its service worker are gone', await d.until(async () => (await d.kept()) === '0 service workers, 0 caches'), await d.kept());
    check('everything saved is as it was', (await d.data()) === before, await d.data());
    await d.page.waitForTimeout(2_000);
    d.watchLoads();
    await d.toFront();
    await d.page.waitForTimeout(1_500);
    check('it does not load itself again', d.loads() === 0 && (await d.until(d.notBlank)));
    published = builds.second;
    await d.toFront();
    check('the next build then arrives by itself, without closing', (await d.until(() => d.runs(builds.second))) && (await d.until(d.notBlank)));
    check('and still nothing is kept, with everything saved as it was', (await d.kept()) === '0 service workers, 0 caches' && (await d.data()) === before, await d.kept());
    check('no other address was tried', d.strays.length === 0, d.strays.slice(0, 3).join(' '));
    await d.context.close();
  }
} finally {
  await browser.close();
  server.close();
  rmSync(work, { recursive: true, force: true });
}
console.log(failed ? `${failed} FAILED` : `all passed in ${engine}`);
process.exit(failed ? 1 : 0);
