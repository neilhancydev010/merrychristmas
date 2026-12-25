// Optional sound. Nothing is created until she turns it on, and a missing file is only silence.
export function createAudio({ tracks, make, fade, volume = 0.5 }) {
  const elements = {}, broken = new Set();
  let on = false, wanted = null, hidden = false, playing = null;

  function stop(name) {
    const el = elements[name];
    if (el) fade(el, 0, () => { if (playing !== name) el.pause(); });
  }
  async function update() {
    const name = on && !hidden && tracks[wanted] && !broken.has(wanted) ? wanted : null;
    if (name === playing) return;
    const previous = playing;
    playing = name;
    if (previous) stop(previous);
    if (!name) return;
    const el = (elements[name] ??= Object.assign(make(tracks[name]), { loop: true, volume: 0 }));
    try { await el.play(); } catch (error) {
      if (error?.name !== "NotAllowedError" && error?.name !== "AbortError") broken.add(name);
      if (playing === name) playing = null;
      return;
    }
    if (playing === name) fade(el, volume); else el.pause(); // she moved on while it was starting
  }
  return {
    get on() { return on; },
    available: Object.values(tracks).some(Boolean),
    profile(name) { wanted = name; return update(); },
    toggle() { on = !on; return update(); },
    suspend() { hidden = true; return update(); },
    resume() { hidden = false; return update(); },
  };
}
