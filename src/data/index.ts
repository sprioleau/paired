import type { CardData, DeckData } from "@/types";
import type { SavedDeck } from "./types";

export * from "./types";

/** Bright card backgrounds, one per card, so transparent stickers sit on colour. */
export const CARD_COLORS = [
  "#4363d8",
  "#3cb44b",
  "#ffe119",
  "#e6194b",
  "#f58231",
  "#911eb4",
  "#46f0f0",
  "#f032e6",
  "#bcf60c",
  "#fabebe",
  "#008080",
  "#e6beff",
  "#9a6324",
  "#aaffc3",
  "#ffd8b1",
];

/** Saved decks are played under this prefix so their ids never collide with built-in ones. */
export const SAVED_DECK_PREFIX = "saved-";

export function toPlayableDeck(deck: SavedDeck): DeckData {
  const cards: CardData[] = deck.cards.map((card, index) => ({
    image: card.image,
    name: card.giphyId,
    backgroundColor: CARD_COLORS[index % CARD_COLORS.length],
  }));
  return {
    id: `${SAVED_DECK_PREFIX}${deck._id}`,
    title: deck.title,
    coverIndex: deck.coverIndex,
    shape: deck.shape,
    cards,
  };
}
