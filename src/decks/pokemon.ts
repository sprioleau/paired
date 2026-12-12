import { localDeck } from "./images";

const deck = localDeck({
  id: "pokemon",
  title: "Zoe's Favorite Pokémon",
  coverIndex: 2,
  cards: [
    { file: "pikachu-run", name: "pikachu-run", backgroundColor: "#f032e6" },
    { file: "bulbasaur-8bit", name: "bulbasaur-8bit", backgroundColor: "#46f0f0" },
    { file: "bulbasaur", name: "bulbasaur", backgroundColor: "#3cb44b" },
    { file: "cubone", name: "cubone", backgroundColor: "#ffe119" },
    { file: "dratini", name: "dratini", backgroundColor: "#4363d8" },
    { file: "dugtrio", name: "dugtrio", backgroundColor: "#f58231" },
    { file: "evie", name: "evie", backgroundColor: "#e6194b" },
    { file: "mew", name: "mew", backgroundColor: "#46f0f0" },
    { file: "pikachu-wink", name: "pikachu-wink", backgroundColor: "#bcf60c" },
    { file: "snorlax", name: "snorlax", backgroundColor: "#fabebe" },
    { file: "squirtle", name: "squirtle", backgroundColor: "#3cb44b" },
    { file: "togepi", name: "togepi", backgroundColor: "#911eb4" },
  ],
});

export default deck;
