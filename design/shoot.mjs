// Renders the design pages to design/out/*.png. Needs `npm run serve`.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const base = "http://localhost:8080/design/", b = await chromium.launch();
await Promise.all([["storyboard", 1700, 1000, 1, 1], ["companion", 1200, 900, 1, 1], ["letter-type", 1090, 600, 1, 1], ["scene-1", 390, 844, 2, 0, "-phone"], ["scene-1", 1440, 900, 2, 0, "-desktop"]].map(async ([n, width, height, dpr, fullPage, tag = ""]) => {
  const p = await b.newPage({ viewport: { width, height }, deviceScaleFactor: dpr });
  p.on("pageerror", (e) => console.log(n, e.message));
  await p.goto(base + n + ".html", { waitUntil: "networkidle" }); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: `design/out/${n}${tag}.png`, fullPage: !!fullPage });
}));
await b.close();
