import { apiRequest, DashboardOverviewResponse } from "@/lib/api";

export interface GetDashboardParams {
  month?: string;
  year?: number;
  period?: "current_month" | "last_month" | "last_3_months" | "year" | "all";
}

export const dashboardService = {
  async getOverview(params?: GetDashboardParams): Promise<DashboardOverviewResponse> {
    const searchParams = new URLSearchParams();
    if (params?.month) searchParams.set("month", params.month);
    if (params?.year) searchParams.set("year", String(params.year));
    if (params?.period) searchParams.set("period", params.period);

    const query = searchParams.toString();
    return apiRequest<DashboardOverviewResponse>(
      `/dashboard/overview${query ? `?${query}` : ""}`,
    );
  },
};
