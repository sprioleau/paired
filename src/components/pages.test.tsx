import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import availableDecks from "@/decks";
import DeckSelect from "./DeckSelect";
import PlayPage from "./PlayPage";

// The confetti animation needs a real canvas/SVG engine; it isn't under test here.
vi.mock("lottie-react", () => ({ LottieSvg: () => null }));
// jsdom never loads images; treat every deck as already preloaded.
vi.mock("@/assets/imageCache", () => ({
  areImagesLoaded: () => true,
  preloadImages: () => Promise.resolve(),
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => "/",
}));

describe("deck list", () => {
  it("shows every deck", () => {
    render(<DeckSelect />);
    expect(screen.getByRole("heading", { name: "Select a deck!" })).toBeInTheDocument();
    for (const deck of availableDecks) {
      expect(screen.getByRole("button", { name: `Play ${deck.title}` })).toBeInTheDocument();
    }
  });
});

describe("play page", () => {
  it("deals the default deck", () => {
    const { container } = render(<PlayPage />);
    expect(container.querySelectorAll(".cards .card")).toHaveLength(20);
    expect(screen.getByRole("button", { name: /hide matches/i })).toBeInTheDocument();
  });
});
