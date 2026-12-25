import test from "node:test";
import assert from "node:assert/strict";
import { createDiscoveries } from "../js/discovery-manager.js";

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };

test("finding something twice counts once", () => {
  const d = createDiscoveries(memory());
  assert.equal(d.find("stars", "village"), true);
  assert.equal(d.find("stars", "village"), false);
  assert.equal(d.count("stars"), 1);
});
test("discoveries survive a reload within the visit", () => {
  const s = memory();
  createDiscoveries(s).find("lights", "house-1");
  assert.equal(createDiscoveries(s).has("lights", "house-1"), true);
});
test("clear forgets everything, also after a reload", () => {
  const s = memory(), d = createDiscoveries(s);
  d.find("stars", "a"); d.clear();
  assert.equal(d.count("stars"), 0);
  assert.equal(createDiscoveries(s).count("stars"), 0);
});
test("blocked storage does not break the visit", () => {
  const boom = () => { throw new Error("denied"); };
  const d = createDiscoveries({ getItem: boom, setItem: boom, removeItem: boom });
  assert.equal(d.find("stars", "a"), true);
  assert.equal(d.has("stars", "a"), true);
  d.clear();
  assert.equal(d.has("stars", "a"), false);
});
test("damaged saved data is ignored", () => {
  for (const bad of ["{oops", "null", '{"stars":5}', "[]"]) {
    const s = memory(); s.getItem = () => bad;
    const d = createDiscoveries(s);
    assert.equal(d.count("stars"), 0);
    assert.equal(d.find("stars", "a"), true);
  }
});
test("listeners hear new discoveries until they unsubscribe", () => {
  const d = createDiscoveries(memory()), heard = [];
  const off = d.onFind((kind, id) => heard.push(kind + ":" + id));
  d.find("stars", "a"); d.find("stars", "a"); off(); d.find("stars", "b");
  assert.deepEqual(heard, ["stars:a"]);
});
