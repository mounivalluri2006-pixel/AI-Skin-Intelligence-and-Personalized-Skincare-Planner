const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

export class AuthSessionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthSessionError';
  }
}

export const getStoredToken = (): string | null => {
  return localStorage.getItem('skincare_token') || sessionStorage.getItem('skincare_token');
};

export const getStoredRefreshToken = (): string | null => {
  return localStorage.getItem('skincare_refresh_token') || sessionStorage.getItem('skincare_refresh_token');
};

export const hasActiveSessionFlag = (): boolean => {
  return localStorage.getItem('skincare_has_session') === '1' || sessionStorage.getItem('skincare_has_session') === '1';
};

export const getStoredUser = (): any | null => {
  const raw = localStorage.getItem('skincare_user') || sessionStorage.getItem('skincare_user');
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export const saveAuthSession = (
  accessToken: string,
  refreshToken: string | undefined,
  user: any,
  rememberMe: boolean = true
) => {
  const target = rememberMe ? localStorage : sessionStorage;
  const other = rememberMe ? sessionStorage : localStorage;

  other.removeItem('skincare_token');
  other.removeItem('skincare_refresh_token');
  other.removeItem('skincare_user');
  other.removeItem('skincare_has_session');

  localStorage.setItem('skincare_remember_me', rememberMe ? '1' : '0');
  target.setItem('skincare_has_session', '1');
  target.setItem('skincare_token', accessToken);
  if (refreshToken) {
    target.setItem('skincare_refresh_token', refreshToken);
  }
  target.setItem('skincare_user', JSON.stringify(user));
};

export const clearAuthSession = () => {
  localStorage.removeItem('skincare_token');
  localStorage.removeItem('skincare_refresh_token');
  localStorage.removeItem('skincare_user');
  localStorage.removeItem('skincare_has_session');
  sessionStorage.removeItem('skincare_token');
  sessionStorage.removeItem('skincare_refresh_token');
  sessionStorage.removeItem('skincare_user');
  sessionStorage.removeItem('skincare_has_session');
};

export const getAuthHeader = (): HeadersInit => {
  const token = getStoredToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

let inFlightRefresh: Promise<string | null> | null = null;

export async function refreshAccessToken(): Promise<string | null> {
  if (inFlightRefresh) {
    return inFlightRefresh;
  }

  inFlightRefresh = (async () => {
    try {
      const storedRefresh = getStoredRefreshToken();
      if (!storedRefresh && !hasActiveSessionFlag()) {
        return null;
      }
      const res = await fetch(`${API_BASE}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: storedRefresh || null }),
      });

      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          clearAuthSession();
        }
        return null;
      }

      const data = await res.json();
      if (data?.access_token) {
        const rememberMe = localStorage.getItem('skincare_remember_me') !== '0';
        saveAuthSession(data.access_token, data.refresh_token, data.user, rememberMe);
        window.dispatchEvent(new CustomEvent('skincare:session-refreshed', { detail: data }));
        return data.access_token as string;
      }
      return null;
    } catch {
      return null;
    } finally {
      inFlightRefresh = null;
    }
  })();

  return inFlightRefresh;
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  const isAuthEndpoint =
    endpoint.startsWith('/auth/login') ||
    endpoint.startsWith('/auth/register') ||
    endpoint.startsWith('/auth/refresh') ||
    endpoint.startsWith('/auth/forgot-password') ||
    endpoint.startsWith('/auth/reset-password');

  const doFetch = async () => {
    const headers: HeadersInit = {
      ...getAuthHeader(),
      ...(options.headers || {}),
    };
    return fetch(url, {
      ...options,
      credentials: 'include',
      headers,
    });
  };

  let res = await doFetch();

  if (res.status === 401 && !isAuthEndpoint) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      res = await doFetch();
    }
  }

  if (res.status === 401) {
    if (!isAuthEndpoint) {
      clearAuthSession();
      if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/register')) {
        window.location.href = '/login?expired=1';
      }
      throw new AuthSessionError('Your session has expired. Please log in again.');
    }
    const errBody = await res.json().catch(() => ({}));
    throw new AuthSessionError(errBody.detail || 'Invalid credentials.');
  }

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.detail || errorData.message || `Request failed with status ${res.status}`);
  }

  return await res.json();
}

// Dedicated helper for multipart file uploads (Skin analysis & before/after images)
export async function apiUpload<T>(endpoint: string, formData: FormData): Promise<T> {
  const url = `${API_BASE}${endpoint}`;

  const doUpload = async () => {
    const authHeaders = getAuthHeader();
    return fetch(url, {
      method: 'POST',
      credentials: 'include',
      headers: {
        ...authHeaders,
      },
      body: formData,
    });
  };

  let res = await doUpload();

  if (res.status === 401) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      res = await doUpload();
    }
  }

  if (res.status === 401) {
    clearAuthSession();
    if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/register')) {
      window.location.href = '/login?expired=1';
    }
    throw new AuthSessionError('Your session has expired. Please log in again.');
  }

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.detail || errorData.message || 'Image processing failed.');
  }

  return await res.json();
}
