import { apiRequest, type PlatformOverview } from "@/lib/api";

export const overviewService = {
  getPlatformOverview(): Promise<PlatformOverview> {
    return apiRequest<PlatformOverview>("/admin/overview");
  },
};
