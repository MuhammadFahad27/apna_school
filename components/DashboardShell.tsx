"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  Users,
  LifeBuoy,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "@/lib/i18n";
import { LanguageToggle } from "./LanguageToggle";
import type { AuthUser } from "@/lib/api";

export function DashboardShell({
  children,
  role,
  user,
}: {
  children: React.ReactNode;
  role?: "admin" | "farm_owner";
  user?: AuthUser | null;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
    if (user) return user;
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("farm_dost_user");
        return stored ? JSON.parse(stored) : null;
      } catch {
        return null;
      }
    }
    return null;
  });
  const { t, isUrdu } = useTranslation();

  const userRole = currentUser?.role || role;
  const isAdminRoute = pathname.startsWith("/dashboard/farms");
  const isUnauthorized = isAdminRoute && currentUser?.role !== "admin";

  useEffect(() => {
    if (user) {
      setCurrentUser(user);
      if (isAdminRoute && user.role !== "admin") {
        router.replace("/dashboard");
      }
      return;
    }
    try {
      const token = localStorage.getItem("farm_dost_token");
      if (!token) {
        router.replace("/login");
        return;
      }
      const stored = localStorage.getItem("farm_dost_user");
      if (stored) {
        const parsed: AuthUser = JSON.parse(stored);
        setCurrentUser(parsed);
        if (isAdminRoute && parsed.role !== "admin") {
          router.replace("/dashboard");
        }
      } else if (isAdminRoute) {
        router.replace("/dashboard");
      }
    } catch {
      if (isAdminRoute) {
        router.replace("/dashboard");
      }
    }
  }, [user, router, isAdminRoute]);

  const links =
    (currentUser?.role || role) === "admin"
      ? [
          {
            href: "/dashboard",
            label: t("dashboard.navDashboard", "Dashboard Overview"),
            icon: LayoutDashboard,
          },
          {
            href: "/dashboard/reports",
            label: t("dashboard.navReports", "Reports & Analytics"),
            icon: BarChart3,
          },
          {
            href: "/dashboard/farms",
            label: t("dashboard.navFarms", "Dairy Farms"),
            icon: Building2,
          },
          {
            href: "/dashboard/employees",
            label: t("dashboard.navEmployees", "Staff & Employees"),
            icon: Users,
          },
          {
            href: "/dashboard/support",
            label: t("dashboard.navSupport", "Support Requests"),
            icon: LifeBuoy,
          },
          {
            href: "/dashboard/settings",
            label: t("dashboard.navSettings", "Farm Settings"),
            icon: Settings,
          },
        ]
      : (currentUser?.role || role) === "farm_owner"
      ? [
          {
            href: "/dashboard",
            label: t("dashboard.navDashboard", "Farm Workspace"),
            icon: LayoutDashboard,
          },
          {
            href: "/dashboard/reports",
            label: t("dashboard.navReports", "Reports & Analytics"),
            icon: BarChart3,
          },
          {
            href: "/dashboard/employees",
            label: t("dashboard.navEmployees", "Staff & Employees"),
            icon: Users,
          },
          {
            href: "/dashboard/support",
            label: t("dashboard.navSupport", "Support Requests"),
            icon: LifeBuoy,
          },
          {
            href: "/dashboard/settings",
            label: t("dashboard.navSettings", "Farm Settings"),
            icon: Settings,
          },
        ]
      : [
          {
            href: "/dashboard",
            label: t("dashboard.navDashboard", "Farm Workspace"),
            icon: LayoutDashboard,
          },
        ];

  const logout = () => {
    localStorage.removeItem("farm_dost_token");
    localStorage.removeItem("farm_dost_user");
    router.replace("/login");
  };

  const displayEmail = currentUser?.email || currentUser?.phone || "admin@farmdost.com";
  const initials = (currentUser?.name?.[0] || displayEmail[0] || "U").toUpperCase();
  const currentRole = currentUser?.role || role;
  const roleName =
    currentRole === "admin"
      ? "System Admin"
      : currentRole === "farm_owner"
      ? "Farm Owner"
      : currentRole === "manager"
      ? "Farm Manager"
      : "Farm Worker";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Mobile menu button */}
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="fixed right-4 top-4 z-40 rounded-lg bg-slate-900 border border-slate-800 p-2 text-white shadow-md lg:hidden"
        aria-label="Toggle navigation"
      >
        {open ? <X size={18} /> : <Menu size={18} />}
      </button>

      {/* Sidebar Backdrop for Mobile */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-20 bg-slate-950/70 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Sidebar with Dark Theme */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-68 flex-col justify-between border-r border-slate-800 bg-slate-950 p-5 transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Top Area: Logo + Nav */}
        <div>
          {/* Brand Header */}
          <Link
            href="/dashboard"
            onClick={() => setOpen(false)}
            className="mb-8 flex items-center gap-2.5 focus:outline-none"
          >
            <div className="relative h-9 w-9 overflow-hidden rounded-lg bg-slate-900 border border-slate-800 shadow-2xs">
              <Image
                src="/logo/main_logo.jpg"
                alt="Farm Dost"
                fill
                sizes="36px"
                className="object-cover"
                priority
              />
            </div>
            <div>
              <span className="block text-sm font-semibold tracking-tight text-white">
                {isUrdu ? t("brand.nameUrdu") : t("brand.name")}
              </span>
              <span className="block text-[10px] font-medium text-slate-400 tracking-wider uppercase">
                {roleName}
              </span>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            {links.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-medium transition-all ${
                    isActive
                      ? "bg-slate-800 text-white border border-slate-700/60 shadow-xs font-semibold"
                      : "text-slate-400 hover:bg-slate-900 hover:text-white"
                  }`}
                >
                  <Icon size={16} />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Area: Red Sign Out Button */}
        <div className="pt-4 border-t border-slate-800/80">
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-sm transition-all hover:bg-red-700 active:scale-[0.98] cursor-pointer"
          >
            <LogOut size={16} className="text-white" />
            <span>{t("dashboard.signOut", "Sign Out")}</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col lg:ml-68">
        {/* Sticky Top Header with Dark Theme */}
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-slate-800 bg-slate-950/95 px-6 backdrop-blur-md lg:px-10">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="font-medium text-slate-500">Portal</span>
            <span>/</span>
            <span className="font-semibold text-white">
              {pathname === "/dashboard/farms"
                ? t("dashboard.navFarms", "Dairy Farms")
                : pathname.startsWith("/dashboard/employees")
                ? t("dashboard.navEmployees", "Staff & Employees")
                : pathname.startsWith("/dashboard/reports")
                ? t("dashboard.navReports", "Reports & Analytics")
                : pathname.startsWith("/dashboard/support")
                ? t("dashboard.navSupport", "Support Requests")
                : pathname.startsWith("/dashboard/settings")
                ? t("dashboard.navSettings", "Farm Settings")
                : t("dashboard.navDashboard", "Dashboard Overview")}
            </span>
          </div>

          {/* Top Actions: Language Switcher + Top Profile Circle */}
          <div className="flex items-center gap-3">
            <LanguageToggle theme="dark" />

            {/* Profile Avatar & Email in Top Bar */}
            <div className="flex items-center gap-2.5 border-l border-slate-800 pl-3">
              <div className="relative flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 border border-slate-700 text-xs font-semibold text-white shadow-2xs">
                {initials}
                <span className="absolute bottom-0 right-0 h-2 w-2 rounded-full bg-emerald-500 ring-1.5 ring-slate-950" />
              </div>
              <div className="hidden sm:block text-left">
                <span className="block text-xs font-medium text-white leading-tight">
                  {roleName}
                </span>
                <span className="block text-[10px] text-slate-400 leading-tight truncate max-w-[150px]">
                  {displayEmail}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 p-5 sm:p-7 lg:p-10">
          <div className="mx-auto max-w-7xl">
            {isUnauthorized ? (
              <div className="flex h-64 items-center justify-center">
                <div className="flex items-center gap-2 text-slate-500 text-xs">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-900 border-t-transparent" />
                  <span>Redirecting to workspace...</span>
                </div>
              </div>
            ) : (
              children
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
