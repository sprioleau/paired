import clsx from "clsx";
import useStore from "@/store";
import type { DealtCard } from "@/types";

interface Props {
  card: DealtCard;
  onSelect: (id: number) => void;
}

export default function Card({ card: { id, filename, name, backgroundColor }, onSelect }: Props) {
  const isSelected = useStore((state) => state.selectedIds.includes(id));
  const isMatched = useStore((state) => state.matches.includes(name));
  const deckId = useStore((state) => state.deck.id);
  const hideMatches = useStore((state) => state.hideMatches);

  return (
    <button
      className={clsx("card", { selected: isSelected, matched: isMatched, hidden: hideMatches })}
      onClick={() => onSelect(id)}
      type="button"
    >
      <div
        className="card__front"
        style={{ backgroundColor }}
      >
        <div
          className="card__image"
          style={{ backgroundImage: `url(/images/${deckId}/${filename})` }}
          data-name={name}
        />
      </div>
      <div className="card__back" />
    </button>
  );
}
