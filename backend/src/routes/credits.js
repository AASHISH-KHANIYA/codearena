import express from 'express';
import CreditTransaction from '../models/CreditTransaction.js';
import User from '../models/User.js';
import { authRequired } from '../middleware/auth.js';

const router = express.Router();

/* GET /api/credits — current credit balance */
router.get('/', authRequired, async (req, res) => {
  res.json({
    credits:     req.user.credits,
    totalEarned: req.user.totalEarned,
    totalSpent:  req.user.totalSpent,
  });
});

/* GET /api/credits/history — transaction history */
router.get('/history', authRequired, async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit || '20', 10), 100);
    const transactions = await CreditTransaction.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(limit);
    res.json({ transactions });
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch credit history', detail: e.message });
  }
});

export default router;
