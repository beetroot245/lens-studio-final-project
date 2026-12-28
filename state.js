const storageKey = "flying-cow.progress.v2";
const fields = ["attempted", "correct", "species", "visited", "demo"];
const empty = () => Object.fromEntries(fields.map((field) => [field, []]));

let progress = empty();
try {
  const stored = JSON.parse(localStorage.getItem(storageKey));
  for (const field of fields) {
    if (Array.isArray(stored?.[field])) {
      progress[field] = [...new Set(stored[field].filter((id) => typeof id === "string"))];
    }
  }
  if (localStorage.getItem("flying-cow.cattle-unlocked") === "true" && !progress.species.includes("D01")) {
    progress.species.push("D01");
  }
} catch {
  // In private or restricted browsers, keep progress until this page closes.
}

export function collected(field, id) {
  return progress[field].includes(id);
}

export function count(field, ids) {
  return ids.filter((id) => collected(field, id)).length;
}

export function record(field, id) {
  if (collected(field, id)) return false;
  // Merge completed work from another tab before saving.
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    for (const name of fields) {
      if (Array.isArray(stored?.[name])) {
        progress[name] = [...new Set([...progress[name], ...stored[name].filter((value) => typeof value === "string")])];
      }
    }
  } catch {
    // Continue using the current page's progress.
  }
  if (collected(field, id)) return false;
  progress[field].push(id);
  try {
    localStorage.setItem(storageKey, JSON.stringify(progress));
  } catch {
    // The current page can still show the new result.
  }
  return true;
}

export function sourceLink(label, url) {
  const link = document.createElement("a");
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = label;
  return link;
}
