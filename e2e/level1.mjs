// Joga o level 1 por toque, no build de produção. Uso: npm run build && npm run e2e
// Exige o Playwright disponível no ambiente (global ou NODE_PATH).
import { createRequire } from "node:module";
import { execSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";

const require = createRequire(import.meta.url);
let pw;
try { pw = require("playwright"); }
catch { pw = require(`${execSync("npm root -g").toString().trim()}/playwright`); }

const url = pathToFileURL("dist/index.html").href;
mkdirSync("e2e/saida", { recursive: true });
const browser = await pw.chromium.launch();

async function open(width, height) {
  const name = `${width}x${height}`;
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(`${url}#fps`);
  const cdp = await ctx.newCDPSession(page);

  const scale = Math.min(width / 360, height / 640);
  const px = ([x, y]) => ({ x: (width - 360 * scale) / 2 + x * scale, y: height - 640 * scale + y * scale });
  const swipe = async (points, steps = 6) => {
    const touch = (type, p) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: p ? [px(p)] : [] });
    await touch("touchStart", points[0]);
    for (let i = 1; i < points.length; i++) for (let k = 1; k <= steps; k++) {
      const [a, b] = [points[i - 1], points[i]];
      await touch("touchMove", [a[0] + ((b[0] - a[0]) * k) / steps, a[1] + ((b[1] - a[1]) * k) / steps]);
      await page.waitForTimeout(16);
    }
    await touch("touchEnd");
  };
  const shot = (n) => page.screenshot({ path: `e2e/saida/${name}-${n}.png` });

  await page.waitForTimeout(1500);
  return { name, ctx, page, cdp, errors, swipe, shot };
}

async function play(width, height) {
  const { name, ctx, page, errors, swipe, shot } = await open(width, height);
  await shot("1-inicio");
  assert(await page.locator("#undo").isDisabled(), "desfazer começa desligado");

  await swipe([[20, 300], [180, 320]]);
  assert(await page.locator("#undo").isEnabled(), "desfazer liga depois da linha");
  await page.locator("#undo").tap();
  assert(await page.locator("#undo").isDisabled(), "desfazer remove a linha");

  await swipe([[200, 200], [200, 600]]); // arrasto para baixo: não pode rolar nem recarregar
  assert.equal(await page.evaluate(() => scrollY + visualViewport.offsetTop), 0, "página não rola");
  assert(await page.locator("#undo").isEnabled(), "página não recarregou");
  await page.locator("#restart").tap();
  assert(await page.locator("#undo").isDisabled(), "reiniciar limpa as linhas");

  await swipe([[80, 290], [170, 390], [262, 470]]);
  await page.waitForTimeout(2200);
  await shot("2-jogando");
  await page.locator("#win").waitFor({ state: "visible", timeout: 15000 });
  await page.waitForTimeout(500);
  await shot("3-vitoria");
  await page.locator("#again").tap();
  assert(await page.locator("#win").isHidden(), "jogar de novo fecha o aviso");
  assert.deepEqual(errors, []);
  await ctx.close();
  console.log(`${name}: ok`);
}

/** Celular intermediário simulado (CPU 6x mais lenta) com açúcar represado. */
async function measure() {
  const { ctx, page, cdp, swipe, shot } = await open(390, 844);
  await swipe([[20, 250], [60, 560], [200, 560], [235, 250]]);
  await page.waitForTimeout(12000);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 6 });
  await page.waitForTimeout(3000);
  const fps = await page.locator("#fps").textContent();
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  await shot("4-represado");
  await ctx.close();
  console.log(`${fps} com CPU 6x mais lenta`);
}

await Promise.all([[360, 640], [360, 560], [390, 844], [412, 915]].map(([w, h]) => play(w, h)));
await measure();
await browser.close();
