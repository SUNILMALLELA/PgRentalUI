// ─────────────────────────────────────────────────────────────────────────────
// savedPgsService.js
// Pure localStorage helpers — NO backend / API calls needed.
// Import these functions in both ViewPg.jsx and SavedPgs.jsx
// ─────────────────────────────────────────────────────────────────────────────

const IDS_KEY  = "pgrentals_saved_ids";   // stores array of saved pg ids
const DATA_KEY = "pgrentals_saved_data";  // stores full pg objects keyed by id

// ── read ──────────────────────────────────────────────────────────────────────

/** Returns array of saved pg ids (numbers) */
export const getSavedIds = () => {
  try { return JSON.parse(localStorage.getItem(IDS_KEY)) || []; }
  catch { return []; }
};

/** Returns object: { [pgId]: pgObject } */
export const getSavedData = () => {
  try { return JSON.parse(localStorage.getItem(DATA_KEY)) || {}; }
  catch { return {}; }
};

/** Returns array of saved pg objects sorted by savedAt desc */
export const getSavedPgs = () => {
  const data = getSavedData();
  return Object.values(data).sort(
    (a, b) => new Date(b.savedAt || 0) - new Date(a.savedAt || 0)
  );
};

/** Returns true if a pg is currently saved */
export const isPgSaved = (pgId) => getSavedIds().includes(Number(pgId));

/** Returns total count of saved pgs */
export const getSavedCount = () => getSavedIds().length;

// ── write ─────────────────────────────────────────────────────────────────────

/**
 * Save a full pg object.
 * Call this when user clicks the bookmark button in ViewPg.
 * Pass the full pg object so SavedPgs page can display all data offline.
 *
 * @param {object} pg - full pg object from API (id, title, location, price, etc.)
 */
export const savePg = (pg) => {
  const id = Number(pg.id);

  // 1. save the id
  const ids = getSavedIds();
  if (!ids.includes(id)) {
    localStorage.setItem(IDS_KEY, JSON.stringify([...ids, id]));
  }

  // 2. save the full pg data snapshot
  const data = getSavedData();
  data[id] = {
    id,
    title:            pg.title            || "",
    location:         pg.location         || "",
    price:            pg.price            || 0,
    description:      pg.description      || "",
    genderPreference: pg.genderPreference || "ANY",
    ownerName:        pg.ownerName        || "",
    amenities:        pg.amenities        || [],
    rules:            pg.rules            || [],
    savedAt:          new Date().toISOString(),
  };
  localStorage.setItem(DATA_KEY, JSON.stringify(data));
};

/**
 * Remove a pg from saved list.
 * @param {number|string} pgId
 */
export const unsavePg = (pgId) => {
  const id = Number(pgId);
  localStorage.setItem(IDS_KEY, JSON.stringify(getSavedIds().filter(x => x !== id)));
  const data = getSavedData();
  delete data[id];
  localStorage.setItem(DATA_KEY, JSON.stringify(data));
};

/** Remove ALL saved pgs */
export const clearAllSaved = () => {
  localStorage.removeItem(IDS_KEY);
  localStorage.removeItem(DATA_KEY);
};
