import type { SugarColor } from "./colors";

export interface Rect { x: number; y: number; w: number; h: number }

export interface Emitter {
  /** Ponta do bico, em unidades do mundo. */
  x: number;
  y: number;
  /** Grãos por segundo. */
  rate: number;
}

/** `x` e `y` são o canto superior esquerdo. */
export interface Cup extends Rect {
  target: number;
  /** Só conta açúcar desta cor. Padrão: branco. */
  color?: SugarColor;
}

/** Tinge o açúcar que passa. Não é sólido; se houver vários no caminho, vale o último. */
export interface Filter extends Rect { color: SugarColor }

export interface Level {
  id: number;
  name: string;
  /** Linhas para ganhar 3 estrelas. */
  par: number;
  emitters: Emitter[];
  cups: Cup[];
  solids: Rect[];
  filters?: Filter[];
  /** Dica exibida até o primeiro traço. `x` e `y`: canto superior esquerdo do texto. */
  hint?: { text: string; x: number; y: number };
}
