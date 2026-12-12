import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import availableDecks from "@/decks";
import App from "./App";

// The confetti animation needs a real canvas/SVG engine; it isn't under test here.
vi.mock("lottie-react", () => ({ LottieSvg: () => null }));
// jsdom never loads images; treat every deck as already preloaded.
vi.mock("@/assets/imageCache", () => ({
  areImagesLoaded: () => true,
  preloadImages: () => Promise.resolve(),
}));

describe("App", () => {
  it("shows the deck list at /", () => {
    window.history.pushState({}, "", "/");
    render(<App />);
    expect(screen.getByRole("heading", { name: "Paired" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Select a deck!" })).toBeInTheDocument();
    for (const deck of availableDecks) {
      expect(screen.getByRole("button", { name: `Play ${deck.title}` })).toBeInTheDocument();
    }
  });

  it("deals the default deck at /play", () => {
    window.history.pushState({}, "", "/play");
    const { container } = render(<App />);
    expect(container.querySelectorAll(".cards .card")).toHaveLength(20);
    expect(screen.getByRole("button", { name: /hide matches/i })).toBeInTheDocument();
    expect(screen.getByText("Score:")).toBeInTheDocument();
  });
});
