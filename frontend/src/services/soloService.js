/**
 * soloService.js
 * --------------
 * Tracks solo-practice runs in localStorage.
 * Replace with a real backend endpoint when available:
 *   POST /solo/runs    → add(entry)
 *   GET  /solo/runs    → getAll()
 *   GET  /solo/stats   → stats()
 */

const KEY = 'codearena_solo_history';
const MAX_ENTRIES = 200;

function read() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

function write(items) {
  try {
    // Keep only the most recent MAX_ENTRIES
    localStorage.setItem(KEY, JSON.stringify(items.slice(-MAX_ENTRIES)));
  } catch {
    /* ignore quota errors */
  }
}

export const soloService = {
  /** Returns all entries, newest first. */
  getAll() {
    return read().slice().reverse();
  },

  /** Append a new run. */
  add(entry) {
    const items = read();
    items.push({
      id: 's_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      ...entry,
    });
    write(items);
  },

  /** Wipe all solo history. */
  clear() {
    localStorage.removeItem(KEY);
  },

  /** Aggregate stats for display on Profile / Dashboard. */
  stats() {
    const all = read();
    if (all.length === 0) {
      return { total: 0, accepted: 0, avgScore: 0, byCategory: {}, best: null };
    }
    const accepted = all.filter((e) => e.verdict === 'ACCEPTED').length;
    const avgScore = Math.round(all.reduce((s, e) => s + (e.score || 0), 0) / all.length);
    const byCategory = all.reduce((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + 1;
      return acc;
    }, {});
    const best = all.reduce((b, e) => (!b || e.score > b.score ? e : b), null);
    return { total: all.length, accepted, avgScore, byCategory, best };
  },
};

export default soloService;
