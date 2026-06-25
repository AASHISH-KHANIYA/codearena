/**
 * currentDuel.js — holds the active duel context across navigation.
 * Backed by sessionStorage so a page refresh doesn't lose the duel.
 *
 * Set when mm:found / room:joined / solo:started fires on the dashboard,
 * read on mount by the duel page.
 */

const KEY = '__codearena_current_duel';
let mem = null;

function loadFromSession() {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

export function setCurrentDuel(d) {
  mem = d;
  try { sessionStorage.setItem(KEY, JSON.stringify(d)); } catch {}
}

export function getCurrentDuel() {
  if (mem) return mem;
  mem = loadFromSession();
  return mem;
}

export function clearCurrentDuel() {
  mem = null;
  try { sessionStorage.removeItem(KEY); } catch {}
}
