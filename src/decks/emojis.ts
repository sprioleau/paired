// source: https://pixabay.com/vectors/bird-kids-branch-children-4091989

import { localDeck } from "./images";

const deck = localDeck({
  id: "emojis",
  title: "Emojis",
  coverIndex: 1,
  cards: [
    { file: "emoji-1", name: "emoji-1", backgroundColor: "#46f0f0" },
    { file: "emoji-2", name: "emoji-2", backgroundColor: "#3cb44b" },
    { file: "emoji-3", name: "emoji-3", backgroundColor: "#ffe119" },
    { file: "emoji-4", name: "emoji-4", backgroundColor: "#4363d8" },
    { file: "emoji-5", name: "emoji-5", backgroundColor: "#f58231" },
    { file: "emoji-6", name: "emoji-6", backgroundColor: "#e6194b" },
    { file: "emoji-7", name: "emoji-7", backgroundColor: "#46f0f0" },
    { file: "emoji-8", name: "emoji-8", backgroundColor: "#f032e6" },
    { file: "emoji-9", name: "emoji-9", backgroundColor: "#bcf60c" },
    { file: "emoji-10", name: "emoji-10", backgroundColor: "#fabebe" },
  ],
});

export default deck;
