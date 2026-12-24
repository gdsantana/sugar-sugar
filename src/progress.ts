const KEY = "sugar-sugar:progresso";

/** Fases vencidas, guardadas no aparelho. Sem armazenamento, o jogo funciona e só não lembra. */
export class Progress {
  private readonly done = new Set<number>();

  constructor() {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}");
      const ids = (saved as { done?: unknown })?.done;
      if (Array.isArray(ids)) ids.forEach((id) => { if (typeof id === "number") this.done.add(id); });
    } catch { /* indisponível ou corrompido: começa do zero */ }
  }

  has(id: number) { return this.done.has(id); }

  complete(id: number) {
    this.done.add(id);
    try { localStorage.setItem(KEY, JSON.stringify({ done: [...this.done] })); } catch { /* idem */ }
  }
}
