import express from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { signToken, authRequired } from '../middleware/auth.js';

const router = express.Router();

/* POST /api/auth/register */
router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body || {};
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'username, email, password required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be ≥ 6 chars' });
    }
    if (username.length < 3 || username.length > 24) {
      return res.status(400).json({ error: 'Username must be 3–24 characters' });
    }

    const existing = await User.findOne({ $or: [{ email }, { username }] });
    if (existing) return res.status(409).json({ error: 'Username or email already taken' });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ username, email, passwordHash });
    const token = signToken(user._id);
    res.status(201).json({ token, user: user.toPublic() });
  } catch (e) {
    res.status(500).json({ error: 'Registration failed', detail: e.message });
  }
});

/* POST /api/auth/login */
router.post('/login', async (req, res) => {
  try {
    const { emailOrUsername, password } = req.body || {};
    if (!emailOrUsername || !password) return res.status(400).json({ error: 'Missing credentials' });

    const user = await User.findOne({
      $or: [{ email: emailOrUsername.toLowerCase() }, { username: emailOrUsername }],
    });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

    const token = signToken(user._id);
    res.json({ token, user: user.toPublic() });
  } catch (e) {
    res.status(500).json({ error: 'Login failed', detail: e.message });
  }
});

/* GET /api/auth/me */
router.get('/me', authRequired, async (req, res) => {
  res.json({ user: req.user.toPublic() });
});

/* PATCH /api/auth/profile — edit profile */
router.patch('/profile', authRequired, async (req, res) => {
  try {
    const { username, bio, favoriteLanguage, country, avatar } = req.body || {};
    const updates = {};

    if (username !== undefined) {
      const trimmed = username.trim();
      if (trimmed.length < 3 || trimmed.length > 24) {
        return res.status(400).json({ error: 'Username must be 3–24 characters' });
      }
      if (!/^[a-zA-Z0-9._-]+$/.test(trimmed)) {
        return res.status(400).json({ error: 'Username may only contain letters, numbers, dots, underscores, hyphens' });
      }
      // Check uniqueness (excluding current user)
      const conflict = await User.findOne({ username: trimmed, _id: { $ne: req.user._id } });
      if (conflict) return res.status(409).json({ error: 'Username already taken' });
      updates.username = trimmed;
    }

    if (bio !== undefined) {
      if (bio.length > 200) return res.status(400).json({ error: 'Bio max 200 characters' });
      updates.bio = bio.trim();
    }

    if (favoriteLanguage !== undefined) {
      const allowed = ['JavaScript', 'Python', 'C++', 'Java', 'TypeScript', 'Go', 'Rust'];
      if (!allowed.includes(favoriteLanguage)) {
        return res.status(400).json({ error: 'Invalid language' });
      }
      updates.favoriteLanguage = favoriteLanguage;
    }

    if (country !== undefined) {
      if (country.length > 4) return res.status(400).json({ error: 'Invalid country code' });
      updates.country = country.trim().toUpperCase();
    }

    if (avatar !== undefined) {
      // Avatar is a URL or base64 string; limit size
      if (typeof avatar === 'string' && avatar.length > 500000) {
        return res.status(400).json({ error: 'Avatar too large' });
      }
      updates.avatar = avatar;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No valid fields to update' });
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
    res.json({ user: user.toPublic() });
  } catch (e) {
    if (e.code === 11000) return res.status(409).json({ error: 'Username already taken' });
    res.status(500).json({ error: 'Profile update failed', detail: e.message });
  }
});

/* PATCH /api/auth/password — change password */
router.patch('/password', authRequired, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'currentPassword and newPassword required' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be ≥ 6 chars' });
    }
    const ok = await bcrypt.compare(currentPassword, req.user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Current password incorrect' });
    const passwordHash = await bcrypt.hash(newPassword, 10);
    await User.findByIdAndUpdate(req.user._id, { passwordHash });
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: 'Password change failed', detail: e.message });
  }
});

export default router;
