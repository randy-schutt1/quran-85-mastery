import 'fake-indexeddb/auto';
import '@testing-library/jest-dom/vitest';
import { Blob as NodeBlob, File as NodeFile } from 'node:buffer';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// jsdom's Blob/File.text() mishandles multibyte UTF-8 (e.g. Arabic diacritics),
// truncating the string and breaking JSON.parse in upload flows. Node's
// implementations decode correctly, so use them for File reading in tests.
globalThis.Blob = NodeBlob as unknown as typeof globalThis.Blob;
globalThis.File = NodeFile as unknown as typeof globalThis.File;

afterEach(() => {
  cleanup();
});
