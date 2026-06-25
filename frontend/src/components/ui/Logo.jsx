import { Link } from 'react-router-dom';
import './Logo.css';

/**
 * Brand mark — chevrons + slash. Sized via prop.
 */
export default function Logo({ size = 28, withText = true, to = '/' }) {
  return (
    <Link to={to} className="logo">
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        className="logo-mark"
        aria-hidden="true"
      >
        <rect width="64" height="64" rx="14" fill="url(#logo-bg)" />
        <path d="M20 22 L12 32 L20 42" stroke="url(#logo-grad)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M44 22 L52 32 L44 42" stroke="url(#logo-grad)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M36 18 L28 46" stroke="url(#logo-grad)" strokeWidth="3.5" strokeLinecap="round" />
        <defs>
          <linearGradient id="logo-grad" x1="0" x2="64" y1="0" y2="64">
            <stop offset="0%" stopColor="#f5d061" />
            <stop offset="100%" stopColor="#a8862c" />
          </linearGradient>
          <linearGradient id="logo-bg" x1="0" x2="0" y1="0" y2="64">
            <stop offset="0%" stopColor="#16161a" />
            <stop offset="100%" stopColor="#0a0a0b" />
          </linearGradient>
        </defs>
      </svg>
      {withText && (
        <span className="logo-text">
          Code<span className="logo-accent">Arena</span>
        </span>
      )}
    </Link>
  );
}
