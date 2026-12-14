import api, { extractApiError } from "./api";

export function getStoredToken() {
  return sessionStorage.getItem("token");
}

export function getStoredUser() {
  const raw = sessionStorage.getItem("user");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function loginUser(email, password) {
  try {
    const response = await api.post("/auth/login", { email, password });
    sessionStorage.setItem("token", response.data.token);
    sessionStorage.setItem("user", JSON.stringify(response.data.user));
    window.dispatchEvent(new Event("auth-change"));
    return response.data.user;
  } catch (error) {
    throw new Error(extractApiError(error));
  }
}

export async function registerUser(name, email, password) {
  try {
    const response = await api.post("/auth/register", { name, email, password });
    return response.data;
  } catch (error) {
    throw new Error(extractApiError(error));
  }
}

export function logoutUser() {
  sessionStorage.removeItem("token");
  sessionStorage.removeItem("user");
  window.dispatchEvent(new Event("auth-change"));
}
