"use client";

import ScoreBoard from "./ScoreBoard";

export default function Header() {
  return (
    <header className="header">
      <h1>Paired</h1>
      <ScoreBoard />
    </header>
  );
}
