import { localDeck } from "./images";

const deck = localDeck({
  id: "favorite-characters",
  title: "Zara's Favorite Characters",
  coverIndex: 5,
  cards: [
    { file: "caillou", name: "caillou", backgroundColor: "#e6194b" },
    { file: "curious-george", name: "curious-george", backgroundColor: "#3cb44b" },
    { file: "daniel", name: "daniel", backgroundColor: "#ffe119" },
    { file: "george-pig", name: "george-pig", backgroundColor: "#4363d8" },
    { file: "masha-and-bear", name: "masha-and-bear", backgroundColor: "#f58231" },
    { file: "minnie", name: "minnie", backgroundColor: "#911eb4" },
    { file: "mouse", name: "mouse", backgroundColor: "#46f0f0" },
    { file: "peppa", name: "peppa", backgroundColor: "#f032e6" },
    { file: "pete", name: "pete", backgroundColor: "#bcf60c" },
    { file: "skye", name: "skye", backgroundColor: "#fabebe" },
  ],
});

export default deck;
