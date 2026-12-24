import "./style.css";
import { bindPointer } from "./input/pointer";
import { level01 } from "./levels/level01";
import { Renderer } from "./render/renderer";
import { STEPS_PER_SECOND, WORLD_W } from "./sim/constants";
import { World } from "./sim/world";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const canvas = $<HTMLCanvasElement>("game");
const undo = $<HTMLButtonElement>("undo");
const hint = $("hint");
const win = $("win");
const fps = $("fps");

const level = level01;
const renderer = new Renderer(canvas);
let world: World;
/** Instante da vitória, em ms; o aviso espera um pouco para se ver a caneca encher. */
let wonAt: number | null = null;

const refresh = () => {
  undo.disabled = world.strokes.length === 0;
  hint.classList.toggle("gone", world.strokes.length > 0);
};

function start() {
  world = new World(level, Math.floor(Math.random() * 2 ** 32));
  wonAt = null;
  win.hidden = true;
  $("level").textContent = `Level ${level.id}`;
  hint.textContent = level.hint ?? "";
  refresh();
}

function showWin() {
  const n = world.strokes.length;
  $("win-text").textContent = n === 1 ? "Você usou 1 linha." : `Você usou ${n} linhas.`;
  win.hidden = false;
  $("again").focus({ preventScroll: true });
}

function resize() {
  renderer.resize(window.innerWidth, window.innerHeight, window.devicePixelRatio || 1);
  document.body.style.setProperty("--stage-w", `${WORLD_W * renderer.scale}px`);
}

bindPointer(canvas, {
  start(x, y) {
    if (world.won) return;
    const p = renderer.toWorld(x, y);
    world.beginStroke(p.x, p.y);
    refresh();
  },
  move(x, y) {
    const p = renderer.toWorld(x, y);
    world.extendStroke(p.x, p.y);
  },
  end() {
    world.endStroke();
    refresh();
  },
});
undo.addEventListener("click", () => { if (!world.won) { world.undo(); refresh(); } });
$("restart").addEventListener("click", start);
$("again").addEventListener("click", start);
window.addEventListener("resize", resize);

const STEP = 1000 / STEPS_PER_SECOND;
let last = performance.now();
let pending = 0;
let frames = 0;
let since = last;

function frame(now: number) {
  // Aba em segundo plano ou travada: não tenta recuperar o tempo perdido.
  pending += Math.min(now - last, 100);
  last = now;
  while (pending >= STEP) { world.step(); pending -= STEP; }

  if (world.won && wonAt === null) { wonAt = now; world.endStroke(); }
  if (wonAt !== null && win.hidden && now - wonAt > 700) showWin();
  renderer.draw(world, now / 1000);

  // Medidor para testar em celular de verdade: abrir com #fps no fim do endereço.
  frames++;
  if (now - since >= 500) {
    fps.hidden = location.hash !== "#fps";
    fps.textContent = `${Math.round((frames * 1000) / (now - since))} fps, ${world.grainCount} grãos`;
    frames = 0;
    since = now;
  }
  requestAnimationFrame(frame);
}

resize();
start();
requestAnimationFrame(frame);
