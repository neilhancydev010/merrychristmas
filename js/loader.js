// Loads pictures completely before a scene appears, so nothing pops in.
const ready = new Map();

function once(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const timer = setTimeout(() => { img.src = ""; reject(new Error(`Too slow: ${url}`)); }, 25000);
    img.onload = () => { clearTimeout(timer); img.decode().catch(() => {}).then(() => resolve(img)); };
    img.onerror = () => { clearTimeout(timer); reject(new Error(`Could not load ${url}`)); };
    img.src = url;
  });
}
export function image(url) {
  if (!ready.has(url)) {
    const p = once(url).catch(() => once(url)); // one quiet second try
    p.catch(() => ready.delete(url));
    ready.set(url, p);
  }
  return ready.get(url);
}
export const loadAll = (urls) => Promise.all(urls.map(image));
