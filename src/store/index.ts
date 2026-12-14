import { create } from "zustand";
import { createSoundSprite, type SoundSprite } from "@/audio/soundSprite";
import { sounds } from "@/constants";
import availableDecks, { DEFAULT_DECK_ID, findDeck } from "@/decks";
import type { Deck, DeckData, Sound } from "@/types";
import { generateDeckFromData, timeout } from "@/utils";
import type { CardShape } from "../../convex/deckRules";

export type CardSize = "small" | "medium" | "large";
export const CARD_SIZES: CardSize[] = ["small", "medium", "large"];
const CARD_SIZE_KEY = "paired:card-size";

export interface GameState {
  deck: Deck;
  userSelectedDeck: DeckData;
  selectedIds: number[];
  matches: string[];
  hideMatches: boolean;
  score: number;
  /** The shape cards are drawn in. Starts as the deck's own shape; players can change it. */
  cardShape: CardShape;
  /** How big the cards are drawn. The player's choice, kept between visits. */
  cardSize: CardSize;

  generateShuffledDeck: () => void;
  playSound: (sound: Sound) => void;
  addToScoreBy: (amount: number) => void;
  delayedGenerateShuffledDeck: (after?: number) => Promise<void>;
  toggleHideMatches: () => void;
  /** Takes a built-in deck's id or a whole deck (for saved decks). */
  selectDeck: (deck: string | DeckData) => void;
  setCardShape: (shape: CardShape) => void;
  setCardSize: (size: CardSize) => void;
  /** Reads the saved size after the page has loaded, so server and browser render the same first frame. */
  loadCardSize: () => void;
  selectCard: (cardId: number) => void;
  compareCards: (idsToCompare: number[]) => void;
  deselectCards: (after: number, isMatch: boolean) => Promise<void>;
  updateMatches: (name: string, allMatchesFound: boolean) => void;
  resetGame: () => void;
}

let gameSounds: SoundSprite | undefined;

/** The sound sprite, downloaded once up front. */
function getGameSounds() {
  gameSounds ??= createSoundSprite("/sounds/game-sounds.mp3");
  return gameSounds;
}

/** Browsers keep audio locked until the first tap or key press; unlock it then so the first sound isn't late. */
if (typeof window !== "undefined") {
  const unlock = () => getGameSounds().unlock();
  window.addEventListener("pointerdown", unlock, { once: true, capture: true });
  window.addEventListener("keydown", unlock, { once: true, capture: true });
}

const initialDeck = findDeck(DEFAULT_DECK_ID) ?? availableDecks[0];

if (typeof window !== "undefined") getGameSounds();

export const useStore = create<GameState>()((set, get) => ({
  deck: generateDeckFromData(initialDeck),
  userSelectedDeck: initialDeck,
  selectedIds: [],
  matches: [],
  hideMatches: false,
  score: 0,
  cardShape: initialDeck.shape ?? "leaf",
  cardSize: "large",

  generateShuffledDeck: () =>
    set((state) => ({ deck: generateDeckFromData(state.userSelectedDeck) })),

  playSound: (sound) => getGameSounds().play(sound),

  addToScoreBy: (amount) => set((state) => ({ score: state.score + amount })),

  delayedGenerateShuffledDeck: async (after) => {
    await timeout(after);
    get().generateShuffledDeck();
  },

  toggleHideMatches: () => {
    get().playSound(sounds.buttonSelect);
    set((state) => ({ hideMatches: !state.hideMatches }));
  },

  selectDeck: (deckOrId) => {
    get().playSound(sounds.confirm);
    const deck = typeof deckOrId === "string" ? findDeck(deckOrId) : deckOrId;
    // Deal the new deck right away so the board never shows the previous deck's cards.
    if (deck)
      set({
        userSelectedDeck: deck,
        deck: generateDeckFromData(deck),
        cardShape: deck.shape ?? "leaf",
        selectedIds: [],
        matches: [],
        score: 0,
      });
  },

  setCardShape: (cardShape) => {
    get().playSound(sounds.buttonSelect);
    set({ cardShape });
  },

  setCardSize: (cardSize) => {
    if (cardSize === get().cardSize) return;
    get().playSound(sounds.buttonSelect);
    set({ cardSize });
    try {
      localStorage.setItem(CARD_SIZE_KEY, cardSize);
    } catch {
      // Private browsing can refuse storage; the size still applies to this visit.
    }
  },

  loadCardSize: () => {
    try {
      const saved = localStorage.getItem(CARD_SIZE_KEY);
      if (saved && (CARD_SIZES as string[]).includes(saved)) set({ cardSize: saved as CardSize });
    } catch {
      // Storage unavailable: keep the default.
    }
  },

  selectCard: (cardId) => {
    const { selectedIds, compareCards, playSound } = get();
    if (selectedIds.includes(cardId) || selectedIds.length >= 2) return;
    playSound(sounds.flip);
    const nextSelectedIds = [...selectedIds, cardId];
    if (nextSelectedIds.length === 2) compareCards(nextSelectedIds);
    // Both cards stay face up until deselectCards runs, even after a match.
    set({ selectedIds: nextSelectedIds });
  },

  compareCards: (idsToCompare) => {
    if (idsToCompare.length !== 2) return;
    const state = get();
    const [name1, name2] = idsToCompare.map((id) => state.deck.cards[id].name);
    const isMatch = name1 === name2;
    const cards = Object.values(state.deck.cards);
    const allMatchesFound =
      cards.length > 0 && cards.every((card) => [...state.matches, name1].includes(card.name));

    if (isMatch) {
      state.updateMatches(name1, allMatchesFound);
      state.addToScoreBy(10);
    }

    if (!allMatchesFound) void state.deselectCards(1000, isMatch);
  },

  deselectCards: async (after, isMatch) => {
    await timeout(after);
    get().playSound(isMatch ? sounds.correct : sounds.incorrect);
    set({ selectedIds: [] });
  },

  updateMatches: (name, allMatchesFound) => {
    if (allMatchesFound) get().playSound(sounds.win);
    set((state) => ({ matches: [...state.matches, name], selectedIds: [] }));
  },

  resetGame: () => {
    const { playSound, delayedGenerateShuffledDeck } = get();
    playSound(sounds.buttonSelect);
    void delayedGenerateShuffledDeck(500);
    set({ selectedIds: [], matches: [], score: 0 });
  },
}));

export const selectAllMatchesFound = (state: GameState) => {
  const cards = Object.values(state.deck.cards);
  return cards.length > 0 && cards.every(({ name }) => state.matches.includes(name));
};

export default useStore;
