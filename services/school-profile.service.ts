import { apiRequest } from "@/lib/api";

export interface SchoolProfile {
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
  status: string;
  plan: string;
  max_students: number;
  max_teachers: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
}

export const schoolProfileService = {
  async getSchoolProfile(): Promise<SchoolProfile> {
    return apiRequest<SchoolProfile>("/school-profile");
  },

  async updateSchoolProfile(dto: Partial<SchoolProfile>): Promise<{ message: string; school: SchoolProfile }> {
    return apiRequest<{ message: string; school: SchoolProfile }>("/school-profile", {
      method: "PATCH",
      body: JSON.stringify(dto),
    });
  },

  async getUserProfile(): Promise<UserProfile> {
    return apiRequest<UserProfile>("/school-profile/user");
  },

  async updateUserProfile(dto: { name?: string; phone?: string; password?: string }): Promise<{ message: string; user: UserProfile }> {
    return apiRequest<{ message: string; user: UserProfile }>("/school-profile/user", {
      method: "PATCH",
      body: JSON.stringify(dto),
    });
  },
};
