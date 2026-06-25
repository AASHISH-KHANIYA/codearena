import express from 'express';
import User from '../models/User.js';

const router = express.Router();

/* GET /api/leaderboard — top players by rating */
router.get('/', async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit || '50', 10), 200);
  const users = await User.find({})
    .select('username rating wins losses country')
    .sort({ rating: -1 })
    .limit(limit);
  const board = users.map((u, i) => ({
    rank:     i + 1,
    username: u.username,
    rating:   u.rating,
    wins:     u.wins,
    losses:   u.losses,
    country:  u.country,
    tier:     u.toJSON().rank,
  }));
  res.json({ leaderboard: board });
});

export default router;
