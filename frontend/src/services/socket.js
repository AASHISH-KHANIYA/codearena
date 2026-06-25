/**
 * socket.js — Socket.IO singleton.
 * Connect once on login, disconnect on logout.
 * Components subscribe via getSocket() inside useEffect.
 */
import { io } from 'socket.io-client';
import { API_URL, getToken } from './api.js';

let socket = null;

export function connectSocket() {
  const token = getToken();
  if (!token) return null;
  if (socket?.connected) return socket;
  if (socket) socket.disconnect();

  socket = io(API_URL, {
    auth: { token },
    transports: ['websocket', 'polling'],
    reconnection: true,
  });

  socket.on('connect',     () => console.log('◆ socket connected'));
  socket.on('disconnect',  (r) => console.log('◇ socket disconnected:', r));
  socket.on('connect_error', (err) => console.warn('✗ socket error:', err.message));

  return socket;
}

export function getSocket() {
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
