import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaGoogle } from 'react-icons/fa';
import { HiArrowLeft } from 'react-icons/hi2';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/ui/Logo';
import PageTransition from '../components/ui/PageTransition';
import './Auth.css';

export default function Auth() {
  const [params] = useSearchParams();
  const initialMode = params.get('mode') === 'register' ? 'register' : 'login';
  const [mode, setMode] = useState(initialMode);
  const [form, setForm] = useState({
    username: '',
    emailOrUsername: '',  // login uses this
    email: '',            // register uses this
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, register, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard');
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (mode === 'register' && form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (mode === 'register' && form.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login({
          emailOrUsername: form.emailOrUsername,
          password: form.password,
        });
      } else {
        await register({
          username: form.username,
          email: form.email,
          password: form.password,
        });
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageTransition>
      <div className="auth">
        {/* Left — branding panel */}
        <aside className="auth-brand">
          <div className="auth-brand-grid grid-overlay" />
          <div className="auth-brand-glow" />

          <div className="auth-brand-top">
            <Link to="/" className="auth-back">
              <HiArrowLeft /> Back home
            </Link>
            <Logo />
          </div>

          <div className="auth-brand-mid">
            <span className="eyebrow">Welcome to the Arena</span>
            <h1 className="display auth-brand-title">
              Where coders <span className="gold-text">battle live</span>
            </h1>
            <p className="auth-brand-sub">
              Compete in real-time. Climb the global ladder. Build a reputation
              one match at a time.
            </p>
          </div>

          <div className="auth-brand-bottom">
            <div className="auth-brand-stat"><strong>10K+</strong><span>Active</span></div>
            <div className="auth-brand-stat"><strong>50K+</strong><span>Duels</span></div>
            <div className="auth-brand-stat"><strong>100+</strong><span>Countries</span></div>
          </div>
        </aside>

        {/* Right — form panel */}
        <main className="auth-main">
          <div className="auth-form-wrap">
            <div className="auth-tabs">
              <button
                type="button"
                className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
                onClick={() => setMode('login')}
              >
                Login
              </button>
              <button
                type="button"
                className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
                onClick={() => setMode('register')}
              >
                Register
              </button>
              <span className={`auth-tab-indicator ${mode}`} />
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={mode}
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.25 }}
              >
                <h2 className="auth-heading">
                  {mode === 'login' ? 'Welcome back, coder' : 'Create your handle'}
                </h2>
                <p className="auth-sub">
                  {mode === 'login'
                    ? 'Step into the arena and continue your climb.'
                    : 'A username is your reputation. Choose carefully.'}
                </p>

                <form onSubmit={handleSubmit} className="auth-form">
                  {mode === 'register' && (
                    <div className="field">
                      <label className="field-label" htmlFor="username">Username</label>
                      <input
                        id="username"
                        name="username"
                        type="text"
                        className="field-input"
                        placeholder="e.g. nullPointer"
                        value={form.username}
                        onChange={handleChange}
                        autoComplete="username"
                        required
                        minLength={3}
                      />
                    </div>
                  )}

                  <div className="field">
                    <label className="field-label" htmlFor={mode === 'login' ? 'emailOrUsername' : 'email'}>
                      {mode === 'login' ? 'Email or Username' : 'Email'}
                    </label>
                    <input
                      id={mode === 'login' ? 'emailOrUsername' : 'email'}
                      name={mode === 'login' ? 'emailOrUsername' : 'email'}
                      type={mode === 'login' ? 'text' : 'email'}
                      className="field-input"
                      placeholder={mode === 'login' ? 'you@codearena.gg or nullPointer' : 'you@codearena.gg'}
                      value={mode === 'login' ? form.emailOrUsername : form.email}
                      onChange={handleChange}
                      autoComplete={mode === 'login' ? 'username' : 'email'}
                      required
                    />
                  </div>

                  <div className="field">
                    <div className="field-row">
                      <label className="field-label" htmlFor="password">Password</label>
                      {mode === 'login' && (
                        <a href="#" className="auth-forgot">Forgot password?</a>
                      )}
                    </div>
                    <input
                      id="password"
                      name="password"
                      type="password"
                      className="field-input"
                      placeholder="••••••••"
                      value={form.password}
                      onChange={handleChange}
                      autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                      required
                      minLength={mode === 'register' ? 6 : 1}
                    />
                  </div>

                  {mode === 'register' && (
                    <div className="field">
                      <label className="field-label" htmlFor="confirmPassword">Confirm Password</label>
                      <input
                        id="confirmPassword"
                        name="confirmPassword"
                        type="password"
                        className="field-input"
                        placeholder="••••••••"
                        value={form.confirmPassword}
                        onChange={handleChange}
                        autoComplete="new-password"
                        required
                      />
                    </div>
                  )}

                  {error && <div className="auth-error">{error}</div>}

                  <button
                    type="submit"
                    className="btn btn-primary btn-block btn-lg"
                    disabled={submitting}
                  >
                    {submitting
                      ? 'Working...'
                      : mode === 'login' ? 'Login' : 'Create Account'}
                  </button>
                </form>

                <div className="auth-divider">
                  <span>or continue with</span>
                </div>

                <button type="button" className="btn btn-secondary btn-block" disabled>
                  <FaGoogle /> Google sign-in (coming soon)
                </button>

                <p className="auth-switch">
                  {mode === 'login' ? "Don't have an account? " : 'Already have one? '}
                  <button
                    type="button"
                    className="auth-switch-btn"
                    onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
                  >
                    {mode === 'login' ? 'Register' : 'Login'}
                  </button>
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </PageTransition>
  );
}
