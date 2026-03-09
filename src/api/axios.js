import axios from 'axios';
import { refreshAccessToken } from '../service/authEndpoint';

// Create axios instance with base URL from environment variable
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:7179/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Track if we're currently refreshing to avoid multiple refresh calls
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Public endpoints that don't require authentication
const publicEndpoints = ['/auth/post-payment-login', '/auth/refresh', '/auth/login', '/auth/register'];

// Request interceptor - prioritize ACCESS token over TX_PAYMENT token
api.interceptors.request.use(
  (config) => {
    // Check if this is a public endpoint
    const isPublicEndpoint = publicEndpoints.some(endpoint => config.url?.includes(endpoint));
    
    // Skip adding Authorization header for public endpoints
    if (isPublicEndpoint) {
      return config;
    }

    // Get tokens from sessionStorage (synced from AuthContext)
    // Priority: ACCESS token > TX_PAYMENT token
    const accessToken = sessionStorage.getItem('accessToken');
    const txPaymentToken = sessionStorage.getItem('txPaymentToken');
    const token = accessToken || txPaymentToken;

    if (token && !config.headers.Authorization) {
      // Only add Authorization header if not already set (some endpoints set it explicitly)
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - handle 401 with automatic token refresh
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Check if error is 401 and we have an access token (not payment token)
    const accessToken = sessionStorage.getItem('accessToken');
    if (error.response?.status === 401 && accessToken && !originalRequest._retry) {
      // If we're already refreshing, queue this request
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // Attempt to refresh the token
        const refreshResponse = await refreshAccessToken();
        const newAccessToken = refreshResponse.accessToken;

        // Update access token in sessionStorage
        sessionStorage.setItem('accessToken', newAccessToken);

        // Process queued requests
        processQueue(null, newAccessToken);

        // Update the original request with new token
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

        // Retry the original request
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed, clear all tokens and redirect to login
        processQueue(refreshError, null);
        sessionStorage.removeItem('accessToken');
        sessionStorage.removeItem('txPaymentToken');

        // Redirect to login page
        if (window.location.pathname !== '/auth') {
          window.location.href = '/auth';
        }

        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // For other errors or if no access token, just reject
    return Promise.reject(error);
  }
);

export default api;
