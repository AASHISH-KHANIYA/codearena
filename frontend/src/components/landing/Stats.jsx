import { motion } from 'framer-motion';
import Counter from '../ui/Counter';
import './Stats.css';

const STATS = [
  { value: 10000,   suffix: '+', label: 'Active Players' },
  { value: 50000,   suffix: '+', label: 'Battles Fought' },
  { value: 1000000, suffix: '+', label: 'Lines of Code' },
  { value: 100,     suffix: '+', label: 'Countries' },
];

export default function Stats() {
  return (
    <section id="stats" className="section stats">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="stats-card glass"
        >
          <div className="stats-grid">
            {STATS.map((s, i) => (
              <div key={s.label} className="stat-item">
                <div className="stat-value display gold-text">
                  <Counter to={s.value} suffix={s.suffix} />
                </div>
                <div className="stat-label">{s.label}</div>
                {i < STATS.length - 1 && <div className="stat-divider" />}
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
