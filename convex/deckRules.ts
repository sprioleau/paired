/**
 * Rules every saved deck follows. Shared by the Convex functions and the app,
 * so the builder can explain a problem before the server refuses it.
 */

export const MIN_CARDS = 8;
export const MAX_CARDS = 15;
export const MAX_TITLE_LENGTH = 40;

export const CARD_SHAPES = ["leaf", "rounded", "circle", "square"] as const;
export type CardShape = (typeof CARD_SHAPES)[number];

export const CARD_KINDS = ["gif", "sticker"] as const;
export type CardKind = (typeof CARD_KINDS)[number];

export interface DeckCardInput {
  /** GIPHY's id for the GIF or sticker. Two cards can't share one. */
  giphyId: string;
  kind: CardKind;
  title: string;
  /** The card-sized WebP rendition. */
  image: string;
}

export interface DeckInput {
  title: string;
  shape: CardShape;
  coverIndex: number;
  shared: boolean;
  cards: DeckCardInput[];
}

/** GIPHY serves media from media.giphy.com, media0–4.giphy.com and i.giphy.com. */
export function isGiphyMediaUrl(url: string): boolean {
  try {
    const { protocol, hostname } = new URL(url);
    return protocol === "https:" && /^(media\d?|i)\.giphy\.com$/.test(hostname);
  } catch {
    return false;
  }
}

/** Returns what's wrong with a deck, or an empty list when it can be saved. */
export function deckProblems(
  deck: DeckInput,
  { requireGiphyUrls = true }: { requireGiphyUrls?: boolean } = {},
): string[] {
  const problems: string[] = [];
  const title = deck.title.trim();
  if (!title) problems.push("Give your deck a name.");
  if (title.length > MAX_TITLE_LENGTH)
    problems.push(`Keep the name to ${MAX_TITLE_LENGTH} characters or fewer.`);
  if (!CARD_SHAPES.includes(deck.shape)) problems.push("Pick a card shape.");

  const count = deck.cards.length;
  if (count < MIN_CARDS)
    problems.push(
      `Add ${MIN_CARDS - count} more ${MIN_CARDS - count === 1 ? "card" : "cards"}. A deck needs at least ${MIN_CARDS}.`,
    );
  if (count > MAX_CARDS)
    problems.push(`Remove ${count - MAX_CARDS}. A deck can have up to ${MAX_CARDS} cards.`);

  const ids = new Set(deck.cards.map((card) => card.giphyId));
  const images = new Set(deck.cards.map((card) => card.image));
  if (ids.size !== count || images.size !== count)
    problems.push("Every card needs a different image.");
  if (requireGiphyUrls && deck.cards.some((card) => !isGiphyMediaUrl(card.image)))
    problems.push("Cards can only use images from GIPHY.");
  if (deck.coverIndex < 0 || deck.coverIndex >= Math.max(count, 1))
    problems.push("Pick a cover card.");
  return problems;
}

/** Trims text fields so what is saved matches what the checks saw. */
export function normalizeDeck(deck: DeckInput): DeckInput {
  return {
    ...deck,
    title: deck.title.trim(),
    cards: deck.cards.map((card) => ({ ...card, title: card.title.trim().slice(0, 120) })),
  };
}
