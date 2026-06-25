import './Avatar.css';

const sizes = { sm: 28, md: 40, lg: 64, xl: 96 };

/**
 * Avatar — initials-based avatar with deterministic gradient.
 */
export default function Avatar({ username = '?', size = 'md', online = false }) {
  const px = sizes[size] || sizes.md;
  const initial = (username || '?').slice(0, 2).toUpperCase();

  // Deterministic hue from username
  let hash = 0;
  for (let i = 0; i < username.length; i++) hash = username.charCodeAt(i) + ((hash << 5) - hash);
  const hue = Math.abs(hash) % 360;

  return (
    <div className="avatar-wrap" style={{ width: px, height: px }}>
      <div
        className="avatar"
        style={{
          background: `linear-gradient(135deg, hsl(${hue}, 60%, 28%), hsl(${(hue + 40) % 360}, 70%, 18%))`,
          fontSize: px * 0.4,
        }}
      >
        {initial}
      </div>
      {online && <span className="avatar-online" />}
    </div>
  );
}
