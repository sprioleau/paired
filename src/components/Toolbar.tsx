import {
  CardShapeButton,
  DeckSelectButton,
  ResetGameButton,
  ShowHideMatchesButton,
  SoundOnOffButton,
} from "./Buttons";

export default function Toolbar() {
  return (
    <div className="toolbar">
      <div className="button-row">
        <ShowHideMatchesButton />
        <ResetGameButton />
        <DeckSelectButton />
        <CardShapeButton />
        <SoundOnOffButton />
      </div>
    </div>
  );
}
