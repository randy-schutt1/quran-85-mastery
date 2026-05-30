import { db } from '../database';
import type { LocalLibraryFile } from '@/domain/types';

const uid = () =>
  `pdf_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

export class StorageQuotaError extends Error {
  constructor() {
    super('Not enough local storage to save this file.');
    this.name = 'StorageQuotaError';
  }
}

export async function addLibraryFile(
  label: string,
  file: File,
): Promise<LocalLibraryFile> {
  if (file.type !== 'application/pdf') {
    throw new Error('Only PDF files can be added to the library.');
  }
  const record: LocalLibraryFile = {
    id: uid(),
    label: label.trim() || file.name,
    filename: file.name,
    mimeType: 'application/pdf',
    sizeBytes: file.size,
    addedAt: new Date().toISOString(),
    blob: file,
  };
  try {
    await db.libraryFiles.put(record);
  } catch (err) {
    if (
      err instanceof Error &&
      (err.name === 'QuotaExceededError' || /quota/i.test(err.message))
    ) {
      throw new StorageQuotaError();
    }
    throw err;
  }
  return record;
}

export async function listLibraryFiles(): Promise<
  Omit<LocalLibraryFile, 'blob'>[]
> {
  const files = await db.libraryFiles.orderBy('addedAt').reverse().toArray();
  // Strip the blob for listing to avoid holding many large objects in memory.
  return files.map(({ blob: _blob, ...meta }) => meta);
}

export async function getLibraryBlob(id: string): Promise<Blob | undefined> {
  const f = await db.libraryFiles.get(id);
  return f?.blob;
}

export async function deleteLibraryFile(id: string): Promise<void> {
  await db.libraryFiles.delete(id);
}

export async function estimateStorage(): Promise<{
  usage: number;
  quota: number;
} | null> {
  if (navigator.storage?.estimate) {
    const { usage = 0, quota = 0 } = await navigator.storage.estimate();
    return { usage, quota };
  }
  return null;
}
