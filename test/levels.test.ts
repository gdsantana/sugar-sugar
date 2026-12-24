import { describe, expect, it } from "vitest";
import { levels } from "../src/levels";
import { WORLD_H, WORLD_W } from "../src/sim/constants";
import { World } from "../src/sim/world";
import { draw, play } from "./helpers";
import { solutions, type Path } from "./solutions";

it("fases são numeradas em sequência", () => {
  expect(levels.map((l) => l.id)).toEqual(levels.map((_, i) => i + 1));
});

describe.each(levels)("fase $id: $name", (level) => {
  it("tem solução com qualquer semente", () => {
    for (let seed = 1; seed <= 5; seed++) expect(play(level, solutions[level.id], seed), `semente ${seed}`).toBeGreaterThan(0);
  });

  it("a solução cumpre a meta de linhas", () => {
    expect(solutions[level.id].length).toBeLessThanOrEqual(level.par);
  });

  it("não se resolve sozinha: nenhuma caneca recebe açúcar sem desenho", () => {
    const w = new World(level, 1);
    for (let i = 0; i < 60 * 60; i++) w.step();
    expect(w.cups.map((c) => c.remaining)).toEqual(level.cups.map((c) => c.target));
  });

  it("cabe na tela, com as canecas longe das bordas", () => {
    for (const c of level.cups) {
      expect(c.x).toBeGreaterThanOrEqual(24);
      expect(c.x + c.w).toBeLessThanOrEqual(WORLD_W - 24);
      expect(c.y + c.h).toBeLessThanOrEqual(WORLD_H - 24);
    }
  });
});

it("canecas podem ser enchidas uma de cada vez, com desfazer", () => {
  const oneByOne: Record<number, Path[]> = {
    6: [[[200, 290], [70, 430]], [[160, 290], [292, 430]]],
    7: [[[150, 145], [290, 238]], [[210, 200], [52, 330]]],
  };
  for (const [id, paths] of Object.entries(oneByOne)) {
    const w = new World(levels[Number(id) - 1], 1);
    for (const path of paths) {
      const before = w.cups.filter((c) => c.remaining === 0).length;
      draw(w, path);
      for (let i = 0; i < 20 * 60 && w.cups.filter((c) => c.remaining === 0).length === before; i++) w.step();
      w.undo();
    }
    expect(w.won, `fase ${id}`).toBe(true);
  }
});
