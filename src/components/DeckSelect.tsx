"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MdAdd, MdEdit } from "react-icons/md";
import { preloadImages } from "@/assets/imageCache";
import { type SavedDeck, toPlayableDeck } from "@/data";
import availableDecks from "@/decks";
import DeckCover from "./DeckCover";

interface Props {
  mine: SavedDeck[];
  shared: SavedDeck[];
  /** "error" when saved decks couldn't be loaded; the built-in ones still show. */
  status: "ready" | "error";
}

export default function DeckSelect({ mine, shared, status }: Props) {
  const [allowSelections, setAllowSelections] = useState(true);
  const myDecks = mine.map((deck) => ({ saved: deck, playable: toPlayableDeck(deck) }));
  const sharedDecks = shared.map((deck) => ({ saved: deck, playable: toPlayableDeck(deck) }));

  // Keep the cover art in the shared cache so coming back to this page never refetches it.
  useEffect(() => {
    void preloadImages(availableDecks.map((deck) => deck.cards[deck.coverIndex].image));
  }, []);

  const pointerEvents = allowSelections ? "auto" : "none";

  return (
    <div className="deck-select">
      <h2 className="deck-select__prompt">Select a deck!</h2>
      <Link
        className="button deck-select__create"
        href="/decks/new"
      >
        <span>
          <MdAdd aria-hidden="true" />
          Create a deck
        </span>
      </Link>

      <ul
        className="deck-select__decks"
        aria-label="Paired decks"
        style={{ pointerEvents }}
      >
        {availableDecks.map((deck) => (
          <DeckCover
            key={deck.id}
            deck={deck}
            onSelect={() => setAllowSelections(false)}
          />
        ))}
      </ul>

      {myDecks.length > 0 && (
        <section
          className="deck-select__section"
          aria-labelledby="my-decks"
        >
          <h2
            id="my-decks"
            className="deck-select__section-title"
          >
            Your decks
          </h2>
          <ul
            className="deck-select__decks"
            style={{ pointerEvents }}
          >
            {myDecks.map(({ saved, playable }) => (
              <DeckCover
                key={saved._id}
                deck={playable}
                playPath={`/play/${playable.id}`}
                onSelect={() => setAllowSelections(false)}
              >
                <div className="deck-select__meta">
                  <span className="deck-select__badge">
                    {saved.shared ? "In the gallery" : "Only on this device"}
                  </span>
                  <Link
                    className="deck-select__edit"
                    href={`/decks/${saved._id}/edit`}
                    aria-label={`Edit ${saved.title}`}
                  >
                    <MdEdit aria-hidden="true" /> Edit
                  </Link>
                </div>
              </DeckCover>
            ))}
          </ul>
        </section>
      )}

      {sharedDecks.length > 0 && (
        <section
          className="deck-select__section"
          aria-labelledby="gallery-decks"
        >
          <h2
            id="gallery-decks"
            className="deck-select__section-title"
          >
            Gallery
          </h2>
          <ul
            className="deck-select__decks"
            style={{ pointerEvents }}
          >
            {sharedDecks.map(({ saved, playable }) => (
              <DeckCover
                key={saved._id}
                deck={playable}
                playPath={`/play/${playable.id}`}
                onSelect={() => setAllowSelections(false)}
              />
            ))}
          </ul>
        </section>
      )}

      {status === "error" && (
        <p
          className="deck-select__status"
          role="status"
        >
          Saved decks couldn't load right now. The decks above still work.
        </p>
      )}
    </div>
  );
}
