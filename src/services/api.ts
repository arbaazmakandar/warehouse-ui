import axios from "axios";
import type {
  AxiosError,
  InternalAxiosRequestConfig,
} from "axios";

export const ACCESS_TOKEN_KEY =
  "warehouse_access_token";
export const REFRESH_TOKEN_KEY =
  "warehouse_refresh_token";

const baseURL = import.meta.env.VITE_API_BASE_URL;

if (!baseURL) {
  throw new Error(
    "Set VITE_API_BASE_URL, REACT_APP_API_BASE_URL, or VITE_BACKEND_URL.",
  );
}

const api = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 6000,
});

// Separate instance: refresh requests must not enter the
// normal API response interceptor.
const refreshApi = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 6000,
});

interface RefreshResponse {
  access: string;
}

interface RetryConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

let refreshPromise: Promise<string> | null = null;

// Attach the current access token to every API request.
api.interceptors.request.use((config) => {
  const accessToken = localStorage.getItem(
    ACCESS_TOKEN_KEY,
  );

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});

// Refresh the access token when an API request returns 401.
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as
      | RetryConfig
      | undefined;

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      originalRequest.url?.includes(
        "/api/auth/login/",
      ) ||
      originalRequest.url?.includes(
        "/api/auth/token/refresh/",
      ) ||
      originalRequest.url?.includes(
        "/api/auth/logout/",
      )
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    const refreshToken = localStorage.getItem(
      REFRESH_TOKEN_KEY,
    );

    if (!refreshToken) {
      localStorage.removeItem(ACCESS_TOKEN_KEY);
      localStorage.removeItem(REFRESH_TOKEN_KEY);
      window.location.href = "/login";

      return Promise.reject(error);
    }

    try {
      if (!refreshPromise) {
        refreshPromise = refreshApi
          .post<RefreshResponse>(
            "/api/auth/token/refresh/",
            {
              refresh: refreshToken,
            },
          )
          .then((response) => {
            const newAccessToken =
              response.data.access;

            localStorage.setItem(
              ACCESS_TOKEN_KEY,
              newAccessToken,
            );

            return newAccessToken;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      const newAccessToken = await refreshPromise;

      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

      return api(originalRequest);
    } catch (refreshError) {
      const refreshAxiosError =
        refreshError as AxiosError;

      const status =
        refreshAxiosError.response?.status;

      // Only clear the session when the refresh token
      // is actually rejected by the backend.
      if (status === 400 || status === 401) {
        localStorage.removeItem(ACCESS_TOKEN_KEY);
        localStorage.removeItem(
          REFRESH_TOKEN_KEY,
        );

        if (
          window.location.pathname !== "/login"
        ) {
          window.location.href = "/login";
        }
      }

      // Network errors, timeouts and server errors
      // must not destroy the user's session.
      return Promise.reject(refreshError);
    }
  },
);

export default api;
