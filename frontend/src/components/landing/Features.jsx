import { motion } from 'framer-motion';
import {
  HiBolt,
  HiUsers,
  HiSparkles,
  HiTrophy,
  HiCpuChip,
  HiEye,
} from 'react-icons/hi2';
import './Features.css';

const FEATURES = [
  {
    icon: <HiBolt />,
    title: 'Live 1v1 Battles',
    desc: 'Match up in real-time, head-to-head duels with shared problems and a ticking clock.',
    accent: 'Speed matters',
  },
  {
    icon: <HiUsers />,
    title: 'Multiplayer Rooms',
    desc: 'Up to 8 coders. One arena. Last one standing takes the rating spike.',
    accent: 'Royale mode',
  },
  {
    icon: <HiSparkles />,
    title: 'Smart Scoring Engine',
    desc: 'Time, accuracy, complexity, code quality — every metric counted, weighted, ranked.',
    accent: '6-axis scoring',
  },
  {
    icon: <HiTrophy />,
    title: 'Dynamic Rank System',
    desc: 'From Bronze to Legend. Rating shifts with every match. Earn your tier; defend it.',
    accent: '7 tiers',
  },
  {
    icon: <HiCpuChip />,
    title: 'AI Playstyle Detection',
    desc: 'Speedster. Optimizer. Strategist. Clutch. Your style emerges from how you actually code.',
    accent: 'AI profile',
  },
  {
    icon: <HiEye />,
    title: 'Spectator Mode',
    desc: 'Watch live duels keystroke by keystroke. Learn from the top of the ladder.',
    accent: 'Live feed',
  },
];

export default function Features() {
  return (
    <section id="features" className="section features">
      <div className="container">
        <div className="features-header">
          <span className="eyebrow">Capabilities</span>
          <h2 className="features-title">
            Built for those who <span className="gold-text">play to win</span>
          </h2>
          <p className="features-sub">
            Six pillars that turn coding from a solo grind into a spectator sport.
          </p>
        </div>

        <div className="features-grid">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.5, delay: i * 0.06 }}
              className="feature-card card card-hover"
            >
              <div className="feature-icon">{f.icon}</div>
              <span className="badge badge-gold feature-accent">{f.accent}</span>
              <h3 className="feature-title">{f.title}</h3>
              <p className="feature-desc">{f.desc}</p>
              <div className="feature-corner" />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
