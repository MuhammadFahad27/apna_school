export type UserRole = "admin" | "farm_owner";
export type AccountStatus = "active" | "inactive";

export type AuthUser = {
  id: string;
  name?: string | null;
  phone?: string | null;
  email?: string | null;
  role: UserRole;
  status?: AccountStatus;
  farmId?: string;
};

export type FarmOwnerProfile = {
  id: string;
  name: string | null;
  phone: string | null;
  email: string | null;
  status: AccountStatus;
  suspensionReason?: string | null;
  createdAt?: string;
};

export type FarmListItem = {
  id: string;
  name: string;
  location: string | null;
  status: AccountStatus;
  suspensionReason: string | null;
  maxCattle: number;
  maxStaff: number;
  createdAt: string;
  owner: FarmOwnerProfile | null;
  employeeCount: number;
};

export type Employee = {
  id: string;
  name: string;
  phone: string | null;
  isActive: boolean;
  createdAt?: string;
};

export type FarmDetail = {
  farm: {
    id: string;
    name: string;
    location: string | null;
    status: AccountStatus;
    suspensionReason: string | null;
    maxCattle: number;
    maxStaff: number;
    createdAt: string;
    updatedAt: string;
  };
  owner: FarmOwnerProfile | null;
  employeeCount: number;
  employees: Employee[];
};

export type Farm = FarmListItem;

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  if (!API_BASE_URL) {
    throw new Error("NEXT_PUBLIC_BACKEND_URL is not configured.");
  }

  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("farm_dost_token")
      : null;
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const errorMessage = Array.isArray(body?.message)
      ? body.message.join(". ")
      : (body?.message ?? `Request failed with HTTP ${response.status}`);
    throw new Error(errorMessage);
  }

  return response.json() as Promise<T>;
}
