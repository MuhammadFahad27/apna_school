import { apiRequest, type AuthUser } from "@/lib/api";

export const authService = {
  login: (identifier: string, password: string) =>
    apiRequest<{ accessToken: string; user: AuthUser }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({
        identifier: identifier.trim(),
        email: identifier.trim(),
        password,
      }),
    }),
  me: () => apiRequest<AuthUser>("/auth/me"),
};
