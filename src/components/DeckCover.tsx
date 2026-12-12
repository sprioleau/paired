import { type LottieHandle, LottieSvg } from "lottie-react";
import { useRef } from "react";
import { useNavigate } from "react-router";
import confettiBurst from "@/constants/confetti-burst.json";
import useStore from "@/store";
import type { DeckData } from "@/types";

interface Props {
  deck: DeckData;
  onSelect: () => void;
}

export default function DeckCover({ deck: { id, title, cards, coverIndex }, onSelect }: Props) {
  const selectDeck = useStore((state) => state.selectDeck);
  const navigate = useNavigate();
  const lottieRef = useRef<LottieHandle>(null);
  const coverCard = cards[coverIndex];

  const handleSelectDeck = () => {
    onSelect();
    lottieRef.current?.play();
    selectDeck(id);
  };

  return (
    <li className="deck-select__deck">
      <h3 className="deck-select__title">{title}</h3>
      <div className="deck-select__cover-image-wrapper">
        <button
          className="deck-select__cover-image"
          aria-label={`Play ${title}`}
          data-name={coverCard.name}
          type="button"
          onClick={handleSelectDeck}
          style={{
            backgroundImage: `url(/images/${id}/${coverCard.filename})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
            backgroundColor: coverCard.backgroundColor,
            position: "relative",
          }}
        >
          <LottieSvg
            src={confettiBurst}
            loop={false}
            autoplay={false}
            speed={2}
            subscriptions={{ complete: () => void navigate("/play") }}
            lottieRef={lottieRef}
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: "225%",
              height: "225%",
              pointerEvents: "none",
            }}
          />
        </button>
      </div>
    </li>
  );
}
