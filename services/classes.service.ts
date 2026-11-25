import {
  apiRequest,
  ClassItem,
  ClassesResponse,
  ClassesStats,
  ClassStatus,
  SectionItem,
  SectionStatus,
} from "@/lib/api";

export const classesService = {
  async getClasses(params?: {
    search?: string;
    status?: string;
    page?: number;
    limit?: number;
  }): Promise<ClassesResponse> {
    const query = new URLSearchParams();
    if (params?.search) query.append("search", params.search);
    if (params?.status && params.status !== "all") query.append("status", params.status);
    if (params?.page) query.append("page", String(params.page));
    if (params?.limit) query.append("limit", String(params.limit));

    const qs = query.toString();
    return apiRequest<ClassesResponse>(`/classes${qs ? `?${qs}` : ""}`);
  },

  async getClassStats(): Promise<ClassesStats> {
    return apiRequest<ClassesStats>("/classes/stats");
  },

  async getClass(id: string): Promise<ClassItem> {
    return apiRequest<ClassItem>(`/classes/${id}`);
  },

  async createClass(data: {
    name: string;
    code?: string;
    description?: string;
    display_order?: number;
    status?: ClassStatus;
    sections?: {
      name: string;
      room_number?: string;
      capacity?: number;
    }[];
  }): Promise<ClassItem> {
    return apiRequest<ClassItem>("/classes", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async updateClass(
    id: string,
    data: Partial<{
      name: string;
      code?: string;
      description?: string;
      display_order?: number;
      status?: ClassStatus;
      sections?: {
        name: string;
        room_number?: string;
        capacity?: number;
      }[];
    }>,
  ): Promise<ClassItem> {
    return apiRequest<ClassItem>(`/classes/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  async toggleClassStatus(
    id: string,
    status?: ClassStatus,
  ): Promise<ClassItem> {
    return apiRequest<ClassItem>(`/classes/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },

  async deleteClass(
    id: string,
    permanent: boolean = false
  ): Promise<{ success: boolean; message: string; softDeleted?: boolean }> {
    return apiRequest<{ success: boolean; message: string; softDeleted?: boolean }>(
      `/classes/${id}${permanent ? "?permanent=true" : ""}`,
      {
        method: "DELETE",
      }
    );
  },

  // ---------------- SECTION METHODS ----------------

  async createSection(
    classId: string,
    data: {
      name: string;
      room_number?: string;
      capacity?: number;
      status?: SectionStatus;
    },
  ): Promise<SectionItem> {
    return apiRequest<SectionItem>(`/classes/${classId}/sections`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async updateSection(
    sectionId: string,
    data: Partial<{
      name: string;
      room_number?: string;
      capacity?: number;
      status?: SectionStatus;
    }>,
  ): Promise<SectionItem> {
    return apiRequest<SectionItem>(`/classes/sections/${sectionId}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  async toggleSectionStatus(
    sectionId: string,
    status?: SectionStatus,
  ): Promise<SectionItem> {
    return apiRequest<SectionItem>(`/classes/sections/${sectionId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },

  async deleteSection(
    sectionId: string,
  ): Promise<{ success: boolean; message: string }> {
    return apiRequest<{ success: boolean; message: string }>(
      `/classes/sections/${sectionId}`,
      {
        method: "DELETE",
      },
    );
  },
};
