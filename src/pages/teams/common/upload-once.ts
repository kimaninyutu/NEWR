// A file picked in a hire wizard is uploaded once, however many times the
// draft is saved (Next autosaves it, then Save draft or Submit saves again).
// Keyed by the File object itself, so picking a different file uploads it.
// A failed upload is forgotten so the next save retries it.
const uploads = new WeakMap<File, Map<string, Promise<unknown>>>();

export function uploadOnce<T>(
  file: File,
  key: string,
  upload: () => Promise<T>,
): Promise<T> {
  let byKey = uploads.get(file);
  if (!byKey) {
    byKey = new Map();
    uploads.set(file, byKey);
  }
  const existing = byKey.get(key);
  if (existing) return existing as Promise<T>;
  const pending = upload().catch((error: unknown) => {
    byKey.delete(key);
    throw error;
  });
  byKey.set(key, pending);
  return pending;
}
