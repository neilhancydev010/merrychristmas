import test from "node:test";
import assert from "node:assert/strict";
import { createDirector } from "../js/scene-manager.js";

// A stand-in for a GSAP timeline: finishes when told to, or when progress(1) is called.
function timeline() {
  let done; const p = new Promise((r) => (done = r));
  return { then: (f) => p.then(() => f()), progress() { done(); }, finish: done };
}
const tick = () => new Promise((r) => setTimeout(r, 0));
function setup({ hold = [], fail = {}, n = 3 } = {}) {
  const log = [], held = {}, errors = [];
  const step = (name) => { log.push(name); if (!hold.includes(name)) return null; return (held[name] = timeline()); };
  const scenes = Array.from({ length: n }, (_, i) => i + 1).map((k) => ({
    load: async () => { log.push("load" + k); if (fail[k]-- > 0) throw new Error("offline"); return { createScene: () => ({ enter: () => step("enter" + k), exit: () => step("exit" + k), destroy: () => log.push("destroy" + k) }) }; },
  }));
  const states = [];
  const d = createDirector({
    scenes, mount: (k) => { log.push("mount" + k); return { remove: () => log.push("remove" + k) }; },
    transition: () => step("travel"), onState: (s) => states.push(s), onError: (e) => errors.push(e),
  });
  return { d, log, held, states, errors };
}

test("a scene change runs in order and removes the old scene only once it is covered", async () => {
  const { d, log, states } = setup();
  await d.go(1); log.length = 0; states.length = 0;
  assert.equal(await d.go(2), true);
  assert.deepEqual(log, ["load2", "mount2", "exit1", "travel", "destroy1", "remove1", "enter2"]);
  assert.deepEqual(states, ["exiting", "entering", "ready"]);
  assert.equal(d.current, 2);
});
test("a second tap during a change is ignored", async () => {
  const { d, log, held } = setup({ hold: ["travel"] });
  const first = d.go(1); await tick(); held.travel?.finish(); await first;
  const a = d.go(2); await tick();
  assert.equal(await d.go(2), false);
  assert.equal(await d.go(3), false);
  held.travel.finish(); await a;
  assert.equal(d.current, 2);
  assert.equal(log.filter((x) => x === "enter2").length, 1);
});
test("a queued request, such as the browser's back button, runs after the change", async () => {
  const { d, held } = setup({ hold: ["exit1"] });
  await d.go(1);
  const a = d.go(2); await tick();
  const b = d.go(3, { queue: true }), c = d.go(1, { queue: true });
  held.exit1.finish(); await a; await b; await c;
  assert.equal(d.current, 1);
});
test("skip finishes every remaining step", async () => {
  const { d } = setup({ hold: ["exit1", "travel", "enter2"] });
  const f = d.go(1); await tick(); d.skip(); await f;
  const a = d.go(2); await tick(); d.skip();
  assert.equal(await a, true);
  assert.equal(d.state, "ready");
});
test("a failed load keeps the present scene and can be tried again", async () => {
  const { d, log, errors } = setup({ fail: { 2: 1 } });
  await d.go(1);
  assert.equal(await d.go(2), false);
  assert.equal(d.current, 1);
  assert.equal(d.state, "ready");
  assert.ok(!log.includes("exit1"));
  assert.equal(errors.length, 1);
  await errors[0].retry();
  assert.equal(d.current, 2);
});
test("a scene that breaks while being built is cleaned away", async () => {
  const log = [], errors = [];
  const ok = { load: async () => ({ createScene: () => ({ enter() {}, exit: () => log.push("exit1") && null, destroy: () => log.push("destroy1") }) }) };
  const bad = { load: async () => ({ createScene() { throw new Error("bug"); } }) };
  const d = createDirector({ scenes: [ok, bad], mount: (k) => ({ remove: () => log.push("remove" + k) }), transition: () => null, onError: (e) => errors.push(e) });
  await d.go(1);
  assert.equal(await d.go(2), false);
  assert.deepEqual(log, ["remove2"]);
  assert.equal(d.current, 1); assert.equal(d.state, "ready"); assert.equal(errors.length, 1);
});
test("an entrance that breaks still leaves a usable scene", async () => {
  const errors = [];
  const d = createDirector({ scenes: [{ load: async () => ({ createScene: () => ({ enter() { throw new Error("bug"); }, exit() {}, destroy() {} }) }) }], mount: () => ({ remove() {} }), transition: () => null, onError: (e) => errors.push(e) });
  assert.equal(await d.go(1), true);
  assert.equal(d.state, "ready"); assert.equal(errors.length, 0);
});
test("scenes outside the story, and the present one, are refused", async () => {
  const { d } = setup();
  await d.go(1);
  for (const k of [0, 9, NaN, undefined, 1.5, 1]) assert.equal(await d.go(k), false);
  assert.equal(d.state, "ready");
});
