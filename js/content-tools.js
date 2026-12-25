const walk = (v, f, path = "") =>
  Array.isArray(v) ? v.map((x, i) => walk(x, f, `${path}[${i}]`))
  : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x, f, path ? `${path}.${k}` : k)]))
  : f(v, path);

// Fills {name} and {nickname} wherever they appear.
export const personalise = (content) =>
  walk(content, (v) => (typeof v === "string" ? v.replace(/\{(\w+)\}/g, (all, key) => content.recipient?.[key] ?? all) : v));

// Lists what is still empty, and any [[placeholder]] that must never be published.
export function audit(content) {
  const empty = [], placeholders = [];
  const look = (v, path) => {
    if (v === "" || (Array.isArray(v) && !v.length)) empty.push(path);
    else if (Array.isArray(v)) v.forEach((x, i) => look(x, `${path}[${i}]`));
    else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) look(x, path ? `${path}.${k}` : k);
    else if (typeof v === "string" && v.includes("[[")) placeholders.push(path);
  };
  look(content, "");
  return { empty, placeholders };
}
