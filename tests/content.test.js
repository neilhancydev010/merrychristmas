import test from "node:test";
import assert from "node:assert/strict";
import { personalise, audit } from "../js/content-tools.js";
import content from "../js/content.js";

test("names are filled in at any depth without changing the original", () => {
  const raw = { recipient: { name: "Cosmilu", nickname: "Cosmica" }, a: ["Hi, {name}."], b: { c: "my {nickname}", n: 3 } };
  const out = personalise(raw);
  assert.deepEqual(out.a, ["Hi, Cosmilu."]); assert.equal(out.b.c, "my Cosmica"); assert.equal(out.b.n, 3);
  assert.equal(raw.a[0], "Hi, {name}.");
});
test("the audit lists empty fields and refuses placeholders", () => {
  const r = audit({ a: "", b: ["x", ""], c: { d: "[[MEMORY]]" }, e: "fine", f: [] });
  assert.deepEqual(r.empty, ["a", "b[1]", "f"]); assert.deepEqual(r.placeholders, ["c.d"]);
});
test("the real content has no placeholder and no unfilled name", () => {
  assert.deepEqual(audit(content).placeholders, []);
  assert.doesNotMatch(JSON.stringify(personalise(content)), /\{\w+\}/);
});
test("approved words are present exactly", () => {
  const c = JSON.stringify(personalise(content));
  for (const line of ["Someone left a little something for you.", "And it's waiting for you, Cosmilu.", "Hey, my Cosmilu.", "I'm really glad this year had you in it.", "There is only one Cosmilu. That's a pretty wonderful thing."]) assert.ok(c.includes(line), line);
});
