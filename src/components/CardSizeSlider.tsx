"use client";

import clsx from "clsx";
import { type CSSProperties, useEffect, useId } from "react";
import useStore, { CARD_SIZES, type CardSize } from "@/store";

interface Props {
  /** "toolbar" sits with the buttons; "side" floats on the right edge on wider screens. */
  placement?: "toolbar" | "side";
}

const LABELS: Record<CardSize, string> = { small: "Small", medium: "Medium", large: "Large" };

/**
 * A ramp with three steps (small, medium, large) that resizes every card on the
 * board. It's a radio group underneath, so it works with a keyboard and screen readers.
 */
export default function CardSizeSlider({ placement = "toolbar" }: Props) {
  const name = useId();
  const cardSize = useStore((state) => state.cardSize);
  const setCardSize = useStore((state) => state.setCardSize);
  const loadCardSize = useStore((state) => state.loadCardSize);
  const selected = CARD_SIZES.indexOf(cardSize);

  useEffect(() => loadCardSize(), [loadCardSize]);

  return (
    <div
      className={clsx("card-size", `card-size--${placement}`)}
      role="radiogroup"
      aria-labelledby={`${name}-label`}
    >
      <span
        id={`${name}-label`}
        className="card-size__label"
      >
        Card size
      </span>
      <div className="card-size__track">
        <div className="card-size__ramp">
          {CARD_SIZES.map((size, index) => (
            <label
              key={size}
              className={clsx("card-size__step", { filled: index <= selected })}
              // Each step is the full height to click; its fill is cut to its slice of the wedge.
              style={
                {
                  "--from": `${100 - (index * 100) / CARD_SIZES.length}%`,
                  "--to": `${100 - ((index + 1) * 100) / CARD_SIZES.length}%`,
                } as CSSProperties
              }
            >
              <span
                className="card-size__fill"
                aria-hidden="true"
              />
              <input
                className="visually-hidden"
                type="radio"
                name={name}
                value={size}
                checked={size === cardSize}
                onChange={() => setCardSize(size)}
              />
              <span className="visually-hidden">{LABELS[size]}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
