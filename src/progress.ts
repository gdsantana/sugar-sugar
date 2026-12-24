const KEY = "sugar-sugar:progresso";

/** Melhor resultado de cada fase, guardado no aparelho. Sem armazenamento, o jogo funciona e só não lembra. */
export class Progress {
  private readonly best = new Map<number, number>();

  constructor() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}") as { done?: unknown; stars?: unknown } | null;
      // Formato anterior às estrelas: só a lista de fases vencidas. Vencer vale 1.
      if (Array.isArray(saved?.done)) for (const id of saved.done) this.best.set(Number(id), 1);
      if (saved?.stars && typeof saved.stars === "object") {
        for (const [id, n] of Object.entries(saved.stars)) if (n === 1 || n === 2 || n === 3) this.best.set(Number(id), n);
      }
    } catch { /* indisponível ou corrompido: começa do zero */ }
  }

  /** 0 se a fase ainda não foi vencida. */
  stars(id: number) { return this.best.get(id) ?? 0; }

  complete(id: number, stars: number) {
    this.best.set(id, Math.max(stars, this.stars(id)));
    try { localStorage.setItem(KEY, JSON.stringify({ stars: Object.fromEntries(this.best) })); } catch { /* idem */ }
  }
}
