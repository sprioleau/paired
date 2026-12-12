import { describe, expect, it } from "vitest";
import fruits from "@/decks/fruits";
import { generateDeckFromData, shuffle } from "@/utils";

describe("shuffle", () => {
  it("keeps every item and does not mutate the input", () => {
    const input = [1, 2, 3, 4, 5];
    const result = shuffle(input);
    expect(result).toHaveLength(5);
    expect([...result].sort()).toEqual(input);
    expect(input).toEqual([1, 2, 3, 4, 5]);
  });

  it("is deterministic for a given random source", () => {
    const random = () => 0;
    expect(shuffle(["a", "b", "c"], random)).toEqual(["b", "c", "a"]);
  });
});

describe("generateDeckFromData", () => {
  it("deals every card exactly twice, keyed by position", () => {
    const deck = generateDeckFromData(fruits);
    const cards = Object.values(deck.cards);

    expect(deck.id).toBe("fruits");
    expect(cards).toHaveLength(fruits.cards.length * 2);
    cards.forEach((card, index) => {
      expect(card.id).toBe(index);
      expect(deck.cards[index]).toBe(card);
    });
    for (const { name } of fruits.cards) {
      expect(cards.filter((card) => card.name === name)).toHaveLength(2);
    }
  });
});
