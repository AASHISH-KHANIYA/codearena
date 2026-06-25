import { motion } from 'framer-motion';
import DashboardNavbar from '../components/layout/DashboardNavbar';
import PageTransition from '../components/ui/PageTransition';
import RankBadge from '../components/ui/RankBadge';
import { useAuth } from '../context/AuthContext';
import { RANKS } from '../data/mockData';
import './Rankings.css';

const TIER_DESCRIPTIONS = {
  Bronze:   'Where every coder begins. Learn the rhythm of the duel.',
  Silver:   'You know the patterns. Now you need consistency.',
  Gold:     'A respectable rank. The grind is real from here.',
  Platinum: 'Top 25%. Your reflexes start mattering more than syntax.',
  Diamond:  'Elite tier. Every match is a calculated risk.',
  Master:   'Top 1%. Names get whispered in tournament chats.',
  Legend:   'Mythical. The leaderboard is your battlefield.',
};

export default function Rankings() {
  const { user } = useAuth();
  const userRank = user?.rank || 'Gold';

  return (
    <PageTransition>
      <DashboardNavbar />
      <main className="rankings">
        <div className="container">
          <header className="rk-header">
            <span className="eyebrow">Tier System</span>
            <h1 className="rk-title">
              The <span className="gold-text">Path to Legend</span>
            </h1>
            <p>
              Seven tiers. Each one earned. Defend your rank, or fall to those who code faster.
            </p>
          </header>

          <div className="rk-grid">
            {RANKS.map((rank, i) => (
              <motion.div
                key={rank.name}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: i * 0.06 }}
                className={`rk-card card ${userRank === rank.name ? 'current' : ''}`}
              >
                {userRank === rank.name && (
                  <span className="rk-current-marker">Your Rank</span>
                )}

                <div className="rk-card-icon">
                  <RankBadge tier={rank.name} size="lg" showLabel={false} />
                </div>

                <h3 className="rk-card-name display">{rank.name}</h3>

                <div className="rk-card-elo mono">
                  {rank.min === 0 ? '0' : rank.min}
                  {rank.max < 9999 ? ` – ${rank.max}` : '+'} ELO
                </div>

                <p className="rk-card-desc">{TIER_DESCRIPTIONS[rank.name]}</p>

                <div className="rk-card-bar">
                  <div
                    className="rk-card-bar-fill"
                    style={{ background: rank.color, width: `${(i + 1) * 14}%` }}
                  />
                </div>
              </motion.div>
            ))}
          </div>

          <div className="rk-footnote glass">
            <span className="eyebrow">How it works</span>
            <p>
              Wins gain ELO. Losses cost it. Defeating higher-ranked players nets bonus rating;
              losing to lower-ranked ones costs more. Reach a tier's threshold to promote.
              Drop below it for three matches in a row and you demote.
            </p>
          </div>
        </div>
      </main>
    </PageTransition>
  );
}
