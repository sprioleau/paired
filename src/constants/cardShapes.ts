import { CARD_SHAPES, type CardShape } from "../../convex/deckRules";

export { CARD_SHAPES };

export const CARD_SHAPE_LABELS: Record<CardShape, string> = {
  leaf: "Leaf",
  rounded: "Rounded",
  circle: "Circle",
  square: "Square",
};

export function nextCardShape(shape: CardShape): CardShape {
  return CARD_SHAPES[(CARD_SHAPES.indexOf(shape) + 1) % CARD_SHAPES.length];
}
