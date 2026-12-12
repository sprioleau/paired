import { create } from "zustand";
import gameSoundsUrl from "@/assets/audio/game-sounds.mp3";
import { sounds } from "@/constants";
import availableDecks, { DEFAULT_DECK_ID, findDeck } from "@/decks";
import type { Deck, DeckData, Sound } from "@/types";
import { generateDeckFromData, timeout } from "@/utils";

export interface GameState {
  deck: Deck;
  userSelectedDeck: DeckData;
  selectedIds: number[];
  matches: string[];
  hideMatches: boolean;
  score: number;

  generateShuffledDeck: () => void;
  playSound: (sound: Sound) => void;
  addToScoreBy: (amount: number) => void;
  delayedGenerateShuffledDeck: (after?: number) => Promise<void>;
  toggleHideMatches: () => void;
  selectDeck: (deckId: string) => void;
  selectCard: (cardId: number) => void;
  compareCards: (idsToCompare: number[]) => void;
  deselectCards: (after: number, isMatch: boolean) => Promise<void>;
  updateMatches: (name: string, allMatchesFound: boolean) => void;
  resetGame: () => void;
}

let soundTimer: ReturnType<typeof setTimeout> | undefined;
let gameSounds: HTMLAudioElement | undefined;

/** One shared element for the sound sprite, loaded once up front. */
function getGameSounds() {
  if (!gameSounds) {
    gameSounds = new Audio(gameSoundsUrl);
    gameSounds.preload = "auto";
  }
  return gameSounds;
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

  generateShuffledDeck: () =>
    set((state) => ({ deck: generateDeckFromData(state.userSelectedDeck) })),

  playSound: ({ startTime, duration, volume = 0.65 }) => {
    const audio = getGameSounds();
    if (soundTimer) clearTimeout(soundTimer);
    audio.volume = volume;
    audio.currentTime = startTime;
    // Browsers reject play() until the page has had a user gesture; that is fine to ignore.
    audio.play()?.catch(() => {});
    soundTimer = setTimeout(() => audio.pause(), duration * 1000);
  },

  addToScoreBy: (amount) => set((state) => ({ score: state.score + amount })),

  delayedGenerateShuffledDeck: async (after) => {
    await timeout(after);
    get().generateShuffledDeck();
  },

  toggleHideMatches: () => {
    get().playSound(sounds.buttonSelect);
    set((state) => ({ hideMatches: !state.hideMatches }));
  },

  selectDeck: (deckId) => {
    get().playSound(sounds.confirm);
    const deck = findDeck(deckId);
    // Deal the new deck right away so the board never shows the previous deck's cards.
    if (deck) set({ userSelectedDeck: deck, deck: generateDeckFromData(deck) });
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
