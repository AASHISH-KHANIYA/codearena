import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiPlay, HiEye, HiXMark, HiClipboardDocument, HiArrowRight,
  HiCheckCircle, HiUsers,
} from 'react-icons/hi2';
import { CATEGORIES, DIFFICULTIES, difficultyForRank } from '../../data/mockData';
import { getSocket } from '../../services/socket';
import './Widgets.css';

/* =========================================================
   ONLINE USERS — real count from socket
   ========================================================= */
export function OnlineUsersWidget() {
  const [online, setOnline]  = useState(null);
  const [inQueue, setInQueue] = useState(null);

  useEffect(() => {
    const s = getSocket();
    if (!s) return;
    const onStats = ({ online: o, inQueue: q }) => {
      setOnline(o);
      setInQueue(q);
    };
    s.on('server:stats', onStats);
    s.emit('server:get-stats');
    return () => s.off('server:stats', onStats);
  }, []);

  return (
    <div className="online-widget">
      <span className="online-dot" />
      <span className="mono">
        {online !== null ? `${online.toLocaleString()} online` : 'Online'}
      </span>
      {inQueue !== null && (
        <>
          <span className="online-divider" />
          <span className="mono">{inQueue} in queue</span>
        </>
      )}
    </div>
  );
}

/* =========================================================
   MODAL SHELL
   ========================================================= */
function Modal({ open, onClose, children, wide = false }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="modal-backdrop"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.94, x: '-50%', y: '-46%' }}
            animate={{ opacity: 1, scale: 1, x: '-50%', y: '-50%' }}
            exit={{ opacity: 0, scale: 0.94, x: '-50%', y: '-46%' }}
            transition={{ duration: 0.22 }}
            className={`modal glass ${wide ? 'modal-wide' : ''}`}
          >
            <button className="modal-close" onClick={onClose} aria-label="close">
              <HiXMark />
            </button>
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/* =========================================================
   MATCH SEARCHING
   ========================================================= */
export function MatchSearchingModal({ open, rank, onCancel }) {
  return (
    <Modal open={open} onClose={onCancel}>
      <div className="search-modal">
        <div className="search-radar">
          <span className="radar-ring r1" />
          <span className="radar-ring r2" />
          <span className="radar-ring r3" />
          <span className="radar-core" />
        </div>
        <span className="eyebrow">Searching for opponent</span>
        <h2 className="search-title display">Locking in...</h2>
        <p>Matching you against a coder near your rating.</p>
        <div className="search-meta">
          <span><strong>Rank</strong> {rank || 'Bronze'}</span>
          <span className="search-divider" />
          <span><strong>Avg wait</strong> ~12s</span>
        </div>
        <button className="btn btn-secondary" onClick={onCancel}>Cancel</button>
      </div>
    </Modal>
  );
}

/* =========================================================
   MATCH FOUND POPUP
   ========================================================= */
export function MatchFoundPopup({ open, opponent, problem, onAccept, onDecline }) {
  return (
    <Modal open={open} onClose={onDecline}>
      <div className="found-modal clean-found">
        <span className="eyebrow">Match Found</span>
        <h2 className="found-title display">Opponent Ready</h2>
        <div className="found-user-card">
          <strong>{opponent || 'Opponent'}</strong>
        </div>
        {problem && (
          <div className="found-problem-card">
            <div className="found-tags">
              <span className="badge badge-gold">{problem.category?.toUpperCase()}</span>
              <span className="badge">{problem.difficulty?.toUpperCase()}</span>
            </div>
            <p className="found-problem-name">{problem.title}</p>
          </div>
        )}
        <div className="modal-actions found-actions">
          <button className="btn btn-secondary" onClick={onDecline}>Decline</button>
          <button className="btn btn-primary" onClick={onAccept}>Accept Duel</button>
        </div>
      </div>
    </Modal>
  );
}

/* =========================================================
   CATEGORY PICKER
   ========================================================= */
export function CategoryPickerModal({ open, title, onClose, onPick, rank, showDifficulty = false }) {
  const [selected, setSelected] = useState('dsa');
  const defaultDiff = difficultyForRank(rank || 'Bronze');
  const [difficulty, setDifficulty] = useState(defaultDiff);

  const DIFF_OPTIONS = ['easy', 'medium', 'hard'];

  return (
    <Modal open={open} onClose={onClose} wide>
      <div className="picker-modal">
        <span className="eyebrow">Choose your domain</span>
        <h2 className="picker-title">{title || 'Pick a category'}</h2>

        <div className="picker-grid">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`picker-card ${selected === c.id ? 'active' : ''}`}
              onClick={() => setSelected(c.id)}
              style={{ '--cat-accent': c.accent }}
            >
              <span className="picker-card-tag">{c.short}</span>
              <strong className="picker-card-label">{c.label}</strong>
              <span className="picker-card-desc">{c.desc}</span>
            </button>
          ))}
        </div>

        {showDifficulty && (
          <div className="difficulty-picker">
            <span className="diff-label">Difficulty</span>
            <div className="diff-options">
              {DIFF_OPTIONS.map((d) => (
                <button
                  key={d}
                  type="button"
                  className={`diff-btn diff-${d} ${difficulty === d ? 'active' : ''}`}
                  onClick={() => setDifficulty(d)}
                >
                  {d.charAt(0).toUpperCase() + d.slice(1)}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={() => onPick(selected, showDifficulty ? difficulty : defaultDiff)}>
            Start <HiArrowRight />
          </button>
        </div>
      </div>
    </Modal>
  );
}

/* =========================================================
   ROOM LOBBY MODAL — multi-player waiting room
   ========================================================= */
export function RoomLobbyModal({ open, lobby, currentUserId, onStart, onClose }) {
  const [copied, setCopied] = useState(false);
  if (!lobby) return null;

  const isHost = String(lobby.hostUserId) === String(currentUserId);
  const canStart = isHost && (lobby.players || []).length >= 2;

  const copy = () => {
    navigator.clipboard?.writeText(lobby.code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };

  return (
    <Modal open={open} onClose={onClose} wide>
      <div className="room-lobby-modal">
        <span className="eyebrow">Friendly Room · {lobby.category?.toUpperCase()} · {lobby.difficulty}</span>
        <h2 className="room-title display">Waiting Room</h2>

        <div className="room-code-box">
          <code className="mono">{lobby.code}</code>
          <button className="btn btn-ghost btn-sm" onClick={copy}>
            <HiClipboardDocument /> {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>

        <p className="room-share-hint">Share this code with friends to invite them</p>

        <div className="lobby-players-section">
          <div className="lobby-players-header">
            <HiUsers />
            <span>{(lobby.players || []).length} / 10 Players</span>
          </div>
          <div className="lobby-players-list">
            {(lobby.players || []).map((p, i) => (
              <div key={p.userId} className={`lobby-player-row ${String(p.userId) === String(currentUserId) ? 'is-you' : ''}`}>
                <div className="lobby-player-avatar">{(p.username || '?')[0].toUpperCase()}</div>
                <div className="lobby-player-info">
                  <span className="lobby-player-name">
                    {p.username}
                    {String(p.userId) === String(currentUserId) && <span className="you-badge">YOU</span>}
                    {String(p.userId) === String(lobby.hostUserId) && <span className="host-badge">HOST</span>}
                  </span>
                  <span className="lobby-player-rating">{p.rating ?? 1200} ELO</span>
                </div>
                <div className="lobby-player-status">
                  <span className="status-dot" />
                  Ready
                </div>
              </div>
            ))}
            {(lobby.players || []).length < 10 && (
              <div className="lobby-empty-slot">
                <span>Waiting for players...</span>
              </div>
            )}
          </div>
        </div>

        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onClose}>
            {isHost ? 'Close Room' : 'Leave'}
          </button>
          {isHost && (
            <button
              className="btn btn-primary"
              disabled={!canStart}
              onClick={onStart}
              title={!canStart ? 'Need at least 2 players' : ''}
            >
              Start Battle <HiPlay />
            </button>
          )}
          {!isHost && (
            <div className="host-waiting-msg">
              Waiting for the host to start...
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}

/* =========================================================
   JOIN ROOM MODAL
   ========================================================= */
export function JoinRoomModal({ open, onClose, onJoin }) {
  const [code, setCode] = useState('');
  const valid = code.trim().length >= 3;

  return (
    <Modal open={open} onClose={onClose}>
      <div className="room-modal">
        <span className="eyebrow">Friendly Room</span>
        <h2 className="room-title display">Join Room</h2>
        <p>Enter the room code your friend shared with you.</p>
        <input
          autoFocus
          className="field-input room-input mono"
          placeholder="XXX-XXX"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          maxLength={10}
        />
        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={!valid} onClick={() => onJoin(code.trim())}>
            Join <HiArrowRight />
          </button>
        </div>
      </div>
    </Modal>
  );
}

/* =========================================================
   POST-MATCH MODAL
   ========================================================= */
export function PostMatchModal({ open, result, onClose, onPrimary, primaryLabel = 'Back to Dashboard' }) {
  if (!result) return null;

  const isSolo   = result.mode === 'solo' || result.mode === 'practice';
  const accepted = result.verdict === 'ACCEPTED';
  const youWin   = result.youWin ?? (isSolo ? accepted : false);

  const title = isSolo
    ? (accepted ? 'Challenge Cleared' : 'Try Again')
    : (youWin ? 'Victory Achieved' : 'Battle Lost');

  const subtitle = isSolo
    ? (accepted ? 'Your solution passed the arena.' : 'Refine your logic and return stronger.')
    : (youWin ? 'You outperformed your opponent.' : 'Your opponent edged ahead this round.');

  return (
    <Modal open={open} onClose={onClose} wide>
      <div className="post-modal premium-post">
        <div className={`post-status-badge ${accepted ? 'good' : 'bad'}`}>
          {accepted ? <HiCheckCircle /> : <HiXMark />}
          <span>{result.verdict}</span>
        </div>

        <h2 className="post-title display">{title}</h2>
        <p className="post-subtitle">{subtitle}</p>

        {isSolo ? (
          <div className="post-score-box solo-box">
            <span className="score-label">FINAL SCORE</span>
            <div className="post-big-score gold-text display">{result.score}</div>
          </div>
        ) : (
          <div className="post-duel-board">
            <div className={`duel-side ${youWin ? 'winner' : ''}`}>
              <span>YOU</span>
              <strong className="display">{result.you?.score ?? result.score ?? 0}</strong>
            </div>
            <div className="duel-vs">VS</div>
            <div className={`duel-side ${!youWin ? 'winner' : ''}`}>
              <span>{result.opponent?.username || 'Opponent'}</span>
              <strong className="display">{result.opponent?.score ?? 0}</strong>
            </div>
          </div>
        )}

        <div className="post-stats-grid">
          <div className="stat-card">
            <span>Tests Passed</span>
            <strong>{result.passed}/{result.total}</strong>
          </div>
          <div className="stat-card">
            <span>Problem</span>
            <strong>{result.problemTitle}</strong>
          </div>
          <div className="stat-card">
            <span>Duration</span>
            <strong>{formatDuration(result.durationSec)}</strong>
          </div>
          <div className="stat-card">
            <span>Language</span>
            <strong>{result.language?.toUpperCase()}</strong>
          </div>
          {!isSolo && result.you?.ratingDelta !== undefined && (
            <div className="stat-card">
              <span>ELO</span>
              <strong className={result.you.ratingDelta >= 0 ? 'pos' : 'neg'}>
                {result.you.ratingDelta >= 0 ? '+' : ''}{result.you.ratingDelta}
              </strong>
            </div>
          )}
        </div>

        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onClose}>Close</button>
          <button className="btn btn-primary" onClick={onPrimary}>{primaryLabel}</button>
        </div>
      </div>
    </Modal>
  );
}

function formatDuration(sec = 0) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}
