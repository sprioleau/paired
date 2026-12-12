import type { Sound } from "@/types";

/** Offsets into the src/assets/audio/game-sounds.mp3 sprite. */
const sounds = {
  flip: { startTime: 0, duration: 0.6, volume: 1 },
  correct: { startTime: 1, duration: 1 },
  incorrect: { startTime: 2, duration: 0.9 },
  win: { startTime: 3, duration: 2 },
  buttonSelect: { startTime: 5, duration: 1 },
  confirm: { startTime: 6, duration: 1 },
} satisfies Record<string, Sound>;

export default sounds;
