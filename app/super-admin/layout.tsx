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
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#b7f0cf] ring-1 ring-white/20">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base sm:text-lg font-black tracking-tight text-white">
                  Apna School
                </span>
                <span className="rounded-full bg-[#1f7a45] px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#b7f0cf] ring-1 ring-white/20">
                  Super Admin
                </span>
              </div>
              <p className="text-[11px] text-[#b7f0cf]/80">
                {isUrdu ? "مرکزی انتظامیہ پورٹل" : "Platform Multi-Tenant Control Center"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <LanguageToggle theme="dark" />

            <div className="hidden sm:flex flex-col text-right">
              <span className="text-xs font-bold text-white">{currentUser?.name || "Super Admin"}</span>
              <span className="text-[10px] text-[#b7f0cf]">Platform Owner</span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-white/20 cursor-pointer"
              title="Logout"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{isUrdu ? "لاگ آؤٹ" : "Logout"}</span>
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
