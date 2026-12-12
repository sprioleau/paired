import { localDeck } from "./images";

const deck = localDeck({
  id: "numbers-zero-ten",
  title: "Numbers 0-10",
  coverIndex: 5,
  cards: [
    { file: "0", name: "0", backgroundColor: "#f58231" },
    { file: "1", name: "1", backgroundColor: "#3cb44b" },
    { file: "2", name: "2", backgroundColor: "#ffe119" },
    { file: "3", name: "3", backgroundColor: "#4363d8" },
    { file: "4", name: "4", backgroundColor: "#46f0f0" },
    { file: "5", name: "5", backgroundColor: "#e6194b" },
    { file: "6", name: "6", backgroundColor: "#46f0f0" },
    { file: "7", name: "7", backgroundColor: "#f032e6" },
    { file: "8", name: "8", backgroundColor: "#bcf60c" },
    { file: "9", name: "9", backgroundColor: "#fabebe" },
    { file: "10", name: "10", backgroundColor: "#3cb44b" },
  ],
});

export default deck;
