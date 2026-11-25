import {
  apiRequest,
  type SubjectItem,
  type SubjectsResponse,
  type SubjectsStats,
  type SubjectStatus,
} from "@/lib/api";

export const subjectsService = {
  async getSubjects(params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
  } = {}): Promise<SubjectsResponse> {
    const query = new URLSearchParams();
    if (params.page) query.append("page", params.page.toString());
    if (params.limit) query.append("limit", params.limit.toString());
    if (params.search) query.append("search", params.search);
    if (params.status && params.status !== "all") query.append("status", params.status);

    return apiRequest<SubjectsResponse>(`/subjects?${query.toString()}`);
  },

  async getSubjectStats(): Promise<SubjectsStats> {
    return apiRequest<SubjectsStats>("/subjects/stats");
  },

  async getSubjectById(id: string): Promise<SubjectItem> {
    return apiRequest<SubjectItem>(`/subjects/${id}`);
  },

  async createSubject(data: {
    name: string;
    code: string;
    description?: string;
    status?: SubjectStatus;
  }): Promise<SubjectItem> {
    return apiRequest<SubjectItem>("/subjects", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async updateSubject(
    id: string,
    data: {
      name?: string;
      code?: string;
      description?: string;
      status?: SubjectStatus;
    }
  ): Promise<SubjectItem> {
    return apiRequest<SubjectItem>(`/subjects/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  async toggleStatus(id: string, status?: SubjectStatus): Promise<SubjectItem> {
    return apiRequest<SubjectItem>(`/subjects/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },

  async deleteSubject(id: string, permanent = false): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(
      `/subjects/${id}?permanent=${permanent}`,
      { method: "DELETE" }
    );
  },
};
