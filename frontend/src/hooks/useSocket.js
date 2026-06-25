import { useEffect, useRef, useCallback } from 'react';

/**
 * useSocket
 * ---------
 * Frontend-only stub for a future Socket.IO connection.
 *
 * When the backend is wired up:
 *
 *   import { io } from 'socket.io-client';
 *   const socket = io(import.meta.env.VITE_SOCKET_URL, {
 *     auth: { token: localStorage.getItem('codearena_token') },
 *     autoConnect: true,
 *   });
 *
 * Replace the body of `connect()` below with that, and `emit`/`on`
 * with the real `socket.emit` / `socket.on`.
 *
 * Expected events:
 *   matchFound      { duelId, opponent, problem }
 *   timerUpdate     { remainingMs }
 *   opponentTyped   { progress, wpm }
 *   scoreUpdate     { you, opponent }
 *   winnerDeclared  { winnerId, deltaRating }
 */
export default function useSocket({ onEvent } = {}) {
  const listenersRef = useRef(new Map());
  const connectedRef = useRef(false);

  const connect = useCallback(() => {
    if (connectedRef.current) return;
    connectedRef.current = true;
    // TODO: real socket.io-client init goes here.
    // console.debug('[socket] connected (mock)');
  }, []);

  const disconnect = useCallback(() => {
    connectedRef.current = false;
    listenersRef.current.clear();
  }, []);

  const on = useCallback((event, handler) => {
    listenersRef.current.set(event, handler);
  }, []);

  const off = useCallback((event) => {
    listenersRef.current.delete(event);
  }, []);

  const emit = useCallback((event, payload) => {
    // TODO: socket.emit(event, payload)
    if (onEvent) onEvent(event, payload);
  }, [onEvent]);

  useEffect(() => {
    connect();
    return () => disconnect();
  }, [connect, disconnect]);

  return { on, off, emit, connect, disconnect };
}
