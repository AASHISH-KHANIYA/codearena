import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiPlay, HiPaperAirplane, HiClock, HiBolt, HiCpuChip,
  HiFlag, HiCommandLine, HiCheck, HiXMark, HiChevronUp, HiChevronDown,
} from 'react-icons/hi2';
import RankBadge from '../ui/RankBadge';
import './DuelComponents.css';

/* =========================================================
   TOP BAR — round + opponent (inline) + timer + LIVE
   The bulky side rail is gone; opponent now lives here.
   For solo/practice mode pass mode='solo' — opponent is hidden.
   ========================================================= */
export function DuelTopBar({ round = 1, totalRounds = 3, timeLeft, mode = 'ranked', opponent, category, difficulty }) {
  const minutes = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const seconds = String(timeLeft % 60).padStart(2, '0');
  const isSolo = mode === 'solo' || mode === 'practice';

  return (
    <div className="duel-topbar">
      <div className="topbar-left">
        <div className="topbar-round">
          <span className="eyebrow">Round</span>
          <strong className="display">{round} <small>/ {totalRounds}</small></strong>
        </div>
        <div className="topbar-divider" />

        {isSolo ? (
          <div className="topbar-mode">
            <span className="eyebrow">Solo</span>
            <strong>{(category || 'DSA').toUpperCase()} · {(difficulty || 'easy').toUpperCase()}</strong>
          </div>
        ) : (
          <div className="topbar-opponent">
            <span className="eyebrow">vs</span>
            <strong>{opponent?.username || 'Opponent'}</strong>
            <RankBadge tier={opponent?.tier || 'Master'} size="xs" showLabel={false} />
            <span className="topbar-ping mono">{opponent?.ping || 28}ms</span>
          </div>
        )}
      </div>

      <div className="topbar-center">
        <HiClock className="topbar-clock-icon" />
        <span className={`topbar-timer mono ${timeLeft < 60 ? 'urgent' : ''}`}>
          {minutes}:{seconds}
        </span>
      </div>

      <div className="topbar-right">
        <span className={`badge ${isSolo ? 'badge-mode-solo' : 'badge-live'}`}>
          {isSolo ? 'PRACTICE' : 'LIVE'}
        </span>
      </div>
    </div>
  );
}

/* =========================================================
   PROBLEM PANEL
   ========================================================= */
export function ProblemPanel({ problem }) {
  if (!problem) {
    return (
      <div className="card problem-panel">
        <p className="problem-loading">Loading problem...</p>
      </div>
    );
  }

  return (
    <div className="card problem-panel">
      <div className="problem-header">
        <span className="badge badge-gold">{problem.category?.toUpperCase()}</span>
        <span className={`badge badge-difficulty difficulty-${problem.difficulty}`}>
          {problem.difficulty?.toUpperCase()}
        </span>
        <span className="problem-id mono">#{problem.id}</span>
      </div>
      <h2 className="problem-title">{problem.title}</h2>

      <div className="problem-section">
        <h4 className="problem-h4">Description</h4>
        {problem.description.split('\n\n').map((para, i) => (
          <p key={i} className="problem-text">{para}</p>
        ))}
      </div>

      <div className="problem-section">
        <h4 className="problem-h4">Examples</h4>
        {problem.examples.map((ex, i) => (
          <div key={i} className="problem-example">
            <div><span className="example-label">Input:</span> <code>{ex.input}</code></div>
            <div><span className="example-label">Output:</span> <code>{ex.output}</code></div>
            {ex.explanation && (
              <div><span className="example-label">Note:</span> {ex.explanation}</div>
            )}
          </div>
        ))}
      </div>

      <div className="problem-section">
        <h4 className="problem-h4">Constraints</h4>
        <ul className="problem-constraints">
          {problem.constraints.map((c, i) => (
            <li key={i}><code>{c}</code></li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* =========================================================
   CODE EDITOR — language tabs + textarea
   ========================================================= */
const LANGUAGES = [
  { id: 'python', label: 'Python' },
];

export function CodeEditor({ code, onCodeChange, language, onLanguageChange, onRun, onSubmit, busy = false }) {
  const textareaRef = useRef(null);

  // Allow tab indentation
  const onKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const t = textareaRef.current;
      if (!t) return;
      const start = t.selectionStart, end = t.selectionEnd;
      const next = code.substring(0, start) + '  ' + code.substring(end);
      onCodeChange(next);
      requestAnimationFrame(() => { t.selectionStart = t.selectionEnd = start + 2; });
    }
  };

  return (
    <div className="card editor-panel">
      <div className="editor-tabs">
        <div className="editor-tabs-list">
          {LANGUAGES.map((l) => (
            <button
              key={l.id}
              className={`editor-tab ${language === l.id ? 'active' : ''}`}
              onClick={() => onLanguageChange(l.id)}
            >
              {l.label}
            </button>
          ))}
        </div>
        <div className="editor-tab-meta">
          <span className="mono">{(code || '').split('\n').length} lines</span>
        </div>
      </div>

      <div className="editor-body">
        <pre className="editor-line-numbers" aria-hidden="true">
          {(code || '').split('\n').map((_, i) => <div key={i}>{i + 1}</div>)}
        </pre>
        <textarea
          ref={textareaRef}
          className="editor-textarea mono"
          value={code}
          spellCheck={false}
          autoCorrect="off"
          autoCapitalize="off"
          onChange={(e) => onCodeChange(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="// Start coding..."
        />
      </div>

      <div className="editor-actions">
        <button className="btn btn-secondary" onClick={onRun} disabled={busy}>
          <HiPlay /> {busy ? 'Running...' : 'Run'}
        </button>
        <button className="btn btn-primary" onClick={onSubmit} disabled={busy}>
          <HiPaperAirplane /> Submit
        </button>
      </div>
    </div>
  );
}

/* =========================================================
   RUN OUTPUT — collapsible panel under the editor
   Shows test case results from duelService.runCode()
   ========================================================= */
export function RunOutput({ output, expanded, onToggle }) {
  if (!output) return null;
  const { results = [], compileError, message, mocked, passed = 0, total = 0 } = output;
  const allPass = total > 0 && passed === total && !compileError;

  return (
    <div className={`run-output ${expanded ? 'expanded' : ''}`}>
      <button className="run-output-head" onClick={onToggle}>
        <div className="run-output-status">
          {compileError ? (
            <span className="run-status bad"><HiXMark /> Compile Error</span>
          ) : allPass ? (
            <span className="run-status good"><HiCheck /> {passed}/{total} Passed</span>
          ) : (
            <span className="run-status warn"><HiXMark /> {passed}/{total} Passed</span>
          )}
          {mocked && <span className="run-mock-tag">MOCK</span>}
        </div>
        <div className="run-output-toggle">
          {expanded ? <HiChevronDown /> : <HiChevronUp />}
        </div>
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="run-output-body-wrap"
          >
            <div className="run-output-body">
              {compileError ? (
                <pre className="run-error mono">{compileError}</pre>
              ) : (
                <>
                  {message && <p className="run-message">{message}</p>}
                  <div className="run-cases">
                    {results.map((r) => (
                      <div key={r.index} className={`run-case ${r.pass ? 'pass' : 'fail'}`}>
                        <div className="run-case-head">
                          {r.pass ? <HiCheck /> : <HiXMark />}
                          <span>Test {r.index}</span>
                          <span className={`run-case-tag ${r.pass ? 'pass' : 'fail'}`}>
                            {r.pass ? 'PASSED' : (r.runtimeError ? 'RUNTIME ERROR' : 'WRONG')}
                          </span>
                        </div>
                        {!r.pass && (
                          <div className="run-case-detail mono">
                            <div>Input:    {fmt(r.input)}</div>
                            <div>Expected: {fmt(r.expected)}</div>
                            <div>Got:      {fmt(r.got)}</div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function fmt(v) {
  try { return JSON.stringify(v); } catch { return String(v); }
}

/* =========================================================
   METRICS ROW — compact horizontal strip below the editor
   Replaces the old vertical MetricsPanel from the side rail.
   ========================================================= */
export function MetricsRow({ wpm = 0, accuracy = 0, timeComplexity = '—', spaceComplexity = '—', score = 0 }) {
  const tiles = [
    { label: 'WPM',     value: wpm },
    { label: 'Accuracy',value: `${accuracy}%` },
    { label: 'Time',    value: timeComplexity },
    { label: 'Space',   value: spaceComplexity },
    { label: 'Score',   value: score, gold: true },
  ];
  return (
    <div className="metrics-row">
      {tiles.map((t, i) => (
        <div key={i} className={`metric-tile ${t.gold ? 'metric-gold' : ''}`}>
          <span className="metric-label">{t.label}</span>
          <strong className="mono metric-value">{t.value}</strong>
        </div>
      ))}
    </div>
  );
}

/* =========================================================
   BOTTOM BAR — power-ups + surrender
   ========================================================= */
export function DuelBottomBar({ onSurrender, mode = 'ranked' }) {
  const isSolo = mode === 'solo' || mode === 'practice';
  return (
    <div className="duel-bottombar">
      <div className="powerups">
        <button className="powerup-btn" title="Reveal a hint (-100 score)">
          <HiBolt /> <span>Hint</span> <small className="mono">-100</small>
        </button>
        <button className="powerup-btn" title="See opponent's metrics" disabled={isSolo}>
          <HiCpuChip /> <span>Spy</span> <small className="mono">-50</small>
        </button>
        <button className="powerup-btn" title="Freeze opponent's view" disabled={isSolo}>
          <HiCommandLine /> <span>Freeze</span> <small className="mono">-150</small>
        </button>
      </div>
      <button className="surrender-btn" onClick={onSurrender}>
        <HiFlag /> {isSolo ? 'Exit' : 'Surrender'}
      </button>
    </div>
  );
}
