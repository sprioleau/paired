import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import fruits from "@/decks/fruits";
import useStore, { selectAllMatchesFound } from ".";

const initial = useStore.getState();

/** Lays the fruits deck out unshuffled: positions n and n + 8 are a pair. */
function dealInOrder() {
  const ordered = [...fruits.cards, ...fruits.cards].map((card, id) => ({ ...card, id }));
  useStore.setState({
    userSelectedDeck: fruits,
    deck: { id: "fruits", cards: Object.fromEntries(ordered.map((c) => [c.id, c])) },
  });
}

beforeEach(() => {
  vi.useFakeTimers();
  useStore.setState(initial, true);
  dealInOrder();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("game store", () => {
  it("scores a match and keeps both cards", () => {
    const { selectCard } = useStore.getState();
    selectCard(0);
    selectCard(8);

    const state = useStore.getState();
    expect(state.matches).toEqual(["apple"]);
    expect(state.score).toBe(10);
    expect(state.selectedIds).toEqual([0, 8]);

    vi.advanceTimersByTime(1000);
    return vi.waitFor(() => expect(useStore.getState().selectedIds).toEqual([]));
  });

  it("turns a mismatch back over after a second", async () => {
    const { selectCard } = useStore.getState();
    selectCard(0);
    selectCard(1);

    expect(useStore.getState().selectedIds).toEqual([0, 1]);
    expect(useStore.getState().score).toBe(0);

    await vi.advanceTimersByTimeAsync(999);
    expect(useStore.getState().selectedIds).toEqual([0, 1]);
    await vi.advanceTimersByTimeAsync(1);
    expect(useStore.getState().selectedIds).toEqual([]);
    expect(useStore.getState().matches).toEqual([]);
  });

  it("ignores a third card and a repeated card", () => {
    const { selectCard } = useStore.getState();
    selectCard(0);
    selectCard(0);
    expect(useStore.getState().selectedIds).toEqual([0]);
    selectCard(1);
    selectCard(2);
    expect(useStore.getState().selectedIds).toEqual([0, 1]);
  });

  it("knows when every pair is found", () => {
    const { selectCard } = useStore.getState();
    for (let i = 0; i < fruits.cards.length; i++) {
      useStore.setState({ selectedIds: [] });
      selectCard(i);
      selectCard(i + fruits.cards.length);
    }
    const state = useStore.getState();
    expect(state.score).toBe(80);
    expect(selectAllMatchesFound(state)).toBe(true);
  });

  it("reset clears progress and deals again after half a second", async () => {
    const { selectCard, resetGame } = useStore.getState();
    selectCard(0);
    selectCard(8);
    const before = useStore.getState().deck;

    resetGame();
    expect(useStore.getState()).toMatchObject({ score: 0, matches: [], selectedIds: [] });
    await vi.advanceTimersByTimeAsync(500);
    expect(useStore.getState().deck).not.toBe(before);
    expect(useStore.getState().deck.id).toBe("fruits");
  });

  it("toggles hidden matches and selects decks by id", () => {
    useStore.getState().toggleHideMatches();
    expect(useStore.getState().hideMatches).toBe(true);
    useStore.getState().selectDeck("pokemon");
    expect(useStore.getState().userSelectedDeck.id).toBe("pokemon");
    expect(useStore.getState().deck.id).toBe("pokemon");
    useStore.getState().selectDeck("missing");
    expect(useStore.getState().userSelectedDeck.id).toBe("pokemon");
  });
});
