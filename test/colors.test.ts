import { expect, it } from "vitest";
import { grainOf } from "../src/levels/colors";
import type { Cup, Filter, Level } from "../src/levels/types";
import { World } from "../src/sim/world";

const make = (cup: Partial<Cup>, filters: Filter[]): World => new World({
  id: 0, name: "", par: 1, solids: [], filters,
  emitters: [{ x: 100, y: 120, rate: 40 }],
  cups: [{ x: 70, y: 500, w: 60, h: 56, target: 50, ...cup }],
} satisfies Level);
const pink: Filter = { x: 60, y: 200, w: 80, h: 14, color: "morango" };
const green: Filter = { x: 60, y: 300, w: 80, h: 14, color: "limao" };
const run = (w: World) => { for (let i = 0; i < 600; i++) w.step(); return w; };

it("filtro tinge só depois da passagem", () => {
  const w = run(make({ target: 1e6 }, [pink]));
  const color = (from: number, to: number) => new Set(w.grains.subarray((from / 2) * 180, (to / 2) * 180).filter((g) => g > 0));
  expect(color(120, 200)).toEqual(new Set([grainOf("branco")]));
  expect(color(200, 480)).toEqual(new Set([grainOf("morango")]));
});

it("caneca só conta a própria cor", () => {
  expect(run(make({ color: "morango" }, [pink])).won).toBe(true);
  for (const [cup, filters] of [[{ color: "morango" }, []], [{}, [pink]], [{ color: "limao" }, [pink]]] as [Partial<Cup>, Filter[]][]) {
    const w = run(make(cup, filters));
    expect(w.cups[0].remaining).toBe(50);
    expect(w.cups[0].wrongAt).toBeGreaterThan(0);
  }
});

it("com dois filtros no caminho vale o último", () => {
  expect(run(make({ color: "limao" }, [pink, green])).won).toBe(true);
  expect(run(make({ color: "morango" }, [pink, green])).won).toBe(false);
});
