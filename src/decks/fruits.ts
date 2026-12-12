// Attribution: https://www.freepik.com/free-vector/sporty-fruits-set-cartoon-pear-apple-avocado-strawberry-doing-yoga-running-lifting-weight-gym-flat-vector-illustrations-healthy-food-wellness-lifestyle-concept_10613646.htm#page=1&query=Fruit%20Illustrations&position=25&from_view=search

import { localDeck } from "./images";

const deck = localDeck({
  id: "fruits",
  title: "Fruits",
  coverIndex: 0,
  cards: [
    { file: "apple", name: "apple", backgroundColor: "#4363d8" },
    { file: "avacado", name: "avacado", backgroundColor: "#3cb44b" },
    { file: "banana", name: "banana", backgroundColor: "#ffe119" },
    { file: "lemon", name: "lemon", backgroundColor: "#e6194b" },
    { file: "pear", name: "pear", backgroundColor: "#f58231" },
    { file: "pineapple", name: "pineapple", backgroundColor: "#911eb4" },
    { file: "strawberry", name: "strawberry", backgroundColor: "#46f0f0" },
    { file: "watermelon", name: "watermelon", backgroundColor: "#f032e6" },
  ],
});

export default deck;
