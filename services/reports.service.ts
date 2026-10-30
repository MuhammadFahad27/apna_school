import {
  apiRequest,
  type AnimalReportData,
  type CustomerReportData,
  type MonthlyReportData,
  type OwnerDashboardData,
} from "@/lib/api";

export const reportsService = {
  getDashboard(farmId?: string): Promise<OwnerDashboardData> {
    const query = farmId ? `?farmId=${encodeURIComponent(farmId)}` : "";
    return apiRequest<OwnerDashboardData>(`/reports/dashboard${query}`);
  },

  getMonthlyReport(month?: string, farmId?: string): Promise<MonthlyReportData> {
    const params = new URLSearchParams();
    if (month) params.set("month", month);
    if (farmId) params.set("farmId", farmId);
    const query = params.toString();
    return apiRequest<MonthlyReportData>(`/reports/monthly${query ? `?${query}` : ""}`);
  },

  getAnimalReport(farmId?: string): Promise<AnimalReportData> {
    const query = farmId ? `?farmId=${encodeURIComponent(farmId)}` : "";
    return apiRequest<AnimalReportData>(`/reports/animals${query}`);
  },

  getCustomerReport(farmId?: string): Promise<CustomerReportData> {
    const query = farmId ? `?farmId=${encodeURIComponent(farmId)}` : "";
    return apiRequest<CustomerReportData>(`/reports/customers${query}`);
  },
};
