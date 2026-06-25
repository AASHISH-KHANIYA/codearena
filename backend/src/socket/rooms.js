/**
 * rooms.js — Multi-player lobby rooms
 *
 * Flow:
 *   1. Host calls room:create { category, difficulty }
 *      → Server creates lobby, returns room code
 *   2. Any player calls room:join { code }
 *      → Server adds them to lobby, broadcasts room:lobby_update to all
 *   3. Host calls room:start
 *      → Server picks problem, starts duel for all lobby members
 *   4. Any non-host can room:leave before start
 *
 * Rooms expire after 15 min of inactivity or when duel starts.
 */

import Problem from '../models/Problem.js';
import { startDuel } from './duel.js';

/**
 * Lobby structure:
 * {
 *   code: string,
 *   hostSocketId: string,
 *   hostUserId: string,
 *   category: string,
 *   difficulty: string,
 *   players: [{ socketId, userId, username, rating }],
 *   createdAt: number,
 *   timer: NodeJS.Timeout,
 * }
 */
const lobbies = new Map(); // code -> lobby

function genCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s.slice(0, 3) + '-' + s.slice(3);
}

async function pickProblem(category, difficulty) {
  const q = {};
  if (category)   q.category   = category;
  if (difficulty) q.difficulty = difficulty;
  const count = await Problem.countDocuments(q);
  if (!count) {
    // Fallback: any problem in category
    const fallback = await Problem.countDocuments({ category });
    if (!fallback) return null;
    return Problem.findOne({ category }).skip(Math.floor(Math.random() * fallback));
  }
  return Problem.findOne(q).skip(Math.floor(Math.random() * count));
}

function broadcastLobby(io, lobby) {
  const payload = {
    code:       lobby.code,
    category:   lobby.category,
    difficulty: lobby.difficulty,
    hostUserId: lobby.hostUserId,
    players: lobby.players.map(p => ({
      userId:   p.userId,
      username: p.username,
      rating:   p.rating,
    })),
  };
  for (const p of lobby.players) {
    const sock = io.sockets.sockets.get(p.socketId);
    if (sock) sock.emit('room:lobby_update', payload);
  }
}

function removeLobby(io, code, reason) {
  const lobby = lobbies.get(code);
  if (!lobby) return;
  clearTimeout(lobby.timer);
  // Notify remaining players
  for (const p of lobby.players) {
    const sock = io.sockets.sockets.get(p.socketId);
    if (sock) sock.emit('room:closed', { code, reason: reason || 'Room closed' });
  }
  lobbies.delete(code);
}

export function registerRooms(io, socket) {

  /* ── room:create ─────────────────────────────── */
  socket.on('room:create', async ({ category = 'dsa', difficulty = 'easy' } = {}) => {
    // Remove any existing lobby this user is hosting
    for (const [code, lobby] of lobbies.entries()) {
      if (lobby.hostUserId === socket.user.id) {
        removeLobby(io, code, 'Host created a new room');
      }
    }

    let code;
    do { code = genCode(); } while (lobbies.has(code));

    const lobby = {
      code,
      hostSocketId: socket.id,
      hostUserId:   socket.user.id,
      category,
      difficulty,
      players: [{
        socketId: socket.id,
        userId:   socket.user.id,
        username: socket.user.username,
        rating:   socket.user.rating,
      }],
      createdAt: Date.now(),
    };

    // Auto-expire after 15 min
    lobby.timer = setTimeout(() => removeLobby(io, code, 'Room expired'), 15 * 60 * 1000);

    lobbies.set(code, lobby);
    socket.emit('room:created', {
      code,
      category,
      difficulty,
      hostUserId: lobby.hostUserId,
      players: lobby.players.map(p => ({ userId: p.userId, username: p.username, rating: p.rating })),
    });
  });

  /* ── room:join ───────────────────────────────── */
  socket.on('room:join', async ({ code }) => {
    if (!code) return socket.emit('room:error', { message: 'Missing code' });

    const lobby = lobbies.get(code.trim().toUpperCase());
    if (!lobby) return socket.emit('room:error', { message: 'Room not found. Check the code.' });

    // Already in room?
    if (lobby.players.find(p => p.userId === socket.user.id)) {
      return socket.emit('room:error', { message: 'You are already in this room' });
    }

    // Max 10 players
    if (lobby.players.length >= 10) {
      return socket.emit('room:error', { message: 'Room is full (max 10 players)' });
    }

    lobby.players.push({
      socketId: socket.id,
      userId:   socket.user.id,
      username: socket.user.username,
      rating:   socket.user.rating,
    });

    // Send the new player the full lobby state
    socket.emit('room:joined_lobby', {
      code:       lobby.code,
      category:   lobby.category,
      difficulty: lobby.difficulty,
      hostUserId: lobby.hostUserId,
      players: lobby.players.map(p => ({ userId: p.userId, username: p.username, rating: p.rating })),
    });

    // Broadcast updated player list to all
    broadcastLobby(io, lobby);
  });

  /* ── room:leave ──────────────────────────────── */
  socket.on('room:leave', ({ code }) => {
    if (!code) return;
    const lobby = lobbies.get(code);
    if (!lobby) return;

    // If host leaves, close room
    if (lobby.hostUserId === socket.user.id) {
      removeLobby(io, code, 'Host left the room');
      return;
    }

    // Remove player
    lobby.players = lobby.players.filter(p => p.userId !== socket.user.id);
    socket.emit('room:left', { code });
    broadcastLobby(io, lobby);
  });

  /* ── room:start ──────────────────────────────── */
  socket.on('room:start', async ({ code }) => {
    if (!code) return socket.emit('room:error', { message: 'Missing code' });

    const lobby = lobbies.get(code);
    if (!lobby) return socket.emit('room:error', { message: 'Room not found' });

    if (lobby.hostUserId !== socket.user.id) {
      return socket.emit('room:error', { message: 'Only the host can start the game' });
    }

    if (lobby.players.length < 2) {
      return socket.emit('room:error', { message: 'Need at least 2 players to start' });
    }

    const problem = await pickProblem(lobby.category, lobby.difficulty);
    if (!problem) return socket.emit('room:error', { message: 'No problems available for this category/difficulty' });

    // Clear expiry timer
    clearTimeout(lobby.timer);

    // Verify all player sockets are still connected
    const activePlayers = lobby.players.filter(p => io.sockets.sockets.get(p.socketId));
    if (activePlayers.length < 2) {
      return socket.emit('room:error', { message: 'Some players disconnected. Ask them to rejoin.' });
    }

    // For rooms with more than 2 players, we still use the duel engine (1v1 ranked);
    // For fairness, we pick the first 2 and notify the rest as observers.
    // TODO: full multi-player tournament mode
    const duel = startDuel(io, {
      mode: 'room',
      category: lobby.category,
      difficulty: lobby.difficulty,
      problem,
      roomCode: code,
      players: activePlayers.map(p => ({
        socketId: p.socketId,
        userId:   p.userId,
        username: p.username,
        rating:   p.rating,
      })),
    });

    const stripped = stripTests(problem);

    // Notify all players the duel has started
    for (const p of activePlayers) {
      const sock = io.sockets.sockets.get(p.socketId);
      if (!sock) continue;
      const opponents = activePlayers.filter(op => op.userId !== p.userId).map(op => ({
        username: op.username, rating: op.rating,
      }));
      sock.emit('room:joined', {
        duelId:      duel.id,
        code,
        opponent:    opponents[0] || null,
        opponents,
        problem:     stripped,
        durationSec: duel.durationSec,
        startedAt:   duel.startedAt,
      });
    }

    lobbies.delete(code);
  });

  /* ── handle disconnect: remove from any lobby ── */
  socket.on('disconnect', () => {
    for (const [code, lobby] of lobbies.entries()) {
      const idx = lobby.players.findIndex(p => p.socketId === socket.id);
      if (idx === -1) continue;

      if (lobby.hostUserId === socket.user?.id) {
        // Host disconnected → close room
        removeLobby(io, code, 'Host disconnected');
      } else {
        lobby.players.splice(idx, 1);
        broadcastLobby(io, lobby);
      }
      break;
    }
  });

  /* ── solo:start — single-player practice ─────── */
  socket.on('solo:start', async ({ category = 'dsa', difficulty = 'easy' } = {}) => {
    const problem = await pickProblem(category, difficulty);
    if (!problem) return socket.emit('solo:error', { message: 'No problems available' });

    const duel = startDuel(io, {
      mode: 'solo',
      category, difficulty, problem,
      players: [{
        socketId: socket.id,
        userId:   socket.user.id,
        username: socket.user.username,
        rating:   socket.user.rating,
      }],
    });

    socket.emit('solo:started', {
      duelId:      duel.id,
      problem:     stripTests(problem),
      durationSec: duel.durationSec,
      startedAt:   duel.startedAt,
    });
  });
}

function stripTests(problem) {
  const o = problem.toObject ? problem.toObject() : { ...problem };
  delete o.testCases;
  return o;
}
