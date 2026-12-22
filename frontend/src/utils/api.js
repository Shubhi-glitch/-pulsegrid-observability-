export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export async function loginUser(email, password) {
  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Login failed");
  return data;
}

export async function verifyToken(token) {
  try {
    const res = await fetch(`${API_URL}/api/auth/verify`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.ok;
  } catch {
    return false;
  }
}

export function getToken() {
  return localStorage.getItem("pg_token");
}

export function setToken(token) {
  localStorage.setItem("pg_token", token);
}

export function clearToken() {
  localStorage.removeItem("pg_token");
  localStorage.removeItem("pg_auth");
}

async function settingsRequest(options) {
  const res = await fetch(`${API_URL}/api/settings`, {
    ...options,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Settings request failed");
  return data;
}

export const getSettings = () => settingsRequest();
export const saveSettings = (settings) => settingsRequest({ method: "PUT", body: JSON.stringify(settings) });
