import { useEffect, useMemo, useState } from "react";
import { areImagesLoaded, preloadImages } from "@/assets/imageCache";
import type { DeckData } from "@/types";

export function deckImageUrls(deck: DeckData) {
  return deck.cards.map((card) => card.image);
}

/** Preloads a deck's images and reports when every one is ready to paint. */
export default function useDeckImages(deck: DeckData) {
  const urls = useMemo(() => deckImageUrls(deck), [deck]);
  const [ready, setReady] = useState(() => areImagesLoaded(urls));

  useEffect(() => {
    let active = true;
    if (areImagesLoaded(urls)) {
      setReady(true);
      return;
    }
    setReady(false);
    void preloadImages(urls).then(() => {
      if (active) setReady(true);
    });
    return () => {
      active = false;
    };
  }, [urls]);

  return ready;
}
