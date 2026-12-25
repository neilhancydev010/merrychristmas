// The only code that changes scenes.
// Order: load, build, exit, transition, destroy the old scene once covered, enter.
export function createDirector({ scenes, mount, transition, onState = () => {}, onError = () => {} }) {
  let current = null; // { index, scene, root }
  let state = "ready", running = null, queued = null, skipping = false, step = null;

  const set = (s) => { state = s; onState(s, current?.index); };

  // Steps are GSAP timelines, or nothing at all. Skipping sends them to their end.
  function play(timeline) {
    if (!timeline) return Promise.resolve();
    step = timeline;
    const done = new Promise((r) => timeline.then(r));
    if (skipping) timeline.progress(1);
    return done.then(() => { if (step === timeline) step = null; });
  }

  async function change(index) {
    const old = current;
    let root, next;
    set("exiting");
    try {
      const module = await scenes[index - 1].load();
      root = mount(index);
      next = module.createScene(root);
    } catch (error) {
      root?.remove();
      set("ready");
      onError({ error, index, retry: () => go(index) });
      return false;
    }
    await play(old?.scene.exit());
    current = { index, scene: next, root };
    await play(transition({ from: old, to: current }));
    old?.scene.destroy();
    old?.root.remove();
    set("entering");
    let entrance = null;
    try { entrance = next.enter(); } catch (error) { console.warn("Entrance skipped:", error); }
    await play(entrance);
    set("ready");
    return true;
  }

  async function go(index, { queue = false } = {}) {
    if (!Number.isInteger(index) || !scenes[index - 1]) return false;
    if (running) {
      if (!queue) return false;
      queued = index; // only the latest request matters
      await running;
      if (queued !== index || running) return false;
      queued = null;
    }
    if (current?.index === index) return false;
    skipping = false;
    running = change(index);
    try { return await running; } finally { running = null; skipping = false; }
  }

  return {
    go,
    skip() { if (!running) return; skipping = true; step?.progress(1); },
    get current() { return current?.index ?? null; },
    get state() { return state; },
  };
}
