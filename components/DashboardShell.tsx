"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  LayoutDashboard,
  GraduationCap,
  Users,
  UserCheck,
  BookOpen,
  BookMarked,
  Banknote,
  Receipt,
  CreditCard,
  Ticket,
  Settings,
  Menu,
  X,
  LogOut,
} from "lucide-react";
import { useEffect, useState } from "react";
import { type AuthUser, isTokenExpired, redirectToLogin } from "@/lib/api";
import { authService } from "@/services/auth.service";
import { schoolProfileService } from "@/services/school-profile.service";
import { LogoMark } from "@/components/LogoMark";
import { LanguageToggle } from "@/components/LanguageToggle";
import { useTranslation } from "@/lib/i18n";

const navLinks = [
  { href: "/dashboard", key: "overview", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/students", key: "students", label: "Students", icon: GraduationCap },
  { href: "/dashboard/teachers", key: "teachers", label: "Teachers", icon: Users },
  { href: "/dashboard/staff", key: "staff", label: "Staff", icon: UserCheck },
  { href: "/dashboard/classes", key: "classes", label: "Classes", icon: BookOpen },
  { href: "/dashboard/subjects", key: "subjects", label: "Subjects", icon: BookMarked },
  { href: "/dashboard/fees", key: "fees", label: "Fees", icon: CreditCard },
  { href: "/dashboard/fee-vouchers", key: "fee_vouchers", label: "Fee Vouchers", icon: Ticket },
  { href: "/dashboard/payroll", key: "payroll", label: "Payroll", icon: Banknote },
  { href: "/dashboard/expenses", key: "expenses", label: "Expenses", icon: Receipt },
  { href: "/dashboard/settings", key: "settings", label: "Settings", icon: Settings },
];

export function DashboardShell({
  children,
  user,
}: {
  children: React.ReactNode;
  user?: AuthUser | null;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { t, isUrdu } = useTranslation();
  const [open, setOpen] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    try {
      const token = localStorage.getItem("school_token");
      if (!token || isTokenExpired(token)) {
        setIsReady(false);
        redirectToLogin(Boolean(token));
        return;
      }
      if (user) {
        setCurrentUser(user);
      } else {
        const stored = localStorage.getItem("school_user");
        if (stored) setCurrentUser(JSON.parse(stored));
      }
      setIsReady(true);

      // Fetch fresh school details in background to ensure logo, name, status stay synced
      schoolProfileService
        .getSchoolProfile()
        .then((freshSchool) => {
          if (freshSchool) {
            setCurrentUser((prev) => {
              if (!prev) return prev;
              const updated = {
                ...prev,
                school: {
                  ...prev.school,
                  ...freshSchool,
                },
              };
              localStorage.setItem("school_user", JSON.stringify(updated));
              return updated;
            });
          }
        })
        .catch(() => {});
    } catch {
      setIsReady(false);
      redirectToLogin(false);
    }
  }, [user, router]);

  // Listen to profile updates dispatched from /dashboard/settings
  useEffect(() => {
    const handleProfileUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<AuthUser>;
      if (customEvent.detail) {
        setCurrentUser(customEvent.detail);
      } else {
        const stored = localStorage.getItem("school_user");
        if (stored) {
          try {
            setCurrentUser(JSON.parse(stored));
          } catch {}
        }
      }
    };

    window.addEventListener("school_user_updated", handleProfileUpdate);
    return () => {
      window.removeEventListener("school_user_updated", handleProfileUpdate);
    };
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const logout = () => {
    authService.logout();
    router.replace("/login");
  };

  const rawName = (currentUser?.name || "Sir Haroon")
    .replace(/\s*[\(\[]?\s*principal\s*[\)\]]?/gi, "")
    .trim();
  const displayName = rawName || "Sir Haroon";

  // Name ke initials (First letters of words, e.g. "Muhammad Fahad" => "MF")
  const getInitials = (name: string): string => {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "U";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  };

  const userInitials = getInitials(displayName);

  const sidebar = (
    <div className="flex h-full flex-col bg-[#0c3a2b] text-white">
      <div className="flex items-center gap-3 px-5 pb-3 pt-6">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white p-1.5 shadow-sm ring-2 ring-white/20 overflow-hidden">
          {currentUser?.school?.logo_url ? (
            <img
              src={currentUser.school.logo_url}
              alt={currentUser.school.name}
              className="h-full w-full object-contain"
            />
          ) : (
            <span className="text-sm font-black text-[#0c3a2b]">
              {(currentUser?.school?.name || "School").slice(0, 2).toUpperCase()}
            </span>
          )}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-extrabold tracking-tight text-white leading-tight">
            {currentUser?.school?.name || "School Portal"}
          </p>
          <p className="text-[11px] font-semibold text-[#b7f0cf] leading-tight">
            {currentUser?.school?.code || (isUrdu ? "انتظامی پورٹل" : "Management Portal")}
          </p>
        </div>
      </div>

      <nav className="no-scrollbar mt-2 flex-1 space-y-1 overflow-y-auto px-3">
        {navLinks.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);

          const itemLabel = t(`dashboard.nav.${item.key}`, item.label);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`group relative flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition cursor-pointer ${
                active
                  ? "bg-white/15 text-white shadow-xs"
                  : "text-white/75 hover:bg-white/8 hover:text-white"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="dash-nav"
                  className="absolute inset-0 rounded-2xl bg-white/12"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <Icon className={`relative h-4 w-4 ${active ? "text-[#b7f0cf]" : "text-white/45 group-hover:text-white/80"}`} />
              <span className="relative font-medium">{itemLabel}</span>
            </Link>
          );
        })}
      </nav>

      {/* Sidebar Profile Card with User Initials Avatar */}
      <div className="m-3 rounded-2xl bg-white/8 p-3">
        <div className="flex items-center gap-3">
          <div
            title={displayName}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1f7a45] text-xs font-black uppercase text-white shadow-xs ring-2 ring-white/15 tracking-wider overflow-hidden text-center"
          >
            {userInitials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-white leading-tight">
              {displayName}
            </p>
            <p className="truncate text-xs text-[#b7f0cf] font-medium mt-0.5">
              {currentUser?.role === "admin"
                ? (isUrdu ? "پرنسپل" : "Principal")
                : currentUser?.role || (isUrdu ? "پرنسپل" : "Principal")}
            </p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white/80 hover:bg-rose-500/30 hover:text-white transition cursor-pointer"
            title={isUrdu ? "لاگ آؤٹ" : "Logout"}
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  if (!isReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f3f7f4]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#0c3a2b] border-t-transparent" />
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-[#f3f7f4] text-[#10261c] ${isUrdu ? "font-urdu" : ""}`} dir={isUrdu ? "rtl" : "ltr"}>
      <aside className={`fixed inset-y-0 ${isUrdu ? "end-0" : "start-0"} z-40 hidden w-[260px] lg:block`}>{sidebar}</aside>

      <AnimatePresence>
        {open && (
          <>
            <motion.button
              type="button"
              aria-label="Close menu"
              className="fixed inset-0 z-40 bg-[#10261c]/40 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.aside
              className={`fixed inset-y-0 ${isUrdu ? "end-0" : "start-0"} z-50 w-[260px] lg:hidden`}
              initial={{ x: isUrdu ? 280 : -280 }}
              animate={{ x: 0 }}
              exit={{ x: isUrdu ? 280 : -280 }}
              transition={{ type: "spring", stiffness: 380, damping: 36 }}
            >
              <button
                type="button"
                onClick={() => setOpen(false)}
                className={`absolute ${isUrdu ? "start-3" : "end-3"} top-4 z-10 rounded-full bg-white/10 p-2 text-white cursor-pointer`}
                aria-label="Close menu"
              >
                <X className="h-4 w-4" />
              </button>
              {sidebar}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className={isUrdu ? "lg:pe-[260px]" : "lg:ps-[260px]"}>
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-[#d7e6dc] bg-[#f3f7f4]/95 px-4 py-3 backdrop-blur-md sm:px-6">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="shrink-0 rounded-xl border border-[#d7e6dc] bg-white p-2 text-[#0c3a2b] lg:hidden cursor-pointer"
            aria-label="Open menu"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="min-w-0 flex-1">
            <h1 className="text-base sm:text-xl font-extrabold tracking-tight text-[#0c3a2b] leading-tight truncate">
              {currentUser?.school?.name || (isUrdu ? "اپنا اسکول" : "Apna School")}
            </h1>
            <p className="text-xs text-[#10261c]/65 mt-0.5 font-normal truncate">
              {currentUser?.school?.address || (isUrdu ? "اپنا اسکول" : "Apna School")}
            </p>
          </div>

          {/* Header Controls: Language Toggle & Logout Button */}
          <div className="flex items-center gap-2 shrink-0">
            <LanguageToggle theme="light" />
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#d7e6dc] bg-white px-3 py-1.5 text-xs font-semibold text-[#0c3a2b] shadow-xs transition hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 cursor-pointer"
              title={isUrdu ? "لاگ آؤٹ" : "Logout"}
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{isUrdu ? "لاگ آؤٹ" : "Logout"}</span>
            </button>
          </div>
        </header>

        <main className="px-4 py-6 sm:px-6 sm:py-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
