import {
  apiRequest,
  Designation,
  EmploymentStatus,
  EmploymentType,
  Gender,
  TeacherItem,
  TeachersResponse,
  TeachersStats,
} from "@/lib/api";

export interface CreateTeacherInput {
  employee_id?: string;
  full_name: string;
  father_name?: string;
  gender: Gender;
  date_of_birth?: string;
  phone_number: string;
  email?: string;
  profile_picture?: string;
  cnic_number?: string;
  address?: string;

  qualification: string;
  specialization?: string;
  experience_years?: number;
  previous_school?: string;
  designation: Designation;
  joining_date: string;
  employment_type: EmploymentType;
  base_salary?: number;

  employment_status?: EmploymentStatus;
  probation_period?: number;
  confirmation_date?: string;
  contract_end_date?: string;
  resignation_date?: string;
  leaving_reason?: string;

  emergency_contact_name?: string;
  emergency_contact_number?: string;
  emergency_contact_relation?: string;
  qualification_documents?: Array<{ name: string; url: string }>;
  experience_certificates?: Array<{ name: string; url: string }>;
  remarks?: string;
}

export type UpdateTeacherInput = Partial<CreateTeacherInput>;

export const teachersService = {
  async getTeachers(params?: {
    search?: string;
    status?: string;
    designation?: string;
    employment_type?: string;
    gender?: string;
    page?: number;
    limit?: number;
  }): Promise<TeachersResponse> {
    const query = new URLSearchParams();
    if (params?.search) query.append("search", params.search);
    if (params?.status && params.status !== "all") query.append("status", params.status);
    if (params?.designation && params.designation !== "all") query.append("designation", params.designation);
    if (params?.employment_type && params.employment_type !== "all") query.append("employment_type", params.employment_type);
    if (params?.gender && params.gender !== "all") query.append("gender", params.gender);
    if (params?.page) query.append("page", String(params.page));
    if (params?.limit) query.append("limit", String(params.limit));

    const qs = query.toString();
    return apiRequest<TeachersResponse>(`/teachers${qs ? `?${qs}` : ""}`);
  },

  async getTeacherStats(): Promise<TeachersStats> {
    return apiRequest<TeachersStats>("/teachers/stats");
  },

  async getTeacher(id: string): Promise<TeacherItem> {
    return apiRequest<TeacherItem>(`/teachers/${id}`);
  },

  async createTeacher(data: CreateTeacherInput): Promise<TeacherItem> {
    return apiRequest<TeacherItem>("/teachers", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async updateTeacher(id: string, data: UpdateTeacherInput): Promise<TeacherItem> {
    return apiRequest<TeacherItem>(`/teachers/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  async toggleTeacherStatus(id: string, status: EmploymentStatus): Promise<TeacherItem> {
    return apiRequest<TeacherItem>(`/teachers/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },

  async deleteTeacher(
    id: string,
    permanent: boolean = false,
  ): Promise<{ success: boolean; message: string; softDeleted?: boolean }> {
    return apiRequest<{ success: boolean; message: string; softDeleted?: boolean }>(
      `/teachers/${id}${permanent ? "?permanent=true" : ""}`,
      {
        method: "DELETE",
      },
    );
  },
};
