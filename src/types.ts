/** One card face as it is authored in a deck. Each one is dealt twice. */
export interface CardData {
  filename: string;
  name: string;
  backgroundColor: string;
}

/** A deck as it is authored (today in src/decks, later possibly from a database). */
export interface DeckData {
  id: string;
  title: string;
  coverIndex: number;
  cards: CardData[];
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
