import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import DashboardNavbar from '../components/layout/DashboardNavbar';
import {
  RankCard, LevelCard, PlaystyleCard, RecentMatches,
  QuickActions, DailyChallenges,
} from '../components/dashboard/DashboardWidgets';
import {
  OnlineUsersWidget,
  MatchSearchingModal, MatchFoundPopup,
  CategoryPickerModal, RoomLobbyModal, JoinRoomModal,
} from '../components/widgets/Widgets';
import { useAuth } from '../context/AuthContext';
import { getSocket } from '../services/socket';
import { setCurrentDuel } from '../services/currentDuel';
import './Dashboard.css';

export default function Dashboard() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  // step: idle | searching | found | pick-solo | pick-room | room-lobby | room-join
  const [flow, setFlow]         = useState({ step: 'idle' });
  const [match, setMatch]       = useState(null);
  const [lobby, setLobby]       = useState(null); // { code, category, difficulty, hostUserId, players[] }

  useEffect(() => {
    const s = getSocket();
    if (!s) return;

    const onFound = (data) => {
      setMatch(data);
      setFlow((cur) => (cur.step === 'searching' ? { step: 'found' } : cur));
    };
    const onMmError    = ({ message }) => { console.warn('mm error:', message); setFlow({ step: 'idle' }); };
    const onCancelled  = () => setFlow({ step: 'idle' });

    const onSoloStarted = (data) => {
      setCurrentDuel({ mode: 'solo', ...data });
      setFlow({ step: 'idle' });
      navigate(`/duel?mode=solo&category=${data.problem?.category || 'dsa'}`);
    };

    // Host created room → show lobby
    const onRoomCreated = (data) => {
      setLobby(data);
      setFlow({ step: 'room-lobby' });
    };

    // Someone joined → update lobby player list
    const onLobbyUpdate = (data) => {
      setLobby(data);
      setFlow((cur) => cur.step === 'room-lobby' ? cur : { step: 'room-lobby' });
    };

    // Joined someone else's lobby (non-host)
    const onJoinedLobby = (data) => {
      setLobby(data);
      setFlow({ step: 'room-lobby' });
    };

    // Duel started (host pressed start)
    const onRoomJoined = (data) => {
      setCurrentDuel({ mode: 'room', ...data });
      setFlow({ step: 'idle' });
      setLobby(null);
      navigate(`/duel?mode=room&code=${data.code}&category=${data.problem?.category || 'dsa'}`);
    };

    const onRoomClosed = ({ reason }) => {
      alert(reason || 'Room was closed');
      setFlow({ step: 'idle' });
      setLobby(null);
    };

    const onRoomError = ({ message }) => { alert(message); };

    s.on('mm:found',         onFound);
    s.on('mm:error',         onMmError);
    s.on('mm:cancelled',     onCancelled);
    s.on('solo:started',     onSoloStarted);
    s.on('solo:error',       onRoomError);
    s.on('room:created',     onRoomCreated);
    s.on('room:lobby_update',onLobbyUpdate);
    s.on('room:joined_lobby',onJoinedLobby);
    s.on('room:joined',      onRoomJoined);
    s.on('room:closed',      onRoomClosed);
    s.on('room:error',       onRoomError);

    return () => {
      s.off('mm:found',         onFound);
      s.off('mm:error',         onMmError);
      s.off('mm:cancelled',     onCancelled);
      s.off('solo:started',     onSoloStarted);
      s.off('solo:error',       onRoomError);
      s.off('room:created',     onRoomCreated);
      s.off('room:lobby_update',onLobbyUpdate);
      s.off('room:joined_lobby',onJoinedLobby);
      s.off('room:joined',      onRoomJoined);
      s.off('room:closed',      onRoomClosed);
      s.off('room:error',       onRoomError);
    };
  }, [navigate]);

  useEffect(() => { refreshUser?.(); }, []);

  const onFindMatch = () => {
    const s = getSocket();
    if (!s?.connected) return alert('Not connected to server.');
    setFlow({ step: 'searching' });
    s.emit('mm:join', { category: 'dsa' });
  };

  const onAcceptMatch = () => {
    setFlow({ step: 'idle' });
    if (!match) return;
    setCurrentDuel({ mode: 'ranked', ...match });
    navigate(`/duel?mode=ranked&category=${match.problem?.category || 'dsa'}`);
  };

  const onCancelSearch = () => {
    getSocket()?.emit('mm:cancel');
    setFlow({ step: 'idle' });
    setMatch(null);
  };

  const onSoloPractice = () => setFlow({ step: 'pick-solo' });
  const onCreateRoom   = () => setFlow({ step: 'pick-room' });
  const onJoinRoom     = () => setFlow({ step: 'room-join' });

  const onPickSoloCategory = (categoryId, difficulty) => {
    const s = getSocket();
    if (!s?.connected) return alert('Not connected to server.');
    setFlow({ step: 'idle' });
    s.emit('solo:start', { category: categoryId, difficulty });
  };

  const onPickRoomOptions = (categoryId, difficulty) => {
    const s = getSocket();
    if (!s?.connected) return alert('Not connected to server.');
    setFlow({ step: 'idle' });
    s.emit('room:create', { category: categoryId, difficulty });
  };

  const onStartRoom = () => {
    const s = getSocket();
    if (!s?.connected || !lobby) return;
    s.emit('room:start', { code: lobby.code });
  };

  const onCloseLobby = () => {
    const s = getSocket();
    if (lobby) s?.emit('room:leave', { code: lobby.code });
    setFlow({ step: 'idle' });
    setLobby(null);
  };

  const onJoinExistingRoom = (code) => {
    const s = getSocket();
    if (!s?.connected) return alert('Not connected to server.');
    s.emit('room:join', { code });
    setFlow({ step: 'idle' });
  };

  return (
    <div className="dashboard">
      <DashboardNavbar />

      <main className="dashboard-main container-wide">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="dashboard-welcome"
        >
          <div>
            <h1 className="dashboard-greeting">
              Welcome back, <span className="gold-text">{user?.username}</span>
            </h1>
            <p className="dashboard-subgreeting">Your throne awaits. Pick your battle.</p>
          </div>
          <OnlineUsersWidget />
        </motion.div>

        <div className="dashboard-grid-top">
          <RankCard />
          <LevelCard />
          <PlaystyleCard />
        </div>

        <div className="dashboard-grid-mid">
          <RecentMatches />
          <QuickActions
            onFindMatch={onFindMatch}
            onCreateRoom={onCreateRoom}
            onJoinRoom={onJoinRoom}
            onSoloPractice={onSoloPractice}
          />
        </div>

        <div className="dashboard-grid-bottom">
          <DailyChallenges />
        </div>
      </main>

      <MatchSearchingModal
        open={flow.step === 'searching'}
        rank={user?.rank}
        onCancel={onCancelSearch}
      />

      <MatchFoundPopup
        open={flow.step === 'found'}
        opponent={match?.opponent?.username}
        problem={match?.problem}
        onAccept={onAcceptMatch}
        onDecline={onCancelSearch}
      />

      <CategoryPickerModal
        open={flow.step === 'pick-solo'}
        title="Solo Practice"
        rank={user?.rank}
        showDifficulty
        onClose={() => setFlow({ step: 'idle' })}
        onPick={onPickSoloCategory}
      />

      <CategoryPickerModal
        open={flow.step === 'pick-room'}
        title="Create Room"
        rank={user?.rank}
        showDifficulty
        onClose={() => setFlow({ step: 'idle' })}
        onPick={onPickRoomOptions}
      />

      <RoomLobbyModal
        open={flow.step === 'room-lobby' && !!lobby}
        lobby={lobby}
        currentUserId={user?.id || user?._id}
        onStart={onStartRoom}
        onClose={onCloseLobby}
      />

      <JoinRoomModal
        open={flow.step === 'room-join'}
        onClose={() => setFlow({ step: 'idle' })}
        onJoin={onJoinExistingRoom}
      />
    </div>
  );
}
