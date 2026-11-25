import { apiRequest } from "@/lib/api";

export type SchoolStatus = "active" | "suspended" | "trial";
export type SubscriptionPlan = "starter" | "standard" | "premium";

export interface SchoolItem {
  id: string;
  name: string;
  code: string;
  slug: string;
  address: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  logo_url: string | null;
  theme_color: string;
  status: SchoolStatus;
  plan: SubscriptionPlan;
  max_students: number;
  max_teachers: number;
  subscription_end_date: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  student_count: number;
  teacher_count: number;
  owner: {
    id: string;
    name: string;
    email: string;
    phone: string;
    lastLoginAt: string | null;
    status: string;
  } | null;
}

export interface SchoolsListResponse {
  data: SchoolItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface SuperAdminStats {
  schools: {
    total: number;
    active: number;
    suspended: number;
  };
  platform_users: {
    total_students: number;
    total_teachers: number;
    total_staff: number;
    total_individuals: number;
  };
  plans: {
    starter: number;
    standard: number;
    premium: number;
  };
}

export interface CreateSchoolPayload {
  name: string;
  code: string;
  slug?: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  logo_url?: string;
  theme_color?: string;
  plan?: SubscriptionPlan;
  max_students?: number;
  max_teachers?: number;
  notes?: string;
  owner_name: string;
  owner_phone: string;
  owner_email: string;
  owner_password?: string;
}

export interface UpdateSchoolPayload {
  name?: string;
  code?: string;
  slug?: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  logo_url?: string;
  theme_color?: string;
  status?: SchoolStatus;
  plan?: SubscriptionPlan;
  max_students?: number;
  max_teachers?: number;
  notes?: string;
}

export interface CreateSchoolResponse {
  message: string;
  school: SchoolItem;
  owner: {
    id: string;
    name: string;
    email: string;
    phone: string;
    role: string;
    generatedPassword: string;
  };
}

export const superAdminService = {
  async getSchools(params?: {
    search?: string;
    status?: string;
    plan?: string;
    page?: number;
    limit?: number;
  }): Promise<SchoolsListResponse> {
    const query = new URLSearchParams();
    if (params?.search?.trim()) query.append("search", params.search.trim());
    if (params?.status && params.status !== "all") query.append("status", params.status);
    if (params?.plan && params.plan !== "all") query.append("plan", params.plan);
    if (params?.page) query.append("page", String(params.page));
    if (params?.limit) query.append("limit", String(params.limit));

    const qs = query.toString();
    return apiRequest<SchoolsListResponse>(`/super-admin/schools${qs ? `?${qs}` : ""}`);
  },

  async getPlatformStats(): Promise<SuperAdminStats> {
    return apiRequest<SuperAdminStats>("/super-admin/schools/stats");
  },

  async getSchoolById(id: string): Promise<{ school: SchoolItem; counts: any; owners: any[] }> {
    return apiRequest<{ school: SchoolItem; counts: any; owners: any[] }>(`/super-admin/schools/${id}`);
  },

  async createSchool(payload: CreateSchoolPayload): Promise<CreateSchoolResponse> {
    return apiRequest<CreateSchoolResponse>("/super-admin/schools", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async updateSchool(id: string, payload: UpdateSchoolPayload): Promise<SchoolItem> {
    return apiRequest<SchoolItem>(`/super-admin/schools/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  async toggleSchoolStatus(id: string, status?: SchoolStatus): Promise<SchoolItem> {
    return apiRequest<SchoolItem>(`/super-admin/schools/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },

  async deleteSchool(id: string): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(`/super-admin/schools/${id}`, {
      method: "DELETE",
    });
  },
};
