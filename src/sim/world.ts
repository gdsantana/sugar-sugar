import { grainOf } from "../levels/colors";
import type { Level, Rect } from "../levels/types";
import {
  ACCEL, CELL, COLS, CUP_WALL, LINE_CELLS, MAX_SPEED, MIN_STROKE, ROLL_REACH, ROWS,
  SAUCER_H, SAUCER_OUT, STEPS_PER_SECOND, WORLD_H, WORLD_W,
} from "./constants";

export interface Point { x: number; y: number }

export interface Stroke {
  /** Trechos contínuos: a linha se parte onde não é permitido desenhar. */
  runs: Point[][];
  /** Células que este traço tornou sólidas, sem repetição. */
  cells: Set<number>;
  length: number;
}

export interface CupState {
  cell: Rect;
  remaining: number;
  target: number;
  /** Valor do grão que conta. */
  accepts: number;
  /** Passo em que caiu o último grão da cor errada; -1 se nunca. */
  wrongAt: number;
}

const toCells = (r: Rect): Rect => ({
  x: Math.round(r.x / CELL), y: Math.round(r.y / CELL),
  w: Math.round(r.w / CELL), h: Math.round(r.h / CELL),
});

const inside = (r: Rect, x: number, y: number) =>
  x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;

/**
 * Simulação do açúcar. Não conhece DOM nem canvas e é determinística:
 * mesma semente e mesmos comandos nos mesmos passos dão o mesmo resultado.
 */
export class World {
  /** 0 = vazio; senão, a cor do grão (ver `grainOf`). */
  readonly grains = new Uint8Array(COLS * ROWS);
  /** Quantos sólidos cobrem a célula. É contagem porque linhas se cruzam e podem ser desfeitas. */
  readonly solid = new Uint16Array(COLS * ROWS);
  /** Cor que o filtro dá ao grão que entra na célula; 0 = sem filtro. */
  private readonly tint = new Uint8Array(COLS * ROWS);
  readonly strokes: Stroke[] = [];
  readonly cups: CupState[];
  grainCount = 0;
  /** Linhas feitas nesta tentativa, inclusive as desfeitas. Toques acidentais não contam. */
  drawn = 0;
  /** Zonas onde não se desenha, em unidades. */
  readonly noDraw: Rect[];

  private readonly speed = new Float32Array(COLS * ROWS);
  private readonly dir = new Int8Array(COLS * ROWS);
  /** Último passo em que o grão da célula foi processado. */
  private readonly stamp = new Uint32Array(COLS * ROWS);
  /** Grãos por linha da grade, para pular linhas vazias. */
  private readonly rowCount = new Uint16Array(ROWS);
  private readonly pending: number[];
  tick = 0;
  private seed: number;
  private current: Stroke | null = null;
  private last: Point | null = null;

  constructor(readonly level: Level, seed = 1) {
    this.seed = seed >>> 0;
    this.pending = level.emitters.map(() => 0);
    this.cups = level.cups.map((c) => ({ cell: toCells(c), remaining: c.target, target: c.target, accepts: grainOf(c.color), wrongAt: -1 }));
    this.noDraw = [
      ...level.cups.map(({ x, y, w, h }) => ({ x: x - SAUCER_OUT, y: y - 4, w: w + 2 * SAUCER_OUT, h: h + SAUCER_H + 8 })),
      ...level.emitters.map(({ x, y }) => ({ x: x - 24, y: y - 60, w: 48, h: 66 })),
    ];
    for (const r of level.solids) this.fill(toCells(r));
    for (const f of level.filters ?? []) {
      const r = toCells(f);
      for (let y = r.y; y < r.y + r.h; y++) this.tint.fill(grainOf(f.color), y * COLS + r.x, y * COLS + r.x + r.w);
    }
    for (const { x, y, w, h } of level.cups) {
      this.fill(toCells({ x: x - SAUCER_OUT, y: y + h, w: w + 2 * SAUCER_OUT, h: SAUCER_H }));
    }
    for (const { cell: c } of this.cups) {
      this.fill({ x: c.x, y: c.y, w: CUP_WALL, h: c.h });
      this.fill({ x: c.x + c.w - CUP_WALL, y: c.y, w: CUP_WALL, h: c.h });
      this.fill({ x: c.x, y: c.y + c.h - CUP_WALL, w: c.w, h: CUP_WALL });
    }
  }

  get won() { return this.cups.length > 0 && this.cups.every((c) => c.remaining === 0); }

  // ---- Desenho -------------------------------------------------------------

  beginStroke(x: number, y: number) {
    this.endStroke();
    this.current = { runs: [], cells: new Set(), length: 0 };
    this.strokes.push(this.current);
    this.last = { x, y };
    this.stampPoint(x, y);
  }

  /** Liga o último ponto a este sem deixar buracos, por mais rápido que o dedo vá. */
  extendStroke(x: number, y: number) {
    if (!this.current || !this.last) return;
    const { x: x0, y: y0 } = this.last;
    const dist = Math.hypot(x - x0, y - y0);
    const n = Math.ceil(dist);
    for (let i = 1; i <= n; i++) this.stampPoint(x0 + ((x - x0) * i) / n, y0 + ((y - y0) * i) / n);
    this.current.length += dist;
    this.last = { x, y };
  }

  endStroke() {
    const s = this.current;
    this.current = this.last = null;
    this.broken = true;
    if (s && (s.length < MIN_STROKE || s.cells.size === 0)) {
      this.strokes.splice(this.strokes.indexOf(s), 1);
      this.clear(s);
    } else if (s) this.drawn++;
  }

  undo() {
    this.endStroke();
    const s = this.strokes.pop();
    if (s) this.clear(s);
  }

  private broken = true;

  private stampPoint(x: number, y: number) {
    const s = this.current!;
    if (x < 0 || y < 0 || x >= WORLD_W || y >= WORLD_H || this.noDraw.some((r) => inside(r, x, y))) {
      this.broken = true;
      return;
    }
    if (this.broken) { s.runs.push([]); this.broken = false; }
    s.runs[s.runs.length - 1].push({ x, y });
    const cx = Math.floor(x / CELL), cy = Math.floor(y / CELL), r = (LINE_CELLS - 1) / 2;
    for (let j = cy - r; j <= cy + r; j++) {
      for (let i = cx - r; i <= cx + r; i++) {
        if (i < 0 || j < 0 || i >= COLS || j >= ROWS) continue;
        const c = j * COLS + i;
        if (s.cells.has(c)) continue;
        s.cells.add(c);
        this.solid[c]++;
        if (this.grains[c]) this.pushUp(c);
      }
    }
  }

  private clear(s: Stroke) { for (const c of s.cells) this.solid[c]--; }

  /** Linha desenhada sobre um grão: ele sobe para a célula livre mais próxima, ou some. */
  private pushUp(from: number) {
    for (let k = 1; k <= 12; k++) {
      const c = from - k * COLS;
      if (c < 0) break;
      if (this.free(c)) { this.move(from, c); return; }
    }
    this.remove(from);
  }

  private fill(r: Rect) {
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) this.solid[y * COLS + x]++;
  }

  // ---- Física --------------------------------------------------------------

  step() {
    this.tick++;
    // De baixo para cima, para que uma coluna caia junta. O sentido horizontal
    // alterna para não puxar o açúcar sempre para o mesmo lado.
    const ltr = this.tick % 2 === 0;
    for (let y = ROWS - 1; y >= 0; y--) {
      if (this.rowCount[y] === 0) continue;
      const row = y * COLS;
      for (let i = 0; i < COLS; i++) {
        const c = row + (ltr ? i : COLS - 1 - i);
        if (this.grains[c] && this.stamp[c] !== this.tick) this.stepGrain(c);
      }
    }
    if (!this.won) this.emit();
  }

  private stepGrain(start: number) {
    let c = start;
    let moved = false;
    const n = Math.floor(this.speed[c]);
    this.stamp[c] = this.tick;
    for (let k = 0; k < n; k++) {
      const x = c % COLS;
      // Saiu da tela por baixo ou pelos lados.
      if (c + COLS >= COLS * ROWS || x === 0 || x === COLS - 1) { this.remove(c); return; }
      const d = this.dir[c];
      const below = c + COLS;
      let next = -1;
      if (this.free(below)) next = below;
      // A diagonal exige o lado livre também, senão o grão vazaria por linhas finas.
      else if (this.free(below + d) && this.free(c + d)) next = below + d;
      else if (this.free(below - d) && this.free(c - d)) { next = below - d; this.dir[c] = -d; }

      if (next < 0) {
        const roll = this.solid[below] ? this.findDrop(c, d) || this.findDrop(c, -d) : 0;
        if (roll) {
          this.dir[c] = roll;
          this.speed[c] = Math.max(1, this.speed[c] * 0.9);
          this.move(c, c + roll);
          moved = true;
        }
        break;
      }
      this.move(c, next);
      c = next;
      moved = true;
      if (this.catchInCup(c)) return;
    }
    if (!moved) this.speed[c] = 1;
    else if (this.grains[c]) this.speed[c] = Math.min(MAX_SPEED, this.speed[c] + ACCEL);
  }

  /** Há um degrau para baixo a até ROLL_REACH células neste lado? Devolve o lado, ou 0. */
  private findDrop(c: number, d: number): number {
    const x = c % COLS;
    for (let i = 1; i <= ROLL_REACH; i++) {
      const nx = x + d * i;
      if (nx < 0 || nx >= COLS || !this.free(c + d * i)) return 0;
      if (this.free(c + d * i + COLS)) return d;
    }
    return 0;
  }

  private catchInCup(c: number): boolean {
    const x = c % COLS, y = (c - x) / COLS;
    for (const cup of this.cups) {
      const r = cup.cell;
      if (x >= r.x + CUP_WALL && x < r.x + r.w - CUP_WALL && y >= r.y + CUP_WALL && y < r.y + r.h) {
        const right = this.grains[c] === cup.accepts;
        this.remove(c);
        if (!right) cup.wrongAt = this.tick;
        else if (cup.remaining > 0) cup.remaining--;
        return true;
      }
    }
    return false;
  }

  private emit() {
    this.level.emitters.forEach((e, i) => {
      this.pending[i] += e.rate / STEPS_PER_SECOND;
      while (this.pending[i] >= 1) {
        this.pending[i]--;
        const x = Math.round(e.x / CELL) - 2 + Math.floor(this.random() * 4);
        const c = Math.round(e.y / CELL) * COLS + x;
        if (!this.free(c)) continue;
        this.grains[c] = 1;
        this.speed[c] = 1;
        this.dir[c] = this.random() < 0.5 ? -1 : 1;
        this.grainCount++;
        this.rowCount[Math.floor(c / COLS)]++;
      }
    });
  }

  private free(c: number) { return this.grains[c] === 0 && this.solid[c] === 0; }

  private move(from: number, to: number) {
    this.grains[to] = this.tint[to] || this.grains[from];
    this.speed[to] = this.speed[from];
    this.dir[to] = this.dir[from];
    this.stamp[to] = this.stamp[from];
    this.grains[from] = 0;
    this.rowCount[Math.floor(from / COLS)]--;
    this.rowCount[Math.floor(to / COLS)]++;
  }

  private remove(c: number) {
    this.grains[c] = 0;
    this.grainCount--;
    this.rowCount[Math.floor(c / COLS)]--;
  }

  /** mulberry32 */
  private random() {
    let t = (this.seed = (this.seed + 0x6d2b79f5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
}
