"use client";

import clsx from "clsx";
import { type CSSProperties, useEffect, useId } from "react";
import useStore, { CARD_SIZES, type CardSize } from "@/store";

interface Props {
  /** "toolbar" sits with the buttons; "side" floats on the right edge on wider screens. */
  placement?: "toolbar" | "side";
}

const LABELS: Record<CardSize, string> = { small: "Small", medium: "Medium", large: "Large" };

/** The smallest step's short side, as a share of the ramp's full height. */
const MIN_HEIGHT = 35;

/** How tall the ramp is at a point between its ends (0 to the number of steps). */
function heightAt(position: number) {
  return MIN_HEIGHT + ((100 - MIN_HEIGHT) * position) / CARD_SIZES.length;
}

/**
 * A ramp with three steps (small, medium, large) that resizes every card on the
 * board. A native range input sits on top with its track hidden, so its round
 * handle can be dragged and snaps to each step, and it works with a keyboard and
 * screen readers.
 */
export default function CardSizeSlider({ placement = "toolbar" }: Props) {
  const id = useId();
  const cardSize = useStore((state) => state.cardSize);
  const setCardSize = useStore((state) => state.setCardSize);
  const loadCardSize = useStore((state) => state.loadCardSize);
  const selected = CARD_SIZES.indexOf(cardSize);

  useEffect(() => loadCardSize(), [loadCardSize]);

  return (
    <div className={clsx("card-size", `card-size--${placement}`)}>
      <label
        htmlFor={id}
        className="card-size__label"
      >
        Card size
      </label>
      <div className="card-size__track">
        <div
          className="card-size__ramp"
          aria-hidden="true"
        >
          {CARD_SIZES.map((size, index) => (
            <span
              key={size}
              className={clsx("card-size__step", { filled: index <= selected })}
              // Each step is cut to its slice of the wedge: a short trapezoid at the
              // small end, growing to the full height at the large end.
              style={
                {
                  "--from": `${100 - heightAt(index)}%`,
                  "--to": `${100 - heightAt(index + 1)}%`,
                } as CSSProperties
              }
            />
          ))}
        </div>
        <input
          id={id}
          className="card-size__input"
          type="range"
          min={0}
          max={CARD_SIZES.length - 1}
          step={1}
          value={selected}
          aria-valuetext={LABELS[cardSize]}
          // The knob rides the ramp's centre line: halfway up the chosen step, so it
          // climbs slightly from the small end to the large end.
          style={{ "--knob": `${1 - heightAt(selected + 0.5) / 200}` } as CSSProperties}
          onChange={(event) => {
            const size = CARD_SIZES[Number(event.target.value)];
            if (size && size !== cardSize) setCardSize(size);
          }}
        />
      </div>
    </div>
  );
}
