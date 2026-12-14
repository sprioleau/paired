import Link from "next/link";
import PlayPage from "@/components/PlayPage";
import { SAVED_DECK_PREFIX, toPlayableDeck } from "@/data";
import { findDeck } from "@/decks";
import { getOwnerId } from "@/server/owner";
import { getStore } from "@/server/store";
import type { DeckData } from "@/types";

async function loadDeck(deckId: string): Promise<DeckData | null> {
  const builtIn = findDeck(deckId);
  if (builtIn) return builtIn;
  if (!deckId.startsWith(SAVED_DECK_PREFIX)) return null;
  try {
    const saved = await getStore().get(deckId.slice(SAVED_DECK_PREFIX.length), await getOwnerId());
    return saved ? toPlayableDeck(saved) : null;
  } catch {
    return null;
  }
}

/** Plays one deck by its link, so a saved deck can be reloaded or sent to someone. */
export default async function PlayDeck({ params }: PageProps<"/play/[deckId]">) {
  const { deckId } = await params;
  const deck = await loadDeck(deckId);

  if (!deck) {
    return (
      <div className="play-route__missing">
        <p>We couldn't find that deck.</p>
        <Link
          className="button"
          href="/"
        >
          Pick another deck
        </Link>
      </div>
    );
  }

  return <PlayPage deck={deck} />;
}
