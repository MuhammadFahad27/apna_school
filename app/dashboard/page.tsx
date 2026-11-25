"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  GraduationCap,
  Users,
  UserCheck,
  BookOpen,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { dashboardService } from "@/services/dashboard.service";
import { useTranslation } from "@/lib/i18n";
import type { DashboardOverviewResponse } from "@/lib/api";

const tooltipStyle = {
  backgroundColor: "#0c3a2b",
  borderRadius: "16px",
  color: "#fff",
  border: "none",
  boxShadow: "0 10px 25px -5px rgba(0,0,0,0.25)",
  fontSize: "12px",
  padding: "10px 14px",
};

function compact(amount?: number) {
  const n = Number(amount || 0);
  if (Math.abs(n) >= 100000) return `${(n / 100000).toFixed(1)}L`;
  if (Math.abs(n) >= 1000) return `${Math.round(n / 1000)}k`;
  return n.toLocaleString();
}

export default function DashboardOverviewPage() {
  const { isUrdu } = useTranslation();
  const [isMounted, setIsMounted] = useState(false);
  const [data, setData] = useState<DashboardOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await dashboardService.getOverview({ period: "year" });
      setData(res);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // Actual database records for Income, Outcome (Expenses), and Payroll from backend
  const chartData = useMemo(() => {
    const rawList = data?.income_vs_expenses || [];
    return rawList.map((item) => ({
      month: item.month_short,
      income: Number(item.income || 0),
      outcome: Number(item.expenses || 0),
      payroll: Number(item.payroll_paid || 0),
    }));
  }, [data]);

  // Bottom 3 columns values directly calculated from actual database finances
  const finances = data?.summary?.finances;
  const totalStaffMembers = (data?.summary?.teachers?.total || 0) + (data?.summary?.staff?.total || 0);

  const col1Metrics = useMemo(() => {
    const collected = Number(finances?.fee_collected_period ?? finances?.fee_collected_lifetime ?? 0);
    const pending = Number(finances?.fee_pending_period ?? finances?.fee_pending_lifetime ?? 0);
    const totalDue = collected + pending;
    const rate = totalDue > 0 ? Math.round((collected / totalDue) * 100) : (collected > 0 ? 100 : 0);

    return [
      `PKR ${collected.toLocaleString()}`,
      `PKR ${pending.toLocaleString()}`,
      `${rate}% ${isUrdu ? "وصولی شرح" : "Recovery"}`,
    ];
  }, [finances, isUrdu]);

  const col2Metrics = useMemo(() => {
    const generalExp = Number(finances?.expenses_period ?? finances?.expenses_lifetime ?? 0);
    const totalOut = Number(
      finances?.total_outgoing_period ?? (generalExp + Number(finances?.payroll_paid_period ?? 0))
    );
    const avgOut = Math.round(totalOut / 12);

    return [
      `PKR ${generalExp.toLocaleString()}`,
      `PKR ${totalOut.toLocaleString()}`,
      `PKR ${compact(avgOut)}/mo ${isUrdu ? "اوسط" : "Avg"}`,
    ];
  }, [finances, isUrdu]);

  const col3Metrics = useMemo(() => {
    const paidPayroll = Number(finances?.payroll_paid_period ?? finances?.payroll_paid_lifetime ?? 0);
    const totalOut = Number(finances?.total_outgoing_period ?? 1);
    const payrollShare = totalOut > 0 ? Math.round((paidPayroll / totalOut) * 100) : 0;

    return [
      `PKR ${paidPayroll.toLocaleString()}`,
      `${totalStaffMembers} ${isUrdu ? "اساتذہ و عملہ" : "Staff"}`,
      `${payrollShare}% ${isUrdu ? "اخراجات حصہ" : "of Outflow"}`,
    ];
  }, [finances, totalStaffMembers, isUrdu]);

  if (!isMounted) return null;

  const cards = [
    {
      href: "/dashboard/students",
      label: isUrdu ? "طلباء" : "Students",
      value: data?.summary.students.total ?? 0,
      icon: GraduationCap,
    },
    {
      href: "/dashboard/teachers",
      label: isUrdu ? "اساتذہ" : "Teachers",
      value: data?.summary.teachers.total ?? 0,
      icon: Users,
    },
    {
      href: "/dashboard/staff",
      label: isUrdu ? "عملہ" : "Staff",
      value: data?.summary.staff.total ?? 0,
      icon: UserCheck,
    },
    {
      href: "/dashboard/classes",
      label: isUrdu ? "کلاسز" : "Classes",
      value: data?.summary.classes.total ?? 0,
      icon: BookOpen,
    },
  ];

  return (
    <div className="space-y-6">
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-800 ring-1 ring-rose-200">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={loadDashboard}
            className="rounded-full bg-rose-700 px-3 py-1 text-xs font-bold text-white cursor-pointer"
          >
            {isUrdu ? "دوبارہ" : "Retry"}
          </button>
        </div>
      )}

      {/* Top 4 Metric Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.href}
              href={card.href}
              className="group flex items-center gap-4 rounded-3xl bg-white px-4 py-5 ring-1 ring-[#d7e6dc] transition hover:-translate-y-0.5 hover:ring-[#1f7a45]/40"
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#0c3a2b] text-white transition group-hover:bg-[#1f7a45]">
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-3xl font-black leading-none tracking-tight text-[#0c3a2b]">
                  {loading ? "—" : card.value}
                </p>
                <p className="mt-1.5 text-sm font-semibold text-[#5d7a6b]">{card.label}</p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Single Unified Chart: Financial Overview (Actual Database Data) */}
      <div className="rounded-3xl bg-white p-6 sm:p-7 ring-1 ring-[#d7e6dc] shadow-xs">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#0c3a2b]">
              {isUrdu ? "مالیاتی جائزہ" : "Financial Overview"}
            </h2>
            <p className="text-xs text-[#5d7a6b] mt-0.5">
              {isUrdu
                ? "آمدنی (Income)، اخراجات (Outcome) اور پے رول (Payroll) کا ماہانہ جائزہ"
                : "Monthly breakdown of Income, Outcome & Staff Payroll"}
            </p>
          </div>
          {loading && <RefreshCw className="h-4 w-4 animate-spin text-[#1f7a45]" />}
        </div>

        {/* Smooth Curved Spline Chart */}
        <div className="h-80 w-full">
          {loading ? (
            <div className="grid h-full place-items-center">
              <RefreshCw className="h-6 w-6 animate-spin text-[#1f7a45]" />
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 15, right: 15, left: -10, bottom: 5 }}>
                {/* Horizontal grid lines matching reference image */}
                <CartesianGrid strokeDasharray="0" vertical={false} stroke="#e4ede7" />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 11, fill: "#5d7a6b", fontWeight: 500 }}
                  tickLine={false}
                  axisLine={false}
                  dy={8}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#5d7a6b" }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => compact(Number(val))}
                  width={46}
                />
                <Tooltip
                  cursor={{ stroke: "#d7e6dc", strokeWidth: 1.5, strokeDasharray: "3 3" }}
                  contentStyle={tooltipStyle}
                  formatter={(val, name) => [
                    `PKR ${Number(val).toLocaleString()}`,
                    name === "income"
                      ? isUrdu ? "آمدنی (Income)" : "Income (Fees)"
                      : name === "outcome"
                      ? isUrdu ? "اخراجات (Outcome)" : "Outcome (Expenses)"
                      : isUrdu ? "پے رول (Payroll)" : "Payroll (Salaries)",
                  ]}
                />

                {/* Line 1: Income (Fees) - Deep Forest Green (#0c3a2b) with filled node dots */}
                <Line
                  type="natural"
                  dataKey="income"
                  name="income"
                  stroke="#0c3a2b"
                  strokeWidth={3}
                  dot={{ r: 4.5, fill: "#0c3a2b", stroke: "#ffffff", strokeWidth: 2 }}
                  activeDot={{ r: 7, fill: "#0c3a2b", stroke: "#ffffff", strokeWidth: 2 }}
                />

                {/* Line 2: Outcome (Total Expenses) - Warm Amber (#d97706) with filled node dots */}
                <Line
                  type="natural"
                  dataKey="outcome"
                  name="outcome"
                  stroke="#d97706"
                  strokeWidth={3}
                  dot={{ r: 4.5, fill: "#d97706", stroke: "#ffffff", strokeWidth: 2 }}
                  activeDot={{ r: 7, fill: "#d97706", stroke: "#ffffff", strokeWidth: 2 }}
                />

                {/* Line 3: Payroll (Staff Salaries) - Mint/Emerald (#10b981) with filled node dots */}
                <Line
                  type="natural"
                  dataKey="payroll"
                  name="payroll"
                  stroke="#10b981"
                  strokeWidth={3}
                  dot={{ r: 4.5, fill: "#10b981", stroke: "#ffffff", strokeWidth: 2 }}
                  activeDot={{ r: 7, fill: "#10b981", stroke: "#ffffff", strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Bottom 3-Column Breakdown (Actual Database Metrics) */}
        <div className="mt-8 grid grid-cols-3 gap-4 border-t border-[#d7e6dc]/70 pt-6">
          {/* Column 1: Income */}
          <div className="flex flex-col items-center sm:items-start">
            <div className="flex items-center gap-2 mb-2">
              <span className="h-1 w-6 rounded-full bg-[#0c3a2b]" />
              <span className="text-sm font-extrabold text-[#0c3a2b] tracking-tight">
                {isUrdu ? "آمدنی (Income)" : "Income"}
              </span>
            </div>
            <div className="space-y-1 font-mono text-[11px] sm:text-xs text-[#5d7a6b]">
              <p>01 - {col1Metrics[0]}</p>
              <p>02 - {col1Metrics[1]}</p>
              <p>03 - {col1Metrics[2]}</p>
            </div>
          </div>

          {/* Column 2: Outcome */}
          <div className="flex flex-col items-center sm:items-start">
            <div className="flex items-center gap-2 mb-2">
              <span className="h-1 w-6 rounded-full bg-[#d97706]" />
              <span className="text-sm font-extrabold text-[#d97706] tracking-tight">
                {isUrdu ? "اخراجات (Outcome)" : "Outcome"}
              </span>
            </div>
            <div className="space-y-1 font-mono text-[11px] sm:text-xs text-[#5d7a6b]">
              <p>01 - {col2Metrics[0]}</p>
              <p>02 - {col2Metrics[1]}</p>
              <p>03 - {col2Metrics[2]}</p>
            </div>
          </div>

          {/* Column 3: Payroll */}
          <div className="flex flex-col items-center sm:items-start">
            <div className="flex items-center gap-2 mb-2">
              <span className="h-1 w-6 rounded-full bg-[#10b981]" />
              <span className="text-sm font-extrabold text-[#10b981] tracking-tight">
                {isUrdu ? "پے رول (Payroll)" : "Payroll"}
              </span>
            </div>
            <div className="space-y-1 font-mono text-[11px] sm:text-xs text-[#5d7a6b]">
              <p>01 - {col3Metrics[0]}</p>
              <p>02 - {col3Metrics[1]}</p>
              <p>03 - {col3Metrics[2]}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
