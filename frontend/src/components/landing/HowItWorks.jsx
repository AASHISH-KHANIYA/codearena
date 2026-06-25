import { motion } from 'framer-motion';
import './HowItWorks.css';

const STEPS = [
  { n: '01', title: 'Join Queue',         text: 'Pick your mode and lock in. Matchmaking opens.' },
  { n: '02', title: 'Match Found',        text: 'Opponent of your tier appears. Countdown begins.' },
  { n: '03', title: 'Problem Generated',  text: 'A duel-tuned problem drops. Same one, both sides.' },
  { n: '04', title: 'Code Under Pressure',text: 'Time, accuracy, complexity — every keystroke scored.' },
  { n: '05', title: 'Winner Declared',    text: 'Verdict in under a second. Replay available.' },
  { n: '06', title: 'Rank Updated',       text: 'ELO shifts. Tier moves. The ladder remembers.' },
];

export default function HowItWorks() {
  return (
    <section id="how" className="section how">
      <div className="container">
        <div className="how-header">
          <span className="eyebrow">The Loop</span>
          <h2 className="how-title">
            From queue to <span className="gold-text">crowned</span>, in six steps.
          </h2>
        </div>

        <div className="how-timeline">
          <div className="how-line" />
          {STEPS.map((step, i) => (
            <motion.div
              key={step.n}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-30px' }}
              transition={{ duration: 0.45, delay: i * 0.08 }}
              className="how-step"
            >
              <div className="how-step-num">
                <span className="how-step-dot" />
                <span className="mono">{step.n}</span>
              </div>
              <div className="how-step-body">
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
