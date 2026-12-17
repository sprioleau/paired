"use client";

import { useEffect } from "react";
import useDeckImages from "@/hooks/useDeckImages";
import useStore from "@/store";
import Card from "./Card";

export default function Cards() {
  const delayedGenerateShuffledDeck = useStore((state) => state.delayedGenerateShuffledDeck);
  const cards = useStore((state) => state.deck.cards);
  const selectCard = useStore((state) => state.selectCard);
  const userSelectedDeck = useStore((state) => state.userSelectedDeck);
  const cardShape = useStore((state) => state.cardShape);
  const cardSize = useStore((state) => state.cardSize);
  // Deal only once every card face is decoded, so no card ever flips to a blank face.
  const imagesReady = useDeckImages(userSelectedDeck);

  // Deal a fresh shuffle each time the board is shown.
  useEffect(() => {
    void delayedGenerateShuffledDeck();
  }, [delayedGenerateShuffledDeck]);

  if (!imagesReady) {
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
    <ul
      className="cards"
      data-shape={cardShape}
      data-size={cardSize}
    >
      {Object.values(cards).map((card) => (
        <Card
          key={card.id}
          card={card}
          onSelect={selectCard}
        />
      ))}
    </ul>
  );
}
