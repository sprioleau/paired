import {
  CardShapeButton,
  DeckSelectButton,
  ResetGameButton,
  ShowHideMatchesButton,
  SoundOnOffButton,
} from "./Buttons";
import CardSizeSlider from "./CardSizeSlider";

export default function Toolbar() {
  return (
    <div className="toolbar">
      <div className="button-row">
        <ShowHideMatchesButton />
        <ResetGameButton />
        <DeckSelectButton />
        <CardShapeButton />
        <SoundOnOffButton />
        <CardSizeSlider />
      </div>
    </div>
  );
}
