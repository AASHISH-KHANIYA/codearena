import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { HiClock, HiTrophy, HiXMark } from 'react-icons/hi2';
import DashboardNavbar from '../components/layout/DashboardNavbar';
import PageTransition from '../components/ui/PageTransition';
import Avatar from '../components/ui/Avatar';
import { matchService } from '../services/matchService';
import './History.css';

const FILTERS = [
  { id: 'all',  label: 'All' },
  { id: 'wins', label: 'Wins' },
  { id: 'loss', label: 'Losses' },
  { id: 'solo', label: 'Solo' },
];

export default function History() {
  const [filter, setFilter]   = useState('all');
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    matchService.getMyMatches(50)
      .then((res) => setMatches(res.matches || []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    if (filter === 'wins') return matches.filter((m) => m.result === 'WIN');
    if (filter === 'loss') return matches.filter((m) => m.result === 'LOSS');
    if (filter === 'solo') return matches.filter((m) => m.mode === 'solo');
    return matches;
  }, [filter, matches]);

  const wins      = matches.filter((m) => m.result === 'WIN').length;
  const totalDelta = matches.reduce((sum, m) => sum + (m.delta || 0), 0);

  return (
    <PageTransition>
      <DashboardNavbar />
      <main className="history">
        <div className="container">
          <header className="hist-header">
            <div>
              <span className="eyebrow">Match Archive</span>
              <h1 className="hist-title">
                Your <span className="gold-text">Battle Record</span>
              </h1>
              <p>Every duel, every verdict. The numbers don't lie.</p>
            </div>

            {!loading && !error && (
              <div className="hist-summary">
                <div className="hist-summary-cell">
                  <strong className="mono">{matches.length}</strong>
                  <span>Total</span>
                </div>
                <div className="hist-summary-cell">
                  <strong className="mono" style={{ color: 'var(--success)' }}>{wins}</strong>
                  <span>Wins</span>
                </div>
                <div className="hist-summary-cell">
                  <strong
                    className="mono"
                    style={{ color: totalDelta >= 0 ? 'var(--gold-bright)' : 'var(--danger)' }}
                  >
                    {totalDelta >= 0 ? '+' : ''}{totalDelta}
                  </strong>
                  <span>Net ELO</span>
                </div>
              </div>
            )}
          </header>

          <div className="hist-filters">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                className={`hist-filter ${filter === f.id ? 'active' : ''}`}
                onClick={() => setFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>

          {loading && (
            <div className="hist-empty card"><span>Loading match history...</span></div>
          )}

          {error && (
            <div className="hist-empty card"><span>Failed to load history: {error}</span></div>
          )}

          {!loading && !error && (
            <div className="hist-list">
              {filtered.map((m, i) => {
                const isWin = m.result === 'WIN' || m.result === 'ACCEPTED';
                const isSolo = m.mode === 'solo';
                return (
                  <motion.div
                    key={m.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: i * 0.04 }}
                    className={`hist-card card ${isWin ? 'win' : 'loss'}`}
                  >
                    <div className="hist-result">
                      {isWin ? <HiTrophy /> : <HiXMark />}
                      <span>{isSolo ? m.result : m.result}</span>
                    </div>

                    <div className="hist-opponent">
                      {m.opponent ? (
                        <>
                          <Avatar username={m.opponent.username} size="md" />
                          <div>
                            <span className="hist-vs">vs</span>
                            <strong>{m.opponent.username}</strong>
                          </div>
                        </>
                      ) : (
                        <div>
                          <span className="hist-vs">Solo</span>
                          <strong>Practice</strong>
                        </div>
                      )}
                    </div>

                    <div className="hist-meta">
                      <span className="eyebrow">Problem</span>
                      <strong>{m.problem || '—'}</strong>
                    </div>

                    <div className="hist-meta">
                      <span className="eyebrow">Score</span>
                      <strong className="mono">{m.score}</strong>
                    </div>

                    <div className="hist-meta">
                      <span className="eyebrow">Duration</span>
                      <strong className="mono">
                        <HiClock size={12} /> {m.duration}
                      </strong>
                    </div>

                    {!isSolo && (
                      <div className={`hist-delta ${m.delta >= 0 ? 'pos' : 'neg'}`}>
                        {m.delta >= 0 ? '+' : ''}{m.delta}
                        <span>ELO</span>
                      </div>
                    )}
                  </motion.div>
                );
              })}

              {filtered.length === 0 && (
                <div className="hist-empty card">
                  <HiTrophy className="hist-empty-icon" />
                  <h4>No matches played yet</h4>
                  <p>Head to the dashboard and start your first duel!</p>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </PageTransition>
  );
}
