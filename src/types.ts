import type { CardShape } from "../convex/deckRules";

/** One card face as it is authored in a deck. Each one is dealt twice. */
export interface CardData {
  /** URL of the card art. Bundled decks resolve it at build time; a remote deck can use any URL. */
  image: string;
  /** Identifies the pair: both copies of a card share it. */
  name: string;
  backgroundColor: string;
}

/** A playable deck. Today these come from src/decks; the shape doesn't assume where. */
export interface DeckData {
  id: string;
  title: string;
  coverIndex: number;
  cards: CardData[];
  /** How the cards are cut. Built-in decks use the original leaf shape. */
  shape?: CardShape;
}

/** A card dealt onto the board. `id` is its position in the shuffled deck. */
export interface DealtCard extends CardData {
  id: number;
}

export interface Deck {
  id: string;
  cards: Record<number, DealtCard>;
}

export interface Sound {
  /** Seconds into the sound sprite. */
  startTime: number;
  /** Seconds. */
  duration: number;
  volume?: number;
}
