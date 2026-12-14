"use client";

import useStore from "@/store";

export default function ScoreBoard() {
  const score = useStore((state) => state.score);
  const deckId = useStore((state) => state.deck.id);

  if (!deckId) return null;

  return (
    <div className="scoreboard">
      <p className="scoreboard__text">
        Score: <span>{score}</span>
      </p>
    </div>
  );
}
