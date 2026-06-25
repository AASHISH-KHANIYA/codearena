import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  HiBolt, HiCheckCircle, HiArrowRight,
  HiPlus, HiArrowRightOnRectangle, HiAcademicCap,
  HiTrophy,
} from 'react-icons/hi2';
import { FaFire } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import RankBadge from '../ui/RankBadge';
import ProgressBar from '../ui/ProgressBar';
import { matchService } from '../../services/matchService';
import { PLAYSTYLES } from '../../data/mockData';
import './DashboardWidgets.css';

/* ── Rank Card ── */
export function RankCard() {
  const { user } = useAuth();
  const rank   = user?.rank   || 'Bronze';
  const rating = user?.rating || 1000;

  // ELO thresholds per rank
  const thresholds = { Bronze: [0,1000], Silver: [1000,1300], Gold: [1300,1600],
    Platinum: [1600,1900], Diamond: [1900,2200], Master: [2200,2500], Legend: [2500,9999] };
  const [prev, next] = thresholds[rank] || [0, 1000];
  const progressLabel = rank === 'Legend' ? 'Highest rank' : `Progress to next tier`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="card rank-card"
    >
      <div className="rank-card-glow" />
      <div className="rank-card-top">
        <div>
          <span className="eyebrow">Current Rank</span>
          <h2 className="rank-card-tier">{rank}</h2>
          <span className="rank-card-rating mono">{rating} <small>ELO</small></span>
        </div>
        <RankBadge tier={rank} size="lg" showLabel={false} />
      </div>
      {rank !== 'Legend' && (
        <ProgressBar
          value={rating - prev}
          max={next - prev}
          label={progressLabel}
          hint={`${next - rating} ELO to next`}
        />
      )}
      {user?.wins > 0 && (
        <div className="rank-card-streak">
          <FaFire className="rank-card-fire" /> {user.wins} total wins
        </div>
      )}
    </motion.div>
  );
}

/* ── Level Card ── */
export function LevelCard() {
  const { user } = useAuth();
  const level  = user?.level  || 1;
  const xp     = user?.xp     || 0;
  const xpNext = user?.xpNext || 1000;

  return (
    <div className="card level-card">
      <div className="level-card-head">
        <span className="eyebrow">Level</span>
        <span className="level-card-num display gold-text">{level}</span>
      </div>
      <ProgressBar value={xp} max={xpNext} label="XP" hint={`${xp} / ${xpNext}`} />
      <p className="level-card-tip">Win matches and complete challenges to earn XP.</p>
    </div>
  );
}

/* ── Playstyle Card — static tier display, no fake AI detect ── */
export function PlaystyleCard() {
  const { user } = useAuth();
  const rank = user?.rank || 'Bronze';
  return (
    <div className="card playstyle-card">
      <span className="eyebrow">Your Tier</span>
      <div className="playstyle-card-body">
        <div className="playstyle-card-icon"><HiBolt /></div>
        <div>
          <h3>{rank} League</h3>
          <p>Keep dueling to climb the ladder and unlock higher-tier opponents.</p>
        </div>
      </div>
      <div className="playstyle-meters">
        <div><span>Wins</span><div className="meter"><div style={{ width: `${Math.min(100, (user?.wins || 0) * 5)}%` }} /></div></div>
        <div><span>Rating</span><div className="meter"><div style={{ width: `${Math.min(100, ((user?.rating || 1000) / 2500) * 100)}%` }} /></div></div>
      </div>
    </div>
  );
}

/* ── Recent Matches — real API ── */
export function RecentMatches() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    matchService.getMyMatches(4)
      .then((res) => setMatches(res.matches || []))
      .catch(() => setMatches([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="card recent-matches">
      <div className="recent-head">
        <span className="eyebrow">Recent Matches</span>
        <Link to="/history" className="recent-link">
          View all <HiArrowRight />
        </Link>
      </div>
      {loading ? (
        <div className="recent-loading"><span>Loading...</span></div>
      ) : matches.length === 0 ? (
        <div className="recent-empty">
          <HiTrophy />
          <span>No matches played yet</span>
        </div>
      ) : (
        <div className="recent-list">
          {matches.map((m) => {
            const isWin = m.result === 'WIN' || m.result === 'ACCEPTED';
            return (
              <div key={m.id} className="recent-row">
                <span className={`recent-result ${isWin ? 'win' : 'loss'}`}>
                  {isWin ? 'W' : 'L'}
                </span>
                <div className="recent-mid">
                  <strong>{m.opponent ? `vs ${m.opponent.username}` : 'Solo'}</strong>
                  <small>{m.problem}</small>
                </div>
                <span className="recent-meta mono">{m.score}</span>
                {m.mode !== 'solo' && (
                  <span className={`recent-delta ${m.delta >= 0 ? 'pos' : 'neg'}`}>
                    {m.delta >= 0 ? '+' : ''}{m.delta}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ── Quick Actions ── */
export function QuickActions({ onFindMatch, onCreateRoom, onJoinRoom, onSoloPractice }) {
  return (
    <div className="card quick-actions">
      <span className="eyebrow">Play Now</span>

      <button className="qa-hero" onClick={onFindMatch}>
        <div className="qa-hero-icon"><HiBolt /></div>
        <div className="qa-hero-text">
          <strong>Find a Match</strong>
          <span>Ranked 1v1 · ELO at stake</span>
        </div>
        <HiArrowRight className="qa-hero-arrow" />
      </button>

      <div className="qa-split">
        <button className="qa-pill" onClick={onCreateRoom}>
          <HiPlus /><span>Create Room</span>
        </button>
        <button className="qa-pill" onClick={onJoinRoom}>
          <HiArrowRightOnRectangle /><span>Join Room</span>
        </button>
      </div>

      <button className="qa-solo" onClick={onSoloPractice}>
        <div className="qa-solo-icon"><HiAcademicCap /></div>
        <div className="qa-solo-text">
          <strong>Solo Practice</strong>
          <span>No opponent · No ELO · Tracks your history</span>
        </div>
        <HiArrowRight className="qa-solo-arrow" />
      </button>
    </div>
  );
}

/* ── Daily Challenges — removed fake data, show placeholder ── */
export function DailyChallenges() {
  return (
    <div className="card daily-challenges">
      <div className="daily-head">
        <span className="eyebrow">Daily Challenges</span>
        <span className="badge">Coming Soon</span>
      </div>
      <div className="daily-empty">
        <HiCheckCircle />
        <p>Daily challenges are being prepared. Check back soon!</p>
      </div>
    </div>
  );
}
