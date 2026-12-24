import { describe, expect, it } from "vitest";
import { levels } from "../src/levels";
import type { Level } from "../src/levels/types";
import { CELL, COLS, ROWS } from "../src/sim/constants";
import { World } from "../src/sim/world";

const level01 = levels[0];

const run = (w: World, seconds: number) => { for (let i = 0; i < seconds * 60; i++) w.step(); };
const line = (w: World, ...pts: [number, number][]) => {
  w.beginStroke(...pts[0]);
  pts.slice(1).forEach((p) => w.extendStroke(...p));
  w.endStroke();
};
/** Passos até vencer, ou -1. */
const solve = (w: World, seconds = 30) => {
  for (let i = 1; i <= seconds * 60; i++) { w.step(); if (w.won) return i; }
  return -1;
};
const reference: [number, number][] = [[80, 290], [262, 470]];
const grainsBelow = (w: World, y: number) =>
  w.grains.subarray(Math.floor(y / CELL) * COLS).reduce((a, g) => a + (g ? 1 : 0), 0);

describe("level 1", () => {
  it("não enche a caneca se nada for desenhado", () => {
    const w = new World(level01);
    run(w, 30);
    expect(w.cups[0].remaining).toBe(100);
  });

  it("é vencido por uma rampa, sempre igual para a mesma semente", () => {
    const steps = [1, 1].map((seed) => { const w = new World(level01, seed); line(w, ...reference); return solve(w); });
    expect(steps[0]).toBeGreaterThan(0);
    expect(steps[1]).toBe(steps[0]);
  });

  it("é vencido com qualquer semente e por caminhos diferentes", () => {
    const paths: [number, number][][] = [
      reference,
      [[85, 400], [265, 485]],
      [[85, 180], [150, 300], [270, 440]],
    ];
    for (const path of paths) for (let seed = 1; seed <= 10; seed++) {
      const w = new World(level01, seed);
      line(w, ...path);
      expect(solve(w), `semente ${seed}, caminho ${path}`).toBeGreaterThan(0);
    }
  });
});

describe("física", () => {
  it("açúcar não atravessa linha feita com um único movimento longo", () => {
    for (const [a, b] of [[300, 300], [250, 350], [120, 600]]) {
      // V fechado: tudo que cai tem de ficar dentro.
      const w = new World({ ...level01, cups: [] } as Level);
      w.step();
      line(w, [20, a - 60], [100, b], [190, a - 60]);
      run(w, 20);
      expect(w.grainCount).toBeGreaterThan(300);
      expect(grainsBelow(w, b + 8)).toBe(0);
    }
  });

  it("rampa de 10° escorre e linha plana segura", () => {
    const reached = (drop: number) => {
      const w = new World({ ...level01, cups: [] } as Level);
      line(w, [20, 300], [280, 300 + drop]);
      let out = 0;
      for (let i = 0; i < 900; i++) { w.step(); out += grainsBelow(w, 500); }
      return out;
    };
    expect(reached(260 * Math.tan((10 * Math.PI) / 180))).toBeGreaterThan(0);
    expect(reached(0)).toBe(0);
  });

  it("mantém a contagem de grãos coerente com a grade", () => {
    const w = new World(level01);
    line(w, ...reference);
    run(w, 3);
    line(w, [70, 250], [130, 250]); // por cima do açúcar caindo
    run(w, 3);
    expect(w.grains.reduce((a, g) => a + (g ? 1 : 0), 0)).toBe(w.grainCount);
    expect(w.grains.some((g, c) => g > 0 && w.solid[c] > 0)).toBe(false);
  });
});

describe("desenho", () => {
  it("desfazer remove só o último traço, mesmo com cruzamento", () => {
    const w = new World(level01);
    line(w, [50, 300], [200, 300]);
    const before = w.solid.slice();
    line(w, [120, 220], [120, 380]);
    w.undo();
    expect(w.strokes).toHaveLength(1);
    expect(w.solid).toEqual(before);
  });

  it("ignora toque acidental", () => {
    const w = new World(level01);
    const before = w.solid.slice();
    line(w, [100, 300], [102, 301]);
    expect(w.strokes).toHaveLength(0);
    expect(w.solid).toEqual(before);
  });

  it("conta linhas desfeitas, mas não toques acidentais", () => {
    const w = new World(level01);
    line(w, [50, 300], [200, 300]);
    w.undo();
    line(w, [100, 300], [102, 301]);
    line(w, [50, 300], [200, 300]);
    expect(w.drawn).toBe(2);
  });

  it("não desenha sobre a caneca e parte a linha ali", () => {
    const w = new World(level01);
    const before = w.solid.slice();
    line(w, [200, 530], [350, 530]);
    expect(w.strokes[0].runs).toHaveLength(2);
    const c = Math.floor(530 / CELL) * COLS + Math.floor(280 / CELL);
    expect(w.solid[c]).toBe(before[c]);
  });

  it("aceita traço que sai da tela", () => {
    const w = new World(level01);
    line(w, [100, 300], [-50, 300], [-50, 900], [500, 900], [500, 300], [300, 300]);
    expect(w.strokes[0].runs).toHaveLength(2);
    expect(w.solid).toHaveLength(COLS * ROWS);
  });
});

it("açúcar que cai no pires escorre para fora", () => {
  const w = new World({ ...level01, emitters: [{ x: 246, y: 110, rate: 20 }] });
  run(w, 10);
  expect(w.cups[0].remaining).toBe(100);
  const row = (500 + 56) / CELL - 1;
  expect(w.grains.subarray((row - 12) * COLS, row * COLS).reduce((a, g) => a + (g ? 1 : 0), 0)).toBeLessThan(40);
});

it("aguenta 3 mil grãos com folga", () => {
  const w = new World({ ...level01, cups: [], emitters: [100, 130, 160, 190, 220].map((x) => ({ x, y: 110, rate: 60 })) });
  line(w, [10, 250], [30, 600], [330, 600], [350, 250]);
  run(w, 12);
  const t = performance.now();
  run(w, 5);
  const ms = (performance.now() - t) / 300;
  console.log(`${w.grainCount} grãos: ${ms.toFixed(3)} ms por passo`);
  expect(w.grainCount).toBeGreaterThan(3000);
  expect(ms).toBeLessThan(4);
});
