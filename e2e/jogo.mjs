// Joga todas as fases por toque, no build de produção.
// Uso: npm run build && npm run e2e            (jogo)
//      npm run build && npm run e2e desempenho (quadros por segundo)
// Exige o Playwright disponível no ambiente (global ou NODE_PATH).
import { createRequire } from "node:module";
import { execSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { solutions } from "../test/solutions.ts";

const require = createRequire(import.meta.url);
let pw;
try { pw = require("playwright"); }
catch { pw = require(`${execSync("npm root -g").toString().trim()}/playwright`); }

const url = pathToFileURL("dist/index.html").href;
mkdirSync("e2e/saida", { recursive: true });
const browser = await pw.chromium.launch();

async function open(width, height, hash = "") {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(url + hash);
  const cdp = await ctx.newCDPSession(page);
  const scale = Math.min(width / 360, height / 640);
  const px = ([x, y]) => ({ x: (width - 360 * scale) / 2 + x * scale, y: height - 640 * scale + y * scale });
  const touch = (type, p) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: p ? [px(p)] : [] });
  const swipe = async (points, steps = 6) => {
    await touch("touchStart", points[0]);
    for (let i = 1; i < points.length; i++) for (let k = 1; k <= steps; k++) {
      const [a, b] = [points[i - 1], points[i]];
      await touch("touchMove", [a[0] + ((b[0] - a[0]) * k) / steps, a[1] + ((b[1] - a[1]) * k) / steps]);
      await page.waitForTimeout(16);
    }
    await touch("touchEnd");
  };
  const name = `${width}x${height}`;
  return { name, ctx, page, cdp, errors, swipe, shot: (n) => page.screenshot({ path: `e2e/saida/${name}-${n}.png` }) };
}

const ids = Object.keys(solutions).map(Number);
const LAST = ids.at(-1);
const label = (id) => (id > 100 ? `Natal ${id - 100}` : `Level ${id}`);
const level = (page) => page.locator("#level").textContent();

async function controls(width, height) {
  const { name, ctx, page, errors, swipe, shot } = await open(width, height);
  const undo = page.locator("#undo");
  await page.waitForTimeout(1200);
  await shot("inicio");
  assert((await page.locator("h1").boundingBox()).height < 50, "título e estrelas numa linha só");
  assert(await undo.isDisabled(), "desfazer começa desligado");
  await swipe([[20, 300], [180, 320]]);
  assert(await undo.isEnabled(), "desfazer liga depois da linha");
  await undo.tap();
  assert(await undo.isDisabled(), "desfazer remove a linha");
  await swipe([[200, 200], [200, 600]]); // arrasto para baixo: não pode rolar nem recarregar
  assert.equal(await page.evaluate(() => scrollY + visualViewport.offsetTop), 0, "página não rola");
  assert(await undo.isEnabled(), "página não recarregou");
  assert.equal(await page.locator("#stars .on").count(), 2, "linha desfeita também conta");
  await page.locator("#restart").tap();
  assert.equal(await page.locator("#stars .on").count(), 3, "reiniciar devolve as estrelas");
  assert(await undo.isDisabled(), "reiniciar limpa as linhas");
  await page.locator("#menu").tap();
  await page.waitForTimeout(100);
  await shot("menu");
  for (const b of await page.locator("#list button, #close").all()) {
    const r = await b.boundingBox();
    assert(r.width >= 44 && r.height >= 44 && r.x >= 0 && r.x + r.width <= width, "alvo de toque inteiro e grande");
  }
  await page.locator("#levels").evaluate((el) => el.scrollTo(0, el.scrollHeight));
  const close = await page.locator("#close").boundingBox();
  assert(close.y >= 0 && close.y < 60, "fechar continua visível com o menu rolado");
  await page.locator("#music").tap();
  assert.equal(await page.locator("#music").getAttribute("aria-pressed"), "false", "música desliga");
  assert.match(await page.evaluate(() => localStorage.getItem("sugar-sugar:som")), /"music":false/);
  await page.locator("#close").tap();
  await page.locator("#speed").tap();
  assert.equal(await page.locator("#speed").getAttribute("aria-pressed"), "true", "2x liga");
  assert(await page.locator("#levels").isHidden(), "fechar volta ao jogo");
  assert.deepEqual(errors, []);
  await ctx.close();
  return `controles ${name}`;
}

/** Entra pelo menu, vence as fases em sequência pelo botão "próximo" e confere o progresso salvo. */
async function play(width, height, first, last) {
  const { name, ctx, page, errors, swipe, shot } = await open(width, height);
  await page.locator("#menu").tap();
  await page.locator(`[data-id="${first}"]`).tap();
  const chosen = ids.slice(ids.indexOf(first), ids.indexOf(last) + 1);
  for (const id of chosen) {
    assert.equal(await level(page), label(id));
    let full = 0;
    for (const step of solutions[id]) {
      if (Array.isArray(step)) await swipe(step);
      else if (step === "girar") await page.locator("#gravity").tap();
      else if (typeof step === "object") await page.waitForTimeout(step.s * 1000);
      else {
        await page.waitForFunction((n) => Number(document.getElementById("game").dataset.full) > n, full++, { timeout: 25000 });
        if (typeof step === "number") for (let i = 0; i < step; i++) await page.locator("#undo").tap();
      }
    }
    await page.waitForTimeout(2300);
    await shot(`level${id}`);
    await page.locator("#win").waitFor({ state: "visible", timeout: 30000 });
    await page.waitForTimeout(400);
    await shot(`level${id}-vitoria`);
    if (id === last) break;
    await page.locator("#next").tap();
  }
  await page.locator("#next").tap();
  if (last === LAST) assert(await page.locator("#levels").isVisible(), "depois da última fase vem o menu");
  await page.reload();
  assert.equal(await level(page), first === 1 ? label(last + 1) : label(1), "volta na primeira fase não vencida");
  await page.locator("#menu").tap();
  await page.locator("#levels").waitFor({ state: "visible" });
  const saved = await page.evaluate(() => localStorage.getItem("sugar-sugar:progresso"));
  assert.equal(await page.locator('#list [aria-label*="concluído com 3"]').count(), chosen.length, `progresso salvo: ${saved}`);
  await shot("menu-progresso");
  assert.deepEqual(errors, []);
  await ctx.close();
  return `fases ${first} a ${last} em ${name}`;
}

/** Açúcar branco na caneca exclusiva rosa. */
async function lose() {
  const { ctx, page, errors, swipe, shot } = await open(360, 640);
  await page.locator("#menu").tap();
  await page.locator('[data-id="24"]').tap();
  await swipe([[200, 360], [90, 440]]);
  await page.locator("#lose").waitFor({ state: "visible", timeout: 10000 });
  await shot("derrota");
  await page.locator("#retry").tap();
  assert(await page.locator("#lose").isHidden() && await page.locator("#undo").isDisabled(), "tentar de novo recomeça");
  assert.deepEqual(errors, []);
  await ctx.close();
  return "derrota";
}

/** Celular intermediário simulado (CPU 6x mais lenta) com açúcar represado. */
async function measure() {
  const { ctx, page, cdp, swipe } = await open(390, 844, "#fps");
  await swipe([[20, 250], [60, 560], [200, 560], [235, 250]]);
  await page.waitForTimeout(12000);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 6 });
  await page.waitForTimeout(3000);
  const fps = await page.locator("#fps").textContent();
  await ctx.close();
  return `${fps} com CPU 6x mais lenta`;
}

const jobs = process.argv[2] === "desempenho"
  ? [measure()]
  : [
      lose(), controls(360, 560), controls(390, 844),
      play(360, 640, 1, 3), play(412, 915, 4, 5), play(360, 560, 6, 8), play(390, 844, 9, 11),
      play(360, 640, 12, 13), play(390, 844, 14, 15), play(412, 915, 16, 18),
      play(360, 560, 19, 21), play(390, 844, 22, 24), play(360, 640, 25, 27), play(412, 915, 28, 102),
      play(390, 844, 103, 105), play(360, 640, 106, LAST),
    ];
try { for (const r of await Promise.all(jobs)) console.log(`ok: ${r}`); }
finally { await browser.close(); }
