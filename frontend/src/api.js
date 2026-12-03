// Single API client used by every component.
// - Uses relative "/api" paths (the Vite dev server proxies them to Express)
// - Attaches the JWT automatically
// - Normalises errors so the UI always receives { status, message, errors }

const BASE = "/api";
const TOKEN_KEY = "ceh_token";

export class ApiError extends Error {
  constructor(status, message, errors = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export async function api(path, { method = "GET", body, token } = {}) {
  const headers = { "Content-Type": "application/json" };
  const authToken = token !== undefined ? token : getToken();
  if (authToken) headers.Authorization = `Bearer ${authToken}`;

  let response;
  try {
    response = await fetch(BASE + path, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, "Cannot reach the server. Is the backend running?", {});
  }

  let data = null;
  if (response.status !== 204) {
    try {
      data = await response.json();
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    if (response.status === 401 && getToken()) {
      setToken(null);
      window.dispatchEvent(new Event("ceh:unauthorized"));
    }
    throw new ApiError(
      response.status,
      (data && data.message) || `Request failed with status ${response.status}`,
      (data && data.errors) || {}
    );
  }

  return data;
}

export const authApi = {
  signup: (payload) => api("/auth/signup", { method: "POST", body: payload }),
  login: (payload) => api("/auth/login", { method: "POST", body: payload }),
  me: () => api("/auth/me"),
};

export const eventsApi = {
  list: (params = {}) => api(`/events?${new URLSearchParams(params)}`),
  create: (payload) => api("/events", { method: "POST", body: payload }),
  update: (id, payload) => api(`/events/${id}`, { method: "PUT", body: payload }),
  remove: (id) => api(`/events/${id}`, { method: "DELETE" }),
};

export const registrationsApi = {
  list: (params = {}) => api(`/registrations?${new URLSearchParams(params)}`),
  create: (payload) => api("/registrations", { method: "POST", body: payload }),
  update: (id, payload) => api(`/registrations/${id}`, { method: "PUT", body: payload }),
  remove: (id) => api(`/registrations/${id}`, { method: "DELETE" }),
};

export const statsApi = {
  summary: () => api("/stats/summary"),
};

export const metaApi = {
  options: () => api("/meta"),
};
