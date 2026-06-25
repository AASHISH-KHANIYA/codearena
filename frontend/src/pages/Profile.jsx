import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  HiPencilSquare, HiMapPin, HiTrophy, HiAcademicCap,
  HiCheckCircle, HiXMark, HiArrowUpOnSquare,
} from 'react-icons/hi2';
import DashboardNavbar from '../components/layout/DashboardNavbar';
import PageTransition from '../components/ui/PageTransition';
import RankBadge from '../components/ui/RankBadge';
import Avatar from '../components/ui/Avatar';
import ProgressBar from '../components/ui/ProgressBar';
import { useAuth } from '../context/AuthContext';
import { profileService } from '../services/profileService';
import { matchService } from '../services/matchService';
import { soloService } from '../services/soloService';
import { CATEGORIES } from '../data/mockData';
import './Profile.css';

const LANGUAGES = ['JavaScript', 'Python', 'C++', 'Java', 'TypeScript', 'Go', 'Rust'];

/* ─── Edit Profile Modal ─── */
function EditProfileModal({ user, onClose, onSave }) {
  const [form, setForm] = useState({
    username: user?.username || '',
    bio: user?.bio || '',
    favoriteLanguage: user?.favoriteLanguage || 'JavaScript',
    country: user?.country || 'IN',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError]   = useState(null);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const res = await profileService.updateProfile(form);
      onSave(res.user);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal glass" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}><HiXMark /></button>
        <div className="edit-modal">
          <span className="eyebrow">Account</span>
          <h2>Edit Profile</h2>

          {error && <p className="edit-error">{error}</p>}

          <div className="edit-field">
            <label>Username</label>
            <input
              className="field-input"
              value={form.username}
              onChange={(e) => set('username', e.target.value)}
              minLength={3}
              maxLength={24}
            />
          </div>

          <div className="edit-field">
            <label>Bio <small>(max 200 chars)</small></label>
            <textarea
              className="field-input"
              rows={3}
              value={form.bio}
              onChange={(e) => set('bio', e.target.value)}
              maxLength={200}
            />
            <small className="edit-char-count">{form.bio.length}/200</small>
          </div>

          <div className="edit-field">
            <label>Favorite Language</label>
            <select
              className="field-input"
              value={form.favoriteLanguage}
              onChange={(e) => set('favoriteLanguage', e.target.value)}
            >
              {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>

          <div className="edit-field">
            <label>Country Code <small>(e.g. US, IN, UK)</small></label>
            <input
              className="field-input"
              value={form.country}
              onChange={(e) => set('country', e.target.value.toUpperCase())}
              maxLength={4}
            />
          </div>

          <div className="modal-actions">
            <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Main Profile ─── */
export default function Profile() {
  const { user, updateUser } = useAuth();
  const [editOpen, setEditOpen] = useState(false);
  const [matches, setMatches]   = useState([]);
  const [loadingMatches, setLoadingMatches] = useState(true);

  useEffect(() => {
    matchService.getMyMatches(20)
      .then((res) => setMatches(res.matches || []))
      .catch(() => setMatches([]))
      .finally(() => setLoadingMatches(false));
  }, []);

  const wins     = matches.filter((m) => m.result === 'WIN').length;
  const losses   = matches.filter((m) => m.result === 'LOSS').length;
  const winRate  = matches.length > 0 ? Math.round((wins / matches.filter(m => m.mode !== 'solo').length || 1) * 100) : 0;
  const rankedMatches = matches.filter(m => m.mode !== 'solo');

  const handleSave = (updated) => {
    updateUser(updated);
    setEditOpen(false);
  };

  const xp     = user?.xp     || 0;
  const level  = user?.level  || 1;
  const xpNext = user?.xpNext || 1000;

  return (
    <PageTransition>
      <DashboardNavbar />
      {editOpen && (
        <EditProfileModal
          user={user}
          onClose={() => setEditOpen(false)}
          onSave={handleSave}
        />
      )}
      <main className="profile">
        <div className="container">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="profile-header card"
          >
            <div className="profile-header-glow" />
            <div className="profile-header-left">
              <Avatar username={user?.username || 'Player'} size="xl" online />
              <div className="profile-identity">
                <span className="eyebrow">Player Profile</span>
                <h1 className="profile-name">{user?.username || 'Player'}</h1>
                <p className="profile-bio">{user?.bio || 'No bio yet.'}</p>
                <div className="profile-meta">
                  <span><HiMapPin /> {user?.country || '—'}</span>
                  <span className="profile-meta-divider" />
                  <span>Lang: <strong>{user?.favoriteLanguage || '—'}</strong></span>
                  <span className="profile-meta-divider" />
                  <span>Joined {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : '—'}</span>
                </div>
              </div>
            </div>

            <div className="profile-header-right">
              <RankBadge tier={user?.rank || 'Bronze'} size="lg" />
              <div className="profile-elo mono">{user?.rating || 1000} ELO</div>
              <button className="btn btn-secondary btn-sm" onClick={() => setEditOpen(true)}>
                <HiPencilSquare /> Edit Profile
              </button>
            </div>
          </motion.div>

          {/* Stats grid */}
          {loadingMatches ? (
            <div className="profile-stats">
              {Array(6).fill(0).map((_, i) => (
                <div key={i} className="profile-stat card profile-stat-loading" />
              ))}
            </div>
          ) : (
            <div className="profile-stats">
              {[
                { label: 'Matches Played', value: rankedMatches.length },
                { label: 'Wins',           value: wins, color: 'var(--success)' },
                { label: 'Losses',         value: losses, color: 'var(--danger)' },
                { label: 'Win Rate',       value: rankedMatches.length > 0 ? `${winRate}%` : '—', color: 'var(--gold-bright)' },
                { label: 'Level',          value: level },
                { label: 'Credits',        value: (user?.credits || 0).toLocaleString(), color: 'var(--gold)' },
              ].map((s) => (
                <div key={s.label} className="profile-stat card">
                  <span className="profile-stat-label">{s.label}</span>
                  <strong className="profile-stat-value mono" style={{ color: s.color }}>
                    {s.value}
                  </strong>
                </div>
              ))}
            </div>
          )}

          {/* XP progress */}
          <div className="profile-xp card">
            <div className="profile-xp-head">
              <div>
                <span className="eyebrow">Level Progress</span>
                <h3>Level {level}</h3>
              </div>
              <span className="badge badge-gold">
                <HiTrophy /> Next: Level {level + 1}
              </span>
            </div>
            <ProgressBar value={xp} max={xpNext} hint={`${xp} / ${xpNext} XP`} />
          </div>

          {/* Recent Matches */}
          <div className="profile-solo">
            <div className="profile-solo-head">
              <div>
                <span className="eyebrow">Recent Matches</span>
                <h3>Your last battles</h3>
              </div>
              <span className="badge badge-gold">
                <HiTrophy /> {matches.length} total
              </span>
            </div>

            {loadingMatches ? (
              <div className="profile-solo-empty card">
                <p>Loading match history...</p>
              </div>
            ) : matches.length === 0 ? (
              <div className="profile-solo-empty card">
                <HiTrophy className="profile-solo-empty-icon" />
                <h4>No matches played yet</h4>
                <p>Head to the dashboard and start your first duel!</p>
              </div>
            ) : (
              <div className="card profile-solo-recent">
                <div className="profile-solo-recent-list">
                  {matches.slice(0, 8).map((m) => {
                    const isWin = m.result === 'WIN' || m.result === 'ACCEPTED';
                    return (
                      <div key={m.id} className="profile-solo-recent-row">
                        <span className={`profile-solo-verdict ${isWin ? 'good' : 'bad'}`}>
                          {isWin ? <HiCheckCircle /> : <HiXMark />}
                        </span>
                        <div className="profile-solo-recent-mid">
                          <strong>{m.problem || 'Unknown Problem'}</strong>
                          <small>
                            {m.mode === 'solo' ? 'Solo' : `vs ${m.opponent?.username || '?'}`}
                            {' · '}{m.category} · {m.difficulty}
                          </small>
                        </div>
                        <span className="profile-solo-recent-score mono">{m.score}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Solo Stats */}
          <SoloStatsSection />
        </div>
      </main>
    </PageTransition>
  );
}

/* ── Solo Stats from localStorage ── */
function SoloStatsSection() {
  const stats  = useMemo(() => soloService.stats(), []);
  const recent = useMemo(() => soloService.getAll().slice(0, 5), []);
  const empty  = stats.total === 0;

  const catLabel  = (id) => CATEGORIES.find((c) => c.id === id)?.label || id;
  const catAccent = (id) => CATEGORIES.find((c) => c.id === id)?.accent || 'var(--gold)';

  return (
    <div className="profile-solo">
      <div className="profile-solo-head">
        <div>
          <span className="eyebrow">Solo Practice</span>
          <h3>Your training history</h3>
        </div>
        <span className="badge badge-gold">
          <HiAcademicCap /> {empty ? 'No runs yet' : `${stats.total} total`}
        </span>
      </div>

      {empty ? (
        <div className="profile-solo-empty card">
          <HiAcademicCap className="profile-solo-empty-icon" />
          <h4>No solo runs yet</h4>
          <p>Hit "Solo Practice" on the dashboard to start training.</p>
        </div>
      ) : (
        <>
          <div className="profile-solo-tiles">
            <div className="profile-solo-tile card">
              <span className="profile-stat-label">Total Solves</span>
              <strong className="profile-stat-value mono">{stats.total}</strong>
            </div>
            <div className="profile-solo-tile card">
              <span className="profile-stat-label">Accepted</span>
              <strong className="profile-stat-value mono" style={{ color: 'var(--success)' }}>
                {stats.accepted}
              </strong>
            </div>
            <div className="profile-solo-tile card">
              <span className="profile-stat-label">Avg Score</span>
              <strong className="profile-stat-value mono" style={{ color: 'var(--gold-bright)' }}>
                {stats.avgScore}
              </strong>
            </div>
            <div className="profile-solo-tile card">
              <span className="profile-stat-label">Best</span>
              <strong className="profile-stat-value mono" style={{ color: 'var(--gold)' }}>
                {stats.best?.score ?? '—'}
              </strong>
            </div>
          </div>

          <div className="profile-solo-grid">
            <div className="card profile-solo-cats">
              <span className="eyebrow">By Category</span>
              <div className="profile-solo-cat-list">
                {CATEGORIES.map((c) => {
                  const n = stats.byCategory[c.id] || 0;
                  const pct = stats.total ? Math.round((n / stats.total) * 100) : 0;
                  return (
                    <div key={c.id} className="profile-solo-cat-row">
                      <span className="profile-solo-cat-label">{c.label}</span>
                      <div className="profile-solo-cat-track">
                        <div className="profile-solo-cat-fill" style={{ width: `${pct}%`, background: c.accent }} />
                      </div>
                      <span className="profile-solo-cat-num mono">{n}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="card profile-solo-recent">
              <span className="eyebrow">Recent Runs</span>
              <div className="profile-solo-recent-list">
                {recent.map((r) => (
                  <div key={r.id} className="profile-solo-recent-row">
                    <span className={`profile-solo-verdict ${r.verdict === 'ACCEPTED' ? 'good' : 'bad'}`}>
                      {r.verdict === 'ACCEPTED' ? <HiCheckCircle /> : <HiXMark />}
                    </span>
                    <div className="profile-solo-recent-mid">
                      <strong>{r.problemTitle}</strong>
                      <small style={{ color: catAccent(r.category) }}>
                        {catLabel(r.category)} · {r.difficulty}
                      </small>
                    </div>
                    <span className="profile-solo-recent-score mono">{r.score}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
