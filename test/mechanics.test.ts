import { expect, it } from "vitest";
import type { Level } from "../src/levels/types";
import { COLS, MAX_GRAINS_WRAP } from "../src/sim/constants";
import { World } from "../src/sim/world";
import { draw } from "./helpers";

const base: Level = { id: 0, name: "", par: 1, solids: [], cups: [], emitters: [{ x: 100, y: 300, rate: 40 }] };
const run = (w: World, s: number) => { for (let i = 0; i < s * 60; i++) w.step(); return w; };
const count = (w: World, y0 = 0, y1 = 640) => w.grains.subarray((y0 / 2) * COLS, (y1 / 2) * COLS).filter((g) => g > 0).length;
const line = { ...base, lines: [[[50, 400], [150, 400]] as [number, number][]] };

it("gravidade: o açúcar sobe, e só inverte na fase que permite", () => {
  const w = new World({ ...base, gravity: { x: 0, y: 0 } });
  w.flip();
  run(w, 1);
  expect(count(w, 0, 300)).toBeGreaterThan(20);
  expect(count(w, 310, 640)).toBe(0);
  const fixed = new World(base);
  fixed.flip();
  expect(fixed.gravity).toBe(1);
});

it("gravidade invertida: a linha segura por baixo", () => {
  const w = new World({ ...base, gravity: { x: 0, y: 0 }, lines: [[[40, 200], [100, 140], [160, 200]]] });
  w.flip();
  run(w, 8);
  expect(count(w)).toBeGreaterThan(250);
  expect(count(w, 0, 130)).toBe(0);
});

it("tela contínua: nada se perde, e o bico para no limite", () => {
  const w = run(new World({ ...base, wrap: true }), 60);
  expect(count(w, 0, 280)).toBeGreaterThan(0);
  expect(w.grainCount).toBe(MAX_GRAINS_WRAP);
  expect(count(w)).toBe(w.grainCount);
});

it("portal: leva ao outro lado e guarda a cor", () => {
  const w = run(new World({
    ...base,
    filters: [{ x: 80, y: 330, w: 40, h: 14, color: "limao" }],
    portals: [{ from: { x: 80, y: 400 }, to: { x: 220, y: 100 }, w: 40 }],
  }), 5);
  expect(count(w, 420, 640)).toBeGreaterThan(0);
  for (let c = 0; c < w.grains.length; c++) if (w.grains[c] && c % COLS > 100) expect(w.grains[c]).toBe(3);
});

it("caneca exclusiva: um grão errado perde a fase", () => {
  const cup = { x: 70, y: 500, w: 60, h: 56, target: 10, strict: true };
  expect(run(new World({ ...base, cups: [{ ...cup, color: "morango" }] }), 5).lost).toBe(true);
  const ok = run(new World({ ...base, cups: [cup] }), 5);
  expect([ok.lost, ok.won]).toEqual([false, true]);
});

it("apagar abre passagem, conta e pode ser desfeito", () => {
  const w = new World({ ...line, erase: true });
  const before = w.solid.slice();
  run(w, 4);
  expect(count(w, 410, 640)).toBe(0);
  draw(w, [[100, 380], [100, 420]]);
  expect(w.fixed[0].runs).toHaveLength(2);
  expect([w.drawn, w.canUndo]).toEqual([1, true]);
  run(w, 2);
  expect(count(w, 410, 640)).toBeGreaterThan(0);
  w.undo();
  expect(w.solid).toEqual(before);
  expect([w.drawn, w.canUndo]).toEqual([1, false]);
  expect(count(w)).toBe(w.grainCount);
});

it("apagar no vazio não conta, e linhas da fase não se apagam fora desse modo", () => {
  const w = new World({ ...line, erase: true });
  draw(w, [[250, 100], [250, 200]]);
  expect([w.drawn, w.canUndo]).toEqual([0, false]);
  const normal = new World(line);
  draw(normal, [[100, 380], [100, 420]]);
  normal.undo();
  expect(normal.fixed[0].runs).toHaveLength(1);
});
