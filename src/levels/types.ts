export interface Rect { x: number; y: number; w: number; h: number }

export interface Emitter {
  /** Ponta do bico, em unidades do mundo. */
  x: number;
  y: number;
  /** Grãos por segundo. */
  rate: number;
}

/** `x` e `y` são o canto superior esquerdo. */
export interface Cup extends Rect { target: number }

export interface Level {
  id: number;
  name: string;
  /** Linhas para ganhar 3 estrelas. */
  par: number;
  emitters: Emitter[];
  cups: Cup[];
  solids: Rect[];
  /** Dica exibida até o primeiro traço. `x` e `y`: canto superior esquerdo do texto. */
  hint?: { text: string; x: number; y: number };
}
