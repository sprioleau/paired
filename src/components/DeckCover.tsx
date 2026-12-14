"use client";

import { type LottieHandle, LottieSvg } from "lottie-react";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import { preloadImages } from "@/assets/imageCache";
import confettiBurst from "@/constants/confetti-burst.json";
import { deckImageUrls } from "@/hooks/useDeckImages";
import useStore from "@/store";
import type { DeckData } from "@/types";

interface Props {
  deck: DeckData;
  onSelect: () => void;
}

export default function DeckCover({ deck, onSelect }: Props) {
  const { title, cards, coverIndex } = deck;
  const selectDeck = useStore((state) => state.selectDeck);
  const router = useRouter();
  const lottieRef = useRef<LottieHandle>(null);
  const coverCard = cards[coverIndex] ?? cards[0];

  // Start fetching the deck as soon as a player shows interest in it.
  const preloadDeck = () => void preloadImages(deckImageUrls(deck));

  const handleSelectDeck = () => {
    preloadDeck();
    onSelect();
    lottieRef.current?.play();
    selectDeck(deck.id);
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
          onPointerEnter={preloadDeck}
          onFocus={preloadDeck}
          style={{
            backgroundImage: `url(${coverCard.image})`,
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
            subscriptions={{ complete: () => router.push("/play") }}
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
