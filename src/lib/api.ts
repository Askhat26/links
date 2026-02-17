// ── Centralized API Client ──
// Connects to the external Node.js/Express backend.
// All dashboard pages use this client via React Query hooks.

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

function getToken(): string | null {
  return localStorage.getItem("auth_token");
}

export function setToken(token: string) {
  localStorage.setItem("auth_token", token);
}

export function clearToken() {
  localStorage.removeItem("auth_token");
}

export function isAuthenticated(): boolean {
  return !!getToken();
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ message: res.statusText }));
    throw new ApiError(body.message || res.statusText, res.status);
  }

  // 204 No Content
  if (res.status === 204) return undefined as T;
  return res.json();
}

// ── Upload helper (multipart) ──
async function upload<T>(endpoint: string, formData: FormData): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${endpoint}`, {
    method: "POST",
    headers,
    body: formData,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ message: res.statusText }));
    throw new ApiError(body.message || res.statusText, res.status);
  }
  return res.json();
}

// ═══════════════════════════════════════════
// AUTH
// ═══════════════════════════════════════════
export interface AuthResponse {
  token: string;
  user: { id: string; name: string; email: string };
}

export const authApi = {
  login: (email: string, password: string) =>
    request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  register: (name: string, email: string, password: string) =>
    request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    }),

  forgotPassword: (email: string) =>
    request<{ message: string }>("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),

  me: () => request<{ user: AuthResponse["user"] }>("/auth/me"),
};

// ═══════════════════════════════════════════
// PROFILE
// ═══════════════════════════════════════════
export interface Profile {
  id: string;
  name: string;
  username: string;
  email: string;
  bio: string;
  website: string;
  location: string;
  avatar_url: string | null;
}

export const profileApi = {
  get: () => request<Profile>("/profile"),

  update: (data: Partial<Profile>) =>
    request<Profile>("/profile", {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  uploadAvatar: (file: File) => {
    const fd = new FormData();
    fd.append("avatar", file);
    return upload<{ avatar_url: string }>("/profile/avatar", fd);
  },

  changePassword: (currentPassword: string, newPassword: string) =>
    request<{ message: string }>("/profile/password", {
      method: "PUT",
      body: JSON.stringify({ currentPassword, newPassword }),
    }),

  deleteAccount: () =>
    request<void>("/profile", { method: "DELETE" }),
};

// ═══════════════════════════════════════════
// LINKS
// ═══════════════════════════════════════════
export interface LinkItem {
  id: string;
  title: string;
  url: string;
  enabled: boolean;
  position: number;
}

export const linksApi = {
  list: () => request<LinkItem[]>("/links"),

  create: (data: { title: string; url: string }) =>
    request<LinkItem>("/links", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (id: string, data: Partial<LinkItem>) =>
    request<LinkItem>(`/links/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    request<void>(`/links/${id}`, { method: "DELETE" }),

  reorder: (orderedIds: string[]) =>
    request<void>("/links/reorder", {
      method: "PUT",
      body: JSON.stringify({ orderedIds }),
    }),
};

// ═══════════════════════════════════════════
// ANALYTICS
// ═══════════════════════════════════════════
export interface AnalyticsOverview {
  totalViews: number;
  totalClicks: number;
  qrScans: number;
  pdfDownloads: number;
  viewsChange: string;
  clicksChange: string;
  qrChange: string;
  pdfChange: string;
}

export interface TimeSeriesPoint {
  date: string;
  views: number;
  clicks: number;
}

export interface TopLink {
  name: string;
  clicks: number;
  trend: number;
}

export interface TrafficSource {
  name: string;
  value: number;
}

export interface AnalyticsData {
  overview: AnalyticsOverview;
  timeSeries: TimeSeriesPoint[];
  topLinks: TopLink[];
  sources: TrafficSource[];
}

export const analyticsApi = {
  get: (range: string) =>
    request<AnalyticsData>(`/analytics?range=${range}`),

  trackEvent: (type: string, linkId?: string, referrer?: string) =>
    request<void>("/analytics/track", {
      method: "POST",
      body: JSON.stringify({ type, linkId, referrer }),
    }),
};

// ═══════════════════════════════════════════
// APPEARANCE
// ═══════════════════════════════════════════
export interface AppearanceSettings {
  accent_color: string;
  bg_style: string;
  custom_bg: string;
  font: string;
  button_style: string;
  layout: string;
  dark_mode: boolean;
  hide_avatar: boolean;
}

export const appearanceApi = {
  get: () => request<AppearanceSettings>("/appearance"),

  update: (data: Partial<AppearanceSettings>) =>
    request<AppearanceSettings>("/appearance", {
      method: "PUT",
      body: JSON.stringify(data),
    }),
};

// ═══════════════════════════════════════════
// PDF CARD
// ═══════════════════════════════════════════
export interface PdfCardSettings {
  template: string;
  theme_label: string;
  name: string;
  title: string;
  email: string;
  phone: string;
  website: string;
  location: string;
  bio: string;
  photo_url: string | null;
}

export const pdfCardApi = {
  get: () => request<PdfCardSettings>("/pdf-card"),

  update: (data: Partial<PdfCardSettings>) =>
    request<PdfCardSettings>("/pdf-card", {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  uploadPhoto: (file: File) => {
    const fd = new FormData();
    fd.append("photo", file);
    return upload<{ photo_url: string }>("/pdf-card/photo", fd);
  },
};

// ═══════════════════════════════════════════
// NOTIFICATIONS
// ═══════════════════════════════════════════
export interface NotificationPrefs {
  emailDigest: boolean;
  linkClicks: boolean;
  weeklyReport: boolean;
  newFollower: boolean;
  productUpdates: boolean;
  securityAlerts: boolean;
}

export const notificationsApi = {
  get: () => request<NotificationPrefs>("/notifications"),

  update: (data: Partial<NotificationPrefs>) =>
    request<NotificationPrefs>("/notifications", {
      method: "PUT",
      body: JSON.stringify(data),
    }),
};

// ═══════════════════════════════════════════
// DASHBOARD OVERVIEW
// ═══════════════════════════════════════════
export interface DashboardStats {
  totalLinks: number;
  totalViews: number;
  totalClicks: number;
  clickRate: number;
  linksChange: string;
  viewsChange: string;
  clicksChange: string;
  rateChange: string;
}

export interface RecentLink {
  name: string;
  url: string;
  clicks: number;
}

export interface DashboardOverview {
  stats: DashboardStats;
  recentLinks: RecentLink[];
}

export const dashboardApi = {
  overview: () => request<DashboardOverview>("/dashboard"),
};

// ═══════════════════════════════════════════
// PUBLIC PROFILE
// ═══════════════════════════════════════════
export interface PublicProfile {
  name: string;
  username: string;
  bio: string;
  avatar_url: string | null;
  appearance: AppearanceSettings;
  links: { id: string; title: string; url: string }[];
}

export const publicApi = {
  getProfile: (username: string) =>
    request<PublicProfile>(`/public/${username}`),
};
