import type {
  AuthResponse,
  Bucket,
  ChildDashboardData,
  DashboardData,
  Profile,
  Transaction,
  TransactionType,
} from "@/types";

function getHeaders(): Record<string, string> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const token = localStorage.getItem("token");
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const profileId = localStorage.getItem("profileId");
  if (profileId) headers["X-Profile-Id"] = profileId;
  return headers;
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...options, headers: { ...getHeaders(), ...options?.headers } });
  if (!res.ok) {
    const body = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(body.detail || `Request failed: ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

// Auth
export const register = (data: {
  handle: string;
  display_name: string;
  password: string;
  adult_name: string;
}) => request<AuthResponse>("/api/auth/register", { method: "POST", body: JSON.stringify(data) });

export const login = (handle: string, password: string) =>
  request<AuthResponse>("/api/auth/login", { method: "POST", body: JSON.stringify({ handle, password }) });

// Profiles
export const getProfiles = () => request<Profile[]>("/api/profiles");

export const createProfile = (name: string, type: "ADULT" | "CHILD") =>
  request<Profile>("/api/profiles", { method: "POST", body: JSON.stringify({ name, type }) });

export const updateProfile = (id: string, name: string) =>
  request<Profile>(`/api/profiles/${id}`, { method: "PUT", body: JSON.stringify({ name }) });

export const deleteProfile = (id: string) =>
  request<void>(`/api/profiles/${id}`, { method: "DELETE" });

// Buckets
export const getBuckets = (userId: string) => request<Bucket[]>(`/api/buckets/${userId}`);

export const createBucket = (userId: string, name: string, iconId: string = "piggy-bank") =>
  request<Bucket>("/api/buckets", {
    method: "POST",
    body: JSON.stringify({ user_id: userId, name, icon_id: iconId }),
  });

export const updateBucket = (id: string, data: { name?: string; icon_id?: string }) =>
  request<Bucket>(`/api/buckets/${id}`, { method: "PUT", body: JSON.stringify(data) });

export const deleteBucket = (id: string) =>
  request<void>(`/api/buckets/${id}`, { method: "DELETE" });

// Transactions
export const createTransaction = (data: {
  bucket_id: string;
  type: TransactionType;
  amount: number;
  date: string;
  note?: string;
}) => request<Transaction>("/api/transactions", { method: "POST", body: JSON.stringify(data) });

// Dashboard
export const getAdultDashboard = () => request<DashboardData>("/api/dashboard");

export const getChildDashboard = (userId: string) =>
  request<ChildDashboardData>(`/api/dashboard/child/${userId}`);
