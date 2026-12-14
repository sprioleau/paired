// import birds from "./birds";
import disney from "./disney";
import emojis from "./emojis";
import favoriteCharacters from "./favorite-characters";
import fruits from "./fruits";
import numbersZeroTen from "./numbers-zero-ten";
import pawPatrol from "./paw-patrol";
import pokemon from "./pokemon";
import sonic from "./sonic";

const availableDecks = [
  // birds,
  favoriteCharacters,
  pokemon,
  sonic,
  emojis,
  pawPatrol,
  fruits,
  disney,
  numbersZeroTen,
];

export const DEFAULT_DECK_ID = "favorite-characters";

export function findDeck(deckId: string) {
  return availableDecks.find((deck) => deck.id === deckId);
}

export default availableDecks;
