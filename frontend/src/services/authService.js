import { api, setToken } from './api.js';

export async function register({ username, email, password }) {
  const data = await api('/api/auth/register', {
    method: 'POST', auth: false,
    body: { username, email, password },
  });
  setToken(data.token);
  return data.user;
}

export async function login({ emailOrUsername, password }) {
  const data = await api('/api/auth/login', {
    method: 'POST', auth: false,
    body: { emailOrUsername, password },
  });
  setToken(data.token);
  return data.user;
}

export async function fetchMe() {
  const { user } = await api('/api/auth/me');
  return user;
}

export function logout() {
  setToken(null);
}
