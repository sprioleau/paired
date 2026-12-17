"use client";

import clsx from "clsx";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useCallback, useEffect, useId, useState } from "react";
import { MdAdd, MdCheck, MdClose, MdSearch, MdStar, MdStarBorder } from "react-icons/md";
import { deleteDeck, saveDeck, searchImages } from "@/app/actions";
import { preloadImages } from "@/assets/imageCache";
import { CARD_SHAPE_LABELS, CARD_SHAPES } from "@/constants/cardShapes";
import {
  CARD_COLORS,
  type CardKind,
  type CardShape,
  type DeckCardInput,
  type DeckInput,
  type GiphyResult,
} from "@/data";
import { deckProblems, MAX_CARDS, MAX_TITLE_LENGTH, MIN_CARDS } from "../../convex/deckRules";

const KIND_LABELS: Record<CardKind, string> = { gif: "GIFs", sticker: "Stickers" };

interface Props {
  /** The deck being edited; absent when creating one. */
  deckId?: string;
  initial?: DeckInput;
  /** True when there is no database or GIPHY behind the app (local development, tests). */
  isSample: boolean;
}

/** Create a deck at /decks/new, or edit one of yours at /decks/:deckId/edit. */
export default function DeckBuilder({ deckId, initial, isSample }: Props) {
  const router = useRouter();
  const ids = useId();
  const isEditing = Boolean(deckId);

  const [title, setTitle] = useState(initial?.title ?? "");
  const [shape, setShape] = useState<CardShape>(initial?.shape ?? "rounded");
  const [shared, setShared] = useState(initial?.shared ?? true);
  const [cards, setCards] = useState<DeckCardInput[]>(initial?.cards ?? []);
  const [coverIndex, setCoverIndex] = useState(initial?.coverIndex ?? 0);

  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<CardKind>("gif");
  const [results, setResults] = useState<GiphyResult[]>([]);
  const [nextOffset, setNextOffset] = useState<number | null>(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [lastSearch, setLastSearch] = useState({ query: "", kind: "gif" as CardKind });

  const [showProblems, setShowProblems] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const runSearch = useCallback(async (searchQuery: string, searchKind: CardKind, offset = 0) => {
    setSearching(true);
    setSearchError("");
    try {
      const result = await searchImages(searchQuery, searchKind, offset);
      if (!result.ok) throw new Error(result.error);
      const page = result.value;
      // Warm the cache now, so the cards are already loaded when the deck is played.
      void preloadImages(page.results.map((result) => result.image));
      setResults((previous) => (offset === 0 ? page.results : [...previous, ...page.results]));
      setNextOffset(page.nextOffset);
      setLastSearch({ query: searchQuery, kind: searchKind });
    } catch (error) {
      setSearchError(error instanceof Error ? error.message : "Search didn't work. Try again.");
    } finally {
      setSearching(false);
    }
  }, []);

  // Start with what's trending, so there is something to pick from straight away.
  useEffect(() => {
    void runSearch("", "gif");
  }, [runSearch]);

  const deck: DeckInput = { title, shape, shared, cards, coverIndex };
  const problems = deckProblems(deck, { requireGiphyUrls: !isSample });
  const isFull = cards.length >= MAX_CARDS;
  const selectedIds = new Set(cards.map((card) => card.giphyId));

  const toggleCard = (result: GiphyResult) => {
    if (selectedIds.has(result.giphyId)) {
      removeCard(cards.findIndex((card) => card.giphyId === result.giphyId));
      return;
    }
    if (isFull) return;
    setCards([
      ...cards,
      { giphyId: result.giphyId, kind: result.kind, title: result.title, image: result.image },
    ]);
  };

  const removeCard = (index: number) => {
    setCards(cards.filter((_, i) => i !== index));
    if (index < coverIndex) setCoverIndex(coverIndex - 1);
    else if (index === coverIndex) setCoverIndex(0);
  };

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    void runSearch(query, kind);
  };

  const handleKind = (nextKind: CardKind) => {
    setKind(nextKind);
    void runSearch(query, nextKind);
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    setShowProblems(true);
    if (problems.length > 0) return;
    setSaving(true);
    setSaveError("");
    const result = await saveDeck(deckId ?? null, deck);
    if (result.ok) {
      router.push("/");
      return;
    }
    setSaveError(result.error);
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!deckId) return;
    setSaving(true);
    const result = await deleteDeck(deckId);
    if (result.ok) {
      router.push("/");
      return;
    }
    setSaveError(result.error);
    setSaving(false);
  };

  return (
    <form
      className="builder"
      onSubmit={handleSave}
      noValidate
    >
      <div className="builder__top">
        <h2>{isEditing ? "Edit deck" : "Create a deck"}</h2>
        <Link
          className="builder__back"
          href="/"
        >
          Back to the decks
        </Link>
      </div>

      <div className="builder__settings">
        <label
          className="builder__field"
          htmlFor={`${ids}-title`}
        >
          <span>Deck name</span>
          <input
            id={`${ids}-title`}
            value={title}
            maxLength={MAX_TITLE_LENGTH}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Dinosaurs, Grandma's favourites…"
            autoComplete="off"
          />
        </label>

        <fieldset className="builder__shapes">
          <legend>Card shape</legend>
          {CARD_SHAPES.map((option) => (
            <label
              key={option}
              className={clsx("builder__shape", { selected: option === shape })}
            >
              <input
                type="radio"
                name="shape"
                value={option}
                checked={option === shape}
                onChange={() => setShape(option)}
              />
              <span
                className={clsx("builder__shape-swatch", `shape-${option}`)}
                aria-hidden="true"
              />
              <span>{CARD_SHAPE_LABELS[option]}</span>
            </label>
          ))}
        </fieldset>

        <label className="builder__share">
          <input
            type="checkbox"
            checked={shared}
            onChange={(event) => setShared(event.target.checked)}
          />
          <span>Show this deck in the gallery for everyone who plays Paired</span>
        </label>
      </div>

      <section
        className="builder__chosen"
        aria-labelledby={`${ids}-chosen`}
      >
        <h3 id={`${ids}-chosen`}>
          Your cards{" "}
          <span className={clsx("builder__count", { ok: cards.length >= MIN_CARDS })}>
            {cards.length} of {MIN_CARDS}–{MAX_CARDS}
          </span>
        </h3>
        {cards.length === 0 ? (
          <p className="builder__hint">
            Pick at least {MIN_CARDS} images below. Each one becomes a pair.
          </p>
        ) : (
          <>
            <ul className="builder__chosen-list">
              {cards.map((card, index) => (
                <li
                  key={card.giphyId}
                  className={clsx("builder__chosen-card", `shape-${shape}`)}
                >
                  <span
                    className="builder__chosen-plate"
                    style={{ backgroundColor: CARD_COLORS[index % CARD_COLORS.length] }}
                  >
                    <img
                      className="builder__chosen-art"
                      src={card.image}
                      alt={card.title || "Card image"}
                    />
                  </span>
                  <button
                    type="button"
                    className="builder__icon-button builder__remove"
                    onClick={() => removeCard(index)}
                    aria-label={`Remove ${card.title || "this card"}`}
                  >
                    <MdClose aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className={clsx("builder__icon-button builder__cover", {
                      active: index === coverIndex,
                    })}
                    onClick={() => setCoverIndex(index)}
                    aria-pressed={index === coverIndex}
                    aria-label={`Use ${card.title || "this card"} as the cover`}
                  >
                    {index === coverIndex ? (
                      <MdStar aria-hidden="true" />
                    ) : (
                      <MdStarBorder aria-hidden="true" />
                    )}
                  </button>
                </li>
              ))}
            </ul>
            <p className="builder__hint">The starred card is the deck's cover.</p>
          </>
        )}
      </section>

      <section
        className="builder__search"
        aria-labelledby={`${ids}-search`}
      >
        <h3 id={`${ids}-search`}>Find images</h3>
        {isSample && (
          <p className="builder__notice">
            GIPHY isn't connected here yet, so these are the built-in deck pictures.
          </p>
        )}
        <div className="builder__search-row">
          <fieldset className="builder__kinds">
            <legend className="visually-hidden">Image type</legend>
            {(Object.keys(KIND_LABELS) as CardKind[]).map((option) => (
              <button
                key={option}
                type="button"
                className={clsx("builder__kind", { selected: option === kind })}
                aria-pressed={option === kind}
                onClick={() => handleKind(option)}
              >
                {KIND_LABELS[option]}
              </button>
            ))}
          </fieldset>
          <div className="builder__search-box">
            <input
              type="search"
              aria-label="Search GIPHY"
              placeholder={`Search ${KIND_LABELS[kind].toLowerCase()}`}
              value={query}
              maxLength={50}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                // Enter searches here instead of saving the deck.
                if (event.key === "Enter") handleSearch(event);
              }}
            />
            <button
              type="button"
              onClick={handleSearch}
              disabled={searching}
            >
              <span>
                <MdSearch aria-hidden="true" />
                Search
              </span>
            </button>
          </div>
        </div>

        {isFull && (
          <p
            className="builder__hint"
            role="status"
          >
            That's {MAX_CARDS} cards, the most a deck can have. Remove one to add another.
          </p>
        )}
        {searchError && (
          <p
            className="builder__error"
            role="alert"
          >
            {searchError}
          </p>
        )}

        <ul
          className="builder__results"
          aria-busy={searching}
        >
          {results.map((result) => {
            const isAdded = selectedIds.has(result.giphyId);
            return (
              <li key={result.giphyId}>
                <button
                  type="button"
                  className={clsx("builder__result", { added: isAdded })}
                  onClick={() => toggleCard(result)}
                  aria-pressed={isAdded}
                  disabled={!isAdded && isFull}
                  aria-label={`${isAdded ? "Remove" : "Add"} ${result.title || "image"}`}
                >
                  <img
                    src={result.image}
                    alt=""
                    loading="lazy"
                  />
                  <span
                    className="builder__result-badge"
                    aria-hidden="true"
                  >
                    {isAdded ? <MdCheck /> : <MdAdd />}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        {!searching && results.length === 0 && !searchError && (
          <p className="builder__hint">Nothing found for “{lastSearch.query}”. Try another word.</p>
        )}
        <div className="builder__search-footer">
          {nextOffset !== null && (
            <button
              type="button"
              disabled={searching}
              onClick={() => void runSearch(lastSearch.query, lastSearch.kind, nextOffset)}
            >
              {searching ? "Loading…" : "Show more"}
            </button>
          )}
          {!isSample && (
            <a
              className="builder__attribution"
              href="https://giphy.com"
              target="_blank"
              rel="noreferrer"
            >
              Powered by GIPHY
            </a>
          )}
        </div>
      </section>

      <div className="builder__actions">
        {showProblems && problems.length > 0 && (
          <ul
            className="builder__problems"
            role="alert"
          >
            {problems.map((problem) => (
              <li key={problem}>{problem}</li>
            ))}
          </ul>
        )}
        {saveError && (
          <p
            className="builder__error"
            role="alert"
          >
            {saveError}
          </p>
        )}
        <div className="button-row">
          <button
            type="submit"
            disabled={saving}
          >
            {saving ? "Saving…" : "Save deck"}
          </button>
          {isEditing && !confirmingDelete && (
            <button
              type="button"
              className="button--quiet"
              onClick={() => setConfirmingDelete(true)}
            >
              Delete deck
            </button>
          )}
          {isEditing && confirmingDelete && (
            <span className="builder__confirm">
              <span>Delete this deck for good?</span>
              <button
                type="button"
                className="button--danger"
                onClick={() => void handleDelete()}
                disabled={saving}
              >
                Yes, delete it
              </button>
              <button
                type="button"
                className="button--quiet"
                onClick={() => setConfirmingDelete(false)}
              >
                Keep it
              </button>
            </span>
          )}
        </div>
      </div>
    </form>
  );
}
