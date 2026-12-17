import DeckBuilder from "@/components/DeckBuilder";
import { getStore } from "@/server/store";

export default function NewDeck() {
  return <DeckBuilder isSample={getStore().isSample} />;
}
