import "@/styles/styles.scss";
import { useLayoutEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router";
import Cards from "./Cards";
import ConfettiBlast from "./ConfettiBlast";
import DeckSelect from "./DeckSelect";
import GameFinished from "./GameFinished";
import Header from "./Header";
import Toolbar from "./Toolbar";

/**
 * Starts each page at the top. Without this, picking a deck further down the
 * list opened the board at the same scroll offset, with the toolbar cut off.
 */
function ScrollToTop() {
  const { pathname } = useLocation();
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs on every page change
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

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
          <ScrollToTop />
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
    </div>
  );
}
