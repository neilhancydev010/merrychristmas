// Runs the real site in Chromium. Starts its own server, from the root and from a subfolder.
// Usage: node tests/browser.mjs [part of a test name]
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { mkdtempSync, symlinkSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import assert from "node:assert/strict";

const PORT = 8123, root = mkdtempSync(join(tmpdir(), "gift-"));
symlinkSync(resolve("."), join(root, "gift"));
const server = spawn("node", ["tools/serve.mjs", PORT, root]);
await new Promise((r) => server.stdout.once("data", r));
const SITE = `http://localhost:${PORT}/gift/`;
const browser = await chromium.launch({ args: ["--autoplay-policy=user-gesture-required"] });

const state = (p) => p.evaluate(() => ({ scene: +document.documentElement.dataset.scene, state: document.documentElement.dataset.sceneState, mounted: document.querySelectorAll(".scene").length, url: location.search }));
const at = (p, n) => p.waitForFunction((n) => { const d = document.documentElement.dataset; return d.sceneState === "ready" && +d.scene === n; }, n, { timeout: 15000 });
// Ready, and still ready a moment later.
const settled = (p) => p.waitForFunction(() => { const r = document.documentElement.dataset.sceneState === "ready"; window.since = r ? window.since ?? performance.now() : undefined; return r && performance.now() - window.since > 700; }, null, { timeout: 25000 });
const next = (p) => p.click(".say .button");
const spot = (name) => `.hotspot[aria-label="${name}"]`;
const shown = (p) => p.waitForFunction(() => { const b = document.querySelector(".say .button"); return b && getComputedStyle(b).opacity === "1"; }, null, { timeout: 12000 });
async function explore(p) { await p.click(spot("Open the envelope")); await shown(p); }
async function lightTree(p) { await p.click(spot("Light the tree")); await p.locator(spot("Open the present under the tree")).waitFor({ timeout: 12000 }); }
async function openBox(p) { await p.click(spot("Pull the ribbon")); await p.locator(spot("The little star")).waitFor({ timeout: 12000 }); }
const wholeLetter = async (p) => { await p.getByText("Show the whole letter").click(); await p.locator(".sheet .button").waitFor(); };
const toEnd = async (p) => { for (let i = 0; i < 7; i++) { assert.equal(await p.locator(".say .button").textContent(), "Go on"); await next(p); } assert.equal(await p.locator(".say .button").textContent(), "Explore again"); };
const lit = (p, id) => p.evaluate((id) => [...document.querySelectorAll(`[data-home="${id}"]`)].every((e) => +getComputedStyle(e).opacity > 0.9), id);
const saved = (p) => p.evaluate(() => JSON.parse(sessionStorage.getItem("somewhere.discoveries") ?? "{}"));
const AUDIO = (files) => async (r) => { const res = await r.fetch(); r.fulfill({ response: res, body: (await res.text()).replace(/audio: \{.*\}/, `audio: ${JSON.stringify(files)}`) }); };

const tests = {
  async "story: one to eight, and again, starts clean"(p) {
    await p.goto(SITE); await at(p, 1);
    await p.evaluate(() => sessionStorage.setItem("somewhere.discoveries", '{"stars":["x"]}'));
    await p.reload(); await at(p, 1); await explore(p); await next(p); await at(p, 2);
    await lightTree(p); await p.click(spot("Open the present under the tree")); await at(p, 3); await openBox(p);
    await p.click(spot("The little star")); await p.locator("dialog[open]").waitFor(); await p.keyboard.press("Escape"); await shown(p); await next(p);
    await at(p, 4); await next(p); await at(p, 5); await next(p); await at(p, 6); await wholeLetter(p); await p.click(".sheet .button");
    await at(p, 7); await next(p); await at(p, 8); await toEnd(p);
    await next(p); await at(p, 1); await p.waitForTimeout(100);
    assert.equal(await p.evaluate(() => sessionStorage.getItem("somewhere.discoveries")), null);
    assert.equal(await p.locator(spot("Open the envelope")).isVisible(), true);
    await explore(p); await next(p); await at(p, 2);
  },
  async "rapid clicking moves one scene only"(p) {
    await p.goto(SITE + "?scene=4"); await at(p, 4);
    await p.evaluate(() => { const b = document.querySelector(".say .button"); for (let i = 0; i < 12; i++) b.click(); });
    await at(p, 5); await p.waitForTimeout(600);
    assert.deepEqual(await state(p), { scene: 5, state: "ready", mounted: 1, url: "?scene=5" });
  },
  async "envelope clicked many times opens once"(p) {
    await p.goto(SITE); await at(p, 1);
    await p.evaluate(() => { const b = document.querySelector('[aria-label="Open the envelope"]'); for (let i = 0; i < 9; i++) b.click(); });
    await p.waitForTimeout(300);
    await shown(p); assert.equal(await p.locator(".say .button").count(), 1); assert.equal(await p.locator(".say p").count(), 2);
  },
  async "a tap hurries the journey"(p) {
    await p.goto(SITE + "?scene=4"); await at(p, 4); await next(p); await p.waitForTimeout(500);
    const t = Date.now(); await p.mouse.click(5, 5); await at(p, 5); assert.ok(Date.now() - t < 500, `took ${Date.now() - t} ms`);
    assert.equal((await state(p)).mounted, 1);
  },
  async "back and forward, also in the middle of a journey"(p) {
    await p.goto(SITE + "?scene=4"); await at(p, 4); await next(p); await at(p, 5); await next(p); await at(p, 6);
    await p.goBack(); await at(p, 5); await p.goForward(); await at(p, 6);
    await p.goBack(); await p.waitForTimeout(200); await p.goBack(); await at(p, 4); await p.waitForTimeout(200);
    assert.deepEqual(await state(p), { scene: 4, state: "ready", mounted: 1, url: "?scene=4" });
  },
  async "back pressed while travelling forward ends where the address says"(p) {
    await p.goto(SITE + "?scene=4"); await at(p, 4); await next(p); await at(p, 5);
    await next(p); await p.waitForTimeout(700); await p.goBack(); await settled(p);
    const s = await state(p); assert.equal(s.state, "ready"); assert.equal(s.mounted, 1); assert.equal(s.url, `?scene=${s.scene}`); assert.equal(s.scene, 4);
  },
  async "keyboard only"(p) {
    await p.goto(SITE); await at(p, 1);
    await p.keyboard.press("Tab"); assert.equal(await p.evaluate(() => document.activeElement.getAttribute("aria-label")), "Open the envelope");
    await p.keyboard.press("Enter"); await shown(p);
    assert.equal(await p.evaluate(() => document.activeElement.textContent), "Let's explore ♡"); await p.keyboard.press("Enter"); await at(p, 2); await p.waitForTimeout(50);
    assert.equal(await p.evaluate(() => document.activeElement.tagName), "H1");
  },
  async "reduced motion: same story, nothing moves"(p) {
    await p.emulateMedia({ reducedMotion: "reduce" }); await p.goto(SITE); await at(p, 1); await p.waitForTimeout(400);
    const shot = () => p.evaluate(() => { const c = document.querySelector("#snow"); return c.toDataURL() + gsap.globalTimeline.getChildren().filter((t) => t.isActive()).length; });
    const a = await shot(); await p.mouse.move(20, 300); await p.waitForTimeout(500); assert.equal(a, await shot());
    await explore(p); const t = Date.now(); await next(p); await at(p, 2); assert.ok(Date.now() - t < 1200);
  },
  async "no sound files: no sound control"(p) { await p.goto(SITE); await at(p, 1); assert.equal(await p.locator("#sound").isVisible(), false); },
  async "missing sound file changes nothing"(p, ok) {
    ok.push("404"); await p.route("**/js/content.js", AUDIO({ forest: "assets/audio/gone.mp3", village: "" }));
    await p.goto(SITE); await at(p, 1); await p.click("#sound"); await p.waitForTimeout(400); await explore(p); await next(p); await at(p, 2);
  },
  async "sound waits for her, and follows the scene"(p) {
    const wav = Buffer.alloc(44 + 16000, 128); wav.write("RIFF", 0); wav.writeUInt32LE(16036, 4); wav.write("WAVEfmt ", 8); wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22); wav.writeUInt32LE(8000, 24); wav.writeUInt32LE(8000, 28); wav.writeUInt16LE(1, 32); wav.writeUInt16LE(8, 34); wav.write("data", 36); wav.writeUInt32LE(16000, 40);
    await p.route("**/js/content.js", AUDIO({ forest: "assets/audio/f.wav", village: "assets/audio/v.wav" }));
    await p.route("**/*.wav", (r) => r.fulfill({ body: wav, contentType: "audio/wav" }));
    await p.addInitScript(() => { const A = window.Audio; window.made = []; window.Audio = function (s) { const a = new A(s); made.push(a); return a; }; });
    const playing = () => p.evaluate(() => made.filter((a) => !a.paused).map((a) => a.src.split("/").pop()));
    await p.goto(SITE); await at(p, 1); assert.deepEqual(await playing(), []);
    await p.click("#sound"); await p.waitForTimeout(500); assert.deepEqual(await playing(), ["f.wav"]);
    await explore(p); await next(p); await at(p, 2); await p.waitForTimeout(1600); assert.deepEqual(await playing(), ["v.wav"]);
    await p.click("#sound"); await p.waitForTimeout(1700); assert.deepEqual(await playing(), []);
  },
  async "a lost picture offers another try, and the scene stays"(p, ok) {
    ok.push("Failed to load", "Could not load"); let down = true;
    await p.route("**/scene-2/*.webp", (r) => (down ? r.abort() : r.continue()));
    await p.goto(SITE); await at(p, 1); await explore(p); await next(p); await p.locator("#trouble").waitFor();
    assert.equal((await state(p)).scene, 1); down = false;
    await p.click("#trouble button"); await at(p, 2); assert.equal(await p.locator("#trouble").isVisible(), false);
  },
  async "the first picture is lost: try again works"(p, ok) {
    ok.push("Failed to load", "Could not load"); let down = true;
    await p.route("**/scene-1/*.webp", (r) => (down ? r.abort() : r.continue()));
    await p.goto(SITE); await p.locator("#trouble").waitFor(); down = false; await p.click("#trouble button"); await at(p, 1);
  },
  async "blocked fonts and storage do not stop the story"(p, ok) {
    ok.push("Failed to load"); await p.route("**/*.woff2", (r) => r.abort());
    await p.addInitScript(() => Object.defineProperty(window, "sessionStorage", { get() { throw new Error("denied"); } }));
    await p.goto(SITE); await at(p, 1);
  },
  async "odd addresses open the beginning"(p) { for (const q of ["99", "abc", "0", "-1", "2.5"]) { await p.goto(SITE + "?scene=" + q); await at(p, 1); assert.equal((await state(p)).url, ""); } },
  async "ten changes leave nothing behind"(p) {
    const count = () => p.evaluate(() => ({ tweens: gsap.globalTimeline.getChildren().length, nodes: document.querySelectorAll("*").length }));
    await p.goto(SITE + "?scene=2"); await at(p, 2); await p.waitForTimeout(1500); const before = await count();
    for (let i = 0; i < 5; i++) { await p.evaluate(() => { history.pushState(null, "", "?scene=1"); dispatchEvent(new PopStateEvent("popstate")); }); await at(p, 1); await p.mouse.move(100 + i * 40, 300); await p.waitForTimeout(150); await p.evaluate(() => { history.pushState(null, "", "?scene=2"); dispatchEvent(new PopStateEvent("popstate")); }); await at(p, 2); }
    await p.waitForTimeout(1500); assert.deepEqual(await count(), before);
  },
  async "envelope: seal breaks, card rises, then the words"(p) {
    await p.goto(SITE); await at(p, 1); await explore(p);
    assert.deepEqual(await p.locator(".say p").allTextContents(), ["Actually, someone made an entire little world.", "And it's waiting for you, Cosmilu."]);
    assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector('[data-piece="card"] .plane-body')).opacity), "1");
  },
  async "village: houses light, stay lit after leaving, and the tree lights the rest"(p) {
    await p.goto(SITE + "?scene=2"); await at(p, 2); assert.equal(await lit(p, "right"), false);
    await p.click(spot("Light the windows of the house by the tree")); await p.waitForTimeout(1500); assert.equal(await lit(p, "right"), true); assert.equal(await lit(p, "mill"), false);
    await p.reload(); await at(p, 2); assert.equal(await lit(p, "right"), true);
    assert.equal(await p.locator(spot("Open the present under the tree")).count(), 0);
    await lightTree(p); await p.waitForTimeout(2500); assert.equal(await lit(p, "mill"), true);
    await p.reload(); await at(p, 2); assert.equal(await lit(p, "mill"), true); assert.equal(await p.locator(spot("Open the present under the tree")).isVisible(), true);
  },
  async "village: tapping everything at once breaks nothing"(p) {
    await p.goto(SITE + "?scene=2"); await at(p, 2);
    await p.evaluate(() => { for (let i = 0; i < 4; i++) document.querySelectorAll(".hotspot").forEach((b) => b.getAttribute("aria-label").startsWith("Open the present") || b.click()); });
    await p.locator(spot("Open the present under the tree")).waitFor({ timeout: 12000 }); assert.equal(await p.locator(spot("Open the present under the tree")).count(), 1); assert.equal(await p.locator(".bubble").count() <= 1, true);
  },
  async "village on a phone: swipe and arrows look around, a swipe is not a tap"(p) {
    await p.setViewportSize({ width: 390, height: 844 }); await p.goto(SITE + "?scene=2"); await at(p, 2);
    const x = () => p.evaluate(() => document.querySelector(".touch").getBoundingClientRect().x);
    const a = await x(); await p.mouse.move(300, 610); await p.mouse.down(); await p.mouse.move(120, 612, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(700);
    const b = await x(); assert.ok(b < a - 120, `${a} to ${b}`); assert.deepEqual(await saved(p), {});
    await p.click('[aria-label="Look left"]'); await p.waitForTimeout(900); assert.ok((await x()) > b + 60);
    for (let i = 0; i < 6; i++) await p.keyboard.press("ArrowLeft"); await p.waitForTimeout(900);
    const post = await p.locator(spot("Light the windows of the post office")).boundingBox(); assert.ok(post.x > -20 && post.x + post.width < 400, JSON.stringify(post));
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 390);
  },
  async "gifts: any order, each its own, walking on after one"(p) {
    await p.goto(SITE + "?scene=3"); await at(p, 3); await openBox(p);
    assert.equal(await p.locator(".say .button").count(), 0);
    await p.click(spot("The tiny letter")); await p.locator("dialog[open]").waitFor(); await p.waitForTimeout(3200);
    const text = await p.locator("dialog").innerText(); assert.ok(text.includes("So here's a tiny world, filled with little things, made with you in mind."));
    await p.click("dialog .close"); await p.locator("dialog").waitFor({ state: "detached" }); await shown(p);
    assert.equal(await p.locator(".say .button").textContent(), "Keep walking");
    assert.equal(await p.evaluate(() => document.activeElement.getAttribute("aria-label")), "The tiny letter");
    await p.click(spot("The little star")); await p.locator("dialog[open]").waitFor(); await p.waitForTimeout(300); assert.ok((await p.locator("dialog").innerText()).includes("deserve to be celebrated too.")); await p.keyboard.press("Escape"); await p.locator("dialog").waitFor({ state: "detached" });
    await p.click(spot("The snow globe")); await p.locator("dialog[open]").waitFor(); await p.click("dialog .shake"); await p.keyboard.press("Escape"); await p.locator("dialog").waitFor({ state: "detached" });
    assert.deepEqual((await saved(p)).gifts, ["letter", "star", "globe"]);
  },
  async "snow globe shows her memory when there is one"(p) {
    await p.route("**/js/content.js", async (r) => { const res = await r.fetch(); r.fulfill({ response: res, body: (await res.text()).replace(/globe: \{[^}]*\}/, 'globe: { photo: "assets/images/icon.svg", alt: "Test picture", text: "Test memory", without: "" }') }); });
    await p.goto(SITE + "?scene=3"); await at(p, 3); await openBox(p); await p.click(spot("The snow globe")); await p.locator("dialog[open]").waitFor();
    assert.equal(await p.locator('dialog img[alt="Test picture"]').count(), 1); assert.ok((await p.locator("dialog").innerText()).includes("Test memory"));
  },
  async "hidden stars: found once, counted, gone after replay"(p) {
    await p.goto(SITE); await at(p, 1); assert.equal(await p.locator("#stars").isVisible(), false);
    await p.click(spot("A small star")); await p.waitForTimeout(1700); assert.equal(await p.locator("#stars .found").count(), 1); assert.equal(await p.locator("#stars [role=status]").textContent(), "You found a star. 1 of 5.");
    await p.goto(SITE + "?scene=2"); await at(p, 2); await p.click(spot("A small star")); await p.waitForTimeout(1700); assert.equal(await p.locator("#stars .found").count(), 2);
    await p.goto(SITE); await at(p, 1); assert.equal(await p.locator(spot("A small star")).count(), 0);
  },
  async "the fox answers"(p) {
    await p.goto(SITE + "?scene=2"); await at(p, 2); await p.click(spot("The fox")); await p.waitForTimeout(500);
    assert.equal(await p.locator(".bubble").textContent(), "I was told to act natural.");
  },
  async "reduced motion: village and gifts work the same"(p) {
    await p.emulateMedia({ reducedMotion: "reduce" }); await p.goto(SITE + "?scene=2"); await at(p, 2); await lightTree(p); await p.click(spot("Open the present under the tree")); await at(p, 3); await openBox(p);
    for (const g of ["The little star", "The snow globe", "The tiny letter"]) { await p.click(spot(g)); await p.locator("dialog[open]").waitFor(); await p.waitForTimeout(350); await p.keyboard.press("Escape"); await p.locator("dialog").waitFor({ state: "detached" }); }
    await shown(p);
  },
  async "signs and pictures stay together after arriving on foot, looking around and turning the phone"(p) {
    await p.setViewportSize({ width: 390, height: 844 }); await p.goto(SITE + "?scene=3"); await at(p, 3); await openBox(p); await p.click(spot("The little star")); await p.locator("dialog[open]").waitFor(); await p.keyboard.press("Escape"); await shown(p); await next(p); await at(p, 4);
    const gap = () => p.evaluate(() => { const m = (q) => { const r = document.querySelector(q).getBoundingClientRect(); return r.x + r.width / 2; }; return Math.abs(m('.hotspot[aria-label="The Comfort Corner"]') - m('[data-piece="ex-comfort"] img')) / (innerHeight / 1000); });
    const before = await gap(); assert.ok(before < 40, `${before} apart at first`);
    await p.click('[aria-label="Look right"]'); await p.waitForTimeout(900); assert.ok(Math.abs((await gap()) - before) <= 25, `${await gap()} apart after looking right`);
    await p.setViewportSize({ width: 430, height: 932 }); await p.waitForTimeout(400); assert.ok(Math.abs((await gap()) - before) <= 25, `${await gap()} apart after a resize`);
    await next(p); await at(p, 5); await next(p); await at(p, 6); await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(300);
    const s = await p.locator(".sheet").boundingBox(); assert.ok(Math.abs(s.x + s.width / 2 - 422) < 3, "the letter stays in the middle");
  },
  async "museum: five exhibits, the small door, arrows on a phone"(p) {
    await p.setViewportSize({ width: 390, height: 844 }); await p.goto(SITE + "?scene=4"); await at(p, 4);
    const mid = async (name) => { const b = await p.locator(spot(name)).boundingBox(); return Math.abs(b.x + b.width / 2 - 195); };
    assert.ok(await mid("The Curious One") < 5);
    await p.click('[aria-label="Look right"]'); await p.waitForTimeout(900); assert.ok(await mid("The Comfort Corner") < 5);
    await p.mouse.move(300, 560); await p.mouse.down(); await p.mouse.move(200, 560, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(800); assert.ok(await mid("The Unrepeatable") < 70, String(await mid("The Unrepeatable")));
    assert.deepEqual(await saved(p), {});
    await p.setViewportSize({ width: 1920, height: 1080 }); await p.waitForTimeout(300);
    for (const [n, t] of [["The Little Things", "unmistakably you"], ["The Smile Collection", "you were there"], ["The Curious One", "curious about the world"], ["The Comfort Corner", "peaceful days too"], ["The Unrepeatable", "only one Cosmilu"], ["A very small door", "questionable sleep schedules"]]) {
      await p.locator(spot(n)).focus(); await p.keyboard.press("Enter"); await p.locator("dialog[open]").waitFor(); assert.ok((await p.locator("dialog").innerText()).includes(t), n); await p.keyboard.press("Escape"); await p.locator("dialog").waitFor({ state: "detached" });
    }
  },
  async "museum and garden show what you add"(p) {
    await p.route("**/js/content.js", async (r) => { const res = await r.fetch(); r.fulfill({ response: res, body: (await res.text()).replace('that make you unmistakably you.", items: []', 'x", items: [{ text: "Test habit", photo: "assets/images/icon.svg", alt: "Test alt" }]').replace("memories: []", 'memories: [{ photo: "assets/images/icon.svg", alt: "Lake photo", title: "Test day", message: "Test message", date: "May" }]') }); });
    await p.goto(SITE + "?scene=4"); await at(p, 4); await p.locator(spot("The Little Things")).focus(); await p.keyboard.press("Enter"); await p.locator("dialog[open]").waitFor(); assert.ok((await p.locator("dialog").innerText()).includes("Test habit")); assert.equal(await p.locator('dialog img[alt="Test alt"]').count(), 1);
    await p.goto(SITE + "?scene=5"); await at(p, 5); const g = await p.evaluate(() => { const b = document.querySelector(".floating"), a = b.getBoundingClientRect(), i = b.firstChild.getBoundingClientRect(); return Math.abs(a.x - i.x) + Math.abs(a.y - i.y); }); assert.ok(g < 30, `the globe is ${g}px from where it can be tapped`); await p.click(spot("Test day")); await p.locator("dialog[open]").waitFor(); const t = await p.locator("dialog").innerText(); for (const w of ["Test day", "Test message", "May"]) assert.ok(t.includes(w), w);
    await p.keyboard.press("Escape"); await p.locator("dialog").waitFor({ state: "detached" }); await p.waitForTimeout(200); assert.ok((await p.locator(".say").innerText()).includes("I wonder if you remember this one the way I do."));
  },
  async "garden without memories has no empty globes"(p) { await p.goto(SITE + "?scene=5"); await at(p, 5); assert.equal(await p.locator(".floating").count(), 0); await p.click(spot("The cabin across the lake")); await at(p, 6); },
  async "letter: taps bring the next part, plain writing, all of it on a phone"(p) {
    await p.setViewportSize({ width: 390, height: 844 }); await p.goto(SITE + "?scene=6"); await at(p, 6);
    const seen = () => p.evaluate(() => [...document.querySelectorAll(".sheet p")].filter((e) => +getComputedStyle(e).opacity > 0.9).length);
    await p.waitForTimeout(300); const a = await seen(); await p.click(".sheet .text"); await p.waitForTimeout(1200); await p.click(".sheet .text"); await p.waitForTimeout(1200); assert.ok((await seen()) >= a + 2, `${a} then ${await seen()}`);
    await wholeLetter(p); assert.equal(await seen(), 7); await p.waitForTimeout(1500);
    assert.ok(await p.evaluate(() => { const t = document.querySelector(".sheet .text"), l = t.querySelector("p:last-child").getBoundingClientRect(); return l.bottom <= t.getBoundingClientRect().bottom; }), "the last line is in view");
    await p.click("text=Plain writing"); assert.match(await p.evaluate(() => getComputedStyle(document.querySelector(".sheet p")).fontFamily), /Alegreya/);
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 390);
  },
  async "midnight leads to the new year by itself, with all five stars"(p) {
    await p.goto(SITE); await at(p, 1); await p.evaluate(() => sessionStorage.setItem("somewhere.discoveries", '{"stars":["a","b","c","d","e"]}'));
    await p.goto(SITE + "?scene=7"); await at(p, 7); await p.locator(".constellation").waitFor({ timeout: 15000 });
    await p.waitForFunction(() => document.documentElement.dataset.scene === "8" && document.documentElement.dataset.sceneState === "ready", null, { timeout: 35000 }); assert.equal((await state(p)).mounted, 1);
  },
  async "new year: tapping the sky and the fox, words in order"(p) {
    await p.goto(SITE + "?scene=8"); await at(p, 8); assert.equal(await p.locator("h1").textContent(), "HAPPY NEW YEAR IN ADVANCE, COSMILU!");
    for (let i = 0; i < 25; i++) await p.mouse.click(60 + i * 12, 60); await p.click(spot("The fox")); await p.waitForTimeout(400); assert.equal(await p.locator(".bubble").count(), 1);
    await toEnd(p); assert.equal(await p.locator(".say p").first().textContent(), "Merry Christmas and Happy New Year, Cosmilu.");
  },
  async "reduced motion: museum to the end"(p) {
    await p.emulateMedia({ reducedMotion: "reduce" }); await p.goto(SITE + "?scene=4"); await at(p, 4); await next(p); await at(p, 5); await next(p); await at(p, 6); await wholeLetter(p); await p.click(".sheet .button"); await at(p, 7); await next(p); await at(p, 8); await toEnd(p); await next(p); await at(p, 1);
  },
  async "turning the phone swaps the pictures"(p) {
    await p.setViewportSize({ width: 390, height: 844 }); await p.goto(SITE); await at(p, 1);
    const src = () => p.evaluate(() => document.querySelector('[data-piece="forest"] img').src.split("/").pop());
    assert.equal(await src(), "forest-phone.webp"); await p.setViewportSize({ width: 844, height: 390 }); await p.waitForFunction(() => document.querySelector('[data-piece="forest"] img').src.endsWith("forest-wide.webp"));
  },
};

const part = process.argv[2] ?? "";
const wantedTests = Object.entries(tests).filter(([n]) => n.includes(part));
let failed = 0;
async function run([name, test]) {
  const context = await browser.newContext({ viewport: { width: 1000, height: 700 } }), p = await context.newPage(), problems = [], allowed = [];
  p.on("pageerror", (e) => problems.push(`error: ${e.message}`));
  p.on("console", (m) => ["error", "warning"].includes(m.type()) && problems.push(`console: ${m.text()}`));
  p.on("request", (r) => { const u = r.url(); if (u.startsWith("http") && !u.startsWith(SITE)) problems.push(`outside the folder: ${u}`); });
  try {
    await test(p, allowed);
    const bad = problems.filter((x) => !allowed.some((a) => x.includes(a)));
    assert.deepEqual(bad, []);
    console.log(`ok    ${name}`);
  } catch (e) { failed++; console.log(`FAIL  ${name}\n      ${e.message.split("\n").slice(0, 8).join("\n      ")}`); }
  await context.close();
}
const queue = [...wantedTests];
await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length) await run(queue.shift()); }));
await browser.close(); server.kill(); rmSync(root, { recursive: true });
console.log(`${wantedTests.length - failed} of ${wantedTests.length} passed`);
process.exit(failed ? 1 : 0);
