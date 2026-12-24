import type { Cup, Level, Rect } from "./types";

const cup = (x: number, y: number, target = 100): Cup => ({ x, y, w: 60, h: 56, target });
/** Prateleira. */
const shelf = (x: number, y: number, w: number): Rect => ({ x, y, w, h: 12 });
/** Parede vertical, de y0 a y1. */
const wall = (x: number, y0: number, y1: number): Rect => ({ x, y: y0, w: 12, h: y1 - y0 });

/** Em ordem de dificuldade. Cada fase acrescenta uma ideia; veja docs/04-fases.md. */
export const levels: Level[] = [
  {
    id: 1, name: "Primeira linha", par: 1,
    emitters: [{ x: 100, y: 120, rate: 40 }],
    cups: [cup(250, 500)],
    solids: [],
    hint: { text: "Desenhe um caminho até a caneca", x: 160, y: 220 },
  },
  {
    id: 2, name: "A prateleira", par: 1,
    emitters: [{ x: 270, y: 120, rate: 40 }],
    cups: [cup(50, 480)],
    solids: [shelf(180, 280, 160)],
    hint: { text: "Passe por cima da prateleira", x: 40, y: 190 },
  },
  {
    id: 3, name: "A fresta", par: 1,
    emitters: [{ x: 80, y: 120, rate: 40 }],
    cups: [cup(270, 500)],
    solids: [wall(176, 0, 300), wall(176, 360, 640)],
    hint: { text: "Só há uma passagem", x: 206, y: 210 },
  },
  {
    id: 4, name: "Debaixo do telhado", par: 1,
    emitters: [{ x: 90, y: 120, rate: 40 }],
    cups: [cup(200, 500)],
    solids: [shelf(176, 440, 160)],
    hint: { text: "Entre pelo lado", x: 180, y: 250 },
  },
  {
    id: 5, name: "A escada", par: 2,
    emitters: [{ x: 60, y: 120, rate: 40 }],
    cups: [cup(60, 530, 150)],
    solids: [shelf(0, 220, 250), shelf(114, 360, 246)],
  },
  {
    id: 6, name: "Duas canecas", par: 1,
    emitters: [{ x: 180, y: 120, rate: 40 }],
    cups: [cup(40, 480), cup(260, 480)],
    solids: [],
    hint: { text: "Encha as duas", x: 215, y: 200 },
  },
  {
    id: 7, name: "Alto e baixo", par: 1,
    emitters: [{ x: 180, y: 120, rate: 40 }],
    cups: [cup(270, 250), cup(40, 520)],
    solids: [shelf(62, 380, 160)],
  },
  {
    id: 8, name: "Três cafés", par: 5,
    emitters: [{ x: 100, y: 120, rate: 40 }, { x: 260, y: 120, rate: 40 }],
    cups: [cup(150, 230), cup(30, 500, 150), cup(270, 500, 150)],
    solids: [shelf(0, 350, 110), shelf(250, 350, 110)],
  },
];
