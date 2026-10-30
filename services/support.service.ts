import { apiRequest, type SupportRequest } from "@/lib/api";

export interface CreateSupportTicketDto {
  subject: string;
  message: string;
  priority?: "low" | "medium" | "high" | "urgent";
}

export interface SupportListResponse {
  items: SupportRequest[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const supportService = {
  createTicket(data: CreateSupportTicketDto): Promise<SupportRequest> {
    return apiRequest<SupportRequest>("/support", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  getMyTickets(): Promise<SupportRequest[]> {
    return apiRequest<SupportRequest[]>("/support/my");
  },

  getAllForAdmin(params?: {
    status?: string;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<SupportListResponse> {
    const searchParams = new URLSearchParams();
    if (params?.status && params.status !== "all") {
      searchParams.set("status", params.status);
    }
    if (params?.search?.trim()) {
      searchParams.set("search", params.search.trim());
    }
    if (params?.page) {
      searchParams.set("page", String(params.page));
    }
    if (params?.limit) {
      searchParams.set("limit", String(params.limit));
    }

    const query = searchParams.toString();
    return apiRequest<SupportListResponse>(`/support/admin${query ? `?${query}` : ""}`);
  },

  getTicketById(id: string): Promise<SupportRequest> {
    return apiRequest<SupportRequest>(`/support/${id}`);
  },

  replyTicket(id: string, responseMessage: string): Promise<SupportRequest> {
    return apiRequest<SupportRequest>(`/support/${id}/reply`, {
      method: "POST",
      body: JSON.stringify({ responseMessage }),
    });
  },

  closeTicket(id: string): Promise<SupportRequest> {
    return apiRequest<SupportRequest>(`/support/${id}/close`, {
      method: "PATCH",
    });
  },
};
