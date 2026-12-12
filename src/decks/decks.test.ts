import { describe, expect, it } from "vitest";
import availableDecks from "@/decks";

describe("decks", () => {
  it.each(availableDecks.map((deck) => [deck.id, deck] as const))(
    "%s has unique cards, each with bundled art",
    (_, deck) => {
      const names = deck.cards.map((card) => card.name);
      expect(new Set(names).size).toBe(names.length);
      expect(deck.cards[deck.coverIndex]).toBeDefined();
      for (const card of deck.cards) {
        expect(card.image).toMatch(/\.webp$/);
        expect(card.backgroundColor).toMatch(/^#[0-9a-f]{6}$/i);
      }
    },
  );
});
