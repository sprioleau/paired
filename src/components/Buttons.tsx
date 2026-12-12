import { BiHide, BiReset, BiShow } from "react-icons/bi";
import { MdPhotoSizeSelectActual, MdVolumeOff, MdVolumeUp } from "react-icons/md";
import { useNavigate } from "react-router";
import backgroundMusicUrl from "@/assets/audio/background-trim.mp3";
import { sounds } from "@/constants";
import useBackgroundAudio from "@/hooks/useBackgroundAudio";
import useStore from "@/store";

export function DeckSelectButton() {
  const resetGame = useStore((state) => state.resetGame);
  const playSound = useStore((state) => state.playSound);
  const navigate = useNavigate();

  const handleGoToSelectDeck = () => {
    playSound(sounds.buttonSelect);
    resetGame();
    void navigate("/");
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
  const { isPlaying, setIsPlaying } = useBackgroundAudio({ url: backgroundMusicUrl });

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
