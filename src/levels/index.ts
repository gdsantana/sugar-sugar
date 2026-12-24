import type { SugarColor } from "./colors";
import type { Cup, Filter, Level, Rect } from "./types";

const cup = (x: number, y: number, target = 100, color?: SugarColor): Cup => ({ x, y, w: 60, h: 56, target, color });
const filter = (color: SugarColor, x: number, y: number, w = 80): Filter => ({ x, y, w, h: 14, color });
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
  {
    id: 9, name: "Morango", par: 1,
    emitters: [{ x: 90, y: 120, rate: 40 }],
    cups: [cup(250, 500, 100, "morango")],
    solids: [],
    filters: [filter("morango", 170, 320, 90)],
    hint: { text: "Caneca rosa pede açúcar rosa: passe pelo filtro", x: 170, y: 170 },
  },
  {
    id: 10, name: "Branco e rosa", par: 1,
    emitters: [{ x: 180, y: 120, rate: 40 }],
    cups: [cup(40, 480), cup(260, 480, 100, "morango")],
    solids: [],
    filters: [filter("morango", 224, 340, 90)],
  },
  {
    id: 11, name: "Desvio", par: 2,
    emitters: [{ x: 180, y: 120, rate: 40 }],
    cups: [cup(40, 480, 100, "morango"), cup(240, 480)],
    solids: [],
    filters: [filter("morango", 110, 260, 130)],
    hint: { text: "O branco desvia do filtro", x: 200, y: 160 },
  },
  {
    id: 12, name: "Rosa e verde", par: 3,
    emitters: [{ x: 180, y: 120, rate: 40 }],
    cups: [cup(94, 500, 100, "morango"), cup(206, 500, 100, "limao")],
    solids: [shelf(120, 340, 120)],
    filters: [filter("morango", 50, 300, 70), filter("limao", 240, 300, 70)],
  },
  {
    id: 13, name: "Vale a última cor", par: 2,
    emitters: [{ x: 180, y: 120, rate: 40 }],
    cups: [cup(40, 500, 100, "limao"), cup(260, 500, 100, "morango")],
    solids: [],
    filters: [filter("morango", 130, 220, 100), filter("limao", 130, 360, 100)],
  },
  {
    id: 14, name: "Trocados", par: 2,
    emitters: [{ x: 80, y: 120, rate: 40 }, { x: 280, y: 120, rate: 40 }],
    cups: [cup(40, 500, 100, "limao"), cup(260, 500, 100, "morango")],
    solids: [],
    filters: [filter("morango", 40, 200), filter("limao", 240, 200)],
    hint: { text: "Uma de cada vez", x: 96, y: 250 },
  },
  {
    id: 15, name: "Três destinos", par: 3,
    emitters: [{ x: 180, y: 120, rate: 40 }],
    cups: [cup(270, 260), cup(40, 540, 100, "morango"), cup(200, 520, 100, "limao")],
    solids: [shelf(62, 380, 160)],
    filters: [filter("morango", 24, 430, 60), filter("limao", 230, 420, 90)],
  },
  {
    id: 16, name: "Três sabores", par: 5,
    emitters: [{ x: 60, y: 120, rate: 40 }],
    cups: [cup(34, 500, 100, "limao"), cup(150, 500, 100, "mirtilo"), cup(266, 500, 100, "morango")],
    solids: [],
    filters: [filter("morango", 20, 300), filter("limao", 140, 300), filter("mirtilo", 260, 300)],
  },
];
