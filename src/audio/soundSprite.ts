import type { Sound } from "@/types";

/**
 * Plays slices of one audio file (a "sprite") with the Web Audio API.
 *
 * The old version rewound a single <audio> element for every sound. Seeking an
 * mp3 that isn't fully buffered waits for the network, the element plays one
 * slice at a time (a flip cut off the match chime), and the first play after
 * load had to fetch the file. Here the file is fetched and decoded once, and
 * each sound is its own short-lived source node, so sounds start at once and
 * can overlap.
 */

type AudioContextConstructor = typeof AudioContext;

function audioContextConstructor(): AudioContextConstructor | undefined {
  if (typeof window === "undefined") return undefined;
  return (
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: AudioContextConstructor }).webkitAudioContext
  );
}

export interface SoundSprite {
  play: (sound: Sound) => void;
  /** Resumes audio after a user gesture; browsers keep it suspended until then. */
  unlock: () => void;
}

export function createSoundSprite(url: string): SoundSprite {
  const Context = audioContextConstructor();
  if (!Context) return createFallbackSprite(url);

  let context: AudioContext | undefined;
  let buffer: AudioBuffer | undefined;
  let decoding: Promise<AudioBuffer | undefined> | undefined;
  // Start downloading straight away; decoding needs a context, which waits for play or unlock.
  const download = fetch(url)
    .then((response) => response.arrayBuffer())
    .catch(() => undefined);

  const getContext = () => {
    context ??= new Context();
    return context;
  };

  const decode = () => {
    decoding ??= download.then(async (data) => {
      if (!data) return undefined;
      try {
        buffer = await getContext().decodeAudioData(data);
      } catch {
        buffer = undefined;
      }
      return buffer;
    });
    return decoding;
  };

  const start = ({ startTime, duration, volume = 0.65 }: Sound, ctx: AudioContext) => {
    if (!buffer) return;
    const gain = ctx.createGain();
    gain.gain.value = volume;
    gain.connect(ctx.destination);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(gain);
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
    };
    source.start(0, startTime, duration);
  };

  const unlock = () => {
    const ctx = getContext();
    if (ctx.state === "suspended") void ctx.resume().catch(() => {});
    void decode();
  };

  return {
    unlock,
    play: (sound) => {
      const ctx = getContext();
      if (ctx.state === "suspended") void ctx.resume().catch(() => {});
      if (buffer) {
        start(sound, ctx);
        return;
      }
      // First sound before the file is ready: play it as soon as it is, unless that's too late to matter.
      const requestedAt = performance.now();
      void decode().then(() => {
        if (performance.now() - requestedAt < 400) start(sound, ctx);
      });
    },
  };
}

/** Browsers without Web Audio (and jsdom) get the single <audio> element approach. */
function createFallbackSprite(url: string): SoundSprite {
  if (typeof Audio === "undefined") return { play: () => {}, unlock: () => {} };
  const audio = new Audio(url);
  audio.preload = "auto";
  let timer: ReturnType<typeof setTimeout> | undefined;
  return {
    unlock: () => {},
    play: ({ startTime, duration, volume = 0.65 }) => {
      if (timer) clearTimeout(timer);
      audio.volume = volume;
      audio.currentTime = startTime;
      audio.play()?.catch(() => {});
      timer = setTimeout(() => audio.pause(), duration * 1000);
    },
  };
}
