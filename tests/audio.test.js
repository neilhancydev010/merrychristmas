import test from "node:test";
import assert from "node:assert/strict";
import { createAudio } from "../js/audio-manager.js";

function setup(tracks, { broken = [] } = {}) {
  const made = [];
  const make = (src) => { const a = { src, volume: 1, paused: true, async play() { if (broken.includes(src)) throw new Error("404"); a.paused = false; }, pause() { a.paused = true; } }; made.push(a); return a; };
  const fade = (el, volume, done) => { el.volume = volume; done?.(); };
  return { audio: createAudio({ tracks, make, fade }), made };
}
const playing = (made) => made.filter((a) => !a.paused).map((a) => a.src);

test("nothing is created or played before she turns sound on", async () => {
  const { audio, made } = setup({ forest: "f.mp3" });
  await audio.profile("forest");
  assert.equal(made.length, 0);
});
test("one profile plays at a time, and off means silent", async () => {
  const { audio, made } = setup({ forest: "f.mp3", village: "v.mp3" });
  await audio.profile("forest"); await audio.toggle();
  assert.deepEqual(playing(made), ["f.mp3"]);
  await audio.profile("village");
  assert.deepEqual(playing(made), ["v.mp3"]);
  await audio.toggle();
  assert.deepEqual(playing(made), []);
  assert.equal(audio.on, false);
});
test("a missing file is silence, not an error", async () => {
  const { audio, made } = setup({ forest: "gone.mp3", village: "v.mp3" }, { broken: ["gone.mp3"] });
  await audio.profile("forest"); await audio.toggle();
  assert.deepEqual(playing(made), []);
  await audio.profile("village");
  assert.deepEqual(playing(made), ["v.mp3"]);
});
test("a slow start does not play over a later choice", async () => {
  let release; const els = [];
  const make = (src) => { const a = { src, paused: true, volume: 1, play: () => (src === "slow" ? new Promise((r) => (release = () => { a.paused = false; r(); })) : ((a.paused = false), Promise.resolve())), pause() { a.paused = true; } }; els.push(a); return a; };
  const audio = createAudio({ tracks: { a: "slow", b: "fast" }, make, fade: (e, v, d) => d?.() });
  audio.profile("a"); const t = audio.toggle();
  await audio.profile("b"); release(); await t;
  assert.deepEqual(playing(els), ["fast"]);
});
test("hiding the page pauses, returning resumes", async () => {
  const { audio, made } = setup({ forest: "f.mp3" });
  await audio.profile("forest"); await audio.toggle();
  audio.suspend(); assert.deepEqual(playing(made), []);
  await audio.resume(); assert.deepEqual(playing(made), ["f.mp3"]);
});
test("without any track the control is not offered", () => {
  assert.equal(setup({ forest: "", village: "" }).audio.available, false);
  assert.equal(setup({ forest: "f.mp3" }).audio.available, true);
});
