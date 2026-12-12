import "@/styles/styles.scss";
import { BrowserRouter, Route, Routes } from "react-router";
import Cards from "./Cards";
import ConfettiBlast from "./ConfettiBlast";
import DeckSelect from "./DeckSelect";
import GameFinished from "./GameFinished";
import Header from "./Header";
import Toolbar from "./Toolbar";

export function PlayPage() {
  return (
    <>
      <ConfettiBlast />
      <GameFinished />
      <Toolbar />
      <Cards />
    </>
  );
}

export default function App() {
  return (
    <div className="app">
      <Header />
      <main className="main-content">
        <BrowserRouter>
          <Routes>
            <Route
              path="/"
              element={<DeckSelect />}
            />
            <Route
              path="/play"
              element={<PlayPage />}
            />
          </Routes>
        </BrowserRouter>
      </main>
      {/* biome-ignore lint/a11y/useMediaCaption: sound effects sprite, no speech */}
      <audio
        src="/audio/game-sounds.mp3"
        preload="auto"
        data-game-sounds
      />
    </div>
  );
}
