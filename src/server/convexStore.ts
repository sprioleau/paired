import "server-only";
import { ConvexHttpClient } from "convex/browser";
import { ConvexError } from "convex/values";
import type { DeckStore } from "@/data";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";

/** The server's own wording for rule failures, a plain message otherwise. */
function friendly(error: unknown): Error {
  if (error instanceof ConvexError && typeof error.data === "string") return new Error(error.data);
  return new Error("Something went wrong talking to the database. Please try again.");
}

async function call<T>(promise: Promise<T>): Promise<T> {
  try {
    return await promise;
  } catch (error) {
    throw friendly(error);
  }
}

export function createConvexStore(url: string): DeckStore {
  const client = new ConvexHttpClient(url);
  return {
    isSample: false,
    gallery: (ownerId) => call(client.query(api.decks.gallery, { ownerId })),
    get: (id, ownerId) => call(client.query(api.decks.get, { id, ownerId })),
    create: (ownerId, deck) => call(client.mutation(api.decks.create, { ownerId, deck })),
    update: async (ownerId, id, deck) => {
      await call(client.mutation(api.decks.update, { ownerId, id: id as Id<"decks">, deck }));
    },
    remove: async (ownerId, id) => {
      await call(client.mutation(api.decks.remove, { ownerId, id: id as Id<"decks"> }));
    },
    search: (query, kind, offset) => call(client.action(api.giphy.search, { query, kind, offset })),
  };
}
