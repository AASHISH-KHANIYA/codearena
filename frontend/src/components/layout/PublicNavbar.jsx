import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { HiMenu, HiX } from 'react-icons/hi';
import Logo from '../ui/Logo';
import './PublicNavbar.css';

export default function PublicNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className={`pub-nav ${scrolled ? 'pub-nav-scrolled' : ''}`}
    >
      <div className="container pub-nav-inner">
        <Logo />

        <nav className={`pub-nav-links ${open ? 'open' : ''}`}>
          <a href="#features" onClick={() => setOpen(false)}>Features</a>
          <a href="#how" onClick={() => setOpen(false)}>How it works</a>
          <a href="#stats" onClick={() => setOpen(false)}>Stats</a>
          <Link to="/leaderboard" onClick={() => setOpen(false)}>Rankings</Link>
        </nav>

        <div className="pub-nav-cta">
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/auth')}>
            Login
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => navigate('/auth?mode=register')}>
            Get Started
          </button>
          <button className="pub-nav-burger" onClick={() => setOpen(!open)} aria-label="menu">
            {open ? <HiX size={22} /> : <HiMenu size={22} />}
          </button>
        </div>
      </div>
    </motion.header>
  );
}
