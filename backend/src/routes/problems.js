import express from 'express';
import Problem from '../models/Problem.js';

const router = express.Router();

/* GET /api/problems  ?category=dsa&difficulty=easy */
router.get('/', async (req, res) => {
  const { category, difficulty } = req.query;
  const q = {};
  if (category) q.category = category;
  if (difficulty) q.difficulty = difficulty;
  // Hide testCases from list endpoint to keep payload small
  const problems = await Problem.find(q).select('-testCases').sort({ difficulty: 1, title: 1 });
  res.json({ problems });
});

/* GET /api/problems/:slug — full problem WITHOUT test cases (security) */
router.get('/:slug', async (req, res) => {
  const p = await Problem.findOne({ slug: req.params.slug }).select('-testCases');
  if (!p) return res.status(404).json({ error: 'Problem not found' });
  res.json({ problem: p });
});

/* GET /api/problems/random ?category=&difficulty= — same payload, no test cases */
router.get('/_/random', async (req, res) => {
  const { category, difficulty } = req.query;
  const q = {};
  if (category) q.category = category;
  if (difficulty) q.difficulty = difficulty;
  const count = await Problem.countDocuments(q);
  if (!count) return res.status(404).json({ error: 'No problems match' });
  const skip = Math.floor(Math.random() * count);
  const p = await Problem.findOne(q).select('-testCases').skip(skip);
  res.json({ problem: p });
});

export default router;
