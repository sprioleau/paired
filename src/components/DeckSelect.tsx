"use client";

import { useEffect, useState } from "react";
import { preloadImages } from "@/assets/imageCache";
import availableDecks from "@/decks";
import DeckCover from "./DeckCover";

export default function DeckSelect() {
  const [allowSelections, setAllowSelections] = useState(true);

  // Keep the cover art in the shared cache so coming back to this page never refetches it.
  useEffect(() => {
    void preloadImages(availableDecks.map((deck) => deck.cards[deck.coverIndex].image));
  }, []);

  const pointerEvents = allowSelections ? "auto" : "none";

  return (
    <div className="deck-select">
      <h2 className="deck-select__prompt">Select a deck!</h2>
      <ul
        className="deck-select__decks"
        aria-label="Paired decks"
        style={{ pointerEvents }}
      >
        {availableDecks.map((deck) => (
          <DeckCover
            key={deck.id}
            deck={deck}
            onSelect={() => setAllowSelections(false)}
          />
        ))}
      </ul>
    </div>
  );
}
