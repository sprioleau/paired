// source: https://pixabay.com/vectors/bird-kids-branch-children-4091989

import { localDeck } from "./images";

const deck = localDeck({
  id: "birds",
  title: "Birds",
  coverIndex: 0,
  cards: [
    { file: "bird-1", name: "bird-1", backgroundColor: "#46f0f0" },
    { file: "bird-2", name: "bird-2", backgroundColor: "#3cb44b" },
    { file: "bird-3", name: "bird-3", backgroundColor: "#ffe119" },
    { file: "bird-4", name: "bird-4", backgroundColor: "#4363d8" },
    { file: "bird-5", name: "bird-5", backgroundColor: "#f58231" },
    { file: "bird-6", name: "bird-6", backgroundColor: "#e6194b" },
    { file: "bird-7", name: "bird-7", backgroundColor: "#46f0f0" },
    { file: "bird-8", name: "bird-8", backgroundColor: "#f032e6" },
    { file: "bird-9", name: "bird-9", backgroundColor: "#bcf60c" },
    { file: "bird-10", name: "bird-10", backgroundColor: "#fabebe" },
    { file: "bird-11", name: "bird-11", backgroundColor: "#3cb44b" },
    { file: "bird-12", name: "bird-12", backgroundColor: "#911eb4" },
  ],
});

export default deck;
