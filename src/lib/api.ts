// src/lib/api.ts
// ── Centralized API Client ──
// Connects to the external Node.js/Express backend.

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

// ─────────────────────────────────────────────────────────────
// Token helpers
// ─────────────────────────────────────────────────────────────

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

// ─────────────────────────────────────────────────────────────
// Core request helpers
// ─────────────────────────────────────────────────────────────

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
    const body = await res
      .json()
      .catch(() => ({ message: res.statusText, error: res.statusText }));
    throw new ApiError(
      body.error || body.message || res.statusText,
      res.status
    );
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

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
    const body = await res
      .json()
      .catch(() => ({ message: res.statusText, error: res.statusText }));
    throw new ApiError(
      body.error || body.message || res.statusText,
      res.status
    );
  }

  return res.json();
}

// ─────────────────────────────────────────────────────────────
// Shared backend type helpers
// ─────────────────────────────────────────────────────────────

// /api/profile response shape
type BackendProfile = {
  id: string;
  email: string;
  full_name: string;
  username: string;
  role?: "user" | "admin";
  bio: string;
  location: string;
  avatar_url: string | null;
  email_weekly: boolean;
  click_alerts: boolean;
  security_alerts: boolean;
};

// appearance_settings document
type BackendAppearance = {
  accent_color: string;
  bg_style: "solid" | "gradient" | "mesh";
  font_family: string;
  button_radius: "sm" | "md" | "lg" | "full";
  dark_mode: boolean;
  show_avatar: boolean;
};

// pdf_card_settings document
type BackendPdfCard = {
  template: string;
  theme: string;
  name: string;
  title: string;
  email: string;
  phone: string;
  website: string;
  bio: string;
  photo_url: string | null;
};

function isBackendAppearance(val: any): val is BackendAppearance {
  return val && typeof val === "object" && "accent_color" in val;
}

function isBackendPdfCard(val: any): val is BackendPdfCard {
  return val && typeof val === "object" && "template" in val;
}

// ─────────────────────────────────────────────────────────────
// AUTH
// ─────────────────────────────────────────────────────────────

export interface AuthResponse {
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
    role?: "user" | "admin";
  };
}

type BackendAuthUser = {
  id: string;
  email: string;
  full_name: string;
  role?: "user" | "admin";
};

export const authApi = {
  login: async (email: string, password: string): Promise<AuthResponse> => {
    const res = await request<{ token: string; user: BackendAuthUser }>(
      "/auth/login",
      {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }
    );

    return {
      token: res.token,
      user: {
        id: res.user.id,
        email: res.user.email,
        name: res.user.full_name,
        role: res.user.role || "user",
      },
    };
  },

  register: async (
    name: string,
    email: string,
    password: string
  ): Promise<AuthResponse> => {
    const res = await request<{ token: string; user: BackendAuthUser }>(
      "/auth/register",
      {
        method: "POST",
        body: JSON.stringify({ full_name: name, email, password }),
      }
    );

    return {
      token: res.token,
      user: {
        id: res.user.id,
        email: res.user.email,
        name: res.user.full_name,
        role: res.user.role || "user",
      },
    };
  },

  forgotPassword: (email: string) =>
    request<{ message: string }>("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),

  // Backend has no /auth/me; derive from /profile
  me: async () => {
    const p = await request<BackendProfile>("/profile");
    return {
      user: {
        id: p.id,
        name: p.full_name,
        email: p.email,
        role: p.role || "user",
      },
    };
  },
};

// ─────────────────────────────────────────────────────────────
// PROFILE
// ─────────────────────────────────────────────────────────────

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
  get: async (): Promise<Profile> => {
    const p = await request<BackendProfile>("/profile");
    return {
      id: p.id,
      name: p.full_name,
      username: p.username,
      email: p.email,
      bio: p.bio,
      website: "", // not stored in backend
      location: p.location,
      avatar_url: p.avatar_url,
    };
  },

  update: async (data: Partial<Profile>): Promise<Profile> => {
    const payload: any = {};
    if (data.name !== undefined) payload.full_name = data.name;
    if (data.username !== undefined) payload.username = data.username;
    if (data.bio !== undefined) payload.bio = data.bio;
    if (data.location !== undefined) payload.location = data.location;

    await request<{ message: string }>("/profile", {
      method: "PUT",
      body: JSON.stringify(payload),
    });

    return profileApi.get();
  },

  uploadAvatar: (file: File) => {
    const fd = new FormData();
    fd.append("avatar", file);
    return upload<{ avatar_url: string }>("/profile/avatar", fd);
  },

  changePassword: (currentPassword: string, newPassword: string) =>
    request<{ message: string }>("/profile/password", {
      method: "PUT",
      body: JSON.stringify({
        current_password: currentPassword,
        new_password: newPassword,
      }),
    }),

  deleteAccount: () =>
    request<void>("/profile/account", {
      method: "DELETE",
    }),

  // NEW: user self-serve plan selection
  updatePlan: (plan: string) =>
    request<{
      id: string;
      email: string;
      full_name: string;
      username: string;
      role?: "user" | "admin";
      plan: string;
      plan_status: string;
      plan_renewal_date: string | null;
    }>("/profile/plan", {
      method: "PUT",
      body: JSON.stringify({ plan }),
    }),
};

// ─────────────────────────────────────────────────────────────
// LINKS
// ─────────────────────────────────────────────────────────────

export interface LinkItem {
  id: string;
  title: string;
  url: string;
  enabled: boolean;
  position: number;
}

export const linksApi = {
  // Map Mongo _id -> id for frontend
  list: async (): Promise<LinkItem[]> => {
    const data = await request<any[]>("/links");
    return data.map((l) => ({
      id: l.id ?? l._id,
      title: l.title,
      url: l.url,
      enabled: l.enabled,
      position: l.position,
    }));
  },

  create: async (data: { title: string; url: string }): Promise<LinkItem> => {
    const l = await request<any>("/links", {
      method: "POST",
      body: JSON.stringify(data),
    });
    return {
      id: l.id ?? l._id,
      title: l.title,
      url: l.url,
      enabled: l.enabled,
      position: l.position,
    };
  },

  update: async (
    id: string,
    data: Partial<LinkItem>
  ): Promise<LinkItem> => {
    const l = await request<any>(`/links/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
    return {
      id: l.id ?? l._id,
      title: l.title,
      url: l.url,
      enabled: l.enabled,
      position: l.position,
    };
  },

  delete: (id: string) =>
    request<void>(`/links/${id}`, {
      method: "DELETE",
    }),

  // Backend expects: { order: [{ id, position }] }
  reorder: (orderedIds: string[]) =>
    request<void>("/links/reorder", {
      method: "PUT",
      body: JSON.stringify({
        order: orderedIds.map((id, index) => ({ id, position: index })),
      }),
    }),
};

// ─────────────────────────────────────────────────────────────
// APPEARANCE
// ─────────────────────────────────────────────────────────────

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

function mapAppearanceFromBackend(
  a: BackendAppearance | {}
): AppearanceSettings {
  if (!isBackendAppearance(a)) {
    return {
      accent_color: "#6366f1",
      bg_style: "solid",
      custom_bg: "",
      font: "Inter",
      button_style: "md",
      layout: "default",
      dark_mode: false,
      hide_avatar: false,
    };
  }

  return {
    accent_color: a.accent_color,
    bg_style: a.bg_style,
    custom_bg: "",
    font: a.font_family,
    button_style: a.button_radius,
    layout: "default",
    dark_mode: a.dark_mode,
    hide_avatar: !a.show_avatar,
  };
}

export const appearanceApi = {
  get: async (): Promise<AppearanceSettings> => {
    const a = await request<BackendAppearance | {}>("/appearance");
    return mapAppearanceFromBackend(a);
  },

  update: async (
    data: Partial<AppearanceSettings>
  ): Promise<AppearanceSettings> => {
    const payload: any = {};
    if (data.accent_color !== undefined) payload.accent_color = data.accent_color;
    if (data.bg_style !== undefined) payload.bg_style = data.bg_style;
    if (data.font !== undefined) payload.font_family = data.font;
    if (data.button_style !== undefined)
      payload.button_radius = data.button_style;
    if (data.dark_mode !== undefined) payload.dark_mode = data.dark_mode;
    if (data.hide_avatar !== undefined)
      payload.show_avatar = !data.hide_avatar;

    await request<{ message: string }>("/appearance", {
      method: "PUT",
      body: JSON.stringify(payload),
    });

    return appearanceApi.get();
  },
};

// ─────────────────────────────────────────────────────────────
// PDF CARD
// ─────────────────────────────────────────────────────────────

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
  get: async (): Promise<PdfCardSettings> => {
    const c = await request<BackendPdfCard | {}>("/pdf-card");

    if (!isBackendPdfCard(c)) {
      return {
        template: "classic",
        theme_label: "coral",
        name: "",
        title: "",
        email: "",
        phone: "",
        website: "",
        location: "",
        bio: "",
        photo_url: null,
      };
    }

    return {
      template: c.template,
      theme_label: c.theme,
      name: c.name,
      title: c.title,
      email: c.email,
      phone: c.phone,
      website: c.website,
      location: "",
      bio: c.bio,
      photo_url: c.photo_url,
    };
  },

  update: async (
    data: Partial<PdfCardSettings>
  ): Promise<PdfCardSettings> => {
    const payload: any = {};
    if (data.template !== undefined) payload.template = data.template;
    if (data.theme_label !== undefined) payload.theme = data.theme_label;
    if (data.name !== undefined) payload.name = data.name;
    if (data.title !== undefined) payload.title = data.title;
    if (data.email !== undefined) payload.email = data.email;
    if (data.phone !== undefined) payload.phone = data.phone;
    if (data.website !== undefined) payload.website = data.website;
    if (data.bio !== undefined) payload.bio = data.bio;

    await request<{ message: string }>("/pdf-card", {
      method: "PUT",
      body: JSON.stringify(payload),
    });

    return pdfCardApi.get();
  },

  uploadPhoto: (file: File) => {
    const fd = new FormData();
    fd.append("photo", file);
    return upload<{ photo_url: string }>("/pdf-card/photo", fd);
  },
};

// ─────────────────────────────────────────────────────────────
// ANALYTICS
// ─────────────────────────────────────────────────────────────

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
  value: number; // percentage 0–100
}

export interface AnalyticsData {
  overview: AnalyticsOverview;
  timeSeries: TimeSeriesPoint[];
  topLinks: TopLink[];
  sources: TrafficSource[];
}

type BackendOverview = {
  total_views: number;
  total_clicks: number;
  total_qr_scans: number;
  total_links: number;
};

type BackendChartPoint = {
  date: string;
  views: number;
  clicks: number;
};

type BackendTopLink = {
  title: string;
  url: string;
  clicks: number;
};

type BackendSource = {
  source: string;
  count: number;
};

export const analyticsApi = {
  get: async (range: string = "7d"): Promise<AnalyticsData> => {
    const [overview, chart, top, sources] = await Promise.all([
      request<BackendOverview>("/analytics/overview"),
      request<BackendChartPoint[]>(`/analytics/chart?range=${range}`),
      request<BackendTopLink[]>("/analytics/top-links"),
      request<BackendSource[]>("/analytics/sources"),
    ]);

    const overviewMapped: AnalyticsOverview = {
      totalViews: overview.total_views,
      totalClicks: overview.total_clicks,
      qrScans: overview.total_qr_scans,
      pdfDownloads: 0,
      viewsChange: "0%",
      clicksChange: "0%",
      qrChange: "0%",
      pdfChange: "0%",
    };

    const timeSeries: TimeSeriesPoint[] = chart.map((p) => ({
      date: p.date,
      views: p.views,
      clicks: p.clicks,
    }));

    const topLinks: TopLink[] = top.map((t) => ({
      name: t.title,
      clicks: Number(t.clicks),
      trend: 0,
    }));

    const totalSourceCount = sources.reduce(
      (sum, s) => sum + Number(s.count),
      0
    );

    const srcs: TrafficSource[] = sources.map((s) => ({
      name: s.source,
      value:
        totalSourceCount > 0
          ? Math.round((Number(s.count) / totalSourceCount) * 100)
          : 0,
    }));

    return {
      overview: overviewMapped,
      timeSeries,
      topLinks,
      sources: srcs,
    };
  },

  // Stub: backend has no direct tracking endpoint
  trackEvent: async (
    _type: string,
    _linkId?: string,
    _referrer?: string
  ): Promise<void> => {
    console.warn("analyticsApi.trackEvent is not implemented in backend.");
  },
};

// ─────────────────────────────────────────────────────────────
// NOTIFICATIONS (via /profile + /profile/notifications)
// ─────────────────────────────────────────────────────────────

export interface NotificationPrefs {
  emailDigest: boolean;
  linkClicks: boolean;
  weeklyReport: boolean;
  newFollower: boolean;
  productUpdates: boolean;
  securityAlerts: boolean;
}

export const notificationsApi = {
  get: async (): Promise<NotificationPrefs> => {
    const p = await request<BackendProfile>("/profile");
    return {
      emailDigest: p.email_weekly,
      linkClicks: p.click_alerts,
      weeklyReport: false,
      newFollower: false,
      productUpdates: false,
      securityAlerts: p.security_alerts,
    };
  },

  update: async (
    data: Partial<NotificationPrefs>
  ): Promise<NotificationPrefs> => {
    const payload: any = {};
    if (data.emailDigest !== undefined)
      payload.email_weekly = data.emailDigest;
    if (data.linkClicks !== undefined) payload.click_alerts = data.linkClicks;
    if (data.securityAlerts !== undefined)
      payload.security_alerts = data.securityAlerts;

    await request<{ message: string }>("/profile/notifications", {
      method: "PUT",
      body: JSON.stringify(payload),
    });

    return notificationsApi.get();
  },
};

// ─────────────────────────────────────────────────────────────
// DASHBOARD OVERVIEW (composed from analytics endpoints)
// ─────────────────────────────────────────────────────────────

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
  overview: async (): Promise<DashboardOverview> => {
    const [overview, top] = await Promise.all([
      request<BackendOverview>("/analytics/overview"),
      request<BackendTopLink[]>("/analytics/top-links"),
    ]);

    const clickRate =
      overview.total_views > 0
        ? Math.round((overview.total_clicks / overview.total_views) * 100)
        : 0;

    const stats: DashboardStats = {
      totalLinks: overview.total_links,
      totalViews: overview.total_views,
      totalClicks: overview.total_clicks,
      clickRate,
      linksChange: "0%",
      viewsChange: "0%",
      clicksChange: "0%",
      rateChange: "0%",
    };

    const recentLinks: RecentLink[] = top.map((t) => ({
      name: t.title,
      url: t.url,
      clicks: Number(t.clicks),
    }));

    return { stats, recentLinks };
  },
};

// ─────────────────────────────────────────────────────────────
// PUBLIC PROFILE
// ─────────────────────────────────────────────────────────────

export interface PublicProfile {
  name: string;
  username: string;
  bio: string;
  avatar_url: string | null;
  appearance: AppearanceSettings;
  links: { id: string; title: string; url: string }[];
}

export const publicApi = {
  getProfile: async (username: string): Promise<PublicProfile> => {
    const res = await request<{
      profile: {
        id: string;
        full_name: string;
        username: string;
        bio: string;
        location: string;
        avatar_url: string | null;
      };
      links: { id: string; title: string; url: string }[];
      appearance: BackendAppearance | {};
    }>(`/public/${username}`);

    const appearance = mapAppearanceFromBackend(res.appearance);

    return {
      name: res.profile.full_name,
      username: res.profile.username,
      bio: res.profile.bio,
      avatar_url: res.profile.avatar_url,
      appearance,
      links: res.links,
    };
  },

  recordClick: (username: string, link_id: string) =>
    request<{ message: string }>(`/public/${username}/click`, {
      method: "POST",
      body: JSON.stringify({ link_id }),
    }),
};

// ─────────────────────────────────────────────────────────────
// ADMIN & COUPONS
// ─────────────────────────────────────────────────────────────

export interface Coupon {
  id: string;
  code: string;
  discount_percent: number;
  expires_at: string;
  is_active: boolean;
  usage_count?: number;
}

export interface AdminUserSummary {
  id: string;
  email: string;
  full_name: string;
  username: string | null;
  role?: "user" | "admin";
  status?: "active" | "suspended";
  created_at: string;
}

export interface AdminUserDetail extends AdminUserSummary {
  plan?: string;
  plan_status?: "active" | "past_due" | "canceled" | "trialing";
  plan_renewal_date?: string | null;
  profile: {
    bio: string;
    location: string;
    avatar_url: string | null;
  };
  stats: {
    links: number;
    views: number;
    clicks: number;
  };
}

export interface ActivityLogEntry {
  id: string;
  type: string;
  message: string;
  created_at: string;
  metadata?: any;
}

export const adminApi = {
  getOverview: () =>
    request<{ totals: any; analytics: any }>("/admin/overview"),

  // Coupons
  getCoupons: () => request<Coupon[]>("/admin/coupons"),
  createCoupon: (data: {
    code: string;
    discountPercent: number;
    expiresAt: string; // ISO date string
  }) =>
    request<Coupon>("/admin/coupons", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateCoupon: (
    id: string,
    data: Partial<{
      discountPercent: number;
      expiresAt: string;
      isActive: boolean;
    }>
  ) =>
    request<Coupon>(`/admin/coupons/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteCoupon: (id: string) =>
    request<void>(`/admin/coupons/${id}`, {
      method: "DELETE",
    }),

  // Users
  getUsers: (params?: { q?: string; page?: number; limit?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.q) searchParams.set("q", params.q);
    if (params?.page) searchParams.set("page", String(params.page));
    if (params?.limit) searchParams.set("limit", String(params.limit));
    const query = searchParams.toString();
    const url = query ? `/admin/users?${query}` : "/admin/users";
    return request<{
      total: number;
      page: number;
      pageSize: number;
      users: AdminUserSummary[];
    }>(url);
  },

  getUser: (id: string) => request<AdminUserDetail>(`/admin/users/${id}`),

  updateUserStatus: (id: string, status: "active" | "suspended") =>
    request<AdminUserSummary>(`/admin/users/${id}/status`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    }),

  updateUserPlan: (
    id: string,
    data: {
      plan: string;
      plan_status?: "active" | "past_due" | "canceled" | "trialing";
      plan_renewal_date?: string | null;
    }
  ) =>
    request<AdminUserDetail>(`/admin/users/${id}/plan`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  getUserActivity: (id: string, limit = 5) =>
    request<ActivityLogEntry[]>(`/admin/users/${id}/activity?limit=${limit}`),
};

export const couponApi = {
  validate: (code: string) =>
    request<{ code: string; discount_percent: number; expires_at: string }>(
      "/coupons/validate",
      {
        method: "POST",
        body: JSON.stringify({ code }),
      }
    ),
};