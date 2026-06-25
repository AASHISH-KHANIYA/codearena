import { Link } from 'react-router-dom';
import { FaGithub, FaTwitter, FaDiscord } from 'react-icons/fa';
import Logo from '../ui/Logo';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <Logo />
          <p className="footer-tag">
            Where coders battle live. Compete. Climb. Conquer.
          </p>
        </div>

        <div className="footer-cols">
          <div className="footer-col">
            <h4>Product</h4>
            <Link to="/leaderboard">Leaderboard</Link>
            <Link to="/rankings">Ranking Tiers</Link>
            <a href="#features">Features</a>
            <a href="#how">How it works</a>
          </div>
          <div className="footer-col">
            <h4>Company</h4>
            <a href="#">About</a>
            <a href="#">Contact</a>
            <a href="#">Careers</a>
            <a href="#">Press kit</a>
          </div>
          <div className="footer-col">
            <h4>Legal</h4>
            <a href="#">Terms</a>
            <a href="#">Privacy</a>
            <a href="#">Code of Conduct</a>
          </div>
        </div>
      </div>

      <div className="container footer-bottom">
        <span className="footer-copy">© {new Date().getFullYear()} CodeArena. All rights reserved.</span>
        <div className="footer-social">
          <a href="#" aria-label="GitHub"><FaGithub /></a>
          <a href="#" aria-label="Twitter"><FaTwitter /></a>
          <a href="#" aria-label="Discord"><FaDiscord /></a>
        </div>
      </div>
    </footer>
  );
}
