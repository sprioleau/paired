import type { CardData, DeckData } from "@/types";

/**
 * Every bundled card image, keyed by "<deck-id>/<file name>". Vite fingerprints
 * each file (e.g. /assets/apple-3f9c1a.webp), so the URLs can be cached forever.
 */
const bundledImages = import.meta.glob<string>("../assets/decks/*/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});

const imagesByKey = new Map(
  Object.entries(bundledImages).map(([file, url]) => [
    file.replace("../assets/decks/", "").replace(/\.webp$/, ""),
    url,
  ]),
);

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
