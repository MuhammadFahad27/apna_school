import {
  apiRequest,
  type ClassOverviewResponse,
  type SectionDetailResponse,
  type AvailableStudentItem,
} from "@/lib/api";

export const academicService = {
  async getClassOverview(classId: string, session?: string): Promise<ClassOverviewResponse> {
    const query = session ? `?session=${encodeURIComponent(session)}` : "";
    return apiRequest<ClassOverviewResponse>(`/academic/classes/${classId}/overview${query}`);
  },

  async getSectionDetails(sectionId: string, session?: string): Promise<SectionDetailResponse> {
    const query = session ? `?session=${encodeURIComponent(session)}` : "";
    return apiRequest<SectionDetailResponse>(`/academic/sections/${sectionId}/details${query}`);
  },

  async getAvailableStudents(sectionId: string, search?: string): Promise<AvailableStudentItem[]> {
    const query = search ? `?search=${encodeURIComponent(search)}` : "";
    return apiRequest<AvailableStudentItem[]>(`/academic/sections/${sectionId}/available-students${query}`);
  },

  async enrollStudent(
    sectionId: string,
    data: {
      student_id: string;
      academic_session?: string;
      roll_number?: string;
    }
  ): Promise<{ message: string; enrollment: unknown }> {
    return apiRequest<{ message: string; enrollment: unknown }>(
      `/academic/sections/${sectionId}/enroll`,
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    );
  },

  async removeEnrollment(
    sectionId: string,
    studentId: string
  ): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(
      `/academic/sections/${sectionId}/enroll/${studentId}`,
      { method: "DELETE" }
    );
  },

  async assignClassTeacher(
    sectionId: string,
    data: { teacher_id: string; academic_session?: string }
  ): Promise<{ message: string; assignment: unknown }> {
    return apiRequest<{ message: string; assignment: unknown }>(
      `/academic/sections/${sectionId}/class-teacher`,
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    );
  },

  async removeClassTeacher(
    sectionId: string,
    session?: string
  ): Promise<{ message: string }> {
    const query = session ? `?session=${encodeURIComponent(session)}` : "";
    return apiRequest<{ message: string }>(
      `/academic/sections/${sectionId}/class-teacher${query}`,
      { method: "DELETE" }
    );
  },

  async assignSubjectToSection(
    sectionId: string,
    data: {
      subject_id: string;
      teacher_id?: string;
      academic_session?: string;
    }
  ): Promise<{ message: string; sectionSubject: unknown }> {
    return apiRequest<{ message: string; sectionSubject: unknown }>(
      `/academic/sections/${sectionId}/subjects`,
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    );
  },

  async assignTeacherToSubject(
    sectionSubjectId: string,
    data: { teacher_id: string; academic_session?: string }
  ): Promise<{ message: string; assignment: unknown }> {
    return apiRequest<{ message: string; assignment: unknown }>(
      `/academic/section-subjects/${sectionSubjectId}/teacher`,
      {
        method: "PATCH",
        body: JSON.stringify(data),
      }
    );
  },

  async removeTeacherFromSubject(
    sectionSubjectId: string
  ): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(
      `/academic/section-subjects/${sectionSubjectId}/teacher`,
      { method: "DELETE" }
    );
  },

  async removeSubjectFromSection(
    sectionSubjectId: string
  ): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(
      `/academic/section-subjects/${sectionSubjectId}`,
      { method: "DELETE" }
    );
  },
};
