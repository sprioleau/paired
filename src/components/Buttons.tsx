"use client";

import { useRouter } from "next/navigation";
import { BiHide, BiReset, BiShow } from "react-icons/bi";
import { MdCropSquare, MdPhotoSizeSelectActual, MdVolumeOff, MdVolumeUp } from "react-icons/md";
import { sounds } from "@/constants";
import { CARD_SHAPE_LABELS, nextCardShape } from "@/constants/cardShapes";
import useBackgroundAudio from "@/hooks/useBackgroundAudio";
import useStore from "@/store";

export function DeckSelectButton() {
  const resetGame = useStore((state) => state.resetGame);
  const playSound = useStore((state) => state.playSound);
  const router = useRouter();

  const handleGoToSelectDeck = () => {
    playSound(sounds.buttonSelect);
    resetGame();
    router.push("/");
  };

  return (
    <button
      type="button"
      onClick={handleGoToSelectDeck}
    >
      <span className="icon">
        <MdPhotoSizeSelectActual />
      </span>
      <span>Select Deck</span>
    </button>
  );
}

export function ResetGameButton() {
  const resetGame = useStore((state) => state.resetGame);
  return (
    <button
      type="button"
      onClick={resetGame}
    >
      <span className="icon">
        <BiReset />
      </span>
      <span>Reset Game</span>
    </button>
  );
}

export function ShowHideMatchesButton() {
  const hideMatches = useStore((state) => state.hideMatches);
  const toggleHideMatches = useStore((state) => state.toggleHideMatches);
  return (
    <button
      type="button"
      onClick={toggleHideMatches}
    >
      <span className="icon">{hideMatches ? <BiShow /> : <BiHide />}</span>
      <span>{hideMatches ? "Show" : "Hide"} matches</span>
    </button>
  );
}

export function SoundOnOffButton() {
  const { isPlaying, setIsPlaying } = useBackgroundAudio({ url: "/sounds/background.mp3" });

  return (
    <button
      type="button"
      onClick={() => setIsPlaying(!isPlaying)}
    >
      <span className="icon">{isPlaying ? <MdVolumeOff /> : <MdVolumeUp />}</span>
      <span>{isPlaying ? "Off" : "On"}</span>
    </button>
  );
}

/** Cycles the card shape for this game. Each deck starts in the shape its maker picked. */
export function CardShapeButton() {
  const cardShape = useStore((state) => state.cardShape);
  const setCardShape = useStore((state) => state.setCardShape);
  return (
    <button
      type="button"
      onClick={() => setCardShape(nextCardShape(cardShape))}
      aria-label={`Card shape: ${CARD_SHAPE_LABELS[cardShape]}. Change shape`}
    >
      <span className="icon">
        <MdCropSquare />
      </span>
      <span>{CARD_SHAPE_LABELS[cardShape]}</span>
    </button>
  );
}
