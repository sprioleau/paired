import { localDeck } from "./images";

const deck = localDeck({
  id: "sonic",
  title: "Alexis' Favorite Sonic Characters",
  coverIndex: 0,
  cards: [
    { file: "sonic-1", name: "sonic-1", backgroundColor: "#46f0f0" },
    { file: "sonic-2", name: "sonic-2", backgroundColor: "#f032e6" },
    { file: "sonic-3", name: "sonic-3", backgroundColor: "#3cb44b" },
    { file: "sonic-4", name: "sonic-4", backgroundColor: "#ffe119" },
    { file: "sonic-5", name: "sonic-5", backgroundColor: "#4363d8" },
    { file: "sonic-6", name: "sonic-6", backgroundColor: "#f58231" },
    { file: "sonic-7", name: "sonic-7", backgroundColor: "#e6194b" },
    { file: "sonic-8", name: "sonic-8", backgroundColor: "#46f0f0" },
    { file: "sonic-9", name: "sonic-9", backgroundColor: "#bcf60c" },
    { file: "sonic-10", name: "sonic-10", backgroundColor: "#fabebe" },
  ],
});

export default deck;
