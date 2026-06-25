import { createContext, useContext, useEffect, useState } from 'react';
import * as auth from '../services/authService';
import { getToken } from '../services/api';
import { connectSocket, disconnectSocket } from '../services/socket';

const AuthContext = createContext({});

export function AuthProvider({ children }) {
  const [user, setUser]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getToken()) { setLoading(false); return; }
    auth.fetchMe()
      .then((u) => { setUser(u); connectSocket(); })
      .catch(() => auth.logout())
      .finally(() => setLoading(false));
  }, []);

  const login = async (creds) => {
    const u = await auth.login(creds);
    setUser(u);
    connectSocket();
    return u;
  };

  const register = async (creds) => {
    const u = await auth.register(creds);
    setUser(u);
    connectSocket();
    return u;
  };

  const logout = () => {
    auth.logout();
    disconnectSocket();
    setUser(null);
  };

  // Merge patch into user (used after profile edits)
  const updateUser = (patch) => setUser((u) => u ? { ...u, ...patch } : u);

  // Refresh from server (use after any server-side mutations)
  const refreshUser = async () => {
    try {
      const u = await auth.fetchMe();
      setUser(u);
      return u;
    } catch { /* token gone */ }
  };

  return (
    <AuthContext.Provider value={{
      user, loading,
      isAuthenticated: !!user,
      login, register, logout,
      updateUser, refreshUser,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
