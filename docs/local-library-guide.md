# Local library guide

The **Library** keeps reference PDFs (like your workbook) available inside the
app without ever publishing them.

## How import works

- Click **Add a PDF** or drag a file onto the drop zone.
- The PDF is stored as a Blob in this browser's IndexedDB (`libraryFiles`).
- Open a file to view it in a new browser tab (object URL). Object URLs are
  revoked after use; if a popup is blocked, the app falls back to a direct
  download link.

## Browser storage considerations

- Storage is **per-browser, per-device**. A PDF added in one browser is not
  visible in another, and clearing site data removes it.
- The Library shows your estimated local usage vs available quota. Large PDFs
  can exhaust the quota — you'll get a clear "not enough storage" message rather
  than a silent failure.

## Backup limitations

- Reference PDFs are **not** included in progress exports (they would bloat the
  backup and may be large). Keep your original PDF files safe separately.
- Progress backups contain review state, attempts, notes, sessions, and
  settings — not library blobs.

## Removing imported PDFs

Use the trash icon on any library card. This permanently removes the blob from
this device.
