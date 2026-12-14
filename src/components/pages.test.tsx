import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { SavedDeck } from "@/data";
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

function savedDeck(overrides: Partial<SavedDeck> = {}): SavedDeck {
  return {
    _id: "abc",
    title: "Dinosaurs",
    shape: "circle",
    coverIndex: 0,
    shared: true,
    updatedAt: 1,
    isMine: true,
    cards: Array.from({ length: 8 }, (_, i) => ({
      giphyId: `g${i}`,
      kind: "gif" as const,
      title: `Dino ${i}`,
      image: `https://media.giphy.com/media/g${i}/200w.webp`,
    })),
    ...overrides,
  };
}

describe("deck list", () => {
  it("shows every built-in deck and a way to create one", () => {
    render(
      <DeckSelect
        mine={[]}
        shared={[]}
        status="ready"
      />,
    );
    expect(screen.getByRole("heading", { name: "Select a deck!" })).toBeInTheDocument();
    for (const deck of availableDecks) {
      expect(screen.getByRole("button", { name: `Play ${deck.title}` })).toBeInTheDocument();
    }
    expect(screen.getByRole("link", { name: /create a deck/i })).toHaveAttribute(
      "href",
      "/decks/new",
    );
    expect(screen.queryByRole("heading", { name: "Your decks" })).not.toBeInTheDocument();
  });

  it("lists your decks with an Edit link, and other people's shared decks without one", () => {
    render(
      <DeckSelect
        mine={[savedDeck()]}
        shared={[savedDeck({ _id: "xyz", title: "Trucks", isMine: false })]}
        status="ready"
      />,
    );
    expect(screen.getByRole("heading", { name: "Your decks" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Edit Dinosaurs" })).toHaveAttribute(
      "href",
      "/decks/abc/edit",
    );
    expect(screen.getByRole("heading", { name: "Gallery" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Play Trucks" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Edit Trucks" })).not.toBeInTheDocument();
  });

  it("says so when saved decks can't load", () => {
    render(
      <DeckSelect
        mine={[]}
        shared={[]}
        status="error"
      />,
    );
    expect(screen.getByRole("status")).toHaveTextContent(/couldn't load/);
  });
});

describe("play page", () => {
  it("deals the default deck", () => {
    const { container } = render(<PlayPage />);
    expect(container.querySelectorAll(".cards .card")).toHaveLength(20);
    expect(screen.getByRole("button", { name: /hide matches/i })).toBeInTheDocument();
  });
});
