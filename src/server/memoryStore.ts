import "server-only";
import type { DeckStore, GiphyResult, SavedDeck } from "@/data";
import availableDecks from "@/decks";
import { deckProblems, normalizeDeck } from "../../convex/deckRules";

/**
 * Stands in for Convex and GIPHY when no database is configured (local
 * development and the end-to-end tests). Decks live in this server process's
 * memory, and "search" looks through the art of the built-in decks.
 */

const PAGE_SIZE = 24;

interface StoredDeck extends Omit<SavedDeck, "isMine"> {
  ownerId: string;
}

function toSaved({ ownerId, ...deck }: StoredDeck, viewer: string): SavedDeck {
  return { ...deck, isMine: ownerId === viewer };
}

function check(deck: Parameters<typeof deckProblems>[0]) {
  const normalized = normalizeDeck(deck);
  const problems = deckProblems(normalized, { requireGiphyUrls: false });
  if (problems.length > 0) throw new Error(problems.join(" "));
  return normalized;
}

export function createMemoryStore(): DeckStore {
  let decks: StoredDeck[] = [];
  let nextId = 1;

  const sampleImages: GiphyResult[] = availableDecks.flatMap((deck) =>
    deck.cards.map((card) => ({
      giphyId: `${deck.id}-${card.name}`,
      title: card.name.replace(/[-_]/g, " "),
      kind: "gif" as const,
      image: card.image,
      width: 200,
      height: 200,
    })),
  );

  return {
    isSample: true,
    gallery: async (ownerId) => {
      const sorted = [...decks].sort((a, b) => b.updatedAt - a.updatedAt);
      return {
        mine: sorted.filter((d) => d.ownerId === ownerId).map((d) => toSaved(d, ownerId)),
        shared: sorted
          .filter((d) => d.shared && d.ownerId !== ownerId)
          .map((d) => toSaved(d, ownerId)),
      };
    },
    get: async (id, ownerId) => {
      const deck = decks.find((d) => d._id === id);
      return deck ? toSaved(deck, ownerId) : null;
    },
    create: async (ownerId, input) => {
      const deck = check(input);
      const _id = `sample${nextId++}`;
      decks.push({ ...deck, _id, ownerId, updatedAt: Date.now() });
      return _id;
    },
    update: async (ownerId, id, input) => {
      const deck = check(input);
      const index = decks.findIndex((d) => d._id === id && d.ownerId === ownerId);
      if (index === -1) throw new Error("Only the device that made this deck can change it.");
      decks[index] = { ...decks[index], ...deck, updatedAt: Date.now() };
    },
    remove: async (ownerId, id) => {
      decks = decks.filter((d) => !(d._id === id && d.ownerId === ownerId));
    },
    search: async (query, kind, offset = 0) => {
      const words = query.trim().toLowerCase();
      const matches = sampleImages
        .filter((image) => !words || image.title.toLowerCase().includes(words))
        .map((image) => ({ ...image, kind }));
      return {
        results: matches.slice(offset, offset + PAGE_SIZE),
        nextOffset: offset + PAGE_SIZE < matches.length ? offset + PAGE_SIZE : null,
      };
    },
  };
}
