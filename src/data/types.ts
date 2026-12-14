import type { CardKind, DeckInput } from "../../convex/deckRules";

export type { CardKind, CardShape, DeckCardInput, DeckInput } from "../../convex/deckRules";

/** A deck someone made, as the gallery and the builder see it. */
export interface SavedDeck extends DeckInput {
  _id: string;
  updatedAt: number;
  /** True when this browser made the deck and can edit it. */
  isMine: boolean;
}

export interface Gallery {
  mine: SavedDeck[];
  shared: SavedDeck[];
}

export interface GiphyResult {
  giphyId: string;
  title: string;
  kind: CardKind;
  image: string;
  width: number;
  height: number;
}

export interface SearchPage {
  results: GiphyResult[];
  nextOffset: number | null;
}

/** Where decks are kept and how the builder finds images. Server-side only. */
export interface DeckStore {
  /** True when this stands in for Convex and GIPHY (no database configured). */
  isSample: boolean;
  gallery: (ownerId: string) => Promise<Gallery>;
  get: (id: string, ownerId: string) => Promise<SavedDeck | null>;
  create: (ownerId: string, deck: DeckInput) => Promise<string>;
  update: (ownerId: string, id: string, deck: DeckInput) => Promise<void>;
  remove: (ownerId: string, id: string) => Promise<void>;
  search: (query: string, kind: CardKind, offset?: number) => Promise<SearchPage>;
}

/** What a server action returns. Errors thrown from actions are hidden in production, so they come back as values. */
export type ActionResult<T = undefined> = { ok: true; value: T } | { ok: false; error: string };
