// Visual QA capture. Usage: node tools/qa.mjs --url <url> --name <scene> [--dpr 2]
// Exits 1 when a check fails. A pass here does not replace looking at the screenshots.
import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";
import { parseArgs } from "node:util";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const { values } = parseArgs({
  options: {
    url: { type: "string", default: "http://localhost:8080/" },
    name: { type: "string", default: "page" },
    dpr: { type: "string", default: "1" },
  },
});

const RUNS = [
  { id: "390x844", width: 390, height: 844, touch: true },
  { id: "768x1024", width: 768, height: 1024, touch: true },
  { id: "1440x900", width: 1440, height: 900 },
  { id: "1920x1080", width: 1920, height: 1080 },
  { id: "390x844-reduced", width: 390, height: 844, touch: true, reduced: true },
];
const out = join("qa", values.name.replace(/[^\w-]/g, "-"));
await mkdir(out, { recursive: true });

const browser = await chromium.launch();
const report = [];
try {
  for (const run of RUNS) {
    const context = await browser.newContext({
      viewport: { width: run.width, height: run.height },
      deviceScaleFactor: Number(values.dpr),
      hasTouch: !!run.touch,
      isMobile: !!run.touch,
      reducedMotion: run.reduced ? "reduce" : "no-preference",
    });
    const page = await context.newPage();
    const problems = [];
    page.on("console", (m) => m.type() === "error" && problems.push(`console: ${m.text()} ${m.location().url}`));
    page.on("pageerror", (e) => problems.push(`page error: ${e.message}`));
    page.on("requestfailed", (r) => problems.push(`request failed: ${r.url()}`));

    await page.goto(values.url, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    // Scenes publish data-scene-state (MOTION_SYSTEM.md). Pages without it are captured after load.
    if (await page.evaluate(() => "sceneState" in document.documentElement.dataset)) {
      await page
        .waitForFunction(() => document.documentElement.dataset.sceneState === "ready", null, { timeout: 15000 })
        .catch(() => problems.push("scene never reached the ready state"));
    }
    await page.screenshot({ path: join(out, `${run.id}.png`) });

    const layout = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      small: [...document.querySelectorAll("a[href],button,input,select,textarea,[role=button]")]
        .map((el) => ({ el, box: el.getBoundingClientRect() }))
        .filter(({ box }) => box.width && box.height && (box.width < 44 || box.height < 44))
        .map(({ el, box }) => `${el.tagName.toLowerCase()} "${(el.ariaLabel ?? el.textContent).trim().slice(0, 30)}" ${Math.round(box.width)}x${Math.round(box.height)}`),
    }));
    if (layout.overflow > 0) problems.push(`horizontal overflow: ${layout.overflow}px`);
    if (run.touch) problems.push(...layout.small.map((s) => `small touch target: ${s}`));

    await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
    const axe = await page.evaluate(() => window.axe.run());
    problems.push(...axe.violations.map((v) => `axe ${v.impact}: ${v.id} (${v.nodes.length}) ${v.nodes[0].target}`));

    report.push({ viewport: run.id, problems, axeNeedsReview: axe.incomplete.map((v) => v.id) });
    await context.close();
  }
} finally {
  await browser.close();
}

await writeFile(join(out, "report.json"), JSON.stringify({ url: values.url, date: new Date().toISOString(), runs: report }, null, 2));
for (const { viewport, problems } of report) {
  console.log(`${problems.length ? "FAIL" : "ok  "} ${viewport}`);
  for (const p of problems) console.log(`       ${p}`);
}
console.log(`\nNow open the screenshots in ${out}/`);
process.exitCode = report.some((r) => r.problems.length) ? 1 : 0;
