import { useEffect } from "react";
import useStore from "@/store";
import Card from "./Card";

export default function Cards() {
  const delayedGenerateShuffledDeck = useStore((state) => state.delayedGenerateShuffledDeck);
  const cards = useStore((state) => state.deck.cards);
  const selectCard = useStore((state) => state.selectCard);

  // Deal a fresh shuffle each time the board is shown.
  useEffect(() => {
    void delayedGenerateShuffledDeck();
  }, [delayedGenerateShuffledDeck]);

  return (
    <ul className="cards">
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
