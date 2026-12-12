/**
 * Loads each image URL once per page and keeps the decoded image around, so
 * cards and deck covers paint instantly every time they are shown again.
 *
 * Holding a reference to the HTMLImageElement keeps the browser's decoded copy
 * alive; a CSS background or <img> with the same URL then reuses it with no
 * request and no flash.
 */

const images = new Map<string, HTMLImageElement>();
const pending = new Map<string, Promise<void>>();
const loaded = new Set<string>();

function load(url: string): Promise<void> {
  const existing = pending.get(url);
  if (existing) return existing;

  const img = new Image();
  img.decoding = "async";
  images.set(url, img);
  const promise = new Promise<void>((resolve) => {
    img.onload = () => {
      // decode() resolves once the pixels are ready to paint. A failed image
      // still resolves, so one bad file never blocks the game.
      img
        .decode()
        .catch(() => {})
        .finally(() => {
          loaded.add(url);
          resolve();
        });
    };
    img.onerror = () => resolve();
  });
  img.src = url;
  pending.set(url, promise);
  return promise;
}

/** Starts loading every URL (once) and resolves when all of them are ready or failed. */
export function preloadImages(urls: Iterable<string>): Promise<void> {
  return Promise.all([...new Set(urls)].map(load)).then(() => {});
}

export function areImagesLoaded(urls: Iterable<string>): boolean {
  for (const url of urls) if (!loaded.has(url)) return false;
  return true;
}

/** For tests. */
export function clearImageCache() {
  images.clear();
  pending.clear();
  loaded.clear();
}
