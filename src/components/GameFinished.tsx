"use client";

import useStore, { selectAllMatchesFound } from "@/store";
import { DeckSelectButton, ResetGameButton } from "./Buttons";

export default function GameFinished() {
  const allMatchesFound = useStore(selectAllMatchesFound);

  if (!allMatchesFound) return null;

  return (
    <div className="game-finished">
      <div className="game-finished__message-wrapper">
        <h2>Great Job! You found all of the matches!</h2>
        <div className="button-row">
          <ResetGameButton />
          <DeckSelectButton />
        </div>
      </div>
    </div>
  );
}
