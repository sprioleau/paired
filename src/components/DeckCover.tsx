"use client";

import clsx from "clsx";
import { type LottieHandle, LottieSvg } from "lottie-react";
import { useRouter } from "next/navigation";
import { type ReactNode, useRef } from "react";
import { preloadImages } from "@/assets/imageCache";
import confettiBurst from "@/constants/confetti-burst.json";
import { deckImageUrls } from "@/hooks/useDeckImages";
import useStore from "@/store";
import type { DeckData } from "@/types";

interface Props {
  deck: DeckData;
  onSelect: () => void;
  /** Where to go once the confetti finishes. */
  playPath?: string;
  /** Shown under the cover, e.g. an Edit link for your own decks. */
  children?: ReactNode;
}

export default function DeckCover({ deck, onSelect, playPath = "/play", children }: Props) {
  const { title, cards, coverIndex, shape } = deck;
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
    selectDeck(deck);
  };

  return (
    <li className="deck-select__deck">
      <h3 className="deck-select__title">{title}</h3>
      <div className="deck-select__cover-image-wrapper">
        <button
          className={clsx("deck-select__cover-image", shape && `shape-${shape}`)}
          aria-label={`Play ${title}`}
          data-name={coverCard.name}
          type="button"
          onClick={handleSelectDeck}
          onPointerEnter={preloadDeck}
          onFocus={preloadDeck}
          style={{
            // A shaped (saved) deck draws its art inset, like its cards; see _shapes.scss.
            backgroundImage: shape ? undefined : `url(${coverCard.image})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
            backgroundColor: coverCard.backgroundColor,
            position: "relative",
          }}
        >
          {shape && (
            <span
              className="deck-select__cover-art"
              style={{ backgroundImage: `url(${coverCard.image})` }}
            />
          )}
          <LottieSvg
            src={confettiBurst}
            loop={false}
            autoplay={false}
            speed={2}
            subscriptions={{ complete: () => router.push(playPath) }}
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
      {children}
    </li>
  );
}
