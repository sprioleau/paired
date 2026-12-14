import { useEffect, useState } from "react";

interface Options {
  url: string;
  autoPlay?: boolean;
  shouldLoop?: boolean;
}

/** Plays a background track while `isPlaying` is true; stops and rewinds it otherwise. */
export default function useBackgroundAudio({ url, autoPlay = false, shouldLoop = false }: Options) {
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);

  // Start buffering as soon as the button shows, so pressing it plays right away.
  useEffect(() => {
    if (typeof Audio === "undefined") return;
    const element = new Audio(url);
    element.preload = "auto";
    setAudio(element);
    return () => {
      element.pause();
      setAudio(null);
    };
  }, [url]);

  useEffect(() => {
    if (!isPlaying || !audio) return;
    audio.volume = 0.25;
    audio.loop = shouldLoop;
    audio.play()?.catch(() => {});

    return () => {
      audio.pause();
      audio.currentTime = 0;
    };
  }, [isPlaying, audio, shouldLoop]);

  return { isPlaying, setIsPlaying };
}
