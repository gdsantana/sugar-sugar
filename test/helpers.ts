import type { Level } from "../src/levels/types";
import { World } from "../src/sim/world";
import type { Path } from "./solutions";

export const draw = (w: World, path: Path) => {
  w.beginStroke(...path[0]);
  path.slice(1).forEach((p) => w.extendStroke(...p));
  w.endStroke();
};

/** Segundos até vencer, ou -1. */
export const play = (level: Level, paths: Path[], seed = 1, limit = 40) => {
  const w = new World(level, seed);
  paths.forEach((p) => draw(w, p));
  for (let i = 1; i <= limit * 60; i++) { w.step(); if (w.won) return i / 60; }
  return -1;
};
