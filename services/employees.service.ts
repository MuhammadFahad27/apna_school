import {
  apiRequest,
  type DutyShift,
  type Employee,
  type EmployeeRole,
} from "@/lib/api";

export type CreateEmployeePayload = {
  name: string;
  phone: string;
  role: EmployeeRole;
  dutyShift: DutyShift;
  joiningDate: string;
  baseSalary: number;
  photoUrl: string;
  emergencyContact: string;
  cnic?: string;
  farmId?: string;
};

export type UpdateEmployeePayload = {
  name?: string;
  phone?: string;
  role?: EmployeeRole;
  dutyShift?: DutyShift;
  joiningDate?: string;
  baseSalary?: number;
  photoUrl?: string;
  emergencyContact?: string;
  cnic?: string;
};

export type CreateEmployeeResponse = {
  employee: Employee;
  temporaryPassword: string;
};

export type ResetEmployeePasswordResponse = {
  employeeId: string;
  name: string;
  phone: string;
  temporaryPassword: string;
};

export type ListEmployeesResponse = {
  items: Employee[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export const employeesService = {
  list: (params?: {
    page?: number;
    limit?: number;
    search?: string;
    role?: string;
    status?: string;
    farmId?: string;
  }) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", String(params.page));
    if (params?.limit) searchParams.set("limit", String(params.limit));
    if (params?.search) searchParams.set("search", params.search);
    if (params?.role && params.role !== "all") searchParams.set("role", params.role);
    if (params?.status && params.status !== "all") searchParams.set("status", params.status);
    if (params?.farmId) searchParams.set("farmId", params.farmId);

    const qs = searchParams.toString();
    return apiRequest<ListEmployeesResponse>(`/employees${qs ? `?${qs}` : ""}`);
  },

  get: (id: string) => apiRequest<Employee>(`/employees/${id}`),

  create: (payload: CreateEmployeePayload) =>
    apiRequest<CreateEmployeeResponse>("/employees", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  update: (id: string, payload: UpdateEmployeePayload) =>
    apiRequest<Employee>(`/employees/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  updateStatus: (id: string, isActive: boolean, reason?: string) =>
    apiRequest<{ id: string; name: string; isActive: boolean; deactivationReason?: string }>(
      `/employees/${id}/status`,
      {
        method: "PATCH",
        body: JSON.stringify({ isActive, reason }),
      },
    ),

  resetPassword: (id: string, password?: string) =>
    apiRequest<ResetEmployeePasswordResponse>(`/employees/${id}/reset-password`, {
      method: "POST",
      body: password ? JSON.stringify({ password }) : undefined,
    }),

  uploadPhoto: async (file: File): Promise<{ url: string }> => {
    const formData = new FormData();
    formData.append("file", file);
    return apiRequest<{ url: string }>("/upload/image", {
      method: "POST",
      body: formData,
    });
  },
};
