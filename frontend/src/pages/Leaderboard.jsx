import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { HiTrophy } from 'react-icons/hi2';
import DashboardNavbar from '../components/layout/DashboardNavbar';
import PageTransition from '../components/ui/PageTransition';
import RankBadge from '../components/ui/RankBadge';
import Avatar from '../components/ui/Avatar';
import { leaderboardService } from '../services/leaderboardService';
import './Leaderboard.css';

export default function Leaderboard() {
  const [data, setData]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState(null);

  useEffect(() => {
    leaderboardService.getLeaderboard(50)
      .then((res) => setData(res.leaderboard || []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const top3 = data.slice(0, 3);
  const rest  = data.slice(3);
  const podium = top3.length === 3 ? [top3[1], top3[0], top3[2]] : top3;

  return (
    <PageTransition>
      <DashboardNavbar />
      <main className="leaderboard">
        <div className="container">
          <header className="lb-header">
            <span className="eyebrow">Global Standings</span>
            <h1 className="lb-title">
              The <span className="gold-text">Top of the Ladder</span>
            </h1>
            <p>The names that show up in highlight reels. Catch them if you can.</p>
          </header>

          {loading && (
            <div className="lb-loading card">
              <p>Loading leaderboard...</p>
            </div>
          )}

          {error && (
            <div className="lb-error card">
              <p>Failed to load leaderboard: {error}</p>
            </div>
          )}

          {!loading && !error && data.length === 0 && (
            <div className="lb-empty card">
              <HiTrophy className="lb-empty-icon" />
              <h3>No leaderboard data available.</h3>
              <p>Be the first to compete and claim the top spot!</p>
            </div>
          )}

          {!loading && !error && top3.length > 0 && (
            <>
              {/* Podium */}
              <div className="lb-podium">
                {podium.map((player, idx) => {
                  if (!player) return null;
                  const place = idx === 1 ? 1 : idx === 0 ? 2 : 3;
                  return (
                    <motion.div
                      key={player.username}
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: idx * 0.12 }}
                      className={`lb-podium-slot lb-place-${place}`}
                    >
                      <div className="lb-podium-card glass">
                        <div className="lb-podium-place">
                          <HiTrophy /> #{place}
                        </div>
                        <Avatar username={player.username} size="lg" />
                        <h3 className="lb-podium-name">
                          {player.username}
                        </h3>
                        <RankBadge tier={player.tier} size="sm" />
                        <div className="lb-podium-stats">
                          <div>
                            <strong className="mono">{player.rating}</strong>
                            <span>ELO</span>
                          </div>
                          <div>
                            <strong className="mono">{player.wins}</strong>
                            <span>Wins</span>
                          </div>
                          <div>
                            <strong className="mono">
                              {player.wins + player.losses > 0
                                ? Math.round((player.wins / (player.wins + player.losses)) * 100)
                                : 0}%
                            </strong>
                            <span>Rate</span>
                          </div>
                        </div>
                      </div>
                      <div className={`lb-podium-base lb-base-${place}`}>
                        <span className="display">{place}</span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Table */}
              {rest.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.4 }}
                  className="lb-table card"
                >
                  <div className="lb-row lb-row-head">
                    <span>Rank</span>
                    <span>Player</span>
                    <span>Tier</span>
                    <span>Wins</span>
                    <span>Losses</span>
                    <span>Win Rate</span>
                    <span>Rating</span>
                  </div>
                  {rest.map((p) => {
                    const rate = p.wins + p.losses > 0
                      ? Math.round((p.wins / (p.wins + p.losses)) * 100)
                      : 0;
                    return (
                      <div key={p.username} className="lb-row">
                        <span className="lb-rank-cell mono">#{p.rank}</span>
                        <span className="lb-name-cell">
                          <Avatar username={p.username} size="sm" />
                          <strong>{p.username}</strong>
                        </span>
                        <span><RankBadge tier={p.tier} size="sm" /></span>
                        <span className="mono lb-wins">{p.wins}</span>
                        <span className="mono lb-losses">{p.losses}</span>
                        <span className="mono">{rate}%</span>
                        <span className="mono lb-rating">{p.rating}</span>
                      </div>
                    );
                  })}
                </motion.div>
              )}
            </>
          )}
        </div>
      </main>
    </PageTransition>
  );
}
