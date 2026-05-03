import axios from 'axios';

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, // Required for cookies (accessToken/refreshToken)
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * The backend's TransformInterceptor wraps ALL responses in:
 * { statusCode: number, message: string, data: T }
 *
 * This response interceptor unwraps the `data` field automatically
 * so every service can work with the actual payload directly.
 */
apiClient.interceptors.response.use(
  (response) => {
    // Unwrap the TransformInterceptor envelope if present
    if (
      response.data &&
      typeof response.data === 'object' &&
      'data' in response.data &&
      'statusCode' in response.data
    ) {
      response.data = response.data.data;
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // If unauthorized and not already retrying, try to refresh token
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        await axios.post(
          `${BASE_URL}/auth/refresh`,
          {},
          { withCredentials: true }
        );
        return apiClient(originalRequest);
      } catch (refreshError) {
        // Redirect to login only from non-login pages AND if it wasn't a "getMe" or "refresh" request
        const isAuthCheck = originalRequest.url?.includes('/auth/me') || originalRequest.url?.includes('/auth/refresh');
        if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login') && !isAuthCheck) {
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
