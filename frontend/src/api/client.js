function resolveApiBase() {
  const raw = import.meta.env.VITE_API_URL?.trim();
  if (!raw) return "/api";
  const withScheme = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  const trimmed = withScheme.replace(/\/+$/, "");
  return trimmed.endsWith("/api") ? trimmed : `${trimmed}/api`;
}

const API_BASE = resolveApiBase();
const TOKEN_KEY = "lms_auth_token";

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export function formatApiError(data) {
  if (!data) return "An unexpected error occurred.";
  if (typeof data === "string") return data;
  if (data.detail) return data.detail;
  if (Array.isArray(data.non_field_errors)) return data.non_field_errors.join(" ");
  const messages = [];
  for (const [field, value] of Object.entries(data)) {
    if (Array.isArray(value)) {
      messages.push(`${field}: ${value.join(" ")}`);
    } else if (typeof value === "string") {
      messages.push(`${field}: ${value}`);
    }
  }
  return messages.length ? messages.join(" | ") : "Request failed.";
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Token ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(formatApiError(data));
    error.status = response.status;
    error.data = data;
    throw error;
  }
  return data;
}

export const authApi = {
  login: (payload) => request("/auth/login/", { method: "POST", body: JSON.stringify(payload) }),
  register: (payload) => request("/auth/register/", { method: "POST", body: JSON.stringify(payload) }),
  logout: () => request("/auth/logout/", { method: "POST" }),
  me: () => request("/auth/me/"),
};

export const libraryApi = {
  getDashboard: () => request("/dashboard/"),
  getChoices: () => request("/choices/"),

  listMembers: (search = "") =>
    request(`/members/${search ? `?search=${encodeURIComponent(search)}` : ""}`),
  createMember: (payload) => request("/members/", { method: "POST", body: JSON.stringify(payload) }),
  updateMember: (id, payload) =>
    request(`/members/${id}/`, { method: "PATCH", body: JSON.stringify(payload) }),
  deleteMember: (id) => request(`/members/${id}/`, { method: "DELETE" }),

  listBooks: (search = "", availableOnly = false) => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (availableOnly) params.set("available_only", "true");
    const qs = params.toString();
    return request(`/books/${qs ? `?${qs}` : ""}`);
  },
  createBook: (payload) => request("/books/", { method: "POST", body: JSON.stringify(payload) }),
  updateBook: (id, payload) =>
    request(`/books/${id}/`, { method: "PATCH", body: JSON.stringify(payload) }),
  deleteBook: (id) => request(`/books/${id}/`, { method: "DELETE" }),

  listBorrowedBooks: (search = "", overdueOnly = false) => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (overdueOnly) params.set("overdue", "true");
    const qs = params.toString();
    return request(`/borrowed-books/${qs ? `?${qs}` : ""}`);
  },
  lendBooks: (payload) =>
    request("/borrowed-books/lend/", { method: "POST", body: JSON.stringify(payload) }),
  updateBorrowedBook: (id, payload) =>
    request(`/borrowed-books/${id}/`, { method: "PATCH", body: JSON.stringify(payload) }),
  deleteBorrowedBook: (id) => request(`/borrowed-books/${id}/`, { method: "DELETE" }),
  returnBorrowedBook: (id, payload = {}) =>
    request(`/borrowed-books/${id}/return/`, { method: "POST", body: JSON.stringify(payload) }),

  listPayments: (search = "") =>
    request(`/payments/${search ? `?search=${encodeURIComponent(search)}` : ""}`),
  deletePayment: (id) => request(`/payments/${id}/`, { method: "DELETE" }),
};
