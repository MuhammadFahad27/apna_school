export type UserRole = "admin" | "farm_owner" | "manager" | "worker";
export type AccountStatus = "active" | "inactive";
export type EmployeeRole = "manager" | "worker";
export type DutyShift = "morning" | "evening" | "both";
export type SupportStatus = "open" | "closed";
export type SupportPriority = "low" | "medium" | "high" | "urgent";

export interface SupportRequest {
  id: string;
  ticketNumber: string;
  farmId: string;
  farm?: { id: string; name: string };
  ownerId: string;
  owner?: { id: string; name: string | null; email: string | null; phone: string | null };
  subject: string;
  message: string;
  priority: SupportPriority;
  status: SupportStatus;
  adminResponse?: string | null;
  respondedAt?: string | null;
  closedAt?: string | null;
  closedById?: string | null;
  closedBy?: { id: string; name: string | null; email: string | null } | null;
  createdAt: string;
  updatedAt: string;
}

export interface PlatformOverview {
  owners: {
    total: number;
    active: number;
    suspended: number;
    archived: number;
  };
  staff: {
    total: number;
    active: number;
    inactive: number;
  };
  animals: {
    total: number;
    isStatic: boolean;
    note: string;
  };
  farms: {
    total: number;
    active: number;
    inactive: number;
  };
  monthlyNewFarms: { key: string; label: string; count: number }[];
  support: {
    total: number;
    open: number;
    closed: number;
  };
  recentFarms: {
    id: string;
    name: string;
    location: string | null;
    status: AccountStatus;
    ownerName: string;
    ownerPhone?: string | null;
    ownerEmail?: string | null;
    createdAt: string;
  }[];
  recentSupportRequests: {
    id: string;
    ticketNumber: string;
    subject: string;
    status: SupportStatus;
    priority: SupportPriority;
    farmName: string;
    ownerName: string;
    createdAt: string;
  }[];
}

export type AuthUser = {
  id: string;
  name?: string | null;
  phone?: string | null;
  email?: string | null;
  role: UserRole;
  status?: AccountStatus;
  farmId?: string;
  employeeId?: string;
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
  farmId: string;
  farmName?: string;
  name: string;
  phone: string | null;
  role: EmployeeRole;
  dutyShift: DutyShift;
  joiningDate: string | null;
  baseSalary?: number | null;
  photoUrl: string | null;
  emergencyContact: string | null;
  cnic?: string | null;
  isActive: boolean;
  deactivationReason?: string | null;
  lastLoginAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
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

export interface OwnerDashboardData {
  farm: {
    id: string;
    name: string;
    location: string | null;
    ownerName?: string | null;
  };
  todayMilk: {
    morning: number;
    evening: number;
    total: number;
    yesterdayTotal: number;
    diffFromYesterday: number;
    isIncrease: boolean;
  };
  monthMilk: {
    totalLiters: number;
    avgDailyLiters: number;
  };
  financials: {
    monthBilling: number;
    monthWasooli: number;
    totalKharcha: number;
    andazaNafa: number;
    collectionRate: number;
  };
  receivables: {
    kulBaqaya: number;
    topCustomers: {
      id: string;
      name: string;
      phone: string;
      dailyQuota: number;
      monthLiters: number;
      totalBilled: number;
      paid: number;
      baqaya: number;
    }[];
  };
  pendingEntry: {
    hasPending: boolean;
    type: string;
    message: string;
    messageUrdu: string;
  };
  dailyTrend: {
    day: string;
    date: string;
    morning: number;
    evening: number;
    total: number;
  }[];
}

export interface MonthlyReportData {
  farm: { id: string; name: string };
  period: string;
  totalMilkLiters: number;
  totalBilling: number;
  totalWasooli: number;
  totalExpenses: number;
  andazaNafa: number;
  profitMargin: number;
  expenseCategories: {
    category: string;
    key: string;
    amount: number;
    percentage: number;
  }[];
  activeStaffCount: number;
}

export interface AnimalReportItem {
  tagNumber: string;
  name: string;
  breed: string;
  type: string;
  lactationCycle: string;
  dailyAvgLiters: number;
  monthlyTotalLiters: number;
  estimatedRevenue: number;
  estimatedFeedCost: number;
  andazaNafa: number;
  performance: "top_performer" | "average" | "attention_needed";
}

export interface AnimalReportData {
  farm: { id: string; name: string };
  totalAnimalsTracked: number;
  topCount: number;
  weakCount: number;
  topPerformers: AnimalReportItem[];
  attentionNeeded: AnimalReportItem[];
  allAnimals: AnimalReportItem[];
}

export interface CustomerReportItem {
  id: string;
  customerName: string;
  contactPerson: string;
  phone: string;
  location: string;
  ratePerLiter: number;
  monthlyLitersDelivered: number;
  totalBilled: number;
  totalReceived: number;
  kitnaBaqaya: number;
  status: string;
}

export interface CustomerReportData {
  farm: { id: string; name: string };
  totalCustomers: number;
  totalLitersDelivered: number;
  totalBilled: number;
  totalReceived: number;
  totalKulBaqaya: number;
  customers: CustomerReportItem[];
}

export interface RateHistoryItem {
  previousRate: number;
  newRate: number;
  effectiveDate: string;
  changedAt: string;
  reason?: string;
}

export interface FarmSettingsData {
  farm: {
    id: string;
    name: string;
    address: string | null;
    city: string | null;
    location: string | null;
    contactPhone: string | null;
    logoUrl: string | null;
    defaultMilkRate: number;
    milkRateHistory: RateHistoryItem[];
    enableAfternoonShift: boolean;
    shifts: string[];
    status: string;
    maxCattle: number;
    maxStaff: number;
    createdAt: string;
  };
  owner: {
    id: string;
    name: string | null;
    phone: string | null;
    email: string | null;
    role: string;
    createdAt: string;
  } | null;
}

export interface UpdateFarmSettingsPayload {
  name?: string;
  address?: string;
  city?: string;
  contactPhone?: string;
  logoUrl?: string;
  defaultMilkRate?: number;
  rateChangeReason?: string;
  enableAfternoonShift?: boolean;
  shifts?: string[];
}

export interface UpdateOwnerProfilePayload {
  name?: string;
  phone?: string;
  currentPassword?: string;
  newPassword?: string;
}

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
  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;
  const headers: Record<string, string> = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers as Record<string, string>),
  };

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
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
