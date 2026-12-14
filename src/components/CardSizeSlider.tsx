"use client";

import clsx from "clsx";
import { useEffect, useId } from "react";
import { MdPhotoSizeSelectLarge, MdPhotoSizeSelectSmall } from "react-icons/md";
import useStore, { CARD_SIZES } from "@/store";

interface Props {
  /** "toolbar" sits with the buttons; "side" floats on the right edge on wider screens. */
  placement?: "toolbar" | "side";
}

/** Three stops (small, medium, large) that resize every card on the board. */
export default function CardSizeSlider({ placement = "toolbar" }: Props) {
  const id = useId();
  const cardSize = useStore((state) => state.cardSize);
  const setCardSize = useStore((state) => state.setCardSize);
  const loadCardSize = useStore((state) => state.loadCardSize);

  useEffect(() => loadCardSize(), [loadCardSize]);

  return (
    <div className={clsx("card-size", `card-size--${placement}`)}>
      <label
        className="card-size__label"
        htmlFor={id}
      >
        Card size
      </label>
      <div className="card-size__control">
        <MdPhotoSizeSelectSmall
          className="card-size__icon card-size__icon--small"
          aria-hidden="true"
        />
        <input
          id={id}
          className="card-size__input"
          type="range"
          min={0}
          max={CARD_SIZES.length - 1}
          step={1}
          value={CARD_SIZES.indexOf(cardSize)}
          aria-valuetext={cardSize}
          onChange={(event) => setCardSize(CARD_SIZES[Number(event.target.value)])}
        />
        <MdPhotoSizeSelectLarge
          className="card-size__icon card-size__icon--large"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
