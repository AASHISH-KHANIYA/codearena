import { env } from '../config/env.js';

/**
 * Standard Elo update.
 * @param {number} rA  - player A rating
 * @param {number} rB  - player B rating
 * @param {number} sA  - score for A: 1 win, 0.5 draw, 0 loss
 * @param {number} k   - K-factor (default from env)
 * @returns delta to add to player A's rating (B's delta = -delta)
 */
export function eloDelta(rA, rB, sA, k = env.ELO_K_FACTOR) {
  const expected = 1 / (1 + Math.pow(10, (rB - rA) / 400));
  return Math.round(k * (sA - expected));
}
