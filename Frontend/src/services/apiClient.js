import axios from "axios";

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

const TOKEN_STORAGE_KEY = "optpath_jwt_token";

export function getStoredToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export function extractApiError(error, fallbackMessage = "Something went wrong. Please try again.") {
  if (!error) return { message: fallbackMessage, fieldErrors: {}, status: 0 };

  if (error.response) {
    const { status, data } = error.response;
    const message =
      (data && typeof data === "object" && data.message) ||
      (typeof data === "string" && data) ||
      fallbackMessage;
    const fieldErrors =
      data && typeof data === "object" && data.fieldErrors ? data.fieldErrors : {};
    return { message, fieldErrors, status };
  }

  if (error.request) {
    return {
      message: "Cannot reach the OPTpath server. Make sure the backend is running on " + API_BASE_URL,
      fieldErrors: {},
      status: 0,
    };
  }

  return { message: error.message || fallbackMessage, fieldErrors: {}, status: 0 };
}

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || "";
    const isAuthAttempt = url.includes("/api/auth/login") || url.includes("/api/auth/register");

    if (status === 401 && !isAuthAttempt && getStoredToken()) {
      setStoredToken(null);
      window.dispatchEvent(new CustomEvent("optpath:unauthorized"));
    }
    return Promise.reject(error);
  }
);

export default apiClient;
