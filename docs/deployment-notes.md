# Deployment notes

## Default: local-only

This app is designed to run locally. The recommended mode is simply
`npm run dev` (or `./start.sh`) on your own machine, or installing it as a PWA
from a local build. No deployment is required to use it.

## Static production build

```bash
npm run build      # outputs dist/
npm run preview    # serve dist/ locally to verify
```

`dist/` is a static bundle (HTML/CSS/JS + service worker). It can be served by
any static host.

## PWA

- `vite-plugin-pwa` generates the service worker and manifest.
- The app shell is precached, so it works **offline after the first load**.
- Private PDFs are **never** precached — they live only in IndexedDB.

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
