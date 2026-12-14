import type { CardData, DeckData } from "@/types";

import { bundledImages } from "./bundledImages";

const imagesByKey = new Map(Object.entries(bundledImages));

export interface LocalCard extends Omit<CardData, "image"> {
  /** File in src/assets/decks/<deck-id>/, without the .webp extension. */
  file: string;
}

export interface LocalDeck extends Omit<DeckData, "cards"> {
  cards: LocalCard[];
}

/** Turns a deck authored in this repo into a deck whose cards carry image URLs. */
export function localDeck({ cards, ...deck }: LocalDeck): DeckData {
  return {
    ...deck,
    cards: cards.map(({ file, ...card }) => {
      const image = imagesByKey.get(`${deck.id}/${file}`);
      if (!image) throw new Error(`Missing image src/assets/decks/${deck.id}/${file}.webp`);
      return { ...card, image };
    }),
  };
}
