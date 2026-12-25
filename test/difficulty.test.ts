// Medidor de dificuldade, não um teste. Uso: FASE=3 npm run dificuldade
// SORTE=nao pula a parte das linhas aleatórias, que é a mais demorada.
import { it } from "vitest";
import { levels } from "../src/levels";
import { play } from "./helpers";
import { solutions, type Path, type Step } from "./solutions";

const id = Number(process.env.FASE);

it.runIf(id)("dificuldade", () => {
  const level = levels.find((l) => l.id === id)!;
  let seed = 12345;
  const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const rate = (n: number, make: () => Step[]) => {
    let won = 0;
    for (let i = 0; i < n; i++) if (play(level, make(), i + 1, 25) > 0) won++;
    return `${Math.round((100 * won) / n)}%`;
  };
  const shaky = (e: number) => () =>
    solutions[id].map((p) => !Array.isArray(p) ? p : p.map(([x, y]) => [x + (rnd() * 2 - 1) * e, y + (rnd() * 2 - 1) * e] as [number, number]));
  // Uma linha reta que começa perto de um fluxo e termina em qualquer lugar.
  const lucky = (): Path[] => {
    const e = level.emitters[Math.floor(rnd() * level.emitters.length)];
    return [[[e.x + (rnd() - 0.5) * 60, 140 + rnd() * 360], [20 + rnd() * 320, 160 + rnd() * 400]]];
  };
  console.log(`fase ${id} | sorte ${process.env.SORTE === "nao" ? "-" : rate(100, lucky)} | tremor 6: ${rate(40, shaky(6))} | tremor 12: ${rate(40, shaky(12))} | traços ${solutions[id].filter(Array.isArray).length}`);
}, 300_000);
