import './RankBadge.css';

const TIER_COLORS = {
  Bronze:   { from: '#c08350', to: '#7a4f2c' },
  Silver:   { from: '#dcdce0', to: '#8d8d93' },
  Gold:     { from: '#f5d061', to: '#a8862c' },
  Platinum: { from: '#cdeef2', to: '#7aaab0' },
  Diamond:  { from: '#a8c8ff', to: '#5d7fcc' },
  Master:   { from: '#d9b4ff', to: '#8b50d0' },
  Legend:   { from: '#ff9a6e', to: '#cc4a1d' },
};

/**
 * RankBadge — visual chip for a rank tier.
 * Sizes: sm | md | lg
 */
export default function RankBadge({ tier = 'Gold', size = 'md', showLabel = true }) {
  const colors = TIER_COLORS[tier] || TIER_COLORS.Gold;

  return (
    <div className={`rank-badge rank-badge-${size}`}>
      <div
        className="rank-badge-icon"
        style={{
          background: `linear-gradient(135deg, ${colors.from} 0%, ${colors.to} 100%)`,
          boxShadow: `0 0 16px ${colors.from}55`,
        }}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M12 2 L20 7 L20 13 C20 17 16 21 12 22 C8 21 4 17 4 13 L4 7 Z" strokeLinejoin="round" />
        </svg>
      </div>
      {showLabel && <span className="rank-badge-label">{tier}</span>}
    </div>
  );
}
