"use client";

import { useEffect, useState } from "react";
import {
  BarChart3,
  Download,
  Calendar,
  Layers,
  DollarSign,
  TrendingUp,
  Droplets,
  Users,
  Award,
  AlertTriangle,
  Building2,
  Phone,
  MapPin,
  CheckCircle2,
} from "lucide-react";
import { LoaderVisual } from "@/components/GlobalLoader";
import { authService } from "@/services/auth.service";
import { reportsService } from "@/services/reports.service";
import { exportToCsv } from "@/lib/exportCsv";
import type {
  AnimalReportData,
  CustomerReportData,
  MonthlyReportData,
} from "@/lib/api";
import { useTranslation } from "@/lib/i18n";

type ReportTab = "monthly" | "animals" | "customers";

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState<ReportTab>("monthly");
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const { t, isUrdu } = useTranslation();

  // Reports data
  const [monthlyData, setMonthlyData] = useState<MonthlyReportData | null>(null);
  const [animalData, setAnimalData] = useState<AnimalReportData | null>(null);
  const [customerData, setCustomerData] = useState<CustomerReportData | null>(null);
  const [selectedMonth, setSelectedMonth] = useState("October 2026");

  useEffect(() => {
    authService
      .me()
      .then(() => {
        loadReportData(activeTab);
      })
      .catch(() => {
        window.location.replace("/login");
      })
      .finally(() => setReady(true));
  }, []);

  const loadReportData = async (tab: ReportTab) => {
    setLoading(true);
    try {
      if (tab === "monthly") {
        const res = await reportsService.getMonthlyReport(selectedMonth);
        setMonthlyData(res);
      } else if (tab === "animals") {
        const res = await reportsService.getAnimalReport();
        setAnimalData(res);
      } else if (tab === "customers") {
        const res = await reportsService.getCustomerReport();
        setCustomerData(res);
      }
    } catch (err) {
      console.error("Failed to load report data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (tab: ReportTab) => {
    setActiveTab(tab);
    if (tab === "monthly" && !monthlyData) loadReportData("monthly");
    if (tab === "animals" && !animalData) loadReportData("animals");
    if (tab === "customers" && !customerData) loadReportData("customers");
  };

  // CSV Export Handlers
  const handleExportCsv = () => {
    if (activeTab === "monthly" && monthlyData) {
      const headers = [
        "Category",
        "Expense Amount (PKR)",
        "Percentage (%)",
      ];
      const rows = monthlyData.expenseCategories.map((c) => [
        c.category,
        c.amount,
        `${c.percentage}%`,
      ]);

      // Summary headline rows
      rows.unshift(
        ["Total Milk Production (Liters)", monthlyData.totalMilkLiters, ""],
        ["Total Billing (PKR)", monthlyData.totalBilling, ""],
        ["Total Recovered Cash (PKR)", monthlyData.totalWasooli, ""],
        ["Total Farm Expenses (PKR)", monthlyData.totalExpenses, ""],
        ["Estimated Net Profit (PKR)", monthlyData.andazaNafa, ""],
        ["Net Profit Margin (%)", `${monthlyData.profitMargin}%`, ""],
        ["---", "---", "---"],
        ["EXPENSE BREAKDOWN", "", ""],
      );

      exportToCsv(`FarmDost_Monthly_Summary_${selectedMonth.replace(/\s+/g, "_")}`, headers, rows);
    } else if (activeTab === "animals" && animalData) {
      const headers = [
        "Tag Number",
        "Animal Name",
        "Breed",
        "Type",
        "Lactation Stage",
        "Daily Avg (Liters)",
        "Month Total (Liters)",
        "Estimated Revenue (PKR)",
        "Estimated Feed Cost (PKR)",
        "Estimated Net Profit (PKR)",
        "Performance Classification",
      ];
      const rows = animalData.allAnimals.map((a) => [
        a.tagNumber,
        a.name,
        a.breed,
        a.type,
        a.lactationCycle,
        a.dailyAvgLiters,
        a.monthlyTotalLiters,
        a.estimatedRevenue,
        a.estimatedFeedCost,
        a.andazaNafa,
        a.performance === "top_performer"
          ? "Behtareen (Top Performer)"
          : a.performance === "attention_needed"
          ? "Kamzor (Attention Needed)"
          : "Average",
      ]);

      exportToCsv("FarmDost_Animal_Performance_Report", headers, rows);
    } else if (activeTab === "customers" && customerData) {
      const headers = [
        "Customer / Shop Name",
        "Contact Person",
        "Phone",
        "Delivery Location",
        "Rate / Liter (PKR)",
        "Monthly Milk Delivered (L)",
        "Total Billed (PKR)",
        "Total Received (PKR)",
        "Remaining Due (Baqaya PKR)",
        "Payment Status",
      ];
      const rows = customerData.customers.map((c) => [
        c.customerName,
        c.contactPerson,
        c.phone,
        c.location,
        c.ratePerLiter,
        c.monthlyLitersDelivered,
        c.totalBilled,
        c.totalReceived,
        c.kitnaBaqaya,
        c.status === "fully_cleared" ? "Fully Cleared" : "Partial Payment",
      ]);

      exportToCsv("FarmDost_Customer_Receivables_Report", headers, rows);
    }
  };

  if (!ready) {
    return (
      <div className="flex min-h-[55vh] items-center justify-center py-12">
        <LoaderVisual isOverlay={false} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Header & CSV Export Button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {t("dashboard.reportsTitle", "Dairy Farm Analytics & Reports")}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {t(
              "dashboard.reportsSubtitle",
              "Monthly financial performance, animal yield economics, and customer milk receivable statements.",
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-4 py-2.5 text-xs font-semibold shadow-xs transition-all shrink-0 cursor-pointer"
        >
          <Download size={15} />
          <span>{t("dashboard.btnExportCsv", "Download CSV Report")}</span>
        </button>
      </div>

      {/* Tabs Bar */}
      <div className="flex items-center gap-1 rounded-2xl bg-white p-1.5 border border-slate-200 shadow-2xs overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => handleTabChange("monthly")}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
            activeTab === "monthly"
              ? "bg-slate-900 text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
          }`}
        >
          <Calendar size={14} />
          <span>{t("dashboard.tabMonthlySummary", "Monthly Summary")}</span>
        </button>

        <button
          type="button"
          onClick={() => handleTabChange("animals")}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
            activeTab === "animals"
              ? "bg-slate-900 text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
          }`}
        >
          <Layers size={14} />
          <span>{t("dashboard.tabAnimalWise", "Animal-Wise Economics")}</span>
        </button>

        <button
          type="button"
          onClick={() => handleTabChange("customers")}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
            activeTab === "customers"
              ? "bg-slate-900 text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
          }`}
        >
          <Users size={14} />
          <span>{t("dashboard.tabCustomerWise", "Customer Milk & Receivables")}</span>
        </button>
      </div>

      {loading ? (
        <div className="flex min-h-[40vh] items-center justify-center py-12">
          <LoaderVisual isOverlay={false} />
        </div>
      ) : (
        <>
          {/* ================= TAB 1: MONTHLY SUMMARY ================= */}
          {activeTab === "monthly" && monthlyData && (
            <div className="space-y-6">
              {/* Headline 4 Financial Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Total Milk */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider">
                    <span>{t("dashboard.thisMonthMilk", "Total Milk")}</span>
                    <div className="rounded-xl bg-blue-50 p-2 text-blue-600">
                      <Droplets size={17} />
                    </div>
                  </div>
                  <div className="mt-3 text-3xl font-extrabold text-slate-900 tracking-tight">
                    {monthlyData.totalMilkLiters.toLocaleString()} <span className="text-sm font-semibold text-slate-500">Liters</span>
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    Period: <strong>{monthlyData.period}</strong>
                  </p>
                </div>

                {/* Total Billing */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider">
                    <span>{t("dashboard.thisMonthBilling", "Total Billing")}</span>
                    <div className="rounded-xl bg-purple-50 p-2 text-purple-600">
                      <DollarSign size={17} />
                    </div>
                  </div>
                  <div className="mt-3 text-2xl font-extrabold text-slate-900 tracking-tight">
                    Rs. {monthlyData.totalBilling.toLocaleString()}
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    Average: Rs. 185 per Liter
                  </p>
                </div>

                {/* Total Wasooli */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider">
                    <span>{t("dashboard.thisMonthWasooli", "Total Recovered")}</span>
                    <div className="rounded-xl bg-emerald-50 p-2 text-emerald-600">
                      <CheckCircle2 size={17} />
                    </div>
                  </div>
                  <div className="mt-3 text-2xl font-extrabold text-emerald-700 tracking-tight">
                    Rs. {monthlyData.totalWasooli.toLocaleString()}
                  </div>
                  <p className="mt-2 text-xs text-emerald-600 font-medium">
                    88% cash realization rate
                  </p>
                </div>

                {/* Net Profit */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider">
                    <span>{t("dashboard.andazaNafa", "Estimated Profit")}</span>
                    <div className="rounded-xl bg-emerald-50 p-2 text-emerald-600">
                      <TrendingUp size={17} />
                    </div>
                  </div>
                  <div className="mt-3 text-2xl font-extrabold text-emerald-700 tracking-tight">
                    Rs. {monthlyData.andazaNafa.toLocaleString()}
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    Net Margin: <strong>{monthlyData.profitMargin}%</strong>
                  </p>
                </div>
              </div>

              {/* Category-wise Kharcha Breakdown */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-5">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Category-Wise Expenses Breakdown (کیٹیگری کے لحاظ سے اخراجات)
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Operational expenditure split across feed, active staff payroll, veterinary, utilities, and maintenance
                    </p>
                  </div>
                  <span className="text-xs font-bold text-slate-700 bg-slate-100 rounded-lg px-3 py-1.5 self-start sm:self-auto">
                    Total: Rs. {monthlyData.totalExpenses.toLocaleString()}
                  </span>
                </div>

                <div className="space-y-4">
                  {monthlyData.expenseCategories.map((item) => (
                    <div key={item.key} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-800">{item.category}</span>
                        <div className="flex items-center gap-3">
                          <span className="text-slate-500 text-[11px] font-medium">{item.percentage}% of total</span>
                          <span className="font-bold text-slate-900">Rs. {item.amount.toLocaleString()}</span>
                        </div>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            item.key === "feed_silage"
                              ? "bg-amber-500"
                              : item.key === "staff_payroll"
                              ? "bg-blue-600"
                              : item.key === "veterinary"
                              ? "bg-purple-600"
                              : "bg-emerald-600"
                          }`}
                          style={{ width: `${Math.min(item.percentage, 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 2: ANIMAL-WISE REPORT ================= */}
          {activeTab === "animals" && animalData && (
            <div className="space-y-6">
              {/* Highlight Cards: Behtareen vs Kamzor */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Top Performers */}
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 shadow-xs">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-emerald-600 p-2.5 text-white shadow-2xs">
                      <Award size={20} />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-emerald-950">
                        {t("dashboard.behtareenAnimals", "Top Producing Animals (Star Yielders)")}
                      </h3>
                      <p className="text-xs text-emerald-700 mt-0.5">
                        {animalData.topCount} animals generating exceptional net margins above Rs. 50,000/month
                      </p>
                    </div>
                  </div>
                </div>

                {/* Attention Needed */}
                <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5 shadow-xs">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-amber-600 p-2.5 text-white shadow-2xs">
                      <AlertTriangle size={20} />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-amber-950">
                        {t("dashboard.kamzorAnimals", "Attention Needed (Low Yield / Dry Phase)")}
                      </h3>
                      <p className="text-xs text-amber-700 mt-0.5">
                        {animalData.weakCount} cattle yielding below breakeven feed cost (review diet or dry cycle)
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Animal Performance Table */}
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                <div className="overflow-x-auto no-scrollbar">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        <th className="px-4 py-3.5">Ear Tag & Name</th>
                        <th className="px-4 py-3.5">Breed & Type</th>
                        <th className="px-4 py-3.5">{t("dashboard.colLactation", "Lactation")}</th>
                        <th className="px-4 py-3.5">{t("dashboard.colDailyAvg", "Daily Avg")}</th>
                        <th className="px-4 py-3.5">{t("dashboard.colMonthLiters", "Month Total")}</th>
                        <th className="px-4 py-3.5">{t("dashboard.colRevenue", "Revenue")}</th>
                        <th className="px-4 py-3.5">{t("dashboard.colFeedCost", "Feed Cost")}</th>
                        <th className="px-4 py-3.5">{t("dashboard.colProfit", "Net Profit")}</th>
                        <th className="px-4 py-3.5 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {animalData.allAnimals.map((animal) => (
                        <tr key={animal.tagNumber} className="hover:bg-slate-50/70 transition-colors">
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <div className="font-bold text-slate-900">{animal.name}</div>
                            <div className="font-mono text-[10px] text-slate-400">{animal.tagNumber}</div>
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <span className="font-medium text-slate-800">{animal.breed}</span>
                            <span className="text-[10px] text-slate-400 block">{animal.type}</span>
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap text-slate-600">
                            {animal.lactationCycle}
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap font-bold text-slate-900">
                            {animal.dailyAvgLiters} L/day
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap font-semibold text-slate-900">
                            {animal.monthlyTotalLiters} L
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap text-slate-700">
                            Rs. {animal.estimatedRevenue.toLocaleString()}
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap text-red-600">
                            Rs. {animal.estimatedFeedCost.toLocaleString()}
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <span
                              className={`font-bold ${
                                animal.andazaNafa >= 0 ? "text-emerald-700" : "text-red-700"
                              }`}
                            >
                              Rs. {animal.andazaNafa.toLocaleString()}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-right whitespace-nowrap">
                            {animal.performance === "top_performer" ? (
                              <span className="rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-[10px] font-bold">
                                Behtareen ★
                              </span>
                            ) : animal.performance === "attention_needed" ? (
                              <span className="rounded-full bg-red-100 text-red-800 px-2.5 py-0.5 text-[10px] font-bold">
                                Kamzor ⚠
                              </span>
                            ) : (
                              <span className="rounded-full bg-slate-100 text-slate-700 px-2.5 py-0.5 text-[10px] font-semibold">
                                Average
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 3: CUSTOMER-WISE REPORT ================= */}
          {activeTab === "customers" && customerData && (
            <div className="space-y-6">
              {/* Receivables Summary Bar */}
              <div className="rounded-2xl border border-red-200 bg-red-50/70 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-red-800">
                    {t("dashboard.kulBaqaya", "Total Receivables")} (کل واجب الوصول بقایا)
                  </span>
                  <div className="text-3xl font-extrabold text-red-700 tracking-tight mt-1">
                    Rs. {customerData.totalKulBaqaya.toLocaleString()}
                  </div>
                  <p className="text-xs text-red-600 mt-0.5">
                    Total milk delivered: <strong>{customerData.totalLitersDelivered.toLocaleString()} Liters</strong> across {customerData.totalCustomers} commercial purchasers
                  </p>
                </div>
                <div className="flex items-center gap-3 self-start sm:self-auto text-xs">
                  <div className="rounded-xl bg-white/80 p-3 border border-red-200 text-slate-800">
                    <span className="text-[10px] block text-slate-500 font-semibold">Total Invoiced</span>
                    <span className="font-bold text-slate-900">Rs. {customerData.totalBilled.toLocaleString()}</span>
                  </div>
                  <div className="rounded-xl bg-white/80 p-3 border border-red-200 text-slate-800">
                    <span className="text-[10px] block text-slate-500 font-semibold">Total Collected</span>
                    <span className="font-bold text-emerald-700">Rs. {customerData.totalReceived.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Customer Receivables Table */}
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                <div className="overflow-x-auto no-scrollbar">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        <th className="px-4 py-3.5">Customer & Contact</th>
                        <th className="px-4 py-3.5">Location</th>
                        <th className="px-4 py-3.5">Rate/L</th>
                        <th className="px-4 py-3.5">{t("dashboard.colDelivered", "Liters Delivered")}</th>
                        <th className="px-4 py-3.5">{t("dashboard.colBilled", "Billed (PKR)")}</th>
                        <th className="px-4 py-3.5">{t("dashboard.colPaid", "Paid (PKR)")}</th>
                        <th className="px-4 py-3.5 text-right font-bold text-red-700">Remaining Due (بقایا)</th>
                        <th className="px-4 py-3.5 text-right">Payment Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {customerData.customers.map((c) => (
                        <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <div className="font-bold text-slate-900">{c.customerName}</div>
                            <div className="text-[11px] text-slate-500">
                              {c.contactPerson} • {c.phone}
                            </div>
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap text-slate-600">
                            {c.location}
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap font-medium text-slate-700">
                            Rs. {c.ratePerLiter}
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap font-bold text-slate-900">
                            {c.monthlyLitersDelivered.toLocaleString()} L
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap text-slate-700">
                            Rs. {c.totalBilled.toLocaleString()}
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap font-semibold text-emerald-700">
                            Rs. {c.totalReceived.toLocaleString()}
                          </td>
                          <td className="px-4 py-3.5 text-right whitespace-nowrap font-extrabold text-red-700">
                            Rs. {c.kitnaBaqaya.toLocaleString()}
                          </td>
                          <td className="px-4 py-3.5 text-right whitespace-nowrap">
                            {c.status === "fully_cleared" ? (
                              <span className="rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-[10px] font-bold">
                                Clear ✓
                              </span>
                            ) : (
                              <span className="rounded-full bg-amber-100 text-amber-800 px-2.5 py-0.5 text-[10px] font-bold">
                                Pending Baqaya
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
