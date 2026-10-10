# Deployment notes

## Default: local-only

This app is designed to run locally. The recommended mode is simply
`npm run dev` (or `./start.sh`) on your own machine. No deployment is required
to use it.

## Static production build

```bash
npm run build      # outputs dist/
npm run preview    # serve dist/ locally to verify
```

`dist/` is a static bundle (HTML/CSS/JS). It can be served by any static host.
The host must send every path that is not a file to `index.html`, and should
serve `version.json` and `sw.js` uncached.

## No offline copy; always the published build

- Nothing of the app is kept in the browser. There is no service worker that
  serves files, so every opening loads the app from the host and **the app does
  not open without it**.
- Each build has a name, written to `dist/version.json`. A copy left open asks
  for it when it comes to the front and loads itself again, once, when a newer
  build is published — never during a review session.
- `dist/sw.js` only removes the worker and stored copy that builds made with
  `vite-plugin-pwa` installed. It stores nothing.
- A web manifest is still there, so the app can be added to a Home Screen.
- Private PDFs and the content pack live only in IndexedDB.

## ⚠️ Deployment must not include private content

If you deploy the app:

- Deploy **only the app shell**. Never bundle the workbook, the mushaf PDF, or
  any substantial extracted course content.
- `.gitignore` already blocks `*.pdf` / `*.docx`; double-check your build output
  and host settings do not include `private-content/` or `private-assets/`.
- Each browser/device imports content packs and reference PDFs locally. Nothing
  sacred or private should travel over the network.

## Recommendation

Start local-only. If you later deploy for your own convenience (e.g. a private
URL), require content-pack import locally on each browser and keep all verified
sacred content on your device.
