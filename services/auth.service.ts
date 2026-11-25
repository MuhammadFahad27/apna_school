import { apiRequest, clearAuthSession, isTokenExpired, type AuthUser } from "@/lib/api";

export const authService = {
  login: async (identifier: string, password: string) => {
    const res = await apiRequest<{ accessToken: string; user: AuthUser }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({
        identifier: identifier.trim(),
        email: identifier.trim(),
        password,
      }),
    });

    if (typeof window !== "undefined" && res.accessToken) {
      localStorage.setItem("school_token", res.accessToken);
      localStorage.setItem("school_user", JSON.stringify(res.user));
      // Store in cookie for server-side Next.js middleware protection
      document.cookie = `school_token=${encodeURIComponent(res.accessToken)}; path=/; max-age=604800; SameSite=Lax`;
    }

    return res;
  },

  forgotPassword: async (email: string) => {
    return apiRequest<{ message: string }>("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email: email.trim().toLowerCase() }),
    });
  },

  resetPassword: async (token: string, newPassword: string) => {
    return apiRequest<{ message: string }>("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ token, newPassword }),
    });
  },

  logout: () => {
    clearAuthSession();
  },

  isTokenExpired: (token?: string | null): boolean => {
    const t = token ?? (typeof window !== "undefined" ? localStorage.getItem("school_token") : null);
    return isTokenExpired(t);
  },

  isAuthenticated: (): boolean => {
    if (typeof window === "undefined") return false;
    const token = localStorage.getItem("school_token");
    if (!token || isTokenExpired(token)) {
      clearAuthSession();
      return false;
    }
    return true;
  },

  me: () => apiRequest<AuthUser>("/auth/me"),
};
