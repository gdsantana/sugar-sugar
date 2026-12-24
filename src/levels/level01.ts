import type { Level } from "./types";

/** Ensina uma única ideia: ligar o bico à caneca com uma linha. */
export const level01: Level = {
  id: 1,
  emitters: [{ x: 100, y: 110, rate: 40 }],
  cups: [{ x: 250, y: 500, w: 60, h: 56, target: 100 }],
  solids: [],
  hint: "Desenhe um caminho até a caneca",
};
