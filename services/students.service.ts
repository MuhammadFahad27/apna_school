import {
  apiRequest,
  StudentGender,
  StudentItem,
  StudentsResponse,
  StudentsStats,
  StudentStatus,
} from "@/lib/api";

export interface CreateStudentInput {
  student_id?: string;
  admission_number?: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  gender: StudentGender;
  profile_picture?: string;
  blood_group?: string;
  nationality?: string;

  father_name: string;
  father_contact_number: string;
  father_occupation?: string;
  mother_name?: string;
  mother_contact_number?: string;
  guardian_name?: string;
  guardian_relation?: string;
  emergency_contact_number: string;

  admission_date?: string;
  academic_session: string;
  class_id: string;
  section_id: string;
  previous_school?: string;
  previous_class?: string;
  previous_academic_record?: string;
  student_status?: StudentStatus;
  monthly_fee: number;

  country?: string;
  city?: string;
  area?: string;
  complete_address?: string;

  medical_notes?: string;
  allergies?: string;
  previous_school_documents?: Array<{ name: string; url: string }>;
  birth_certificate_or_bform?: string;
  remarks?: string;
}

export type UpdateStudentInput = Partial<CreateStudentInput>;

export const studentsService = {
  async getStudents(params?: {
    search?: string;
    status?: string;
    class_id?: string;
    section_id?: string;
    gender?: string;
    academic_session?: string;
    page?: number;
    limit?: number;
  }): Promise<StudentsResponse> {
    const query = new URLSearchParams();
    if (params?.search) query.append("search", params.search);
    if (params?.status && params.status !== "all") query.append("status", params.status);
    if (params?.class_id && params.class_id !== "all") query.append("class_id", params.class_id);
    if (params?.section_id && params.section_id !== "all") query.append("section_id", params.section_id);
    if (params?.gender && params.gender !== "all") query.append("gender", params.gender);
    if (params?.academic_session && params.academic_session !== "all") query.append("academic_session", params.academic_session);
    if (params?.page) query.append("page", String(params.page));
    if (params?.limit) query.append("limit", String(params.limit));

    const qs = query.toString();
    return apiRequest<StudentsResponse>(`/students${qs ? `?${qs}` : ""}`);
  },

  async getStudentStats(): Promise<StudentsStats> {
    return apiRequest<StudentsStats>("/students/stats");
  },

  async getStudent(id: string): Promise<StudentItem> {
    return apiRequest<StudentItem>(`/students/${id}`);
  },

  async createStudent(data: CreateStudentInput): Promise<StudentItem> {
    return apiRequest<StudentItem>("/students", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async updateStudent(id: string, data: UpdateStudentInput): Promise<StudentItem> {
    return apiRequest<StudentItem>(`/students/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  async toggleStudentStatus(id: string, status: StudentStatus): Promise<StudentItem> {
    return apiRequest<StudentItem>(`/students/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },

  async deleteStudent(
    id: string,
    permanent: boolean = false,
  ): Promise<{ success: boolean; message: string; softDeleted?: boolean }> {
    return apiRequest<{ success: boolean; message: string; softDeleted?: boolean }>(
      `/students/${id}${permanent ? "?permanent=true" : ""}`,
      {
        method: "DELETE",
      },
    );
  },
};
