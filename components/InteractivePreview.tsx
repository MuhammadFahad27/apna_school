"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useTranslation } from "@/lib/i18n";
import {
  Milk,
  HeartPulse,
  Users2,
  Receipt,
  PlusCircle,
  FileSpreadsheet,
  CheckCircle,
  Calendar,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";

export function InteractivePreview() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<"milk" | "animals" | "staff" | "expenses">("milk");

  return (
    <section id="preview" className="py-18 md:py-24 bg-white border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header with reveal animation */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.5 }}
          className="text-left rtl:text-right max-w-3xl mb-10 space-y-2.5"
        >
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-normal border border-slate-200">
            <ShieldCheck className="w-3.5 h-3.5 text-slate-700" />
            <span>{t("interactivePreview.badge")}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-medium tracking-tight text-slate-900">
            {t("interactivePreview.title")}
          </h2>
          <p className="text-base text-slate-600 font-normal">
            {t("interactivePreview.subtitle")}
          </p>
        </motion.div>

        {/* Tab Buttons */}
        <div className="flex flex-wrap items-center gap-2 mb-8">
          <button
            type="button"
            onClick={() => setActiveTab("milk")}
            className={`flex items-center gap-2 px-5 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              activeTab === "milk"
                ? "bg-slate-900 text-white shadow-xs"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <Milk className="w-3.5 h-3.5" />
            <span>{t("interactivePreview.tabs.milk")}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("animals")}
            className={`flex items-center gap-2 px-5 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              activeTab === "animals"
                ? "bg-slate-900 text-white shadow-xs"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <HeartPulse className="w-3.5 h-3.5" />
            <span>{t("interactivePreview.tabs.animals")}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("staff")}
            className={`flex items-center gap-2 px-5 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              activeTab === "staff"
                ? "bg-slate-900 text-white shadow-xs"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <Users2 className="w-3.5 h-3.5" />
            <span>{t("interactivePreview.tabs.staff")}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("expenses")}
            className={`flex items-center gap-2 px-5 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              activeTab === "expenses"
                ? "bg-slate-900 text-white shadow-xs"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <Receipt className="w-3.5 h-3.5" />
            <span>{t("interactivePreview.tabs.expenses")}</span>
          </button>
        </div>

        {/* Live Container Mockup with Animated Tab Switch */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.6 }}
          className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden"
        >
          
          {/* Subheader */}
          <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-white border border-slate-200 text-slate-700 shadow-2xs">
                {activeTab === "milk" && <Milk className="w-4 h-4" />}
                {activeTab === "animals" && <HeartPulse className="w-4 h-4" />}
                {activeTab === "staff" && <Users2 className="w-4 h-4" />}
                {activeTab === "expenses" && <Receipt className="w-4 h-4" />}
              </div>
              <div>
                <h4 className="text-sm font-medium text-slate-900">
                  {activeTab === "milk" && t("interactivePreview.milkTab.header")}
                  {activeTab === "animals" && t("interactivePreview.animalTab.header")}
                  {activeTab === "staff" && t("interactivePreview.staffTab.header")}
                  {activeTab === "expenses" && t("interactivePreview.expenseTab.header")}
                </h4>
                <div className="flex items-center gap-1.5 text-xs text-slate-500 font-normal mt-0.5">
                  <Calendar className="w-3 h-3 text-slate-400" />
                  <span>{t("interactivePreview.milkTab.date")}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-normal">
                <PlusCircle className="w-3 h-3" />
                <span>Quick Entry</span>
              </span>
              <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white text-slate-700 border border-slate-200 text-xs font-normal hover:bg-slate-50 cursor-pointer">
                <FileSpreadsheet className="w-3 h-3 text-slate-400" />
                <span>Export PDF</span>
              </span>
            </div>
          </div>

          {/* Tab Content Animated */}
          <div className="p-5 sm:p-6 min-h-[260px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25, ease: "easeInOut" }}
              >
                {/* 1. MILK TAB */}
                {activeTab === "milk" && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left rtl:text-right text-xs sm:text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 text-xs font-normal text-slate-500">
                          <th className="py-3 px-3">{t("interactivePreview.milkTab.colAnimal")}</th>
                          <th className="py-3 px-3">{t("interactivePreview.milkTab.colMorning")}</th>
                          <th className="py-3 px-3">{t("interactivePreview.milkTab.colEvening")}</th>
                          <th className="py-3 px-3">{t("interactivePreview.milkTab.colTotal")}</th>
                          <th className="py-3 px-3">{t("interactivePreview.milkTab.colFat")}</th>
                          <th className="py-3 px-3">{t("interactivePreview.milkTab.colStatus")}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        <tr className="hover:bg-slate-50 transition-colors">
                          <td className="py-3.5 px-3 font-medium text-slate-900">
                            {t("interactivePreview.milkTab.row1Animal")}
                          </td>
                          <td className="py-3.5 px-3 text-slate-600 font-normal">14.5 L</td>
                          <td className="py-3.5 px-3 text-slate-600 font-normal">12.0 L</td>
                          <td className="py-3.5 px-3 font-medium text-slate-900">26.5 L</td>
                          <td className="py-3.5 px-3 text-slate-600 font-normal">4.4%</td>
                          <td className="py-3.5 px-3">
                            <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 font-normal">
                              <CheckCircle className="w-3 h-3 text-slate-600" />
                              {t("interactivePreview.milkTab.gradeA")}
                            </span>
                          </td>
                        </tr>
                        <tr className="hover:bg-slate-50 transition-colors">
                          <td className="py-3.5 px-3 font-medium text-slate-900">
                            {t("interactivePreview.milkTab.row2Animal")}
                          </td>
                          <td className="py-3.5 px-3 text-slate-600 font-normal">18.0 L</td>
                          <td className="py-3.5 px-3 text-slate-600 font-normal">16.5 L</td>
                          <td className="py-3.5 px-3 font-medium text-slate-900">34.5 L</td>
                          <td className="py-3.5 px-3 text-slate-600 font-normal">3.8%</td>
                          <td className="py-3.5 px-3">
                            <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 font-normal">
                              <CheckCircle className="w-3 h-3 text-slate-600" />
                              {t("interactivePreview.milkTab.gradeA")}
                            </span>
                          </td>
                        </tr>
                        <tr className="hover:bg-slate-50 transition-colors">
                          <td className="py-3.5 px-3 font-medium text-slate-900">
                            {t("interactivePreview.milkTab.row3Animal")}
                          </td>
                          <td className="py-3.5 px-3 text-slate-600 font-normal">8.5 L</td>
                          <td className="py-3.5 px-3 text-slate-600 font-normal">8.0 L</td>
                          <td className="py-3.5 px-3 font-medium text-slate-900">16.5 L</td>
                          <td className="py-3.5 px-3 text-slate-600 font-normal">6.8%</td>
                          <td className="py-3.5 px-3">
                            <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 font-normal">
                              {t("interactivePreview.milkTab.gradeA")} (High Fat)
                            </span>
                          </td>
                        </tr>
                        <tr className="hover:bg-slate-50 transition-colors">
                          <td className="py-3.5 px-3 font-medium text-slate-900">
                            {t("interactivePreview.milkTab.row4Animal")}
                          </td>
                          <td className="py-3.5 px-3 text-slate-600 font-normal">11.0 L</td>
                          <td className="py-3.5 px-3 text-slate-600 font-normal">10.0 L</td>
                          <td className="py-3.5 px-3 font-medium text-slate-900">21.0 L</td>
                          <td className="py-3.5 px-3 text-slate-600 font-normal">4.1%</td>
                          <td className="py-3.5 px-3">
                            <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 font-normal">
                              {t("interactivePreview.milkTab.gradeB")}
                            </span>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}

                {/* 2. ANIMALS TAB */}
                {activeTab === "animals" && (
                  <div className="space-y-3">
                    <div className="p-4 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-slate-900 text-sm">
                            {t("interactivePreview.animalTab.cow1")}
                          </span>
                          <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-normal border border-slate-200">
                            {t("interactivePreview.animalTab.cow1Status")}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 font-normal mt-1">
                          {t("interactivePreview.animalTab.cow1Detail")}
                        </p>
                      </div>
                      <div className="text-xs text-slate-700 bg-slate-100 px-3 py-1 rounded-lg font-normal self-start sm:self-auto">
                        Daily Yield: 34.5L
                      </div>
                    </div>

                    <div className="p-4 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-slate-900 text-sm">
                            {t("interactivePreview.animalTab.cow2")}
                          </span>
                          <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-normal border border-slate-200">
                            {t("interactivePreview.animalTab.cow2Status")}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 font-normal mt-1">
                          {t("interactivePreview.animalTab.cow2Detail")}
                        </p>
                      </div>
                      <div className="text-xs text-slate-700 bg-slate-100 px-3 py-1 rounded-lg font-normal self-start sm:self-auto">
                        Dry Silage Plan
                      </div>
                    </div>

                    <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 hover:border-slate-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-slate-900 text-sm">
                            {t("interactivePreview.animalTab.cow3")}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-700 font-normal">
                            <AlertCircle className="w-3 h-3 text-slate-600" />
                            {t("interactivePreview.animalTab.cow3Status")}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 font-normal mt-1">
                          {t("interactivePreview.animalTab.cow3Detail")}
                        </p>
                      </div>
                      <div className="text-xs text-slate-700 bg-slate-200 px-3 py-1 rounded-lg font-normal self-start sm:self-auto">
                        Insemination Scheduled
                      </div>
                    </div>
                  </div>
                )}

                {/* 3. STAFF TAB */}
                {activeTab === "staff" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-slate-900 text-sm">
                          {t("interactivePreview.staffTab.worker1")}
                        </span>
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-700 font-normal">
                          {t("interactivePreview.staffTab.statusPaid")}
                        </span>
                      </div>
                      <div className="space-y-1.5 text-xs text-slate-600 font-normal">
                        <div className="flex justify-between">
                          <span>Monthly Base Salary:</span>
                          <span className="text-slate-900 font-medium">
                            {t("interactivePreview.staffTab.worker1Salary")}
                          </span>
                        </div>
                        <div className="flex justify-between text-slate-600">
                          <span>Salary Advance (پیشگی):</span>
                          <span className="font-normal">
                            {t("interactivePreview.staffTab.worker1Advance")}
                          </span>
                        </div>
                        <div className="pt-2 border-t border-slate-200 flex justify-between font-medium text-slate-900 text-xs sm:text-sm">
                          <span>{t("interactivePreview.staffTab.worker1Net")}</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-slate-900 text-sm">
                          {t("interactivePreview.staffTab.worker2")}
                        </span>
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-700 font-normal">
                          {t("interactivePreview.staffTab.statusPaid")}
                        </span>
                      </div>
                      <div className="space-y-1.5 text-xs text-slate-600 font-normal">
                        <div className="flex justify-between">
                          <span>Monthly Base Salary:</span>
                          <span className="text-slate-900 font-medium">
                            {t("interactivePreview.staffTab.worker2Salary")}
                          </span>
                        </div>
                        <div className="flex justify-between text-slate-600">
                          <span>Salary Advance (پیشگی):</span>
                          <span className="font-normal">
                            {t("interactivePreview.staffTab.worker2Advance")}
                          </span>
                        </div>
                        <div className="pt-2 border-t border-slate-200 flex justify-between font-medium text-slate-900 text-xs sm:text-sm">
                          <span>{t("interactivePreview.staffTab.worker2Net")}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 4. EXPENSE TAB */}
                {activeTab === "expenses" && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between bg-white">
                        <div>
                          <div className="font-medium text-slate-900 text-xs sm:text-sm">
                            {t("interactivePreview.expenseTab.item1")}
                          </div>
                          <span className="text-xs text-slate-500 font-normal">
                            {t("interactivePreview.expenseTab.item1Cat")}
                          </span>
                        </div>
                        <span className="font-medium text-slate-900 text-xs sm:text-sm">
                          {t("interactivePreview.expenseTab.item1Cost")}
                        </span>
                      </div>

                      <div className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between bg-white">
                        <div>
                          <div className="font-medium text-slate-900 text-xs sm:text-sm">
                            {t("interactivePreview.expenseTab.item2")}
                          </div>
                          <span className="text-xs text-slate-500 font-normal">
                            {t("interactivePreview.expenseTab.item2Cat")}
                          </span>
                        </div>
                        <span className="font-medium text-slate-900 text-xs sm:text-sm">
                          {t("interactivePreview.expenseTab.item2Cost")}
                        </span>
                      </div>

                      <div className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between bg-white">
                        <div>
                          <div className="font-medium text-slate-900 text-xs sm:text-sm">
                            {t("interactivePreview.expenseTab.item3")}
                          </div>
                          <span className="text-xs text-slate-500 font-normal">
                            {t("interactivePreview.expenseTab.item3Cat")}
                          </span>
                        </div>
                        <span className="font-medium text-slate-900 text-xs sm:text-sm">
                          {t("interactivePreview.expenseTab.item3Cost")}
                        </span>
                      </div>

                      <div className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between bg-white">
                        <div>
                          <div className="font-medium text-slate-900 text-xs sm:text-sm">
                            {t("interactivePreview.expenseTab.item4")}
                          </div>
                          <span className="text-xs text-slate-500 font-normal">
                            {t("interactivePreview.expenseTab.item4Cat")}
                          </span>
                        </div>
                        <span className="font-medium text-slate-900 text-xs sm:text-sm">
                          {t("interactivePreview.expenseTab.item4Cost")}
                        </span>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-100 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-slate-900">
                        💡 Automatic Profitability Metric:
                      </span>
                      <span className="text-slate-600 font-normal">
                        Total Daily Cost: Rs. 81,500 | Daily Milk Revenue: Rs. 142,600 | Net Daily Margin: 42.8%
                      </span>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

        </motion.div>

      </div>
    </section>
  );
}
