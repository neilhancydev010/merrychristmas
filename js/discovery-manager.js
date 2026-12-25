// What she has found and changed during this visit: stars, gifts, lit houses, places.
const KEY = "somewhere.discoveries";

export function createDiscoveries(storage) {
  let found = read();
  const listeners = new Set();

  function read() {
    try {
      const saved = JSON.parse(storage.getItem(KEY));
      if (!saved || typeof saved !== "object" || Array.isArray(saved)) return {};
      return Object.fromEntries(Object.entries(saved).filter(([, ids]) => Array.isArray(ids)));
    } catch { return {}; }
  }
  // Storage can be blocked, for example in private browsing. The visit goes on without it.
  const save = () => { try { storage.setItem(KEY, JSON.stringify(found)); } catch {} };
  const has = (kind, id) => found[kind]?.includes(id) ?? false;

  return {
    has,
    count: (kind) => found[kind]?.length ?? 0,
    find(kind, id) {
      if (has(kind, id)) return false;
      (found[kind] ??= []).push(id);
      save();
      listeners.forEach((f) => f(kind, id));
      return true;
    },
    clear() { found = {}; try { storage.removeItem(KEY); } catch {} },
    onFind(f) { listeners.add(f); return () => listeners.delete(f); },
  };
}
