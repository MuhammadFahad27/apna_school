import {
  apiRequest,
  type Employee,
  type FarmDetail,
  type FarmListItem,
} from "@/lib/api";

export type PaginatedFarmsResponse = {
  items: FarmListItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type CreateOwnerResponse = {
  farm: {
    id: string;
    name: string;
    location: string | null;
    status: string;
  };
  owner: {
    id: string;
    name: string;
    phone: string;
    email: string | null;
    status: string;
  };
  temporaryPassword: string;
};

export type ResetPasswordResponse = {
  ownerName: string;
  phone: string;
  email: string | null;
  temporaryPassword: string;
};

export const farmsService = {
  list: (params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    sort?: string;
    order?: "ASC" | "DESC";
  }) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", String(params.page));
    if (params?.limit) searchParams.set("limit", String(params.limit));
    if (params?.search && params.search.trim()) {
      searchParams.set("search", params.search.trim());
    }
    if (params?.status && params.status !== "all") {
      searchParams.set("status", params.status);
    }
    if (params?.sort) {
      searchParams.set("sort", params.sort);
    }
    if (params?.order) {
      searchParams.set("order", params.order);
    }
    const queryString = searchParams.toString();
    return apiRequest<PaginatedFarmsResponse>(
      `/farms${queryString ? `?${queryString}` : ""}`,
    );
  },

  createOwner: (payload: {
    ownerName: string;
    phone: string;
    email: string;
    farmName: string;
    location: string;
  }) =>
    apiRequest<CreateOwnerResponse>("/farms/owners", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  get: (id: string) => apiRequest<FarmDetail>(`/farms/${id}`),

  suspend: (id: string, reason: string) =>
    apiRequest<{ id: string; name: string; status: string; suspensionReason: string }>(
      `/farms/${id}/suspend`,
      {
        method: "POST",
        body: JSON.stringify({ reason }),
      },
    ),

  reactivate: (id: string) =>
    apiRequest<{ id: string; name: string; status: string }>(
      `/farms/${id}/reactivate`,
      {
        method: "POST",
      },
    ),

  resetPassword: (id: string, password?: string) =>
    apiRequest<ResetPasswordResponse>(`/farms/${id}/reset-password`, {
      method: "POST",
      body: password ? JSON.stringify({ password }) : undefined,
    }),

  archive: (id: string, farmNameConfirmation: string) =>
    apiRequest<{ id: string; name: string; status: string; message: string }>(
      `/farms/${id}/archive`,
      {
        method: "POST",
        body: JSON.stringify({ farmNameConfirmation }),
      },
    ),

  employees: (id: string) => apiRequest<Employee[]>(`/farms/${id}/employees`),

  updateEmployeeStatus: (
    farmId: string,
    employeeId: string,
    isActive: boolean,
  ) =>
    apiRequest<Employee>(`/farms/${farmId}/employees/${employeeId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ isActive }),
    }),
};
