import axios from "axios";
import { useAuthStore } from "@/store/authStore";

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8080";

// Create separate instance without interceptors for token refresh
export const tokenRefreshInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: any) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token!);
    }
  });

  failedQueue = [];
};

// Add a request interceptor
api.interceptors.request.use(
  (config) => {
    const accessToken = useAuthStore.getState().accessToken;
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // If refresh is already happening, queue the request
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve: (token: string) => {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              resolve(api(originalRequest));
            },
            reject: (err: any) => {
              reject(err);
            },
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = useAuthStore.getState().refreshToken;

      if (!refreshToken) {
        useAuthStore.getState().logout();
        // Optionally, redirect to the login page
        window.location.replace("/login");
        return Promise.reject(error);
      }

      try {
        const response = await tokenRefreshInstance.post(
          "/v1/auth/token/refresh",
          {
            token: refreshToken,
          }
        );

        const { accessToken, refreshToken: newRefreshToken } = response.data;

        // Update the tokens in store
        useAuthStore
          .getState()
          .setTokens(accessToken.token, newRefreshToken.token);

        processQueue(null, accessToken.token);

        // Retry the original failed request
        originalRequest.headers.Authorization = ` Bearer ${accessToken.token}`;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);

        useAuthStore.getState().logout();
        window.location.replace("/login");
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;
