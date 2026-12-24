import { describe, expect, it } from "vitest";
import { levels, packs } from "../src/levels";
import { WORLD_H, WORLD_W } from "../src/sim/constants";
import { World } from "../src/sim/world";
import { play } from "./helpers";
import { solutions, type Step } from "./solutions";

it("fases são numeradas em sequência em cada pacote", () => {
  packs.forEach((p, k) => expect(p.levels.map((l) => l.id)).toEqual(p.levels.map((_, i) => k * 100 + i + 1)));
});

describe.each(levels)("fase $id: $name", (level) => {
  it("tem solução com qualquer semente", () => {
    for (let seed = 1; seed <= 5; seed++) expect(play(level, solutions[level.id], seed), `semente ${seed}`).toBeGreaterThan(0);
  });

  it("a solução cumpre a meta de linhas", () => {
    expect(solutions[level.id].filter(Array.isArray).length).toBeLessThanOrEqual(level.par);
  });

  it("não se resolve sozinha: nenhuma caneca recebe açúcar sem desenho", () => {
    const w = new World(level, 1);
    for (let i = 0; i < 60 * 60; i++) {
      w.step();
      if (level.gravity && i % 600 === 599) w.flip();
    }
    expect(w.won).toBe(false);
    // Sem mexer em nada, nenhuma caneca deveria sequer começar a encher.
    if (!level.gravity) expect(w.cups.map((c) => c.remaining)).toEqual(level.cups.map((c) => c.target));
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
  const oneByOne: Record<number, Step[]> = {
    6: [[[200, 290], [70, 430]], 1, [[160, 290], [292, 430]]],
    7: [[[150, 145], [290, 238]], 1, [[210, 200], [52, 330]]],
  };
  for (const [id, steps] of Object.entries(oneByOne)) {
    expect(play(levels[Number(id) - 1], steps), `fase ${id}`).toBeGreaterThan(0);
  }
});
