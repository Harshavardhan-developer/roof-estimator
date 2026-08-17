const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
const TOKEN_KEY = 'owner_ui_flag'; // UI-only flag; real auth is the httpOnly cookie + server check

export function getOwnerToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function setOwnerToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearOwnerToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });

  const isJson = res.headers.get('content-type')?.includes('application/json');
  const body = isJson ? await res.json() : null;

  if (!res.ok) {
    const message = body?.error || `Request failed (${res.status})`;
    const err = new Error(message);
    err.status = res.status;
    err.field = body?.field;
    throw err;
  }
  return body;
}

// ---- Public estimator ----
export const getConfig = () => request('/config');
export const submitEstimate = (payload) =>
  request('/estimate', { method: 'POST', body: JSON.stringify(payload) });

// ---- Owner auth ----
export async function loginOwner(username, password) {
  const data = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password })
  });
  setOwnerToken(data.token);
  return data;
}

export async function logoutOwner() {
  await request('/auth/logout', { method: 'POST' });
  clearOwnerToken();
}

// ---- Owner panel data ----
export const getAdminConfig = () => request('/admin/config');
export const updateAdminConfig = (payload) =>
  request('/admin/config', { method: 'PUT', body: JSON.stringify(payload) });
export const getAdminLeads = () => request('/admin/leads');
