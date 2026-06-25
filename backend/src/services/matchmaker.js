/**
 * matchmaker.js
 * -------------
 * Simple in-memory FIFO queue per category. Good enough for hackathon.
 * Swap to Redis-backed queue later if you scale beyond one server process.
 */

const queues = new Map(); // category -> [{ userId, socketId, rating, joinedAt }]

export function enqueue({ category, userId, socketId, rating }) {
  if (!queues.has(category)) queues.set(category, []);
  const q = queues.get(category);

  // Look for an opponent (any user who isn't us)
  const idx = q.findIndex((p) => p.userId.toString() !== userId.toString());
  if (idx >= 0) {
    const opp = q.splice(idx, 1)[0];
    return { matched: true, opponent: opp };
  }

  q.push({ category, userId, socketId, rating, joinedAt: Date.now() });
  return { matched: false, position: q.length };
}

export function leave({ category, userId }) {
  const q = queues.get(category);
  if (!q) return;
  const idx = q.findIndex((p) => p.userId.toString() === userId.toString());
  if (idx >= 0) q.splice(idx, 1);
}

export function leaveAll(userId) {
  for (const cat of queues.keys()) leave({ category: cat, userId });
}

export function queueStats() {
  const out = {};
  for (const [cat, q] of queues) out[cat] = q.length;
  return out;
}
