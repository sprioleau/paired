import { afterEach, describe, expect, it, vi } from "vitest";
import { createSoundSprite } from "./soundSprite";

class FakeContext {
  static instances: FakeContext[] = [];
  state = "suspended";
  destination = {};
  started: Array<[number, number, number]> = [];
  constructor() {
    FakeContext.instances.push(this);
  }
  resume = vi.fn(async () => {
    this.state = "running";
  });
  decodeAudioData = vi.fn(async () => ({ duration: 8 }) as unknown as AudioBuffer);
  createGain = () => ({ gain: { value: 1 }, connect: vi.fn(), disconnect: vi.fn() });
  createBufferSource = () => {
    const source = {
      buffer: null as unknown,
      connect: vi.fn(),
      disconnect: vi.fn(),
      onended: null as null | (() => void),
      start: (when: number, offset: number, duration: number) =>
        this.started.push([when, offset, duration]),
    };
    return source;
  };
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("createSoundSprite", () => {
  afterEach(() => {
    FakeContext.instances = [];
    vi.unstubAllGlobals();
  });

  it("decodes the file once and plays overlapping slices on their own sources", async () => {
    vi.stubGlobal("AudioContext", FakeContext);
    const fetchMock = vi.fn(async () => ({ arrayBuffer: async () => new ArrayBuffer(8) }));
    vi.stubGlobal("fetch", fetchMock);

    const sprite = createSoundSprite("/sounds.mp3");
    sprite.unlock();
    await flush();
    await flush();

    sprite.play({ startTime: 0, duration: 0.6 });
    sprite.play({ startTime: 1, duration: 1 });

    const [context] = FakeContext.instances;
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(context.decodeAudioData).toHaveBeenCalledTimes(1);
    expect(context.resume).toHaveBeenCalled();
    expect(context.started).toEqual([
      [0, 0, 0.6],
      [0, 1, 1],
    ]);
  });

  it("plays a sound requested before the file is decoded once it is ready", async () => {
    vi.stubGlobal("AudioContext", FakeContext);
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ arrayBuffer: async () => new ArrayBuffer(8) })),
    );

    const sprite = createSoundSprite("/sounds.mp3");
    sprite.play({ startTime: 2, duration: 0.9 });
    await flush();
    await flush();

    expect(FakeContext.instances[0].started).toEqual([[0, 2, 0.9]]);
  });
});
