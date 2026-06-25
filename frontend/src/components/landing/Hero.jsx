import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { HiArrowRight } from 'react-icons/hi';
import { FaPlay } from 'react-icons/fa';
import './Hero.css';

const codeLines = [
  { tone: 'kw', text: 'function' },
  { tone: 'fn', text: ' duel' },
  { tone: 'op', text: '(' },
  { tone: 'pa', text: 'player1, player2' },
  { tone: 'op', text: ') {' },
];

export default function Hero() {
  return (
    <section className="hero">
      {/* Ambient layers */}
      <div className="hero-grid grid-overlay" />
      <div className="hero-glow hero-glow-1" />
      <div className="hero-glow hero-glow-2" />
      <div className="hero-scan" />

      {/* Floating code particles */}
      <div className="hero-particles">
        {Array.from({ length: 18 }).map((_, i) => (
          <span
            key={i}
            className="hero-particle"
            style={{
              left: `${(i * 7) % 100}%`,
              top: `${(i * 13) % 100}%`,
              animationDelay: `${i * 0.4}s`,
              animationDuration: `${8 + (i % 4) * 2}s`,
            }}
          >
            {['{ }', '< />', '0x1f', '/* */', '=>', '||', '&&', '++'][i % 8]}
          </span>
        ))}
      </div>

      <div className="container hero-content">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="hero-eyebrow"
        >
          <span className="online-dot" /> Season 1 · Now Live
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.05 }}
          className="hero-title display"
        >
          Code<span className="gold-text">Arena</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="hero-subtitle"
        >
          Real-Time Coding Battles
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.25 }}
          className="hero-description"
        >
          Compete live in coding duels. Rank up. Master speed and logic.
          Built for coders who treat the keyboard like a weapon.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.35 }}
          className="hero-actions"
        >
          <Link to="/auth?mode=register" className="btn btn-primary btn-lg">
            Get Started <HiArrowRight />
          </Link>
          <Link to="/auth" className="btn btn-secondary btn-lg">
            Login
          </Link>
          <Link to="/leaderboard" className="btn btn-ghost btn-lg">
            <FaPlay size={11} /> Explore Rankings
          </Link>
        </motion.div>

        {/* Decorative code preview */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.55 }}
          className="hero-codecard glass"
        >
          <div className="hero-codecard-bar">
            <div className="hero-codecard-dots">
              <span /><span /><span />
            </div>
            <span className="mono">duel.match.live</span>
            <span className="badge badge-live">LIVE</span>
          </div>
          <pre className="hero-codecard-body mono">
            <span className="ln">01</span><span className="kw">function</span> <span className="fn">duel</span><span className="op">(</span><span className="pa">p1</span>, <span className="pa">p2</span><span className="op">) {'{'}</span>{'\n'}
            <span className="ln">02</span>  <span className="kw">const</span> winner <span className="op">=</span> <span className="fn">faster</span><span className="op">(</span>p1, p2<span className="op">);</span>{'\n'}
            <span className="ln">03</span>  <span className="kw">return</span> winner.<span className="fn">crown</span><span className="op">();</span>{'\n'}
            <span className="ln">04</span><span className="op">{'}'}</span>{'\n'}
            <span className="ln">05</span>{'\n'}
            <span className="ln">06</span><span className="cm">// Match found in 3.2s</span>{'\n'}
            <span className="ln">07</span><span className="fn">duel</span><span className="op">(</span><span className="str">"you"</span>, <span className="str">"opponent"</span><span className="op">);</span>{'\n'}
            <span className="ln">08</span>{'\n'}
            <span className="ln">09</span><span className="cm">// {'>'} winner: you · +18 ELO</span>
          </pre>
        </motion.div>
      </div>
    </section>
  );
}
