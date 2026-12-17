"use client";

import { usePathname } from "next/navigation";
import ScoreBoard from "./ScoreBoard";

export default function Header() {
  // The deck builder has no game, so no score.
  const isBuilding = usePathname().startsWith("/decks/");
  return (
    <header className="header">
      <h1>Paired</h1>
      {!isBuilding && <ScoreBoard />}
    </header>
  );
}
