import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { HiBell, HiTrash, HiCheckCircle } from 'react-icons/hi2';
import { HiMenu, HiX } from 'react-icons/hi';
import { FaCoins } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import Logo from '../ui/Logo';
import Avatar from '../ui/Avatar';
import RankBadge from '../ui/RankBadge';
import { notificationService } from '../../services/notificationService';
import { getSocket } from '../../services/socket';
import './DashboardNavbar.css';

const NAV_LINKS = [
  { to: '/dashboard',   label: 'Dashboard' },
  { to: '/leaderboard', label: 'Leaderboard' },
  { to: '/rankings',    label: 'Rankings' },
  { to: '/history',     label: 'History' },  
  { to: '/profile',     label: 'Profile' },
];

export default function DashboardNavbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen]     = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen]   = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount]     = useState(0);
  const notifRef = useRef(null);

  // Fetch notifications on mount
  useEffect(() => {
    fetchNotifications();
  }, []);

  // Listen for real-time notifications via socket
  useEffect(() => {
    const s = getSocket();
    if (!s) return;
    const onNew = (n) => {
      setNotifications((prev) => [n, ...prev]);
      setUnreadCount((c) => c + 1);
    };
    s.on('notification:new', onNew);
    return () => s.off('notification:new', onNew);
  }, []);

  // Close notification panel when clicking outside
  useEffect(() => {
    const handleClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    if (notifOpen) document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [notifOpen]);

  const fetchNotifications = async () => {
    try {
      const res = await notificationService.getAll();
      setNotifications(res.notifications || []);
      setUnreadCount(res.unreadCount || 0);
    } catch {
      /* ignore */
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await notificationService.markRead(id);
      setNotifications((prev) => prev.map((n) => n._id === id ? { ...n, read: true } : n));
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch { /* ignore */ }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch { /* ignore */ }
  };

  const handleDelete = async (id) => {
    try {
      const n = notifications.find((x) => x._id === id);
      await notificationService.remove(id);
      setNotifications((prev) => prev.filter((x) => x._id !== id));
      if (n && !n.read) setUnreadCount((c) => Math.max(0, c - 1));
    } catch { /* ignore */ }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="dash-nav">
      <div className="container dash-nav-inner">
        <div className="dash-nav-left">
          <Logo />
          <nav className={`dash-nav-links ${menuOpen ? 'open' : ''}`}>
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) => `dash-nav-link ${isActive ? 'active' : ''}`}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="dash-nav-right">
          <div className="dash-nav-stat">
            <RankBadge tier={user?.rank || 'Bronze'} size="sm" showLabel={false} />
            <span className="dash-nav-stat-label">{user?.rank || 'Bronze'}</span>
          </div>

          <div className="dash-nav-stat">
            <span className="dash-nav-lvl">LVL</span>
            <span className="dash-nav-stat-label">{user?.level ?? 1}</span>
          </div>

          <div className="dash-nav-stat dash-nav-coins">
            <FaCoins />
            <span className="dash-nav-stat-label">{(user?.credits ?? 0).toLocaleString()}</span>
          </div>

          {/* Notification Bell */}
          <div className="dash-nav-notif-wrap" ref={notifRef}>
            <button
              className="dash-nav-icon-btn"
              aria-label="notifications"
              onClick={() => setNotifOpen((o) => !o)}
            >
              <HiBell />
              {unreadCount > 0 && (
                <span className="dash-nav-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
              )}
            </button>

            {notifOpen && (
              <div className="notif-panel glass">
                <div className="notif-panel-head">
                  <strong>Notifications</strong>
                  {unreadCount > 0 && (
                    <button className="notif-read-all" onClick={handleMarkAllRead}>
                      <HiCheckCircle /> Mark all read
                    </button>
                  )}
                </div>

                {notifications.length === 0 ? (
                  <div className="notif-empty">
                    <HiBell />
                    <p>No notifications yet</p>
                  </div>
                ) : (
                  <div className="notif-list">
                    {notifications.map((n) => (
                      <div
                        key={n._id}
                        className={`notif-item ${n.read ? 'read' : 'unread'}`}
                        onClick={() => !n.read && handleMarkRead(n._id)}
                      >
                        <div className="notif-item-body">
                          <strong>{n.title}</strong>
                          <p>{n.message}</p>
                          <small>{new Date(n.createdAt).toLocaleDateString()}</small>
                        </div>
                        <button
                          className="notif-delete"
                          onClick={(e) => { e.stopPropagation(); handleDelete(n._id); }}
                          aria-label="delete"
                        >
                          <HiTrash />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Profile Dropdown */}
          <div className="dash-nav-profile-wrap">
            <button
              className="dash-nav-profile"
              onClick={() => setProfileOpen(!profileOpen)}
              aria-label="profile menu"
            >
              <Avatar username={user?.username || 'P'} size="sm" online />
            </button>
            {profileOpen && (
              <>
                <div className="dash-nav-overlay" onClick={() => setProfileOpen(false)} />
                <div className="dash-nav-menu glass">
                  <div className="dash-nav-menu-header">
                    <strong>{user?.username || 'Player'}</strong>
                    <span>{user?.email || ''}</span>
                  </div>
                  <Link to="/profile" onClick={() => setProfileOpen(false)}>View profile</Link>
                  <Link to="/history" onClick={() => setProfileOpen(false)}>Match history</Link>
                  <button onClick={handleLogout}>Log out</button>
                </div>
              </>
            )}
          </div>

          <button
            className="dash-nav-burger"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="menu"
          >
            {menuOpen ? <HiX size={22} /> : <HiMenu size={22} />}
          </button>
        </div>
      </div>
    </header>
  );
}
