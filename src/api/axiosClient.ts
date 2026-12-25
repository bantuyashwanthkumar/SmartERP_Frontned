import axios from 'axios';

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export const USE_DEMO_DATA =
  import.meta.env.VITE_USE_DEMO_DATA !== 'false';

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axiosClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401 && !USE_DEMO_DATA) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('smarterp_user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    // Surface FastAPI's explanation instead of "Request failed with status code 400"
    const detail = error.response?.data?.detail;
    if (typeof detail === 'string') {
      error.message = detail;
    } else if (Array.isArray(detail) && detail[0]?.msg) {
      error.message = `${detail[0].loc?.at(-1) ?? 'Request'}: ${detail[0].msg}`;
    } else if (!error.response) {
      error.message = `Cannot reach the SmartERP API at ${API_BASE_URL}`;
    }
    return Promise.reject(error);
  }
);

/**
 * Loads a list endpoint in a fixed order, since the endpoints do not agree on one.
 * The trailing slash avoids a FastAPI redirect.
 */
export async function fetchList<T extends { id: number }>(
  path: string,
  order: 'newest' | 'oldest' = 'newest'
): Promise<T[]> {
  const { data } = await axiosClient.get<T[]>(`/api/v1/${path}/`, { params: { limit: 1000 } });
  return data.sort((a, b) => (order === 'newest' ? b.id - a.id : a.id - b.id));
}

export default axiosClient;
