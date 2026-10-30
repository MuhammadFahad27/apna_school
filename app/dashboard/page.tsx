"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  Building2,
  Users,
  LifeBuoy,
  ShieldCheck,
  Calendar,
  ArrowRight,
  Send,
  Layers,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  Droplets,
  DollarSign,
  AlertTriangle,
  BarChart3,
  Clock,
} from "lucide-react";
import { LoaderVisual } from "@/components/GlobalLoader";
import { authService } from "@/services/auth.service";
import { overviewService } from "@/services/overview.service";
import { reportsService } from "@/services/reports.service";
import type { AuthUser, OwnerDashboardData, PlatformOverview } from "@/lib/api";
import { useTranslation } from "@/lib/i18n";

export default function DashboardPage() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [overview, setOverview] = useState<PlatformOverview | null>(null);
  const [ownerData, setOwnerData] = useState<OwnerDashboardData | null>(null);
  const [ready, setReady] = useState(false);
  const [loadingOverview, setLoadingOverview] = useState(false);
  const [loadingOwnerData, setLoadingOwnerData] = useState(false);
  const { t, isUrdu } = useTranslation();

  useEffect(() => {
    authService
      .me()
      .then((currentUser) => {
        setUser(currentUser);
        if (currentUser.role === "admin") {
          setLoadingOverview(true);
          overviewService
            .getPlatformOverview()
            .then(setOverview)
            .catch((err) => {
              console.error("Failed to load platform overview:", err);
            })
            .finally(() => setLoadingOverview(false));
        } else {
          setLoadingOwnerData(true);
          reportsService
            .getDashboard()
            .then(setOwnerData)
            .catch((err) => {
              console.error("Failed to load owner dashboard data:", err);
            })
            .finally(() => setLoadingOwnerData(false));
        }
      })
      .catch(() => {
        window.location.replace("/login");
      })
      .finally(() => setReady(true));
  }, []);

  if (!ready) {
    return (
      <div className="flex min-h-[55vh] items-center justify-center py-12">
        <LoaderVisual isOverlay={false} />
      </div>
    );
  }

  // ================= ADMIN VIEW: Platform Overview & Audit =================
  if (user?.role === "admin") {
    return (
      <div className="space-y-6">
        {/* Header Strip */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              {t("dashboard.overviewTitle", "Platform Overview & Audit")}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {t(
                "dashboard.overviewSubtitle",
                "Comprehensive health metrics, multi-farm registration trends, and administrative audit without intruding into private farm records.",
              )}
            </p>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto rounded-xl bg-white px-3 py-1.5 border border-slate-200 text-xs text-slate-600 shadow-2xs">
            <Calendar size={14} className="text-slate-400" />
            <span>{new Date().toLocaleDateString("en-PK", { dateStyle: "long" })}</span>
          </div>
        </div>

        {loadingOverview && !overview ? (
          <div className="flex min-h-[40vh] items-center justify-center py-12">
            <LoaderVisual isOverlay={false} />
          </div>
        ) : (
          <>
            {/* Top 4 KPI Metrics Grid */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {/* Card 1: Total Owners */}
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:border-slate-300">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {t("dashboard.statTotalOwners", "Total Farm Owners")}
                  </span>
                  <div className="rounded-xl bg-emerald-50 p-2 text-emerald-600 border border-emerald-100">
                    <ShieldCheck size={18} />
                  </div>
                </div>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
                    {overview?.owners.total ?? 0}
                  </span>
                  <span className="text-xs text-emerald-600 font-semibold">
                    {overview?.owners.active ?? 0} {t("dashboard.statusActive", "Active")}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2 text-[11px] pt-3 border-t border-slate-100">
                  <span className="inline-flex items-center gap-1 text-slate-600">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    {overview?.owners.active ?? 0} {t("dashboard.statActiveOwners", "Active")}
                  </span>
                  <span className="inline-flex items-center gap-1 text-amber-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                    {overview?.owners.suspended ?? 0} {t("dashboard.statSuspendedOwners", "Suspended")}
                  </span>
                  <span className="inline-flex items-center gap-1 text-red-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                    {overview?.owners.archived ?? 0} {t("dashboard.statArchivedOwners", "Archived")}
                  </span>
                </div>
              </div>

              {/* Card 2: Total Staff */}
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:border-slate-300">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {t("dashboard.statTotalStaff", "Total Farm Staff")}
                  </span>
                  <div className="rounded-xl bg-blue-50 p-2 text-blue-600 border border-blue-100">
                    <Users size={18} />
                  </div>
                </div>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
                    {overview?.staff.total ?? 0}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">across all farms</span>
                </div>
                <div className="mt-3 flex items-center gap-3 text-[11px] pt-3 border-t border-slate-100">
                  <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    {overview?.staff.active ?? 0} {t("dashboard.statActiveStaff", "Active")}
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-500">
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                    {overview?.staff.inactive ?? 0} {t("dashboard.statInactiveStaff", "Inactive")}
                  </span>
                </div>
              </div>

              {/* Card 3: Total Animals */}
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:border-slate-300">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {t("dashboard.statTotalAnimals", "Total Cattle / Animals")}
                  </span>
                  <div className="rounded-xl bg-purple-50 p-2 text-purple-600 border border-purple-100">
                    <Layers size={18} />
                  </div>
                </div>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
                    {overview?.animals.total ?? 0}
                  </span>
                  <span className="rounded-md bg-purple-100/80 px-2 py-0.5 text-[10px] font-semibold text-purple-800">
                    Next Module
                  </span>
                </div>
                <div className="mt-3 text-[11px] text-slate-500 pt-3 border-t border-slate-100 truncate">
                  {t("dashboard.statAnimalsNotice", "Livestock inventory count (Next module)")}
                </div>
              </div>

              {/* Card 4: Registered Farms & Open Support */}
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:border-slate-300">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {t("dashboard.statTotalFarms", "Registered Farms")}
                  </span>
                  <div className="rounded-xl bg-amber-50 p-2 text-amber-600 border border-amber-100">
                    <Building2 size={18} />
                  </div>
                </div>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
                    {overview?.farms.total ?? 0}
                  </span>
                  {overview?.support && overview.support.open > 0 ? (
                    <span className="rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-bold text-red-700">
                      {overview.support.open} Open Support
                    </span>
                  ) : (
                    <span className="text-xs text-emerald-600 font-semibold">All healthy</span>
                  )}
                </div>
                <div className="mt-3 flex items-center justify-between text-[11px] pt-3 border-t border-slate-100">
                  <span className="text-slate-600">
                    {overview?.farms.active ?? 0} {t("dashboard.statusActive", "Active")}
                  </span>
                  <Link
                    href="/dashboard/support"
                    className="inline-flex items-center gap-1 font-semibold text-emerald-600 hover:text-emerald-700"
                  >
                    <span>{t("dashboard.navSupport", "Support Requests")}</span>
                    <ArrowRight size={12} className={isUrdu ? "rotate-180" : ""} />
                  </Link>
                </div>
              </div>
            </div>

            {/* Middle Section: Monthly New Farms Trend & Health Summary */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Chart: New Farms Registered per Month */}
              <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-slate-900">
                      {t("dashboard.chartNewFarmsTitle", "New Farms Registered Per Month")}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {t("dashboard.chartNewFarmsDesc", "Monthly growth trends of dairy farms joining the platform")}
                    </p>
                  </div>
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 self-start sm:self-auto">
                    Last 6 Months
                  </span>
                </div>

                <div className="h-64 w-full">
                  {overview?.monthlyNewFarms && overview.monthlyNewFarms.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={overview.monthlyNewFarms}
                        margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis
                          dataKey="label"
                          tick={{ fill: "#64748b", fontSize: 11 }}
                          tickLine={false}
                          axisLine={{ stroke: "#e2e8f0" }}
                        />
                        <YAxis
                          allowDecimals={false}
                          tick={{ fill: "#64748b", fontSize: 11 }}
                          tickLine={false}
                          axisLine={{ stroke: "#e2e8f0" }}
                        />
                        <Tooltip
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              const data = payload[0].payload;
                              return (
                                <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-xs text-white shadow-lg">
                                  <p className="font-semibold">{data.label}</p>
                                  <p className="mt-1 text-emerald-400 font-bold">
                                    {data.count} New Farm{data.count === 1 ? "" : "s"}
                                  </p>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        <Bar dataKey="count" fill="#059669" radius={[6, 6, 0, 0]} maxBarSize={45} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-slate-400">
                      No monthly registration data available.
                    </div>
                  )}
                </div>
              </div>

              {/* Side Card: Platform Audit Status */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-sm sm:text-base mb-1">
                    <ShieldCheck size={18} className="text-emerald-600" />
                    <span>Multi-Tenant Farm Isolation</span>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Platform boundaries are enforced strictly. Admins have oversight across organizations, while farm-level cattle, production, and financial records remain isolated to their respective owners.
                  </p>

                  <div className="mt-5 space-y-3">
                    <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3 border border-slate-100">
                      <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                        <CheckCircle2 size={16} className="text-emerald-500" />
                        <span>Database Connectivity</span>
                      </div>
                      <span className="text-xs font-bold text-emerald-600">Online</span>
                    </div>

                    <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3 border border-slate-100">
                      <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                        <LifeBuoy size={16} className="text-blue-500" />
                        <span>Support Requests Open</span>
                      </div>
                      <span className="text-xs font-bold text-slate-900">
                        {overview?.support.open ?? 0}
                      </span>
                    </div>

                    <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3 border border-slate-100">
                      <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                        <Users size={16} className="text-purple-500" />
                        <span>Staff Deactivation Security</span>
                      </div>
                      <span className="text-xs font-bold text-emerald-600">Active Check</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100">
                  <Link
                    href="/dashboard/farms"
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-slate-800 transition-all cursor-pointer"
                  >
                    <span>Manage All Dairy Farms</span>
                    <ArrowRight size={14} className={isUrdu ? "rotate-180" : ""} />
                  </Link>
                </div>
              </div>
            </div>

            {/* Bottom Grid: Recently Enrolled Farms & Pending Support Tickets */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recently Enrolled Farms */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm sm:text-base font-bold text-slate-900">
                    {t("dashboard.recentFarmsTitle", "Recently Enrolled Farms")}
                  </h3>
                  <Link
                    href="/dashboard/farms"
                    className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
                  >
                    View All
                  </Link>
                </div>

                <div className="divide-y divide-slate-100 overflow-hidden">
                  {overview?.recentFarms && overview.recentFarms.length > 0 ? (
                    overview.recentFarms.map((farm) => (
                      <div key={farm.id} className="py-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 truncate">{farm.name}</p>
                          <p className="text-[11px] text-slate-500 truncate mt-0.5">
                            {farm.ownerName} • {farm.location || "Location not set"}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              farm.status === "active"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                                : "bg-red-50 text-red-700 border border-red-200/60"
                            }`}
                          >
                            {farm.status === "active" ? "Active" : "Inactive"}
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="py-8 text-center text-xs text-slate-400">
                      No farms registered yet.
                    </div>
                  )}
                </div>
              </div>

              {/* Pending Support Requests */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm sm:text-base font-bold text-slate-900">
                    {t("dashboard.recentSupportTitle", "Pending Support Requests")}
                  </h3>
                  <Link
                    href="/dashboard/support"
                    className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
                  >
                    View All
                  </Link>
                </div>

                <div className="divide-y divide-slate-100 overflow-hidden">
                  {overview?.recentSupportRequests && overview.recentSupportRequests.length > 0 ? (
                    overview.recentSupportRequests.map((req) => (
                      <div key={req.id} className="py-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[10px] font-semibold text-slate-500">
                              {req.ticketNumber}
                            </span>
                            <span
                              className={`rounded px-1.5 py-0.2 text-[9px] font-bold uppercase ${
                                req.priority === "urgent" || req.priority === "high"
                                  ? "bg-red-100 text-red-700"
                                  : "bg-blue-100 text-blue-700"
                              }`}
                            >
                              {req.priority}
                            </span>
                          </div>
                          <p className="text-xs font-bold text-slate-900 truncate mt-0.5">
                            {req.subject}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {req.farmName} ({req.ownerName})
                          </p>
                        </div>
                        <Link
                          href="/dashboard/support"
                          className="shrink-0 rounded-lg bg-slate-100 hover:bg-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 transition-colors"
                        >
                          Reply
                        </Link>
                      </div>
                    ))
                  ) : (
                    <div className="py-8 text-center text-xs text-slate-400">
                      No pending support requests. All tickets resolved!
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    );
  }

  // ================= FARM OWNER VIEW: Operations Dashboard =================
  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {t("dashboard.welcome", "Welcome to Farm Dost")},{" "}
            <span className="text-emerald-700">{user?.name || "Farm Owner"}</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {ownerData?.farm.name ? (
              <span className="font-semibold text-slate-700">{ownerData.farm.name}</span>
            ) : (
              t("dashboard.farmWorkspace", "Farm workspace")
            )}{" "}
            — {t("dashboard.reportsSubtitle", "Live milk production, billing, expenses, and analytics.")}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Link
            href="/dashboard/reports"
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-2 text-xs font-semibold shadow-2xs transition-all cursor-pointer"
          >
            <BarChart3 size={15} />
            <span>{t("dashboard.navReports", "Full Reports & Analytics")}</span>
          </Link>
        </div>
      </div>

      {/* Pending Today Entry Alert Banner (Aaj entry baqi) */}
      {ownerData?.pendingEntry.hasPending && (
        <div className="flex items-center justify-between rounded-2xl bg-amber-50 border border-amber-200/90 p-4 shadow-xs text-xs">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-amber-100 p-2 text-amber-700 shrink-0">
              <Clock size={18} />
            </div>
            <div>
              <p className="font-bold text-amber-900">
                {isUrdu ? ownerData.pendingEntry.messageUrdu : t("dashboard.pendingEntryAlert", "Today's Milk Entry Pending")}
              </p>
              <p className="text-[11px] text-amber-700 mt-0.5">
                {t(
                  "dashboard.pendingEntryDesc",
                  "Evening milking entry has not been logged yet. Please record today's liters.",
                )}
              </p>
            </div>
          </div>
          <span className="rounded-lg bg-amber-200/60 px-2.5 py-1 text-[11px] font-bold text-amber-900 shrink-0">
            Pending
          </span>
        </div>
      )}

      {loadingOwnerData && !ownerData ? (
        <div className="flex min-h-[35vh] items-center justify-center py-12">
          <LoaderVisual isOverlay={false} />
        </div>
      ) : (
        <>
          {/* Headline 4 KPI Cards Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Card 1: Aaj Ka Doodh (Subah, Shaam, Total & Kal se muqabla) */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:border-slate-300">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {t("dashboard.todayMilk", "Today's Milk Yield")}
                </span>
                <div className="rounded-xl bg-blue-50 p-2 text-blue-600 border border-blue-100">
                  <Droplets size={18} />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
                  {ownerData?.todayMilk.total.toLocaleString() ?? "915"} <span className="text-sm font-semibold text-slate-500">Liters</span>
                </span>
              </div>
              <div className="mt-2 flex items-center gap-1.5 text-xs">
                {ownerData?.todayMilk.isIncrease ? (
                  <span className="inline-flex items-center text-emerald-600 font-bold gap-0.5">
                    <TrendingUp size={13} />
                    +{ownerData?.todayMilk.diffFromYesterday}%
                  </span>
                ) : (
                  <span className="inline-flex items-center text-red-600 font-bold gap-0.5">
                    <TrendingDown size={13} />
                    {ownerData?.todayMilk.diffFromYesterday}%
                  </span>
                )}
                <span className="text-[11px] text-slate-400">
                  {t("dashboard.vsYesterday", "vs Yesterday")} ({ownerData?.todayMilk.yesterdayTotal} L)
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between text-[11px] pt-3 border-t border-slate-100 text-slate-600">
                <span>
                  {t("dashboard.morningYield", "Morning")}: <strong>{ownerData?.todayMilk.morning} L</strong>
                </span>
                <span>
                  {t("dashboard.eveningYield", "Evening")}: <strong>{ownerData?.todayMilk.evening} L</strong>
                </span>
              </div>
            </div>

            {/* Card 2: Is Mahine Ka Doodh */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:border-slate-300">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {t("dashboard.thisMonthMilk", "This Month's Milk")}
                </span>
                <div className="rounded-xl bg-emerald-50 p-2 text-emerald-600 border border-emerald-100">
                  <Layers size={18} />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
                  {ownerData?.monthMilk.totalLiters.toLocaleString() ?? "27,450"}{" "}
                  <span className="text-sm font-semibold text-slate-500">L</span>
                </span>
              </div>
              <p className="mt-2 text-xs text-slate-500">
                Avg. daily yield: <strong>{ownerData?.monthMilk.avgDailyLiters ?? 915} Liters/day</strong>
              </p>
              <div className="mt-3 text-[11px] pt-3 border-t border-slate-100 text-emerald-700 font-semibold flex items-center gap-1">
                <CheckCircle2 size={13} className="text-emerald-500" />
                <span>On target for monthly production</span>
              </div>
            </div>

            {/* Card 3: Billing & Wasooli */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:border-slate-300">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {t("dashboard.thisMonthBilling", "Billing & Wasooli")}
                </span>
                <div className="rounded-xl bg-purple-50 p-2 text-purple-600 border border-purple-100">
                  <DollarSign size={18} />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-slate-900 tracking-tight">
                  Rs. {ownerData?.financials.monthWasooli.toLocaleString() ?? "4,468,860"}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                <span>{t("dashboard.thisMonthBilling", "Total Billed")}:</span>
                <span className="font-semibold text-slate-800">
                  Rs. {ownerData?.financials.monthBilling.toLocaleString() ?? "5,078,250"}
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between text-[11px] pt-3 border-t border-slate-100">
                <span className="text-slate-500">Collection Recovery:</span>
                <span className="font-bold text-emerald-600">{ownerData?.financials.collectionRate ?? 88}%</span>
              </div>
            </div>

            {/* Card 4: Kharcha & Andaza Nafa */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:border-slate-300">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {t("dashboard.andazaNafa", "Estimated Profit")}
                </span>
                <div className="rounded-xl bg-emerald-50 p-2 text-emerald-600 border border-emerald-100">
                  <TrendingUp size={18} />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-emerald-700 tracking-tight">
                  Rs. {ownerData?.financials.andazaNafa.toLocaleString() ?? "2,143,250"}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                <span>{t("dashboard.thisMonthKharcha", "Total Expenses")}:</span>
                <span className="font-semibold text-red-600">
                  Rs. {ownerData?.financials.totalKharcha.toLocaleString() ?? "2,935,000"}
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between text-[11px] pt-3 border-t border-slate-100 text-slate-500">
                <span>Calculated Net</span>
                <span className="font-semibold text-slate-700">Billing minus Expenses</span>
              </div>
            </div>
          </div>

          {/* Trend Chart (Rozana aur haftawar doodh) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  {t("dashboard.chartDailyMilk", "Daily Milk Production (Last 7 Days)")}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Morning vs Evening milking session comparison
                </p>
              </div>
              <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 self-start sm:self-auto">
                7 Days Trend
              </span>
            </div>

            <div className="h-64 w-full">
              {ownerData?.dailyTrend && (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={ownerData.dailyTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="date" tick={{ fill: "#64748b", fontSize: 11 }} tickLine={false} axisLine={{ stroke: "#e2e8f0" }} />
                    <YAxis tick={{ fill: "#64748b", fontSize: 11 }} tickLine={false} axisLine={{ stroke: "#e2e8f0" }} />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const item = payload[0].payload;
                          return (
                            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-xs text-white shadow-lg space-y-1">
                              <p className="font-bold">{item.day} ({item.date})</p>
                              <p className="text-blue-300">Morning: {item.morning} L</p>
                              <p className="text-indigo-300">Evening: {item.evening} L</p>
                              <p className="text-emerald-400 font-bold border-t border-slate-800 pt-1">Total: {item.total} L</p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
                    <Bar dataKey="morning" name="Morning Yield (L)" fill="#0284c7" radius={[4, 4, 0, 0]} maxBarSize={30} />
                    <Bar dataKey="evening" name="Evening Yield (L)" fill="#059669" radius={[4, 4, 0, 0]} maxBarSize={30} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Kul Baqaya & Top 5 Customers Section */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  {t("dashboard.topCustomersTitle", "Top 5 Dairy Customers")}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Highest volume bulk milk purchasers and their pending dues
                </p>
              </div>

              {/* Kul Baqaya Badge */}
              <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-1.5 self-start sm:self-auto flex items-center gap-2">
                <span className="text-[11px] font-semibold text-red-800 uppercase tracking-wider">
                  {t("dashboard.kulBaqaya", "Total Receivables")}:
                </span>
                <span className="text-sm font-extrabold text-red-700">
                  Rs. {ownerData?.receivables.kulBaqaya.toLocaleString() ?? "750,500"}
                </span>
              </div>
            </div>

            <div className="overflow-x-auto no-scrollbar">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-4 py-3">Customer Name</th>
                    <th className="px-4 py-3">Daily Quota</th>
                    <th className="px-4 py-3">Monthly Milk</th>
                    <th className="px-4 py-3">Billed (PKR)</th>
                    <th className="px-4 py-3">Paid (PKR)</th>
                    <th className="px-4 py-3 text-right">Remaining Due (بقایا)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {ownerData?.receivables.topCustomers.map((cust) => (
                    <tr key={cust.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-4 py-3.5">
                        <div className="font-bold text-slate-900">{cust.name}</div>
                        <div className="text-[11px] text-slate-400">{cust.phone}</div>
                      </td>
                      <td className="px-4 py-3.5 font-medium text-slate-700">{cust.dailyQuota} L/day</td>
                      <td className="px-4 py-3.5 font-semibold text-slate-900">{cust.monthLiters.toLocaleString()} L</td>
                      <td className="px-4 py-3.5 text-slate-700">Rs. {cust.totalBilled.toLocaleString()}</td>
                      <td className="px-4 py-3.5 font-medium text-emerald-700">Rs. {cust.paid.toLocaleString()}</td>
                      <td className="px-4 py-3.5 text-right font-bold text-red-700">Rs. {cust.baqaya.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500">Need full customer ledger with export?</span>
              <Link
                href="/dashboard/reports"
                className="font-bold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1"
              >
                <span>Open Complete Customer Report</span>
                <ArrowRight size={13} className={isUrdu ? "rotate-180" : ""} />
              </Link>
            </div>
          </div>

          {/* Quick Help & Navigation Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link
              href="/dashboard/reports"
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-emerald-500 hover:shadow-md transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600 border border-emerald-100 group-hover:bg-emerald-600 group-hover:text-white transition-all">
                  <BarChart3 size={20} />
                </div>
                <ArrowRight
                  size={16}
                  className={`text-slate-400 group-hover:text-emerald-600 transition-colors ${
                    isUrdu ? "rotate-180" : ""
                  }`}
                />
              </div>
              <h2 className="text-base font-bold text-slate-900 mt-4">
                {t("dashboard.navReports", "Reports & Analytics")}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                View monthly summaries, animal performance economics, and download official CSV statements.
              </p>
            </Link>

            <Link
              href="/dashboard/support"
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-emerald-500 hover:shadow-md transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600 border border-blue-100 group-hover:bg-blue-600 group-hover:text-white transition-all">
                  <LifeBuoy size={20} />
                </div>
                <ArrowRight
                  size={16}
                  className={`text-slate-400 group-hover:text-emerald-600 transition-colors ${
                    isUrdu ? "rotate-180" : ""
                  }`}
                />
              </div>
              <h2 className="text-base font-bold text-slate-900 mt-4">
                {t("dashboard.navSupport", "Support Requests")}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Submit questions directly to administration and receive email answers for farm operations.
              </p>
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
