const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

function readJsonSafely(text) {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export class ApiError extends Error {
  constructor(message, { status, data } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

export async function apiFetch(path, { token, headers, ...init } = {}) {
  const url = API_BASE_URL
    ? `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`
    : path.startsWith('/')
      ? path
      : `/${path}`;
  const res = await fetch(url, {
    ...init,
    headers: {
      ...(init.body ? { 'Content-Type': 'application/json' } : null),
      ...(token ? { Authorization: `Bearer ${token}` } : null),
      ...(headers || null),
    },
  });

  const text = await res.text();
  const data = readJsonSafely(text) ?? text;

  if (!res.ok) {
    const message =
      (data && typeof data === 'object' && data.error) ||
      `Request failed with status ${res.status}`;
    throw new ApiError(message, { status: res.status, data });
  }

  return data;
}

export const authApi = {
  register: (payload) =>
    apiFetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  login: (payload) =>
    apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  me: (token) =>
    apiFetch('/api/auth/me', {
      method: 'GET',
      token,
    }),
};

