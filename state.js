const storageKey = "flying-cow.progress.v2";
const legacyCattleKey = "flying-cow.cattle-unlocked";
const fields = ["attempted", "correct", "species", "visited", "demo"];
const empty = () => Object.fromEntries(fields.map((field) => [field, []]));

const progress = empty();
let canPersist = true;
refreshProgress();

export function collected(field, id) {
  return progress[field].includes(id);
}

export function count(field, ids) {
  return ids.filter((id) => collected(field, id)).length;
}

function refreshProgress() {
  if (!canPersist) return;
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    for (const name of fields) {
      if (Array.isArray(stored?.[name])) {
        const saved = stored[name].filter((value) => typeof value === "string");
        // The saved collection may have been reset in another tab.
        progress[name] = [...new Set(name === "species" ? saved : [...progress[name], ...saved])];
      }
    }
    if (localStorage.getItem(legacyCattleKey) === "true" && !progress.species.includes("D01")) {
      progress.species.push("D01");
    }
  } catch {
    // Continue using the current page's progress.
  }
}

function saveProgress() {
  if (!canPersist) return;
  try {
    localStorage.setItem(storageKey, JSON.stringify(progress));
  } catch {
    canPersist = false;
  }
}

export function record(field, id) {
  refreshProgress();
  if (collected(field, id)) return false;
  progress[field].push(id);
  saveProgress();
  return true;
}

export function resetSpecies() {
  refreshProgress();
  progress.species = [];
  saveProgress();
  try {
    localStorage.removeItem(legacyCattleKey);
  } catch {
    // Keep the reset in memory if storage is restricted.
  }
}

export function sourceLink(label, url) {
  const link = document.createElement("a");
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = label;
  return link;
}
