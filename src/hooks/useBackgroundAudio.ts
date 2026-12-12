import { useEffect, useRef, useState } from "react";

interface Options {
  url: string;
  autoPlay?: boolean;
  shouldLoop?: boolean;
}

/** Plays a background track while `isPlaying` is true; stops and rewinds it otherwise. */
export default function useBackgroundAudio({ url, autoPlay = false, shouldLoop = false }: Options) {
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!isPlaying) return;
    audioRef.current ??= new Audio(url);
    const audio = audioRef.current;
    audio.volume = 0.25;
    audio.loop = shouldLoop;
    audio.play()?.catch(() => {});

    return () => {
      audio.pause();
      audio.currentTime = 0;
    };
  }, [isPlaying, url, shouldLoop]);

  return { isPlaying, setIsPlaying };
}
