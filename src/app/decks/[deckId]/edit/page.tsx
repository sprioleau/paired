import Link from "next/link";
import DeckBuilder from "@/components/DeckBuilder";
import { getOwnerId } from "@/server/owner";
import { getStore } from "@/server/store";

export default async function EditDeck({ params }: PageProps<"/decks/[deckId]/edit">) {
  const { deckId } = await params;
  const store = getStore();
  const deck = await store.get(deckId, await getOwnerId()).catch(() => null);

  if (!deck || !deck.isMine) {
    return (
      <div className="builder builder--message">
        <p>
          {deck
            ? "Only the device that made this deck can edit it."
            : "We couldn't find that deck."}
        </p>
        <Link
          className="button"
          href="/"
        >
          Back to the decks
        </Link>
      </div>
    );
  }

  const { title, shape, shared, cards, coverIndex } = deck;
  return (
    <DeckBuilder
      deckId={deckId}
      initial={{ title, shape, shared, cards, coverIndex }}
      isSample={store.isSample}
    />
  );
}
