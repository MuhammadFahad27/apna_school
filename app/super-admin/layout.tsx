"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  Building2,
  Users,
  LogOut,
  Layers,
  Sparkles,
} from "lucide-react";
import { authService } from "@/services/auth.service";
import { LanguageToggle } from "@/components/LanguageToggle";
import { useTranslation } from "@/lib/i18n";
import type { AuthUser } from "@/lib/api";

export default function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { isUrdu } = useTranslation();
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    try {
      const token = localStorage.getItem("school_token");
      const userStr = localStorage.getItem("school_user");
      if (!token || !userStr) {
        router.replace("/login");
        return;
      }
      const user: AuthUser = JSON.parse(userStr);
      if (user.role !== "super_admin") {
        // If not super admin, redirect to normal school dashboard
        router.replace("/dashboard");
        return;
      }
      setCurrentUser(user);
      setIsReady(true);
    } catch {
      router.replace("/login");
    }
  }, [router]);

  const handleLogout = () => {
    authService.logout();
    router.replace("/login");
  };

  if (!isReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#091b14]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#b7f0cf] border-t-transparent" />
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen bg-[#f3f7f4] text-[#10261c] ${isUrdu ? "font-urdu" : ""}`}
      dir={isUrdu ? "rtl" : "ltr"}
    >
      {/* Super Admin Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-[#0c3a2b]/20 bg-[#0c3a2b] text-white shadow-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/super-admin" className="flex items-center gap-3 group">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white p-1 shadow-sm ring-1 ring-white/30">
              <img
                src="/logo/logo.png"
                alt="Apna School"
                className="h-full w-full object-contain"
              />
            </div>
            <span className="text-lg font-black tracking-tight text-white group-hover:text-[#b7f0cf] transition">
              Apna School
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <LanguageToggle theme="dark" />

            <div className="hidden sm:block text-right">
              <span className="text-xs font-bold text-white">
                {currentUser?.name || "Muhammad Fahad Ashraf"}
              </span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-white/20 hover:border-white/30 cursor-pointer"
              title="Logout"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{isUrdu ? "لاگ آؤٹ" : "Logout"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}
