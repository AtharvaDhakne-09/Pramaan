const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

export interface ApiResult<T = unknown> {
  success: boolean;
  message: string;
  data: T;
}

function getTokens() {
  if (typeof window === 'undefined') return { access: null, refresh: null };
  return {
    access: localStorage.getItem('pramaan_access_token'),
    refresh: localStorage.getItem('pramaan_refresh_token'),
  };
}

export function setTokens(access: string, refresh: string) {
  localStorage.setItem('pramaan_access_token', access);
  localStorage.setItem('pramaan_refresh_token', refresh);
}

export function clearTokens() {
  localStorage.removeItem('pramaan_access_token');
  localStorage.removeItem('pramaan_refresh_token');
  localStorage.removeItem('pramaan_user');
}

async function refreshAccessToken(): Promise<string | null> {
  const { refresh } = getTokens();
  if (!refresh) return null;
  try {
    const res = await fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: refresh }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    setTokens(data.access_token, data.refresh_token);
    localStorage.setItem('pramaan_user', JSON.stringify(data.user));
    return data.access_token;
  } catch {
    return null;
  }
}

export async function apiFetch<T = unknown>(
  path: string,
  options: RequestInit = {},
  retry = true,
): Promise<T> {
  const { access } = getTokens();
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = headers['Content-Type'] || 'application/json';
  }
  if (access) headers['Authorization'] = `Bearer ${access}`;

  let res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  if (res.status === 401 && retry) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      headers['Authorization'] = `Bearer ${newToken}`;
      res = await fetch(`${API_BASE}${path}`, { ...options, headers });
    }
  }

  const json = await res.json().catch(() => ({ message: 'Network error' }));

  if (!res.ok) {
    const err = json.detail || json;
    const message = typeof err === 'string' ? err : err.message || 'Request failed';
    throw new Error(message);
  }

  return json as T;
}

export { API_BASE };
