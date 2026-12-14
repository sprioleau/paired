import "server-only";
import type { DeckStore } from "@/data";
import { createConvexStore } from "./convexStore";
import { createMemoryStore } from "./memoryStore";

const globalForStore = globalThis as unknown as { pairedDeckStore?: DeckStore };

/** Convex when the build was given a deployment, otherwise an in-memory stand-in. */
export function getStore(): DeckStore {
  if (!globalForStore.pairedDeckStore) {
    const url = process.env.NEXT_PUBLIC_CONVEX_URL;
    globalForStore.pairedDeckStore = url ? createConvexStore(url) : createMemoryStore();
  }
  return globalForStore.pairedDeckStore;
}
