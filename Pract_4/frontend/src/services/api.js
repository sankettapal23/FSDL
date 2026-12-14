import axios from "axios";

const API_ORIGIN = import.meta.env.VITE_API_URL || "http://localhost:3000";

const api = axios.create({
  baseURL: `${API_ORIGIN}/api`,
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthRequest = error.config?.url?.startsWith("/auth/");
    if (error.response?.status === 401 && !isAuthRequest) {
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("user");
      window.dispatchEvent(new Event("auth-change"));
    }
    return Promise.reject(error);
  }
);

export function extractApiError(error) {
  const data = error.response?.data;
  if (data) {
    const details = Array.isArray(data.details) ? data.details.join("; ") : "";
    const baseMsg = data.message || data.error || "Request failed";
    return details ? `${baseMsg}: ${details}` : baseMsg;
  }
  return error.message || "Network error";
}

export default api;
