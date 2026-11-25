import {
  apiRequest,
  CreateStaffPayload,
  StaffItem,
  StaffListResponse,
  StaffStatsResponse,
  UpdateStaffPayload,
} from "@/lib/api";

export interface GetStaffParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  role_title?: string;
  gender?: string;
}

export const staffService = {
  async getAllStaff(params?: GetStaffParams): Promise<StaffListResponse> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", String(params.page));
    if (params?.limit) searchParams.set("limit", String(params.limit));
    if (params?.search) searchParams.set("search", params.search.trim());
    if (params?.status && params.status !== "all") searchParams.set("status", params.status);
    if (params?.role_title && params.role_title !== "all") {
      searchParams.set("role_title", params.role_title);
    }
    if (params?.gender && params.gender !== "all") searchParams.set("gender", params.gender);

    const query = searchParams.toString();
    return apiRequest<StaffListResponse>(`/staff${query ? `?${query}` : ""}`);
  },

  async getStaffStats(): Promise<StaffStatsResponse> {
    return apiRequest<StaffStatsResponse>("/staff/stats");
  },

  async getStaffById(id: string): Promise<StaffItem> {
    return apiRequest<StaffItem>(`/staff/${id}`);
  },

  async createStaff(payload: CreateStaffPayload): Promise<StaffItem> {
    return apiRequest<StaffItem>("/staff", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async updateStaff(id: string, payload: UpdateStaffPayload): Promise<StaffItem> {
    return apiRequest<StaffItem>(`/staff/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  async deleteStaff(id: string): Promise<{ success: boolean; message: string }> {
    return apiRequest<{ success: boolean; message: string }>(`/staff/${id}`, {
      method: "DELETE",
    });
  },
};
