"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  Building2,
  Droplets,
  TrendingUp,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  ShieldCheck,
  Calendar,
  Download,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Sparkles,
} from "lucide-react";
import { LoaderVisual } from "@/components/GlobalLoader";
import { authService } from "@/services/auth.service";
import type { AuthUser } from "@/lib/api";
import { useTranslation } from "@/lib/i18n";

// Static Data for Visualizations
const milkYieldData = [
  { day: "Mon", morning: 6920, evening: 5410, total: 12330 },
  { day: "Tue", morning: 7150, evening: 5590, total: 12740 },
  { day: "Wed", morning: 7420, evening: 5780, total: 13200 },
  { day: "Thu", morning: 7280, evening: 5690, total: 12970 },
  { day: "Fri", morning: 7650, evening: 5980, total: 13630 },
  { day: "Sat", morning: 7890, evening: 6150, total: 14040 },
  { day: "Sun", morning: 8120, evening: 6380, total: 14500 },
];

const financialData = [
  { month: "May", revenue: 3.8, expenses: 2.5, profit: 1.3 },
  { month: "Jun", revenue: 4.1, expenses: 2.6, profit: 1.5 },
  { month: "Jul", revenue: 4.0, expenses: 2.7, profit: 1.3 },
  { month: "Aug", revenue: 4.4, expenses: 2.8, profit: 1.6 },
  { month: "Sep", revenue: 4.6, expenses: 2.9, profit: 1.7 },
  { month: "Oct", revenue: 4.82, expenses: 3.05, profit: 1.77 },
];

const breedData = [
  { name: "Sahiwal Cows", value: 774, percentage: "42%", color: "#059669" },
  { name: "Cholistani Cows", value: 442, percentage: "24%", color: "#0284c7" },
  { name: "Nili-Ravi Buffaloes", value: 405, percentage: "22%", color: "#6366f1" },
  { name: "Holstein Cross", value: 221, percentage: "12%", color: "#eab308" },
];

const regionalYieldData = [
  { region: "Sahiwal District", yieldLiters: 6850, farms: 8, progress: 85 },
  { region: "Okara District", yieldLiters: 6120, farms: 7, progress: 76 },
  { region: "Faisalabad Cluster", yieldLiters: 4940, farms: 6, progress: 62 },
  { region: "Sargodha Belt", yieldLiters: 3880, farms: 4, progress: 48 },
  { region: "Bahawalpur Dairy", yieldLiters: 2890, farms: 3, progress: 36 },
];

const recentFarms = [
  {
    id: "f-101",
    name: "Al-Rehman Dairy Farm",
    owner: "Chaudhry Tariq Gujjar",
    email: "tariq@alrehman.com",
    location: "Sahiwal, Punjab",
    herd: 180,
    dailyYield: "2,450 L",
    status: "Active",
  },
  {
    id: "f-102",
    name: "Green Valley Cattle Ranch",
    owner: "Mian Haroon Asif",
    email: "haroon@greenvalley.pk",
    location: "Okara, Punjab",
    herd: 145,
    dailyYield: "1,980 L",
    status: "Active",
  },
  {
    id: "f-103",
    name: "Chenab Livestock Dairy",
    owner: "Malik Usman Arshad",
    email: "usman@chenabdairy.com",
    location: "Faisalabad, Punjab",
    herd: 96,
    dailyYield: "1,320 L",
    status: "Active",
  },
  {
    id: "f-104",
    name: "Sargodha Pure Milk Farm",
    owner: "Sheikh Babar Nadeem",
    email: "babar@sargodhamilk.pk",
    location: "Sargodha, Punjab",
    herd: 72,
    dailyYield: "980 L",
    status: "Pending Audit",
  },
];

export default function DashboardPage() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [ready, setReady] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [activeFilter, setActiveFilter] = useState<"7d" | "30d" | "3m">("30d");
  const { t } = useTranslation();

  useEffect(() => {
    setMounted(true);
    authService
      .me()
      .then(setUser)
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

  return (
    <>
      {/* Date Range & Quick Status Pill Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 rounded-xl bg-white p-1 border border-slate-200 shadow-2xs">
          {(["7d", "30d", "3m"] as const).map((period) => (
            <button
              key={period}
              type="button"
              onClick={() => setActiveFilter(period)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                activeFilter === period
                  ? "bg-slate-900 text-white shadow-2xs"
                  : "text-slate-600 hover:text-slate-950"
              }`}
            >
              {period === "7d" ? "Last 7 Days" : period === "30d" ? "Last 30 Days" : "Last 3 Months"}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Calendar size={14} className="text-slate-400" />
          <span>Last synchronized: Today at 07:45 PM PKT</span>
        </div>
      </div>

      {/* 4 KPI Metrics Cards Grid */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Metric 1: Farms */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Registered Farms</span>
            <div className="rounded-xl bg-slate-100 p-2 text-slate-700">
              <Building2 size={18} />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              28
            </div>
            <div className="mt-1.5 flex items-center gap-1.5 text-xs">
              <span className="inline-flex items-center gap-0.5 font-semibold text-emerald-600">
                <ArrowUpRight size={13} />
                +4 this month
              </span>
              <span className="text-slate-400">· 26 Active</span>
            </div>
          </div>
        </div>

        {/* Metric 2: Cattle Herd */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Livestock Herd</span>
            <div className="rounded-xl bg-blue-50 p-2 text-blue-600">
              <Activity size={18} />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              1,842
            </div>
            <div className="mt-1.5 flex items-center gap-1.5 text-xs">
              <span className="inline-flex items-center gap-0.5 font-semibold text-emerald-600">
                <ArrowUpRight size={13} />
                +8.4% YoY
              </span>
              <span className="text-slate-400">· 78% Milking</span>
            </div>
          </div>
        </div>

        {/* Metric 3: Milk Output */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Daily Milk Production</span>
            <div className="rounded-xl bg-emerald-50 p-2 text-emerald-600">
              <Droplets size={18} />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              24,680 <span className="text-sm font-normal text-slate-500">Liters</span>
            </div>
            <div className="mt-1.5 flex items-center gap-1.5 text-xs">
              <span className="inline-flex items-center gap-0.5 font-semibold text-emerald-600">
                <ArrowUpRight size={13} />
                +6.2% vs avg
              </span>
              <span className="text-slate-400">· 13.4 L/cow</span>
            </div>
          </div>
        </div>

        {/* Metric 4: Revenue */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Est. Platform Revenue</span>
            <div className="rounded-xl bg-teal-50 p-2 text-teal-600">
              <TrendingUp size={18} />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Rs 4.82M
            </div>
            <div className="mt-1.5 flex items-center gap-1.5 text-xs">
              <span className="inline-flex items-center gap-0.5 font-semibold text-emerald-600">
                <ArrowUpRight size={13} />
                +14.8% MoM
              </span>
              <span className="text-slate-400">· Oct 2026</span>
            </div>
          </div>
        </div>
      </div>

      {/* Primary Charts Section (2 Columns) */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Chart 1: Milk Yield Weekly Curve */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-sm sm:text-base font-semibold text-slate-900">
                Milk Yield Velocity & Milking Shifts
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Comparison of Morning vs Evening milking sessions (in Liters)
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-1 text-[11px] font-medium text-emerald-700">
              Peak: 14.5k L
            </span>
          </div>

          <div className="mt-5 h-72 w-full">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={milkYieldData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                  <defs>
                    <linearGradient id="morningGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#059669" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#059669" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="eveningGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0284c7" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#0284c7" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: "#64748b" }} stroke="#cbd5e1" />
                  <YAxis tick={{ fontSize: 11, fill: "#64748b" }} stroke="#cbd5e1" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      borderColor: "#1e293b",
                      borderRadius: "12px",
                      color: "#fff",
                      fontSize: "12px",
                      boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.2)",
                    }}
                    labelStyle={{ color: "#94a3b8", fontWeight: 600 }}
                  />
                  <Legend
                    verticalAlign="top"
                    align="right"
                    wrapperStyle={{ fontSize: "11px", paddingBottom: "10px" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="morning"
                    name="Morning Session"
                    stroke="#059669"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#morningGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="evening"
                    name="Evening Session"
                    stroke="#0284c7"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#eveningGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full animate-pulse rounded-xl bg-slate-100" />
            )}
          </div>
        </div>

        {/* Chart 2: Financial Growth (Revenue vs Costs) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-sm sm:text-base font-semibold text-slate-900">
                Monthly Financial Ledger & Net Margins
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Gross Milk Sales vs Feed/Veterinary Costs (in Million PKR)
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-1 text-[11px] font-medium text-blue-700">
              Margin: 36.7%
            </span>
          </div>

          <div className="mt-5 h-72 w-full">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={financialData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#64748b" }} stroke="#cbd5e1" />
                  <YAxis tick={{ fontSize: 11, fill: "#64748b" }} stroke="#cbd5e1" unit="M" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      borderColor: "#1e293b",
                      borderRadius: "12px",
                      color: "#fff",
                      fontSize: "12px",
                    }}
                    formatter={(value: any) => [`Rs ${value}M`, ""]}
                  />
                  <Legend
                    verticalAlign="top"
                    align="right"
                    wrapperStyle={{ fontSize: "11px", paddingBottom: "10px" }}
                  />
                  <Bar dataKey="revenue" name="Milk Revenue" fill="#059669" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="expenses" name="Operating Costs" fill="#94a3b8" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="profit" name="Net Profit" fill="#0284c7" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full animate-pulse rounded-xl bg-slate-100" />
            )}
          </div>
        </div>
      </div>

      {/* Secondary Analytics Row: Breed Breakdown + Regional Output */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Donut Chart: Livestock Breeds */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="pb-3 border-b border-slate-100">
            <h2 className="text-sm sm:text-base font-semibold text-slate-900">
              Herd Breed Composition
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              1,842 total animals across dairy farms
            </p>
          </div>

          <div className="mt-4 flex flex-col items-center justify-center">
            <div className="h-44 w-44">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={breedData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={75}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {breedData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: any, name: any) => [`${value} Animals`, name]}
                      contentStyle={{
                        backgroundColor: "#0f172a",
                        borderRadius: "8px",
                        color: "#fff",
                        fontSize: "11px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-44 w-44 rounded-full bg-slate-100 animate-pulse" />
              )}
            </div>

            <div className="mt-4 grid w-full grid-cols-2 gap-2 text-xs">
              {breedData.map((breed) => (
                <div key={breed.name} className="flex items-center gap-2 rounded-lg bg-slate-50 p-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: breed.color }} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-medium text-slate-700">{breed.name}</p>
                    <p className="text-[10px] text-slate-400 font-semibold">{breed.value} ({breed.percentage})</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Regional Clusters Bar Strip */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2">
          <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-sm sm:text-base font-semibold text-slate-900">
                Regional Dairy Production Clusters
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Top producing districts in Punjab
              </p>
            </div>
            <span className="text-xs font-semibold text-slate-500">24,680 L/Day Total</span>
          </div>

          <div className="mt-4 space-y-4">
            {regionalYieldData.map((item) => (
              <div key={item.region} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900">{item.region}</span>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500">
                      {item.farms} Farms
                    </span>
                  </div>
                  <span className="font-bold text-slate-800">{item.yieldLiters.toLocaleString()} L/day</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 transition-all duration-500"
                    style={{ width: `${item.progress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Dairy Farms Table */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-sm sm:text-base font-semibold text-slate-900">
              Registered Dairy Farms Registry
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Active farms with continuous telemetry and milking logs
            </p>
          </div>
          <Link
            href="/dashboard/farms"
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-900 hover:text-emerald-700 transition-colors"
          >
            <span>View All Farms</span>
            <ArrowUpRight size={14} />
          </Link>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="rounded-l-lg py-3 px-3.5">Dairy Farm</th>
                <th className="py-3 px-3">Owner / Contact</th>
                <th className="py-3 px-3">Location</th>
                <th className="py-3 px-3">Livestock Herd</th>
                <th className="py-3 px-3">Daily Yield</th>
                <th className="rounded-r-lg py-3 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentFarms.map((farm) => (
                <tr key={farm.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3.5 px-3.5 font-semibold text-slate-900">
                    <div className="flex items-center gap-2">
                      <div className="h-7 w-7 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-700 font-bold text-xs">
                        {farm.name[0]}
                      </div>
                      <span>{farm.name}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-3">
                    <p className="font-medium text-slate-800">{farm.owner}</p>
                    <p className="text-[11px] text-slate-400">{farm.email}</p>
                  </td>
                  <td className="py-3.5 px-3">{farm.location}</td>
                  <td className="py-3.5 px-3 font-semibold text-slate-900">{farm.herd} heads</td>
                  <td className="py-3.5 px-3 font-semibold text-emerald-600">{farm.dailyYield}</td>
                  <td className="py-3.5 px-3">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        farm.status === "Active"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200/50"
                          : "bg-amber-50 text-amber-700 border border-amber-200/50"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          farm.status === "Active" ? "bg-emerald-500" : "bg-amber-500"
                        }`}
                      />
                      {farm.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
