/**
 * api.js — minimal REST client with JWT support.
 * No external deps; just fetch.
 */

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';
const TOKEN_KEY = 'codearena_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(t) {
  if (t) localStorage.setItem(TOKEN_KEY, t);
  else localStorage.removeItem(TOKEN_KEY);
}

/**
 * Make an authenticated request. Throws on non-2xx with the server's error message.
 * @param {string} path  - e.g. "/api/auth/me"
 * @param {object} opts  - { method, body, auth }
 */
export async function api(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) {
    const t = getToken();
    if (t) headers.Authorization = `Bearer ${t}`;
  }
  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (e) {
    throw new Error('Network error: ' + e.message);
  }

  let data = {};
  try { data = await res.json(); } catch { /* empty body is fine */ }

  if (!res.ok) {
    if (res.status === 401) setToken(null);
    throw new Error(data.error || `HTTP ${res.status}`);
  }
  return data;
}
