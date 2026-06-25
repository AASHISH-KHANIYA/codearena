import './ProgressBar.css';

/**
 * ProgressBar — animated XP / progress indicator.
 */
export default function ProgressBar({ value = 0, max = 100, label, hint, color = 'gold' }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div className="progress">
      {(label || hint) && (
        <div className="progress-meta">
          {label && <span className="progress-label">{label}</span>}
          {hint && <span className="progress-hint">{hint}</span>}
        </div>
      )}
      <div className="progress-track">
        <div
          className={`progress-fill progress-fill-${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
