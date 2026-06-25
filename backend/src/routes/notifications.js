import express from 'express';
import Notification from '../models/Notification.js';
import { authRequired } from '../middleware/auth.js';

const router = express.Router();

/* GET /api/notifications — fetch all notifications for current user */
router.get('/', authRequired, async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);
    const unreadCount = await Notification.countDocuments({ user: req.user._id, read: false });
    res.json({ notifications, unreadCount });
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch notifications', detail: e.message });
  }
});

/* POST /api/notifications/:id/read — mark one as read */
router.post('/:id/read', authRequired, async (req, res) => {
  try {
    const n = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { read: true },
      { new: true }
    );
    if (!n) return res.status(404).json({ error: 'Notification not found' });
    res.json({ notification: n });
  } catch (e) {
    res.status(500).json({ error: 'Failed to mark read', detail: e.message });
  }
});

/* POST /api/notifications/read-all — mark all as read */
router.post('/read-all', authRequired, async (req, res) => {
  try {
    await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: 'Failed to mark all read', detail: e.message });
  }
});

/* DELETE /api/notifications/:id */
router.delete('/:id', authRequired, async (req, res) => {
  try {
    const n = await Notification.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!n) return res.status(404).json({ error: 'Notification not found' });
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: 'Failed to delete notification', detail: e.message });
  }
});

export default router;
