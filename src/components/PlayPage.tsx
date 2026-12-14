"use client";

import Cards from "./Cards";
import ConfettiBlast from "./ConfettiBlast";
import GameFinished from "./GameFinished";
import Toolbar from "./Toolbar";

export default function PlayPage() {
  return (
    <>
      <ConfettiBlast />
      <GameFinished />
      <Toolbar />
      <Cards />
    </>
  );
}
