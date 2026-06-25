/**
 * duel.js — runtime state for active duels (in-memory).
 * For a multi-process deploy, move this to Redis with the same shape.
 */

import { executeAgainstProblem } from '../services/codeExecutor.js';
import { eloDelta } from '../services/elo.js';
import { env } from '../config/env.js';
import Match from '../models/Match.js';
import User from '../models/User.js';
import SoloRun from '../models/SoloRun.js';
import Problem from '../models/Problem.js';
import Notification from '../models/Notification.js';
import { awardCredits } from '../services/credits.js';

/* duelId -> state */
const duels = new Map();

function newId() { return 'd_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

/**
 * Create and start a duel. Players are joined to a private socket room.
 */
export function startDuel(io, { mode, category, difficulty, problem, players, roomCode = null }) {
  const id = newId();
  const state = {
    id, mode, category, difficulty,
    problemId: problem._id, problemSlug: problem.slug, problemTitle: problem.title,
    roomCode,
    players: players.map((p) => ({
      ...p,
      score: 0, passed: 0, total: 0, surrendered: false, submitted: false,
    })),
    startedAt: Date.now(),
    durationSec: env.DUEL_DURATION_SEC,
    ended: false,
  };
  duels.set(id, state);

  for (const p of players) {
    const s = io.sockets.sockets.get(p.socketId);
    if (s) {
      s.join(`duel:${id}`);
      s.duelId = id;
    }
  }

  // Server-authoritative timer: end the duel when time runs out
  state.timer = setTimeout(() => endDuel(io, id, { reason: 'time' }), state.durationSec * 1000);

  io.to(`duel:${id}`).emit('duel:started', {
    duelId: id, durationSec: state.durationSec,
  });
  return state;
}

export function registerDuel(io, socket) {
  /* Live typing indicator (no payload trust — just length) */
  socket.on('duel:typing', ({ length = 0 }) => {
    const id = socket.duelId;
    if (!id) return;
    socket.to(`duel:${id}`).emit('duel:opponent-typing', { length });
  });

  /* Run code against test cases (does NOT end the duel) */
  socket.on('duel:run', async ({ language, code }) => {
    const id = socket.duelId;
    if (!id) return socket.emit('duel:error', { message: 'Not in a duel' });
    const state = duels.get(id);
    if (!state || state.ended) return;

    const problem = await Problem.findById(state.problemId);
    const out = await executeAgainstProblem({ language, source: code, problem });
    socket.emit('duel:run-result', out);

    // Tell opponent we ran (no score reveal)
    socket.to(`duel:${id}`).emit('duel:opponent-ran', { passed: out.passed, total: out.total });
  });

  /* Final submit — locks in score for that player */
  socket.on('duel:submit', async ({ language, code }) => {
    const id = socket.duelId;
    if (!id) return socket.emit('duel:error', { message: 'Not in a duel' });
    const state = duels.get(id);
    if (!state || state.ended) return;

    const me = state.players.find((p) => p.socketId === socket.id);
    if (!me || me.submitted) return;

    const problem = await Problem.findById(state.problemId);
    const out = await executeAgainstProblem({ language, source: code, problem });

    me.passed = out.passed;
    me.total  = out.total;
    me.score  = Math.round((out.passed / Math.max(1, out.total)) * 1000);
    me.language = language;
    me.submitted = true;

    socket.emit('duel:submit-ack', {
      verdict: me.passed === me.total && !out.compileError ? 'ACCEPTED' : 'WRONG ANSWER',
      score: me.score, passed: me.passed, total: me.total,
      run: out,
    });
    socket.to(`duel:${id}`).emit('duel:opponent-submitted', { passed: me.passed, total: me.total });

    // For solo, end immediately
    if (state.mode === 'solo' || state.players.length === 1) {
      return endDuel(io, id, { reason: 'submit' });
    }

    // For duels, end when both submitted
    if (state.players.every((p) => p.submitted || p.surrendered)) {
      return endDuel(io, id, { reason: 'submit' });
    }
  });

  /* Surrender */
  socket.on('duel:surrender', async () => {
    const id = socket.duelId;
    if (!id) return;
    const state = duels.get(id);
    if (!state || state.ended) return;
    const me = state.players.find((p) => p.socketId === socket.id);
    if (me) me.surrendered = true;
    endDuel(io, id, { reason: 'surrender', surrenderedBy: me?.userId });
  });

  /* Disconnect inside a duel = forfeit */
  socket.on('disconnect', () => {
    const id = socket.duelId;
    if (!id) return;
    const state = duels.get(id);
    if (!state || state.ended) return;
    const me = state.players.find((p) => p.socketId === socket.id);
    if (me) me.surrendered = true;
    if (state.players.length > 1) endDuel(io, id, { reason: 'disconnect', surrenderedBy: me?.userId });
  });
}

/* ─────────────────────────────
   End a duel: compute winner,
   apply ELO, award credits,
   save Match doc, send notifications.
   ───────────────────────────── */
async function endDuel(io, id, { reason = 'time', surrenderedBy = null } = {}) {
  const state = duels.get(id);
  if (!state || state.ended) return;
  state.ended = true;
  if (state.timer) clearTimeout(state.timer);

  const durationSec = Math.round((Date.now() - state.startedAt) / 1000);

  // Solo path — save SoloRun + award credits if accepted
  if (state.mode === 'solo') {
    const me = state.players[0];
    const verdict = me.passed === me.total && me.total > 0 ? 'ACCEPTED' : 'WRONG ANSWER';
    if (me.userId) {
      await SoloRun.create({
        user: me.userId,
        problemSlug: state.problemSlug,
        problemTitle: state.problemTitle,
        category: state.category,
        difficulty: state.difficulty,
        score: me.score, passed: me.passed, total: me.total,
        verdict, language: me.language || 'javascript', durationSec,
      });

      if (verdict === 'ACCEPTED') {
        const creditReward = { easy: 50, medium: 100, hard: 200, expert: 350 }[state.difficulty] || 50;
        try {
          await awardCredits(me.userId, creditReward, `Solo solve: ${state.problemTitle}`);
          await Notification.create({
            user: me.userId,
            title: 'Solo Challenge Complete!',
            message: `You solved "${state.problemTitle}" and earned ${creditReward} credits.`,
            type: 'success',
          });
        } catch (err) {
          console.error('Credit award failed:', err.message);
        }
      }
    }

    io.to(`duel:${id}`).emit('duel:ended', {
      reason, mode: 'solo', verdict,
      you: { score: me.score, passed: me.passed, total: me.total },
      durationSec,
    });
    duels.delete(id);
    return;
  }

  // Ranked / room — figure out winner
  const [a, b] = state.players;
  let winner = null;
  if (a.surrendered && !b.surrendered) winner = b;
  else if (b.surrendered && !a.surrendered) winner = a;
  else if (a.score > b.score) winner = a;
  else if (b.score > a.score) winner = b;

  // ELO updates (only for ranked)
  let aDelta = 0, bDelta = 0;
  if (state.mode === 'ranked') {
    const sA = winner == null ? 0.5 : (winner.userId === a.userId ? 1 : 0);
    aDelta = eloDelta(a.rating, b.rating, sA);
    bDelta = -aDelta;

    await User.findByIdAndUpdate(a.userId, {
      $inc: { rating: aDelta, wins: sA === 1 ? 1 : 0, losses: sA === 0 ? 1 : 0 },
    });
    await User.findByIdAndUpdate(b.userId, {
      $inc: { rating: bDelta, wins: sA === 0 ? 1 : 0, losses: sA === 1 ? 1 : 0 },
    });

    // Award credits for ranked match
    try {
      if (winner) {
        await awardCredits(winner.userId, 150, `Ranked win vs ${winner === a ? b.username : a.username}`);
        const loser = winner === a ? b : a;
        await awardCredits(loser.userId, 25, `Ranked participation vs ${winner.username}`);

        await Notification.create({
          user: winner.userId,
          title: 'Ranked Victory!',
          message: `You defeated ${winner === a ? b.username : a.username} and earned 150 credits. +${Math.abs(winner === a ? aDelta : bDelta)} ELO`,
          type: 'success',
        });
        await Notification.create({
          user: loser.userId,
          title: 'Match Ended',
          message: `You lost against ${winner.username}. +25 credits for participating. ${winner === a ? bDelta : aDelta} ELO`,
          type: 'info',
        });
      } else {
        // Draw
        for (const p of [a, b]) {
          await awardCredits(p.userId, 50, `Ranked draw vs ${p === a ? b.username : a.username}`);
        }
      }
    } catch (err) {
      console.error('Post-match credits/notifications failed:', err.message);
    }
  } else {
    // Room match — award small participation credits
    try {
      for (const p of [a, b]) {
        await awardCredits(p.userId, 30, `Room match participation`);
      }
    } catch (err) {
      console.error('Room credits failed:', err.message);
    }
  }

  // Save Match doc
  await Match.create({
    mode: state.mode,
    roomCode: state.roomCode,
    category: state.category,
    difficulty: state.difficulty,
    problem: state.problemId,
    problemSlug: state.problemSlug,
    problemTitle: state.problemTitle,
    durationSec,
    winner: winner?.userId || null,
    players: [
      buildPlayerResult(a, aDelta),
      buildPlayerResult(b, bDelta),
    ],
  });

  // Emit per-player end event
  for (const p of state.players) {
    const opp = p === a ? b : a;
    const delta = p === a ? aDelta : bDelta;
    const sock = io.sockets.sockets.get(p.socketId);
    if (!sock) continue;
    sock.emit('duel:ended', {
      reason,
      mode: state.mode,
      verdict: p.passed === p.total && p.total > 0 ? 'ACCEPTED' : 'WRONG ANSWER',
      youWin: winner?.userId === p.userId,
      draw:  winner == null,
      you:        { score: p.score,   passed: p.passed,   total: p.total,   ratingDelta: delta },
      opponent:   { username: opp.username, score: opp.score, passed: opp.passed, total: opp.total },
      durationSec,
    });
  }
  duels.delete(id);
}

function buildPlayerResult(p, delta) {
  return {
    userId:       p.userId,
    username:     p.username,
    score:        p.score,
    passed:       p.passed,
    total:        p.total,
    language:     p.language || 'javascript',
    ratingBefore: p.rating,
    ratingAfter:  p.rating + delta,
    ratingDelta:  delta,
    surrendered:  p.surrendered,
  };
}
