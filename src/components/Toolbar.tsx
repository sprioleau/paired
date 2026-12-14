"use client";

import { useEffect, useState } from "react";
import {
  CardShapeButton,
  DeckSelectButton,
  ResetGameButton,
  ShowHideMatchesButton,
  SoundOnOffButton,
} from "./Buttons";
import CardSizeSlider from "./CardSizeSlider";

/** While we compare layouts, `?slider=side` moves the size slider to the right edge. */
function useSliderPlacement() {
  const [placement, setPlacement] = useState<"toolbar" | "side">("toolbar");
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("slider") === "side") setPlacement("side");
  }, []);
  return placement;
}

export default function Toolbar() {
  const placement = useSliderPlacement();
  return (
    <div className="toolbar">
      <div className="button-row">
        <ShowHideMatchesButton />
        <ResetGameButton />
        <DeckSelectButton />
        <CardShapeButton />
        <SoundOnOffButton />
        {placement === "toolbar" && <CardSizeSlider />}
      </div>
      {placement === "side" && <CardSizeSlider placement="side" />}
    </div>
  );
}
