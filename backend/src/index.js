import express from 'express';
import http from 'http';
import cors from 'cors';
import { Server } from 'socket.io';

import { env } from './config/env.js';
import { connectDB } from './config/db.js';

import authRoutes from './routes/auth.js';
import problemRoutes from './routes/problems.js';
import soloRoutes from './routes/solo.js';
import matchRoutes from './routes/match.js';
import leaderboardRoutes from './routes/leaderboard.js';
import notificationRoutes from './routes/notifications.js';
import creditRoutes from './routes/credits.js';

import { setupSocket } from './socket/index.js';

const app = express();
const server = http.createServer(app);

/* CORS — allow comma-separated origins */
const corsOrigins = env.CORS_ORIGIN.split(',').map((s) => s.trim());
app.use(cors({ origin: corsOrigins, credentials: true }));
app.use(express.json({ limit: '2mb' }));

/* Health */
app.get('/', (req, res) => res.json({
  ok: true, service: 'codearena-api', env: env.NODE_ENV, time: new Date().toISOString(),
}));
app.get('/health', (req, res) => res.json({ ok: true }));

/* REST */
app.use('/api/auth',          authRoutes);
app.use('/api/problems',      problemRoutes);
app.use('/api/solo',          soloRoutes);
app.use('/api/matches',       matchRoutes);
app.use('/api/leaderboard',   leaderboardRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/credits',       creditRoutes);

app.use((err, req, res, _next) => {
  console.error('✗ Unhandled error:', err);
  res.status(500).json({ error: 'Server error', detail: err.message });
});

/* Socket.IO */
const io = new Server(server, {
  cors: { origin: corsOrigins, credentials: true },
});
setupSocket(io);

/* Boot */
await connectDB();
server.listen(env.PORT, () => {
  console.log(`✓ CodeArena API + Socket.IO listening on :${env.PORT}`);
  console.log(`  CORS allowed: ${corsOrigins.join(', ')}`);
});
