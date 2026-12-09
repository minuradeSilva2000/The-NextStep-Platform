import axios from 'axios';

const normalizeApiUrl = (rawUrl?: string) => {
  const fallback = 'http://localhost:5000/api';
  const value = rawUrl?.trim();

  if (!value) {
    return fallback;
  }

  if (value.startsWith(':')) {
    return `http://localhost${value}`;
  }

  const sanitizeKnownWrongPaths = (url: string) => {
    // Convert common full endpoint values into the API base URL.
    const trimmed = url.replace(/\/+$/, '');
    if (/\/api\/health$/i.test(trimmed)) {
      return trimmed.replace(/\/health$/i, '');
    }
    if (/\/api\/auth\/login$/i.test(trimmed)) {
      return trimmed.replace(/\/auth\/login$/i, '');
    }
    return trimmed;
  };

  if (value.startsWith('http://') || value.startsWith('https://')) {
    return sanitizeKnownWrongPaths(value);
  }

  if (value.startsWith('/')) {
    if (typeof window !== 'undefined') {
      return sanitizeKnownWrongPaths(`${window.location.origin}${value}`);
    }
    return fallback;
  }

  return sanitizeKnownWrongPaths(`http://${value}`);
};

const API_URL = normalizeApiUrl(process.env.NEXT_PUBLIC_API_URL);

const axiosInstance = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

// Attach access token from memory on every request
axiosInstance.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = sessionStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Refresh token on 401
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const { data } = await axios.post(`${API_URL}/auth/refresh`, {}, { withCredentials: true });
        const newToken: string = data.data.accessToken;
        sessionStorage.setItem('access_token', newToken);
        original.headers.Authorization = `Bearer ${newToken}`;
        return axiosInstance(original);
      } catch {
        sessionStorage.removeItem('access_token');
        if (typeof document !== 'undefined') {
          const secure = window.location.protocol === 'https:' ? '; Secure' : '';
          document.cookie = `nextstep_auth=; Path=/; Max-Age=0; SameSite=Lax${secure}`;
          document.cookie = `nextstep_role=; Path=/; Max-Age=0; SameSite=Lax${secure}`;
        }
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
