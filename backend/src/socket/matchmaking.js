import { enqueue, leaveAll } from '../services/matchmaker.js';
import Problem from '../models/Problem.js';
import { rankFromRating } from '../models/User.js';
import { startDuel } from './duel.js';

/* Map rank -> difficulty (must match frontend) */
const RANK_DIFFICULTY = {
  Bronze: 'easy',  Silver: 'easy',
  Gold: 'medium',  Platinum: 'medium',
  Diamond: 'hard',
  Master: 'expert', Legend: 'expert',
};

async function pickProblem(category, difficulty) {
  const tries = [
    { category, difficulty },
    { category },
    { difficulty },
    {},
  ];
  for (const q of tries) {
    const count = await Problem.countDocuments(q);
    if (count > 0) {
      const skip = Math.floor(Math.random() * count);
      return Problem.findOne(q).skip(skip);
    }
  }
  return null;
}

export function registerMatchmaking(io, socket) {
  /* mm:join — { category } */
  socket.on('mm:join', async ({ category = 'dsa' } = {}) => {
    const userId = socket.user.id;
    const rating = socket.user.rating;

    const result = enqueue({
      category, userId, socketId: socket.id, rating,
    });

    if (!result.matched) {
      socket.emit('mm:waiting', { category, position: result.position });
      return;
    }

    // Found someone
    const me = { userId, socketId: socket.id, rating };
    const opp = result.opponent;
    const oppSocket = io.sockets.sockets.get(opp.socketId);
    if (!oppSocket) {
      // opponent gone — re-queue
      enqueue({ category, userId, socketId: socket.id, rating });
      socket.emit('mm:waiting', { category, position: 1 });
      return;
    }

    const myRank  = rankFromRating(me.rating);
    const oppRank = rankFromRating(opp.rating);
    const diff    = RANK_DIFFICULTY[myRank] || 'easy';

    const problem = await pickProblem(category, diff);
    if (!problem) {
      socket.emit('mm:error', { message: 'No problems available' });
      oppSocket.emit('mm:error', { message: 'No problems available' });
      return;
    }

    // Create the duel
    const duel = startDuel(io, {
      mode: 'ranked',
      category,
      difficulty: diff,
      problem,
      players: [
        { socketId: socket.id, userId: me.userId,  username: socket.user.username, rating: me.rating  },
        { socketId: opp.socketId, userId: opp.userId, username: oppSocket.user.username, rating: opp.rating },
      ],
    });

    // Both sides get the match-found event with sanitized opponent info
    socket.emit('mm:found', {
      duelId: duel.id,
      opponent: { username: oppSocket.user.username, rating: opp.rating, tier: oppRank },
      problem: stripTests(problem),
      durationSec: duel.durationSec,
      startedAt: duel.startedAt,
    });
    oppSocket.emit('mm:found', {
      duelId: duel.id,
      opponent: { username: socket.user.username, rating: me.rating, tier: myRank },
      problem: stripTests(problem),
      durationSec: duel.durationSec,
      startedAt: duel.startedAt,
    });
  });

  socket.on('mm:cancel', () => {
    leaveAll(socket.user.id);
    socket.emit('mm:cancelled');
  });
}

function stripTests(problem) {
  const o = problem.toObject ? problem.toObject() : { ...problem };
  delete o.testCases;
  return o;
}
