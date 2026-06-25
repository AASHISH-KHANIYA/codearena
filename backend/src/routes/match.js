import express from 'express';
import Match from '../models/Match.js';
import { authRequired } from '../middleware/auth.js';

const router = express.Router();

/* GET /api/matches/me — recent matches for authed user */
router.get('/me', authRequired, async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit || '20', 10), 100);
    const matches = await Match.find({ 'players.userId': req.user._id })
      .sort({ createdAt: -1 })
      .limit(limit);

    // Format for frontend consumption
    const formatted = matches.map((m) => {
      const me = m.players.find((p) => p.userId.toString() === req.user._id.toString());
      const opp = m.players.find((p) => p.userId.toString() !== req.user._id.toString());
      const isWin = m.winner && m.winner.toString() === req.user._id.toString();
      const durationMin = Math.floor(m.durationSec / 60);
      const durationSec = m.durationSec % 60;

      return {
        id: m._id,
        result: m.mode === 'solo' ? (me?.passed === me?.total && me?.total > 0 ? 'ACCEPTED' : 'WRONG ANSWER') : (isWin ? 'WIN' : 'LOSS'),
        opponent: opp ? { username: opp.username } : null,
        problem: m.problemTitle,
        score: me?.score || 0,
        duration: `${durationMin}:${String(durationSec).padStart(2, '0')}`,
        delta: me?.ratingDelta || 0,
        mode: m.mode,
        category: m.category,
        difficulty: m.difficulty,
        createdAt: m.createdAt,
      };
    });

    res.json({ matches: formatted });
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch matches', detail: e.message });
  }
});

export default router;
