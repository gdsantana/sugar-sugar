import { beforeEach, expect, it, vi } from "vitest";
import { Progress } from "../src/progress";
import { starsFor } from "../src/stars";

const KEY = "sugar-sugar:progresso";
let store: Map<string, string>;
beforeEach(() => {
  store = new Map();
  vi.stubGlobal("localStorage", { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v) });
});

it("estrelas caem conforme as linhas passam da meta", () => {
  expect([1, 2, 3, 4, 9].map((n) => starsFor(n, 1))).toEqual([3, 2, 2, 1, 1]);
});

it("guarda o melhor resultado", () => {
  const p = new Progress();
  p.complete(2, 3);
  p.complete(2, 1);
  expect(new Progress().stars(2)).toBe(3);
  expect(new Progress().stars(3)).toBe(0);
});

it("aproveita o progresso salvo antes das estrelas", () => {
  store.set(KEY, JSON.stringify({ done: [1, 2] }));
  const p = new Progress();
  expect([p.stars(1), p.stars(2), p.stars(3)]).toEqual([1, 1, 0]);
});

it("ignora dados corrompidos e falta de armazenamento", () => {
  for (const bad of ["{", "null", '{"stars":{"1":99}}']) {
    store.set(KEY, bad);
    expect(new Progress().stars(1)).toBe(0);
  }
  vi.stubGlobal("localStorage", undefined);
  const p = new Progress();
  p.complete(1, 2);
  expect(p.stars(1)).toBe(2);
});
