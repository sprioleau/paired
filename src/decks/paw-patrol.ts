import { localDeck } from "./images";

const deck = localDeck({
  id: "paw-patrol",
  title: "Paw Patrol",
  coverIndex: 1,
  cards: [
    { file: "paw-patrol-1", name: "paw-patrol-1", backgroundColor: "#e6194b" },
    { file: "paw-patrol-2", name: "paw-patrol-2", backgroundColor: "#3cb44b" },
    { file: "paw-patrol-3", name: "paw-patrol-3", backgroundColor: "#ffe119" },
    { file: "paw-patrol-4", name: "paw-patrol-4", backgroundColor: "#4363d8" },
    { file: "paw-patrol-5", name: "paw-patrol-5", backgroundColor: "#f58231" },
    { file: "paw-patrol-6", name: "paw-patrol-6", backgroundColor: "#911eb4" },
    { file: "paw-patrol-7", name: "paw-patrol-7", backgroundColor: "#46f0f0" },
    { file: "paw-patrol-8", name: "paw-patrol-8", backgroundColor: "#f032e6" },
    { file: "paw-patrol-9", name: "paw-patrol-9", backgroundColor: "#bcf60c" },
  ],
});

export default deck;
