"use client";

import { useEffect, useState } from "react";
import useStore from "@/store";
import type { DeckData } from "@/types";
import Cards from "./Cards";
import ConfettiBlast from "./ConfettiBlast";
import GameFinished from "./GameFinished";
import Toolbar from "./Toolbar";

interface Props {
  /** A deck to play, from /play/:deckId. Without it, the deck picked last is played. */
  deck?: DeckData;
}

export default function PlayPage({ deck }: Props) {
  const currentId = useStore((state) => state.userSelectedDeck.id);
  const selectDeck = useStore((state) => state.selectDeck);
  // Wait for the store to hold the linked deck, so the previous deck never shows.
  const [ready, setReady] = useState(!deck || deck.id === currentId);

  useEffect(() => {
    if (!deck) return;
    if (deck.id !== useStore.getState().userSelectedDeck.id) selectDeck(deck);
    setReady(true);
  }, [deck, selectDeck]);

  if (!ready) {
    return (
      <p
        className="cards__loading"
        role="status"
      >
        Shuffling the cards…
      </p>
    );
  }

  return (
    <>
      <ConfettiBlast />
      <GameFinished />
      <Toolbar />
      <Cards />
    </>
  );
}
