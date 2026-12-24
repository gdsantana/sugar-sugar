/** Mundo lógico, em unidades. */
export const WORLD_W = 360;
export const WORLD_H = 640;
/** Lado da célula (e do grão), em unidades. */
export const CELL = 2;
export const COLS = WORLD_W / CELL;
export const ROWS = WORLD_H / CELL;

export const STEPS_PER_SECOND = 60;
/** Células por passo. */
export const MAX_SPEED = 2;
export const ACCEL = 0.05;
/** Até quantas células para o lado o grão procura um degrau. Define a menor rampa que escorre. */
export const ROLL_REACH = 6;
/** Espessura da linha, em células. */
export const LINE_CELLS = 3;
export const LINE_WIDTH = LINE_CELLS * CELL;
/** Traços menores que isto (em unidades) são toques acidentais. */
export const MIN_STROKE = 6;
/** Espessura da parede da caneca, em células. */
export const CUP_WALL = 2;
/** Pires: quanto passa da caneca de cada lado e a altura, em unidades. */
export const SAUCER_OUT = 10;
export const SAUCER_H = 6;
