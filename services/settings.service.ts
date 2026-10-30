import {
  apiRequest,
  type FarmSettingsData,
  type UpdateFarmSettingsPayload,
  type UpdateOwnerProfilePayload,
} from "@/lib/api";

export const settingsService = {
  getFarmSettings(): Promise<FarmSettingsData> {
    return apiRequest<FarmSettingsData>("/settings/farm");
  },

  updateFarmSettings(payload: UpdateFarmSettingsPayload): Promise<FarmSettingsData> {
    return apiRequest<FarmSettingsData>("/settings/farm", {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  updateOwnerProfile(payload: UpdateOwnerProfilePayload): Promise<{
    id: string;
    name: string | null;
    phone: string | null;
    email: string | null;
    role: string;
  }> {
    return apiRequest("/settings/profile", {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  async uploadLogo(file: File): Promise<string> {
    const formData = new FormData();
    formData.append("file", file);
    const res = await apiRequest<{ url: string }>("/upload/image", {
      method: "POST",
      body: formData,
    });
    return res.url;
  },

  exportAllData(): Promise<any> {
    return apiRequest<any>("/settings/export");
  },
};
