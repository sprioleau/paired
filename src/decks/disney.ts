import { localDeck } from "./images";

const deck = localDeck({
  id: "disney",
  title: "Disney",
  coverIndex: 4,
  cards: [
    { file: "mulan", name: "mulan", backgroundColor: "#ffe119" },
    { file: "abu", name: "abu", backgroundColor: "#3cb44b" },
    { file: "mushu", name: "mushu", backgroundColor: "#4363d8" },
    {
      file: "aladdin-and-jasmine",
      name: "aladdin-and-jasmine",
      backgroundColor: "#e6194b",
    },
    { file: "olaf", name: "olaf", backgroundColor: "#f58231" },
    { file: "anna", name: "anna", backgroundColor: "#911eb4" },
    { file: "pocahontas", name: "pocahontas", backgroundColor: "#46f0f0" },
    { file: "genie", name: "genie", backgroundColor: "#f032e6" },
    { file: "princess-jasmine", name: "princess-jasmine", backgroundColor: "#bcf60c" },
    {
      file: "lumiere-and-cogsworth",
      name: "lumiere-and-cogsworth",
      backgroundColor: "#fabebe",
    },
    { file: "princess-tiana", name: "princess-tiana", backgroundColor: "#abcdff" },
    { file: "moana", name: "moana", backgroundColor: "#99ffaa" },
  ],
});

export default deck;
