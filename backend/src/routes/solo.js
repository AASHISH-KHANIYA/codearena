import express from 'express';
import SoloRun from '../models/SoloRun.js';
import { authRequired } from '../middleware/auth.js';

const router = express.Router();

/* GET /api/solo — recent runs for the authed user */
router.get('/', authRequired, async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit || '50', 10), 200);
  const runs = await SoloRun.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .limit(limit);
  res.json({ runs });
});

/* GET /api/solo/stats */
router.get('/stats', authRequired, async (req, res) => {
  const userId = req.user._id;
  const all = await SoloRun.find({ user: userId });
  if (!all.length) {
    return res.json({ total: 0, accepted: 0, avgScore: 0, byCategory: {}, best: null });
  }
  const accepted = all.filter((r) => r.verdict === 'ACCEPTED').length;
  const avgScore = Math.round(all.reduce((s, r) => s + r.score, 0) / all.length);
  const byCategory = all.reduce((a, r) => {
    a[r.category] = (a[r.category] || 0) + 1;
    return a;
  }, {});
  const best = all.reduce((b, r) => (!b || r.score > b.score ? r : b), null);
  res.json({ total: all.length, accepted, avgScore, byCategory, best });
});

/* POST /api/solo — server creates the SoloRun
   (Submissions for solo mode are made through the duel-style submit flow,
   but a manual save endpoint is useful for offline/local sync.) */
router.post('/', authRequired, async (req, res) => {
  try {
    const run = await SoloRun.create({ ...req.body, user: req.user._id });
    res.status(201).json({ run });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

export default router;
