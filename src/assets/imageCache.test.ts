import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { areImagesLoaded, clearImageCache, preloadImages } from "./imageCache";

const created: FakeImage[] = [];

class FakeImage {
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  decoding = "auto";
  #src = "";
  constructor() {
    created.push(this);
  }
  get src() {
    return this.#src;
  }
  set src(value: string) {
    this.#src = value;
    queueMicrotask(() => (value.includes("broken") ? this.onerror?.() : this.onload?.()));
  }
  decode() {
    return Promise.resolve();
  }
}

beforeEach(() => {
  created.length = 0;
  clearImageCache();
  vi.stubGlobal("Image", FakeImage);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("imageCache", () => {
  it("requests each URL once, however often it is preloaded", async () => {
    await Promise.all([
      preloadImages(["/a.webp", "/b.webp", "/a.webp"]),
      preloadImages(["/b.webp"]),
    ]);
    await preloadImages(["/a.webp"]);
    expect(created.map((img) => img.src)).toEqual(["/a.webp", "/b.webp"]);
  });

  it("reports images as loaded only after they decode", async () => {
    expect(areImagesLoaded(["/a.webp"])).toBe(false);
    const done = preloadImages(["/a.webp"]);
    expect(areImagesLoaded(["/a.webp"])).toBe(false);
    await done;
    expect(areImagesLoaded(["/a.webp"])).toBe(true);
  });

  it("does not let a broken image block the rest", async () => {
    await preloadImages(["/broken.webp", "/ok.webp"]);
    expect(areImagesLoaded(["/ok.webp"])).toBe(true);
    expect(areImagesLoaded(["/broken.webp"])).toBe(false);
  });
});
