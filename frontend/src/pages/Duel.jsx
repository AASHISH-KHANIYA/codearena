import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DuelTopBar, ProblemPanel, CodeEditor,
  RunOutput, MetricsRow, DuelBottomBar,
} from '../components/duel/DuelComponents';
import { PostMatchModal } from '../components/widgets/Widgets';
import { useAuth } from '../context/AuthContext';
import { getSocket } from '../services/socket';
import { getCurrentDuel, clearCurrentDuel } from '../services/currentDuel';
import './Duel.css';

export default function Duel() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Snapshot the duel context once on mount; values shouldn't change mid-duel
  const meta = useMemo(() => getCurrentDuel(), []);

  // No active duel → bounce back to dashboard (e.g. user reloaded after match end)
  useEffect(() => {
    if (!meta) navigate('/dashboard');
  }, [meta, navigate]);

  if (!meta) return null;

  const {
    mode = 'solo',
    problem,
    opponent = null,
    startedAt = Date.now(),
    durationSec: totalDuration = 480,
    code: roomCode,
  } = meta;

  /* ── editor state ── */
  const [language, setLanguage] = useState('javascript');
  const [code, setCode] = useState(problem?.starter?.javascript || '');

  /* ── timer ── */
  const [timeLeft, setTimeLeft] = useState(() => {
    const elapsed = Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000);
    return Math.max(0, totalDuration - elapsed);
  });

  /* ── runtime state ── */
  const [busy, setBusy] = useState(false);
  const [runOut, setRunOut] = useState(null);
  const [runOpen, setRunOpen] = useState(true);
  const [result, setResult] = useState(null);
  const [oppStatus, setOppStatus] = useState(null);

  /* ── metrics (display only; server is authoritative on score) ── */
  const [metrics, setMetrics] = useState({
    wpm: 64, accuracy: 96, timeComplexity: 'O(n)', spaceComplexity: 'O(n)', score: 0,
  });

  /* ─── Tick the local timer ─── */
  useEffect(() => {
    if (result) return;
    const t = setInterval(() => {
      const elapsed = Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000);
      setTimeLeft(Math.max(0, totalDuration - elapsed));
    }, 1000);
    return () => clearInterval(t);
  }, [result, startedAt, totalDuration]);

  /* ─── Subscribe to duel socket events ─── */
  useEffect(() => {
    const s = getSocket();
    if (!s) return;

    const onRunResult = (out) => {
      setRunOut(out);
      setRunOpen(true);
      if (!out.compileError) {
        const sc = Math.round(((out.passed || 0) / Math.max(1, out.total || 1)) * 1000);
        setMetrics((m) => ({ ...m, score: sc }));
      }
      setBusy(false);
    };

    const onSubmitAck = (data) => {
      setRunOut(data.run);
      setRunOpen(true);
      setMetrics((m) => ({ ...m, score: data.score }));
      setBusy(false);
    };

    const onOppRan = ({ passed, total }) => {
      setOppStatus({ kind: 'ran', passed, total });
    };

    const onOppSubmitted = ({ passed, total }) => {
      setOppStatus({ kind: 'submitted', passed, total });
    };

    const onEnded = (payload) => {
      // Translate server payload → PostMatchModal shape
      setResult({
        mode: payload.mode,
        verdict: payload.verdict,
        score: payload.you?.score ?? 0,
        passed: payload.you?.passed ?? 0,
        total: payload.you?.total ?? 0,
        opponent: payload.opponent
          ? { username: payload.opponent.username, score: payload.opponent.score }
          : null,
        problemTitle: problem?.title,
        durationSec: payload.durationSec,
        language,
        ratingDelta: payload.you?.ratingDelta ?? 0,
        youWin: payload.youWin,
        draw: payload.draw,
        reason: payload.reason,
      });
      // Clear the duel context — page reload now goes to dashboard
      clearCurrentDuel();
    };

    const onError = ({ message }) => {
      console.warn('duel error:', message);
      setBusy(false);
    };

    s.on('duel:run-result', onRunResult);
    s.on('duel:submit-ack', onSubmitAck);
    s.on('duel:opponent-ran', onOppRan);
    s.on('duel:opponent-submitted', onOppSubmitted);
    s.on('duel:ended', onEnded);
    s.on('duel:error', onError);

    return () => {
      s.off('duel:run-result', onRunResult);
      s.off('duel:submit-ack', onSubmitAck);
      s.off('duel:opponent-ran', onOppRan);
      s.off('duel:opponent-submitted', onOppSubmitted);
      s.off('duel:ended', onEnded);
      s.off('duel:error', onError);
    };
  }, [language, problem]);

  /* ─── handlers ─── */

  const onLanguageChange = (lang) => {
    setLanguage(lang);
    setCode(problem?.starter?.[lang] ?? '');
    setRunOut(null);
  };

  const onRun = () => {
    const s = getSocket();
    if (!s?.connected) return alert('Lost connection to server.');
    setBusy(true);
    s.emit('duel:run', { language, code });
  };

  const onSubmit = () => {
    const s = getSocket();
    if (!s?.connected) return alert('Lost connection to server.');
    setBusy(true);
    s.emit('duel:submit', { language, code });
  };

  const onSurrender = () => {
    const isSolo = mode === 'solo';
    if (!window.confirm(isSolo ? 'Exit and discard?' : 'Surrender this duel?')) return;
    const s = getSocket();
    s?.emit('duel:surrender');
    clearCurrentDuel();
    navigate('/dashboard');
  };

  const onCloseResult = () => {
    setResult(null);
    clearCurrentDuel();
    navigate('/dashboard');
  };

  return (
    <div className="duel-page">
      <DuelTopBar
        round={1}
        totalRounds={1}
        timeLeft={timeLeft}
        mode={mode}
        opponent={opponent ? { ...opponent, ping: opponent.ping ?? 28 } : null}
        category={problem?.category}
        difficulty={problem?.difficulty}
      />

      {mode === 'room' && roomCode && (
        <div className="duel-meta-strip">
          <span className="eyebrow">Room</span>
          <code className="mono">{roomCode}</code>
          <span className="duel-meta-divider" />
          <span className="mono">{problem?.category?.toUpperCase()}</span>
        </div>
      )}

      {oppStatus && mode !== 'solo' && (
        <div className="duel-meta-strip">
          <span className="eyebrow">Opponent</span>
          <span className="mono">
            {oppStatus.kind === 'submitted' ? 'SUBMITTED' : 'RAN CODE'} — {oppStatus.passed}/{oppStatus.total}
          </span>
        </div>
      )}

      <div className="duel-body">
        <ProblemPanel problem={problem} />
        <div className="duel-editor-stack">
          <CodeEditor
            code={code}
            onCodeChange={setCode}
            language={language}
            onLanguageChange={onLanguageChange}
            onRun={onRun}
            onSubmit={onSubmit}
            busy={busy}
          />
          {runOut && (
            <RunOutput
              output={runOut}
              expanded={runOpen}
              onToggle={() => setRunOpen((v) => !v)}
            />
          )}
          <MetricsRow {...metrics} />
        </div>
      </div>

      <DuelBottomBar onSurrender={onSurrender} mode={mode} />

      <PostMatchModal
        open={!!result}
        result={result}
        onClose={onCloseResult}
        onPrimary={onCloseResult}
        primaryLabel="Back to Dashboard"
      />
    </div>
  );
}
