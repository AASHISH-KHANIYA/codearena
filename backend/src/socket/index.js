import { verifyToken } from '../middleware/auth.js';
import User from '../models/User.js';
import { registerMatchmaking } from './matchmaking.js';
import { registerDuel } from './duel.js';
import { registerRooms } from './rooms.js';
import { leaveAll, queueStats } from '../services/matchmaker.js';

export function setupSocket(io) {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Auth required'));
      const { uid } = verifyToken(token);
      const user = await User.findById(uid);
      if (!user) return next(new Error('Invalid user'));
      socket.user = { id: user._id.toString(), username: user.username, rating: user.rating };
      next();
    } catch (e) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`◆ socket connected: ${socket.user.username} (${socket.id})`);

    registerMatchmaking(io, socket);
    registerRooms(io, socket);
    registerDuel(io, socket);

    // Server stats
    socket.on('server:get-stats', () => {
      const online  = io.engine.clientsCount;
      const stats   = queueStats();
      const inQueue = Object.values(stats).reduce((s, n) => s + n, 0);
      socket.emit('server:stats', { online, inQueue });
    });

    socket.on('disconnect', () => {
      leaveAll(socket.user.id);
      console.log(`◇ socket disconnected: ${socket.user.username}`);
    });
  });
}
