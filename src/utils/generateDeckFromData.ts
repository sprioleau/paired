import type { DealtCard, Deck, DeckData } from "@/types";
import shuffle from "./shuffle";

/** Deals every card in the deck twice, shuffled, keyed by board position. */
export default function generateDeckFromData(
  { cards, id }: DeckData,
  random: () => number = Math.random,
): Deck {
  const dealt: Record<number, DealtCard> = {};
  shuffle([...cards, ...cards], random).forEach((card, index) => {
    dealt[index] = { id: index, ...card };
  });
  return { id, cards: dealt };
}
