export type Role = "admin" | "auditor" | "technician";
export type Session = { username: string; role: Role; can_manage_users: boolean };
export type Pallet = { number: string; barcode: string; quantity: number };
export type Location = { code: string; transfer: boolean; pallet: Pallet | null };
export type Floor = {
  locations: Location[];
  shuttle: { identifier: string; status: string; battery: number } | null;
};
export type Dashboard = {
  occupied: number;
  free: number;
  history: { date: string; occupied: number; free: number }[];
};

const base = (import.meta.env.VITE_API_BASE_URL as string).replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function api<T>(path: string, token?: string, options: RequestInit = {}) {
  const headers = new Headers(options.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (options.body) headers.set("Content-Type", "application/json");
  const response = await fetch(base + path, { ...options, headers });
  if (response.status === 204) return undefined as T;
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const message = body?.detail ?? (body && Object.entries(body)
      .map(([field, value]) => `${field}: ${value}`).join(" "));
    throw new ApiError(response.status, message || `Request failed (${response.status}).`);
  }
  return response.json() as Promise<T>;
}
