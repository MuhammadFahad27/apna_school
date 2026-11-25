"use client";

import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Banknote,
  Search,
  Plus,
  Eye,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  X,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Printer,
  Check,
  Clock,
  AlertTriangle,
  Users,
  CreditCard,
  DollarSign,
  ShieldCheck,
  Calendar,
  Layers,
  FileText,
  BadgeCheck,
} from "lucide-react";
import { payrollService } from "@/services/payroll.service";
import { teachersService } from "@/services/teachers.service";
import { ModernSelect } from "@/components/ModernSelect";
import { YearCalendarPicker } from "@/components/YearCalendarPicker";
import { useTranslation } from "@/lib/i18n";
import type {
  PayRunItem,
  PayslipItem,
  TeacherEligibilityItem,
  PayrollStats,
  PayslipStatus,
} from "@/lib/api";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export default function PayrollPage() {
  const { isUrdu } = useTranslation();

  const now = new Date();
  const currentMonthName = MONTHS[now.getMonth()];
  const currentYear = now.getFullYear();

  // Dynamic Year Options for Filters and Modals (Current year ± 4 years)
  const dynamicYearOptions = useMemo(() => {
    return Array.from({ length: 8 }, (_, i) => currentYear - 4 + i)
      .reverse()
      .map((y) => ({
        value: String(y),
        label: String(y),
      }));
  }, [currentYear]);

  // Active Main Tab: "pay-runs" | "payslips"
  const [activeMainTab, setActiveMainTab] = useState<"pay-runs" | "payslips">("pay-runs");

  // Feedback Toast
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Overall Stats
  const [stats, setStats] = useState<PayrollStats | null>(null);

  // ---------------- TAB 1: PAY RUNS STATE ----------------
  const [payRuns, setPayRuns] = useState<PayRunItem[]>([]);
  const [loadingPayRuns, setLoadingPayRuns] = useState(true);
  const [payRunsPage, setPayRunsPage] = useState(1);
  const [payRunsTotalPages, setPayRunsTotalPages] = useState(1);
  const [payRunsTotalCount, setPayRunsTotalCount] = useState(0);

  // ---------------- TAB 2: PAYSLIPS STATE ----------------
  const [payslips, setPayslips] = useState<PayslipItem[]>([]);
  const [loadingPayslips, setLoadingPayslips] = useState(false);
  const [payslipsPage, setPayslipsPage] = useState(1);
  const [payslipsTotalPages, setPayslipsTotalPages] = useState(1);
  const [payslipsTotalCount, setPayslipsTotalCount] = useState(0);

  // Payslip Filters
  const [search, setSearch] = useState("");
  const [monthFilter, setMonthFilter] = useState("all");
  const [yearFilter, setYearFilter] = useState<number | "all">("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [filterPayRunId, setFilterPayRunId] = useState<string | null>(null);

  // ---------------- MODAL 1: GENERATE PAYROLL ----------------
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [genMonth, setGenMonth] = useState(currentMonthName);
  const [genYear, setGenYear] = useState(currentYear);
  const [eligibleTeachers, setEligibleTeachers] = useState<TeacherEligibilityItem[]>([]);
  const [selectedTeacherIds, setSelectedTeacherIds] = useState<Set<string>>(new Set());
  const [loadingEligibility, setLoadingEligibility] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [genSearch, setGenSearch] = useState("");
  const [genDesignationFilter, setGenDesignationFilter] = useState("all");
  const [alreadyProcessedTeachers, setAlreadyProcessedTeachers] = useState<
    Array<{ name: string; empId: string; status: string }>
  >([]);

  // ---------------- MODAL 2: EDIT PAYSLIP ----------------
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingPayslip, setEditingPayslip] = useState<PayslipItem | null>(null);
  const [editForm, setEditForm] = useState({
    bonus_amount: 0,
    bonus_reason: "",
    deduction_amount: 0,
    deduction_reason: "",
    remarks: "",
  });
  const [savingEdit, setSavingEdit] = useState(false);

  // ---------------- MODAL 3: VIEW / PRINT PAYSLIP ----------------
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [viewingPayslip, setViewingPayslip] = useState<PayslipItem | null>(null);

  // ---------------- MODAL 4: CONFIRM ACTIONS (PAY / BULK PAY / DELETE) ----------------
  const [confirmModal, setConfirmModal] = useState<{
    title: string;
    description: string;
    confirmText: string;
    danger?: boolean;
    onConfirm: () => Promise<void>;
  } | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (feedback) {
      const timer = setTimeout(() => setFeedback(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [feedback]);

  // Load Stats
  const loadStats = () => {
    payrollService
      .getPayrollStats()
      .then(setStats)
      .catch(() => {});
  };

  // Load Pay Runs
  const loadPayRuns = async (isSilent = false) => {
    if (!isSilent) setLoadingPayRuns(true);
    try {
      const res = await payrollService.getPayRuns({ page: payRunsPage, limit: 10 });
      setPayRuns(res.items || []);
      setPayRunsTotalPages(res.totalPages || 1);
      setPayRunsTotalCount(res.total || 0);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load pay runs.";
      setFeedback({ type: "error", message: msg });
    } finally {
      setLoadingPayRuns(false);
    }
  };

  // Load Payslips
  const loadPayslips = async (isSilent = false) => {
    if (!isSilent) setLoadingPayslips(true);
    try {
      const res = await payrollService.getPayslips({
        page: payslipsPage,
        limit: 10,
        search: search.trim() || undefined,
        month: monthFilter !== "all" ? monthFilter : undefined,
        year: yearFilter !== "all" ? Number(yearFilter) : undefined,
        payment_status: statusFilter !== "all" ? statusFilter : undefined,
        pay_run_id: filterPayRunId || undefined,
      });
      setPayslips(res.items || []);
      setPayslipsTotalPages(res.totalPages || 1);
      setPayslipsTotalCount(res.total || 0);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load payslips.";
      setFeedback({ type: "error", message: msg });
    } finally {
      setLoadingPayslips(false);
    }
  };

  useEffect(() => {
    loadStats();
    loadPayRuns();
  }, [payRunsPage]);

  useEffect(() => {
    if (activeMainTab === "payslips") {
      loadPayslips();
    }
  }, [activeMainTab, payslipsPage, monthFilter, yearFilter, statusFilter, filterPayRunId]);

  // Debounced search for payslips
  useEffect(() => {
    if (activeMainTab !== "payslips") return;
    const timer = setTimeout(() => {
      setPayslipsPage(1);
      loadPayslips(true);
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  // ---------------- GENERATE PAYROLL LOGIC ----------------
  const loadEligibility = async (month: string, year: number) => {
    setLoadingEligibility(true);
    try {
      const res = await payrollService.checkEligibility(month, year);
      const eligible = res.teachers.filter((t) => t.is_eligible);
      const alreadyProcessed = res.teachers
        .filter((t) => !t.is_eligible)
        .map((t) => ({
          name: t.full_name,
          empId: t.employee_id,
          status: t.existing_payslip?.status || "PROCESSED",
        }));

      setEligibleTeachers(res.teachers);
      setAlreadyProcessedTeachers(alreadyProcessed);

      // Pre-select all eligible by default
      setSelectedTeacherIds(new Set(eligible.map((t) => t.id)));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to check eligibility.";
      setFeedback({ type: "error", message: msg });
    } finally {
      setLoadingEligibility(false);
    }
  };

  const handleOpenGenerateModal = () => {
    setIsGenerateModalOpen(true);
    setGenMonth(currentMonthName);
    setGenYear(currentYear);
    loadEligibility(currentMonthName, currentYear);
  };

  // Toggle individual teacher checkbox
  const handleToggleTeacher = (teacherId: string) => {
    const next = new Set(selectedTeacherIds);
    if (next.has(teacherId)) next.delete(teacherId);
    else next.add(teacherId);
    setSelectedTeacherIds(next);
  };

  // Select all / deselect all visible eligible teachers
  const handleSelectAllVisible = (checked: boolean, teacherIds: string[]) => {
    const next = new Set(selectedTeacherIds);
    if (checked) {
      teacherIds.forEach((id) => next.add(id));
    } else {
      teacherIds.forEach((id) => next.delete(id));
    }
    setSelectedTeacherIds(next);
  };

  // Filtered teachers inside Generate Modal
  const visibleEligibleTeachers = useMemo(() => {
    return eligibleTeachers.filter((t) => {
      if (!t.is_eligible) return false;
      const matchesSearch =
        !genSearch ||
        t.full_name.toLowerCase().includes(genSearch.toLowerCase()) ||
        t.employee_id.toLowerCase().includes(genSearch.toLowerCase());
      const matchesDesignation =
        genDesignationFilter === "all" || t.designation === genDesignationFilter;
      return matchesSearch && matchesDesignation;
    });
  }, [eligibleTeachers, genSearch, genDesignationFilter]);

  // Total payroll amount for selected teachers
  const totalSelectedPayroll = useMemo(() => {
    return eligibleTeachers
      .filter((t) => selectedTeacherIds.has(t.id))
      .reduce((sum, t) => sum + Number(t.base_salary || 0), 0);
  }, [eligibleTeachers, selectedTeacherIds]);

  // Submit Generate Payroll
  const handleConfirmGenerate = async () => {
    if (selectedTeacherIds.size === 0) {
      setFeedback({ type: "error", message: isUrdu ? "کم از کم ایک استاد کا انتخاب کریں" : "Please select at least one teacher." });
      return;
    }

    setGenerating(true);
    try {
      const res = await payrollService.generatePayroll({
        month: genMonth,
        year: genYear,
        teacher_ids: Array.from(selectedTeacherIds),
      });

      setFeedback({ type: "success", message: res.message });
      setIsGenerateModalOpen(false);
      loadStats();
      loadPayRuns(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to generate payroll.";
      setFeedback({ type: "error", message: msg });
    } finally {
      setGenerating(false);
    }
  };

  // ---------------- PAY RUN ACTIONS ----------------
  // View Payslips for a specific pay run
  const handleViewPayRunPayslips = (pr: PayRunItem) => {
    setMonthFilter(pr.payroll_month);
    setYearFilter(pr.payroll_year);
    setFilterPayRunId(pr.id);
    setActiveMainTab("payslips");
  };

  // Bulk Pay All Unpaid in Pay Run
  const handleBulkPayConfirm = (pr: PayRunItem) => {
    setConfirmModal({
      title: isUrdu ? "تمام تنخواہیں ادا کریں؟" : "Mark All as Paid?",
      description: isUrdu
        ? `کیا آپ واقعی ${pr.payroll_month} ${pr.payroll_year} کے تمام ${pr.unpaid_count} غیر ادا شدہ اساتذہ کی تنخواہیں ادا شدہ (Paid) کرنا چاہتے ہیں؟`
        : `Are you sure you want to mark all ${pr.unpaid_count} remaining unpaid payslips for ${pr.payroll_month} ${pr.payroll_year} as PAID? Total batch amount: PKR ${pr.total_amount.toLocaleString()}.`,
      confirmText: isUrdu ? "تمام ادا کریں" : "Confirm Bulk Payment",
      onConfirm: async () => {
        try {
          const res = await payrollService.bulkPayPayRun(pr.id);
          setFeedback({ type: "success", message: res.message });
          setConfirmModal(null);
          loadStats();
          loadPayRuns(true);
          if (activeMainTab === "payslips") loadPayslips(true);
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : "Failed to process bulk payment.";
          setFeedback({ type: "error", message: msg });
        }
      },
    });
  };

  // ---------------- PAYSLIP ACTIONS ----------------
  // Open Edit Payslip Modal
  const handleOpenEditPayslip = (psl: PayslipItem) => {
    setEditingPayslip(psl);
    setEditForm({
      bonus_amount: psl.bonus_amount || 0,
      bonus_reason: psl.bonus_reason || "",
      deduction_amount: psl.deduction_amount || 0,
      deduction_reason: psl.deduction_reason || "",
      remarks: psl.remarks || "",
    });
    setIsEditModalOpen(true);
  };

  // Save Edit Payslip
  const handleSaveEditPayslip = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPayslip) return;

    setSavingEdit(true);
    try {
      const res = await payrollService.editPayslip(editingPayslip.id, {
        bonus_amount: Number(editForm.bonus_amount),
        bonus_reason: editForm.bonus_reason.trim() || undefined,
        deduction_amount: Number(editForm.deduction_amount),
        deduction_reason: editForm.deduction_reason.trim() || undefined,
        remarks: editForm.remarks.trim() || undefined,
      });

      setFeedback({ type: "success", message: res.message });
      setIsEditModalOpen(false);
      loadPayslips(true);
      loadPayRuns(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to edit payslip.";
      setFeedback({ type: "error", message: msg });
    } finally {
      setSavingEdit(false);
    }
  };

  // Mark Individual Payslip as PAID
  const handlePayIndividual = (psl: PayslipItem) => {
    setConfirmModal({
      title: isUrdu ? "تنخواہ ادا کریں؟" : "Confirm Salary Payment",
      description: isUrdu
        ? `کیا آپ ${psl.teacher?.full_name} کی ${psl.payroll_month} ${psl.payroll_year} کی تنخواہ (PKR ${psl.net_salary.toLocaleString()}) ادا کرنا چاہتے ہیں؟`
        : `Confirm payment of PKR ${psl.net_salary.toLocaleString()} for ${psl.teacher?.full_name} (${psl.payroll_month} ${psl.payroll_year}). Once paid, this record cannot be edited.`,
      confirmText: isUrdu ? "ادائیگی مکمل کریں" : "Mark as Paid",
      onConfirm: async () => {
        try {
          const res = await payrollService.markPayslipAsPaid(psl.id);
          setFeedback({ type: "success", message: res.message });
          setConfirmModal(null);
          loadStats();
          loadPayslips(true);
          loadPayRuns(true);
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : "Failed to mark payslip as paid.";
          setFeedback({ type: "error", message: msg });
        }
      },
    });
  };

  // Delete Payslip
  const handleDeletePayslip = (psl: PayslipItem) => {
    const isPaid = psl.payment_status === "paid";
    setConfirmModal({
      title: isPaid
        ? isUrdu
          ? "ادا شدہ پے سلپ منسوخ (Void) کریں؟"
          : "Void Paid Payslip?"
        : isUrdu
        ? "پے سلپ حذف کریں؟"
        : "Delete Unpaid Payslip?",
      description: isPaid
        ? isUrdu
          ? `یہ پے سلپ ادا شدہ ہے۔ مالیاتی ریکارڈ اور ڈپلیکیٹ کی روک تھام کے لیے اسے منسوخ (Void) کر دیا جائے گا۔`
          : `This payslip has already been marked as PAID. It will be marked as VOID to preserve the audit trail and prevent duplicate payments.`
        : isUrdu
        ? `کیا آپ واقعی ${psl.teacher?.full_name} کی ${psl.payroll_month} ${psl.payroll_year} کی پے سلپ حذف کرنا چاہتے ہیں؟`
        : `Are you sure you want to delete ${psl.teacher?.full_name}'s unpaid payslip for ${psl.payroll_month} ${psl.payroll_year}?`,
      confirmText: isPaid
        ? isUrdu
          ? "منسوخ کریں (Void)"
          : "Confirm Void"
        : isUrdu
        ? "حذف کریں"
        : "Delete Payslip",
      danger: true,
      onConfirm: async () => {
        try {
          const res = await payrollService.deletePayslip(psl.id, isPaid);
          setFeedback({ type: "success", message: res.message });
          setConfirmModal(null);
          loadStats();
          loadPayslips(true);
          loadPayRuns(true);
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : "Failed to delete payslip.";
          setFeedback({ type: "error", message: msg });
        }
      },
    });
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Toast Feedback */}
      <AnimatePresence>
        {feedback && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className={`fixed top-6 z-[100] flex items-center gap-3 rounded-xl px-5 py-3.5 shadow-2xl border backdrop-blur-md ${
              isUrdu ? "left-6" : "right-6"
            } ${
              feedback.type === "success"
                ? "bg-[#0c3a2b] text-white border-[#1f7a45]"
                : "bg-red-700 text-white border-red-500"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 className="h-5 w-5 text-[#b7f0cf] shrink-0" />
            ) : (
              <AlertCircle className="h-5 w-5 text-red-200 shrink-0" />
            )}
            <p className="text-sm font-semibold">{feedback.message}</p>
            <button
              onClick={() => setFeedback(null)}
              className="rounded-lg p-1 text-white/70 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1. Header with Title & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#10261c]">
            {isUrdu ? "اساتذہ کی تنخواہوں کا انتظام (Payroll)" : "Teacher Payroll Management"}
          </h1>
        </div>

        {/* Generate Payroll Button */}
        <div className="flex items-center gap-2.5 self-start sm:self-center">
          <button
            type="button"
            onClick={handleOpenGenerateModal}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0c3a2b] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#15533e] transition cursor-pointer shadow-xs border border-[#d5e5db]"
          >
            <Plus className="h-4 w-4" />
            <span>{isUrdu ? "تنخواہ جنریٹ کریں (Generate Payroll)" : "Generate Payroll"}</span>
          </button>
        </div>
      </div>

      {/* 2. Top Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Pay Runs */}
        <div className="flex items-center justify-between rounded-xl border border-[#d5e5db] bg-white p-5 shadow-xs">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#5d7a6b]">
              {isUrdu ? "کل پے رنز (Pay Runs)" : "Total Pay Runs"}
            </p>
            <p className="mt-1.5 text-2xl font-black text-[#10261c]">
              {stats?.totalPayRuns ?? 0}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e7f5ec] text-[#0c3a2b]">
            <Layers className="h-5 w-5" />
          </div>
        </div>

        {/* Total Payslips */}
        <div className="flex items-center justify-between rounded-xl border border-[#d5e5db] bg-white p-5 shadow-xs">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#5d7a6b]">
              {isUrdu ? "کل پے سلپس" : "Total Payslips"}
            </p>
            <p className="mt-1.5 text-2xl font-black text-[#10261c]">
              {stats?.totalPayslips ?? 0}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e7f5ec] text-[#1f7a45]">
            <FileText className="h-5 w-5" />
          </div>
        </div>

        {/* Paid Payslips */}
        <div className="flex items-center justify-between rounded-xl border border-[#d5e5db] bg-white p-5 shadow-xs">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#5d7a6b]">
              {isUrdu ? "ادا شدہ سلپس" : "Paid Payslips"}
            </p>
            <p className="mt-1.5 text-2xl font-black text-emerald-700">
              {stats?.paidPayslips ?? 0}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <Check className="h-5 w-5" />
          </div>
        </div>

        {/* Unpaid Payslips */}
        <div className="flex items-center justify-between rounded-xl border border-[#d5e5db] bg-white p-5 shadow-xs">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#5d7a6b]">
              {isUrdu ? "غیر ادا شدہ (Unpaid)" : "Unpaid Payslips"}
            </p>
            <p className="mt-1.5 text-2xl font-black text-amber-700">
              {stats?.unpaidPayslips ?? 0}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
            <Clock className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* 3. Main Tabs Navigation: Pay Runs vs Payslips */}
      <div className="flex items-center gap-2 border-b border-[#d5e5db] pb-1">
        <button
          type="button"
          onClick={() => setActiveMainTab("pay-runs")}
          className={`inline-flex items-center gap-2 border-b-2 px-5 py-3 text-xs font-extrabold tracking-tight transition cursor-pointer ${
            activeMainTab === "pay-runs"
              ? "border-[#0c3a2b] text-[#0c3a2b]"
              : "border-transparent text-[#7d9a8b] hover:text-[#10261c]"
          }`}
        >
          <Layers className="h-4 w-4" />
          <span>{isUrdu ? "1. پے رنز (Pay Runs)" : "1. Pay Runs"}</span>
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
              activeMainTab === "pay-runs"
                ? "bg-[#0c3a2b] text-white"
                : "bg-[#e7f5ec] text-[#0c3a2b]"
            }`}
          >
            {payRunsTotalCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setFilterPayRunId(null);
            setActiveMainTab("payslips");
          }}
          className={`inline-flex items-center gap-2 border-b-2 px-5 py-3 text-xs font-extrabold tracking-tight transition cursor-pointer ${
            activeMainTab === "payslips"
              ? "border-[#0c3a2b] text-[#0c3a2b]"
              : "border-transparent text-[#7d9a8b] hover:text-[#10261c]"
          }`}
        >
          <FileText className="h-4 w-4" />
          <span>{isUrdu ? "2. پے سلپس (Payslips)" : "2. Payslips"}</span>
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
              activeMainTab === "payslips"
                ? "bg-[#0c3a2b] text-white"
                : "bg-[#e7f5ec] text-[#0c3a2b]"
            }`}
          >
            {payslipsTotalCount}
          </span>
        </button>
      </div>

      {/* ============================================================== */}
      {/* TAB 1: PAY RUNS LISTING                                        */}
      {/* ============================================================== */}
      {activeMainTab === "pay-runs" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#d5e5db] bg-white shadow-xs overflow-hidden">
            {loadingPayRuns ? (
              <div className="py-20 text-center">
                <RefreshCw className="mx-auto h-7 w-7 animate-spin text-[#0c3a2b]" />
                <p className="mt-3 text-sm font-semibold text-[#5d7a6b]">
                  {isUrdu ? "پے رنز لوڈ ہو رہے ہیں..." : "Loading pay runs..."}
                </p>
              </div>
            ) : payRuns.length === 0 ? (
              <div className="py-20 text-center">
                <Layers className="mx-auto h-10 w-10 text-[#8ea89a]" />
                <p className="mt-2 text-sm font-bold text-[#10261c]">
                  {isUrdu ? "ابھی تک کوئی پے رن جنریٹ نہیں ہوا ہے۔" : "No payroll runs generated yet."}
                </p>
                <p className="text-xs text-[#5d7a6b] mt-1">
                  {isUrdu
                    ? "اساتذہ کی تنخواہوں کا پہلا بیچ بنانے کے لیے 'تنخواہ جنریٹ کریں' پر کلک کریں۔"
                    : "Click 'Generate Payroll' to create your first monthly batch."}
                </p>
                <button
                  type="button"
                  onClick={handleOpenGenerateModal}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#0c3a2b] px-4 py-2 text-xs font-bold text-white hover:bg-[#15533e] transition cursor-pointer border border-[#d5e5db] shadow-xs"
                >
                  <Plus className="h-4 w-4" />
                  <span>{isUrdu ? "تنخواہ جنریٹ کریں" : "Generate Payroll"}</span>
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-xs">
                  <thead className="border-b border-[#d5e5db] bg-[#f8faf9] text-[11px] font-extrabold uppercase tracking-wider text-[#5d7a6b]">
                    <tr>
                      <th className="w-12 py-3 px-4 text-center">#</th>
                      <th className="py-3 px-4 text-start">{isUrdu ? "پے رن بیچ" : "Pay Run Batch"}</th>
                      <th className="py-3 px-4 text-start">{isUrdu ? "مہینہ اور سال" : "Payroll Period"}</th>
                      <th className="py-3 px-4 text-center">{isUrdu ? "کل اساتذہ" : "Teachers"}</th>
                      <th className="py-3 px-4 text-center">{isUrdu ? "ادا شدہ (Paid)" : "Paid"}</th>
                      <th className="py-3 px-4 text-center">{isUrdu ? "غیر ادا شدہ (Unpaid)" : "Unpaid"}</th>
                      <th className="py-3 px-4 text-start">{isUrdu ? "کل رقم (PKR)" : "Total Amount"}</th>
                      <th className="py-3 px-4 text-end">{isUrdu ? "اقدامات" : "Actions"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#edf3ef]">
                    {payRuns.map((pr, idx) => (
                      <tr key={pr.id} className="transition hover:bg-[#fbfdfc]">
                        <td className="w-12 py-3 px-4 text-center font-bold text-[#7d9a8b]">
                          {(payRunsPage - 1) * 10 + idx + 1}
                        </td>

                        {/* Pay Run Number */}
                        <td className="py-3 px-4 font-mono font-bold text-[#0c3a2b]">
                          {pr.pay_run_number}
                        </td>

                        {/* Period */}
                        <td className="py-3 px-4">
                          <span className="font-bold text-[#10261c]">
                            {pr.payroll_month} {pr.payroll_year}
                          </span>
                        </td>

                        {/* Total Teachers */}
                        <td className="py-3 px-4 text-center font-bold text-[#10261c]">
                          <span className="inline-flex items-center rounded-md bg-[#f3f7f4] px-2 py-0.5 font-mono">
                            {pr.total_teachers}
                          </span>
                        </td>

                        {/* Paid Count */}
                        <td className="py-3 px-4 text-center">
                          <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 font-mono font-bold text-emerald-700">
                            {pr.paid_count}
                          </span>
                        </td>

                        {/* Unpaid Count */}
                        <td className="py-3 px-4 text-center">
                          <span
                            className={`inline-flex items-center rounded-md px-2 py-0.5 font-mono font-bold ${
                              pr.unpaid_count > 0
                                ? "bg-amber-50 text-amber-700"
                                : "bg-gray-100 text-gray-500"
                            }`}
                          >
                            {pr.unpaid_count}
                          </span>
                        </td>

                        {/* Total Amount */}
                        <td className="py-3 px-4 font-mono font-bold text-[#10261c]">
                          PKR {pr.total_amount.toLocaleString()}
                        </td>

                        {/* Actions */}
                        <td className="py-3 px-4 text-end whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* View Payslips of this run */}
                            <button
                              type="button"
                              onClick={() => handleViewPayRunPayslips(pr)}
                              className="rounded-md p-1.5 text-[#527863] transition hover:bg-[#eaf4ee] hover:text-[#0c3a2b] cursor-pointer"
                              title={isUrdu ? "سلپس دیکھیں" : "View Payslips"}
                            >
                              <Eye className="h-4 w-4" />
                            </button>

                            {/* Mark All as Paid (if any unpaid) */}
                            {pr.unpaid_count > 0 && (
                              <button
                                type="button"
                                onClick={() => handleBulkPayConfirm(pr)}
                                className="inline-flex items-center gap-1 rounded-md bg-[#0c3a2b] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#15533e] transition cursor-pointer shadow-xs"
                              >
                                <Check className="h-3 w-3" />
                                <span>{isUrdu ? "سب ادا کریں" : "Mark All Paid"}</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination */}
            {payRunsTotalPages > 1 && (
              <div className="flex items-center justify-between border-t border-[#edf3ef] px-4 py-3 text-xs text-[#5d7a6b]">
                <p>
                  {isUrdu ? "صفحہ" : "Page"} <strong>{payRunsPage}</strong> {isUrdu ? "از" : "of"}{" "}
                  <strong>{payRunsTotalPages}</strong>
                </p>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setPayRunsPage((p) => Math.max(1, p - 1))}
                    disabled={payRunsPage <= 1}
                    className="rounded-lg border border-[#d5e5db] p-1.5 disabled:opacity-40 hover:bg-[#f3f7f4] cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPayRunsPage((p) => Math.min(payRunsTotalPages, p + 1))}
                    disabled={payRunsPage >= payRunsTotalPages}
                    className="rounded-lg border border-[#d5e5db] p-1.5 disabled:opacity-40 hover:bg-[#f3f7f4] cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 2: PAYSLIPS LISTING                                        */}
      {/* ============================================================== */}
      {activeMainTab === "payslips" && (
        <div className="space-y-4">
          {/* Filter Toolbar */}
          <div className="rounded-xl border border-[#d5e5db] bg-white p-3.5 shadow-xs">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {/* Search */}
              <div className="relative lg:col-span-2">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7d9a8b]" />
                <input
                  type="text"
                  placeholder={isUrdu ? "استاد کا نام، ملازم ID، یا سلپ نمبر تلاش کریں..." : "Search teacher name, employee ID, slip #..."}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-lg border border-[#d5e5db] bg-white pl-10 pr-3.5 py-2 text-xs text-[#10261c] placeholder:text-[#8ea89a] focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10 focus:outline-none transition"
                />
              </div>

              {/* Month Filter */}
              <div>
                <ModernSelect
                  value={monthFilter}
                  onChange={setMonthFilter}
                  options={[
                    { value: "all", label: isUrdu ? "تمام مہینے (All Months)" : "All Months" },
                    ...MONTHS.map((m) => ({ value: m, label: m })),
                  ]}
                />
              </div>

              {/* Year Filter */}
              <div>
                <ModernSelect
                  value={String(yearFilter)}
                  onChange={(val) => setYearFilter(val === "all" ? "all" : Number(val))}
                  options={[
                    { value: "all", label: isUrdu ? "تمام سال (All Years)" : "All Years" },
                    ...dynamicYearOptions,
                  ]}
                />
              </div>

              {/* Status Filter */}
              <div>
                <ModernSelect
                  value={statusFilter}
                  onChange={setStatusFilter}
                  options={[
                    { value: "all", label: isUrdu ? "تمام اسٹیٹس" : "All Status" },
                    { value: "unpaid", label: isUrdu ? "غیر ادا شدہ (Unpaid)" : "Unpaid" },
                    { value: "paid", label: isUrdu ? "ادا شدہ (Paid)" : "Paid" },
                    { value: "void", label: isUrdu ? "منسوخ شدہ (Void)" : "Void" },
                  ]}
                />
              </div>
            </div>
          </div>

          {/* Payslips Table */}
          <div className="rounded-2xl border border-[#d5e5db] bg-white shadow-xs overflow-hidden">
            {loadingPayslips ? (
              <div className="py-20 text-center">
                <RefreshCw className="mx-auto h-7 w-7 animate-spin text-[#0c3a2b]" />
                <p className="mt-3 text-sm font-semibold text-[#5d7a6b]">
                  {isUrdu ? "پے سلپس لوڈ ہو رہی ہیں..." : "Loading payslips..."}
                </p>
              </div>
            ) : payslips.length === 0 ? (
              <div className="py-20 text-center">
                <FileText className="mx-auto h-10 w-10 text-[#8ea89a]" />
                <p className="mt-2 text-sm font-bold text-[#10261c]">
                  {isUrdu ? "کوئی پے سلپ نہیں ملی۔" : "No payslips found matching your filters."}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-xs">
                  <thead className="border-b border-[#d5e5db] bg-[#f8faf9] text-[11px] font-extrabold uppercase tracking-wider text-[#5d7a6b]">
                    <tr>
                      <th className="w-12 py-3 px-4 text-center">#</th>
                      <th className="py-3 px-4 text-start">{isUrdu ? "استاد کا نام" : "Teacher Name"}</th>
                      <th className="py-3 px-4 text-start">{isUrdu ? "ملازم ID" : "Employee ID"}</th>
                      <th className="py-3 px-4 text-start">{isUrdu ? "مہینہ" : "Payroll Month"}</th>
                      <th className="py-3 px-4 text-start">{isUrdu ? "بنیادی تنخواہ" : "Base Salary"}</th>
                      <th className="py-3 px-4 text-start">{isUrdu ? "بونس (+)" : "Bonus (+)"}</th>
                      <th className="py-3 px-4 text-start">{isUrdu ? "کٹوتیاں (-)" : "Deductions (-)"}</th>
                      <th className="py-3 px-4 text-start">{isUrdu ? "خالص تنخواہ (Net)" : "Net Salary"}</th>
                      <th className="py-3 px-4 text-start">{isUrdu ? "حالت" : "Status"}</th>
                      <th className="w-40 py-3 px-4 text-end">{isUrdu ? "اقدامات" : "Actions"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#edf3ef]">
                    {payslips.map((psl, idx) => {
                      const isPaid = psl.payment_status === "paid";
                      const isVoid = psl.payment_status === "void";

                      return (
                        <tr key={psl.id} className="transition hover:bg-[#fbfdfc]">
                          <td className="w-12 py-3 px-4 text-center font-bold text-[#7d9a8b]">
                            {(payslipsPage - 1) * 10 + idx + 1}
                          </td>

                          {/* Teacher Name */}
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2.5">
                              {psl.teacher?.profile_picture ? (
                                <img
                                  src={psl.teacher.profile_picture}
                                  alt={psl.teacher.full_name}
                                  className="h-7 w-7 rounded-full object-cover ring-1 ring-[#b7dcc8]"
                                />
                              ) : (
                                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#e7f5ec] text-[10px] font-bold text-[#0c3a2b]">
                                  {psl.teacher?.full_name?.charAt(0) || "T"}
                                </div>
                              )}
                              <span className="font-bold text-[#10261c]">{psl.teacher?.full_name}</span>
                            </div>
                          </td>

                          {/* Employee ID */}
                          <td className="py-3 px-4 font-mono font-bold text-[#0c3a2b]">
                            {psl.teacher?.employee_id}
                          </td>

                          {/* Payroll Month */}
                          <td className="py-3 px-4 font-semibold text-[#10261c]">
                            {psl.payroll_month} {psl.payroll_year}
                          </td>

                          {/* Base Salary */}
                          <td className="py-3 px-4 font-mono text-[#5d7a6b]">
                            PKR {psl.base_salary.toLocaleString()}
                          </td>

                          {/* Bonus */}
                          <td className="py-3 px-4 font-mono font-semibold text-emerald-700">
                            {psl.bonus_amount > 0 ? `+${psl.bonus_amount.toLocaleString()}` : "0"}
                          </td>

                          {/* Deductions */}
                          <td className="py-3 px-4 font-mono font-semibold text-red-600">
                            {psl.deduction_amount > 0 ? `-${psl.deduction_amount.toLocaleString()}` : "0"}
                          </td>

                          {/* Net Salary */}
                          <td className="py-3 px-4 font-mono font-black text-[#10261c]">
                            PKR {psl.net_salary.toLocaleString()}
                          </td>

                          {/* Status */}
                          <td className="py-3 px-4">
                            {isPaid ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                                <Check className="h-3 w-3" />
                                <span>{isUrdu ? "ادا شدہ" : "PAID"}</span>
                              </span>
                            ) : isVoid ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 border border-gray-200 px-2 py-0.5 text-[10px] font-bold text-gray-600">
                                <span>{isUrdu ? "منسوخ" : "VOID"}</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                                <Clock className="h-3 w-3" />
                                <span>{isUrdu ? "غیر ادا شدہ" : "UNPAID"}</span>
                              </span>
                            )}
                          </td>

                          {/* Actions */}
                          <td className="w-40 py-3 px-4 text-end">
                            <div className="flex items-center justify-end gap-1">
                              {/* View / Print */}
                              <button
                                type="button"
                                onClick={() => {
                                  setViewingPayslip(psl);
                                  setIsViewModalOpen(true);
                                }}
                                className="rounded-md p-1.5 text-[#5d7a6b] hover:bg-[#e7f5ec] hover:text-[#0c3a2b] transition cursor-pointer"
                                title={isUrdu ? "پرنٹ / دیکھیں" : "View & Print"}
                              >
                                <Eye className="h-3.5 w-3.5" />
                              </button>

                              {/* Edit (only if unpaid) */}
                              {!isPaid && !isVoid && (
                                <button
                                  type="button"
                                  onClick={() => handleOpenEditPayslip(psl)}
                                  className="rounded-md p-1.5 text-[#5d7a6b] hover:bg-[#e7f5ec] hover:text-[#0c3a2b] transition cursor-pointer"
                                  title={isUrdu ? "بونس یا کٹوتی شامل کریں" : "Edit Bonus/Deductions"}
                                >
                                  <Edit2 className="h-3.5 w-3.5" />
                                </button>
                              )}

                              {/* Mark as Paid (only if unpaid) */}
                              {!isPaid && !isVoid && (
                                <button
                                  type="button"
                                  onClick={() => handlePayIndividual(psl)}
                                  className="rounded-md p-1.5 text-emerald-700 hover:bg-emerald-50 transition cursor-pointer"
                                  title={isUrdu ? "تنخواہ ادا کریں" : "Mark as Paid"}
                                >
                                  <Check className="h-3.5 w-3.5" />
                                </button>
                              )}

                              {/* Delete (only if unpaid) */}
                              {!isPaid && !isVoid && (
                                <button
                                  type="button"
                                  onClick={() => handleDeletePayslip(psl)}
                                  className="rounded-md p-1.5 text-[#7d9a8b] hover:bg-red-50 hover:text-red-600 transition cursor-pointer"
                                  title={isUrdu ? "حذف کریں" : "Delete"}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination */}
            {payslipsTotalPages > 1 && (
              <div className="flex items-center justify-between border-t border-[#edf3ef] px-4 py-3 text-xs text-[#5d7a6b]">
                <p>
                  {isUrdu ? "صفحہ" : "Page"} <strong>{payslipsPage}</strong> {isUrdu ? "از" : "of"}{" "}
                  <strong>{payslipsTotalPages}</strong>
                </p>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setPayslipsPage((p) => Math.max(1, p - 1))}
                    disabled={payslipsPage <= 1}
                    className="rounded-lg border border-[#d5e5db] p-1.5 disabled:opacity-40 hover:bg-[#f3f7f4] cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPayslipsPage((p) => Math.min(payslipsTotalPages, p + 1))}
                    disabled={payslipsPage >= payslipsTotalPages}
                    className="rounded-lg border border-[#d5e5db] p-1.5 disabled:opacity-40 hover:bg-[#f3f7f4] cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL 1: GENERATE PAYROLL MODAL                                */}
      {/* ============================================================== */}
      <AnimatePresence>
        {isGenerateModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl border border-[#d5e5db] bg-white shadow-2xl overflow-hidden"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-[#edf3ef] p-5 bg-[#fbfdfc]">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0c3a2b] text-white">
                    <Banknote className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#10261c]">
                      {isUrdu ? "ماہانہ تنخواہ جنریٹ کریں" : "Generate Monthly Payroll"}
                    </h3>
                    <p className="text-xs text-[#5d7a6b]">
                      {isUrdu
                        ? "مطلوبہ مہینہ منتخب کریں اور جن اساتذہ کی تنخواہ جنریٹ کرنی ہے انہیں منتخب کریں۔"
                        : "Select payroll period and choose eligible teachers to include in this pay run."}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsGenerateModalOpen(false)}
                  className="rounded-lg p-1 text-[#7d9a8b] hover:bg-[#f3f7f4] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Scrollable Content */}
              <div className="p-6 overflow-y-auto space-y-4">
                {/* Month & Year Selection Row */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 bg-[#f8faf9] p-3.5 rounded-xl border border-[#edf3ef]">
                  <div>
                    <label className="text-xs font-bold text-[#10261c] block mb-1">
                      {isUrdu ? "تنخواہ کا مہینہ" : "Payroll Month"}
                    </label>
                    <ModernSelect
                      value={genMonth}
                      onChange={(val) => {
                        setGenMonth(val);
                        loadEligibility(val, genYear);
                      }}
                      options={MONTHS.map((m) => ({ value: m, label: m }))}
                      size="sm"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#10261c] block mb-1">
                      {isUrdu ? "سال" : "Payroll Year"}
                    </label>
                    <YearCalendarPicker
                      value={genYear}
                      onChange={(y) => {
                        setGenYear(y);
                        loadEligibility(genMonth, y);
                      }}
                      size="sm"
                      className="w-full"
                    />
                  </div>
                </div>

                {/* Short Warning Note (No background, single clean line) */}
                {alreadyProcessedTeachers.length > 0 && (
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-600">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>
                      {alreadyProcessedTeachers.length}{" "}
                      {isUrdu
                        ? `اساتذہ کی ${genMonth} ${genYear} کی تنخواہ پہلے سے درج ہے`
                        : `teachers already have payroll entries for ${genMonth} ${genYear}:`}
                    </span>
                  </div>
                )}

                {/* Filters inside modal */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#7d9a8b]" />
                    <input
                      type="text"
                      placeholder={isUrdu ? "استاد کا نام یا ملازم ID..." : "Search teacher by name or ID..."}
                      value={genSearch}
                      onChange={(e) => setGenSearch(e.target.value)}
                      className="w-full rounded-lg border border-[#d5e5db] bg-white pl-9 pr-3.5 py-2 text-xs font-semibold text-[#10261c] focus:border-[#0c3a2b] focus:outline-none transition"
                    />
                  </div>

                  {/* Select All Checkbox */}
                  <div className="flex items-center gap-2 text-xs font-bold text-[#10261c]">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={
                          visibleEligibleTeachers.length > 0 &&
                          visibleEligibleTeachers.every((t) => selectedTeacherIds.has(t.id))
                        }
                        onChange={(e) =>
                          handleSelectAllVisible(
                            e.target.checked,
                            visibleEligibleTeachers.map((t) => t.id)
                          )
                        }
                        className="h-4 w-4 rounded border-gray-300 text-[#0c3a2b] focus:ring-[#0c3a2b]"
                      />
                      <span>{isUrdu ? "تمام اہل اساتذہ منتخب کریں" : "Select All Eligible"}</span>
                    </label>
                  </div>
                </div>

                {/* Teachers Checkbox Table */}
                <div className="rounded-xl border border-[#d5e5db] overflow-hidden max-h-72 overflow-y-auto">
                  {loadingEligibility ? (
                    <div className="py-12 text-center">
                      <RefreshCw className="mx-auto h-6 w-6 animate-spin text-[#0c3a2b]" />
                      <p className="mt-2 text-xs font-semibold text-[#5d7a6b]">
                        {isUrdu ? "اساتذہ کی اہلیت چیک ہو رہی ہے..." : "Checking eligibility..."}
                      </p>
                    </div>
                  ) : visibleEligibleTeachers.length === 0 ? (
                    <div className="py-12 text-center text-xs text-[#7d9a8b]">
                      {isUrdu
                        ? "اس مہینے کے لیے کوئی نیا استاد دستیاب نہیں ہے۔"
                        : "No eligible teachers available for this month."}
                    </div>
                  ) : (
                    <table className="w-full border-collapse text-xs">
                      <thead className="border-b border-[#d5e5db] bg-[#f8faf9] text-[10px] font-extrabold uppercase tracking-wider text-[#5d7a6b] sticky top-0 z-10">
                        <tr>
                          <th className="w-10 py-2.5 px-3 text-center">✓</th>
                          <th className="py-2.5 px-3 text-start">{isUrdu ? "استاد" : "Teacher"}</th>
                          <th className="py-2.5 px-3 text-start">{isUrdu ? "ملازم ID" : "Employee ID"}</th>
                          <th className="py-2.5 px-3 text-start">{isUrdu ? "عہدہ" : "Designation"}</th>
                          <th className="py-2.5 px-3 text-end">{isUrdu ? "بنیادی تنخواہ" : "Monthly Base Salary"}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#edf3ef]">
                        {visibleEligibleTeachers.map((t) => {
                          const isSelected = selectedTeacherIds.has(t.id);
                          return (
                            <tr
                              key={t.id}
                              onClick={() => handleToggleTeacher(t.id)}
                              className={`transition cursor-pointer ${
                                isSelected ? "bg-[#f4faf6]" : "hover:bg-[#fbfdfc]"
                              }`}
                            >
                              <td className="w-10 py-2.5 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() => handleToggleTeacher(t.id)}
                                  className="h-4 w-4 rounded border-gray-300 text-[#0c3a2b] focus:ring-[#0c3a2b]"
                                />
                              </td>
                              <td className="py-2.5 px-3 font-bold text-[#10261c]">
                                {t.full_name}
                              </td>
                              <td className="py-2.5 px-3 font-mono text-[#0c3a2b]">
                                {t.employee_id}
                              </td>
                              <td className="py-2.5 px-3 capitalize text-[#5d7a6b]">
                                {t.designation.replace("_", " ")}
                              </td>
                              <td className="py-2.5 px-3 text-end font-mono font-bold text-[#10261c]">
                                PKR {t.base_salary.toLocaleString()}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>

              {/* Bottom Sticky Summary & Submit Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-[#edf3ef] p-4 bg-[#fbfdfc]">
                <div className="flex flex-wrap items-center gap-4 text-xs">
                  <div>
                    <span className="text-[#7d9a8b] block">{isUrdu ? "کل اساتذہ:" : "Total Faculty:"}</span>
                    <strong className="font-mono text-[#10261c]">{eligibleTeachers.length}</strong>
                  </div>
                  <div className="border-l border-[#d5e5db] pl-4">
                    <span className="text-[#7d9a8b] block">{isUrdu ? "منتخب شدہ:" : "Selected:"}</span>
                    <strong className="font-mono text-[#0c3a2b] font-black">{selectedTeacherIds.size} Teachers</strong>
                  </div>
                  <div className="border-l border-[#d5e5db] pl-4">
                    <span className="text-[#7d9a8b] block">{isUrdu ? "کل متوقع تنخواہ:" : "Total Estimated Payroll:"}</span>
                    <strong className="font-mono text-emerald-800 font-black">
                      PKR {totalSelectedPayroll.toLocaleString()}
                    </strong>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsGenerateModalOpen(false)}
                    className="rounded-lg border border-[#d5e5db] bg-white px-4 py-2.5 text-xs font-bold text-[#10261c] hover:bg-[#f3f7f4] cursor-pointer"
                  >
                    {isUrdu ? "منسوخ کریں" : "Cancel"}
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmGenerate}
                    disabled={selectedTeacherIds.size === 0 || generating}
                    className="rounded-lg bg-[#0c3a2b] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#15533e] transition disabled:opacity-50 cursor-pointer shadow-xs border border-[#d5e5db]"
                  >
                    {generating
                      ? isUrdu
                        ? "جنریٹ ہو رہا ہے..."
                        : "Generating..."
                      : isUrdu
                      ? "تنخواہ جنریٹ کریں"
                      : "Confirm & Generate Payroll"}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ============================================================== */}
      {/* MODAL 2: EDIT PAYSLIP (BONUS & DEDUCTIONS)                     */}
      {/* ============================================================== */}
      <AnimatePresence>
        {isEditModalOpen && editingPayslip && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md rounded-2xl border border-[#d5e5db] bg-white p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[#edf3ef] pb-3">
                <div className="flex items-center gap-2">
                  <Edit2 className="h-5 w-5 text-[#0c3a2b]" />
                  <h3 className="text-base font-bold text-[#10261c]">
                    {isUrdu ? "پے سلپ میں ترمیم کریں" : "Edit Payslip"}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="rounded-lg p-1 text-[#7d9a8b] hover:bg-[#f3f7f4] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Snapshot Banner */}
              <div className="rounded-xl bg-[#f8faf9] p-3.5 border border-[#edf3ef] text-xs">
                <div className="flex items-center justify-between font-bold text-[#10261c]">
                  <span>{editingPayslip.teacher?.full_name}</span>
                  <span className="font-mono text-[#0c3a2b]">{editingPayslip.teacher?.employee_id}</span>
                </div>
                <div className="mt-1 flex items-center justify-between text-[#5d7a6b]">
                  <span>{editingPayslip.payroll_month} {editingPayslip.payroll_year}</span>
                  <span>
                    {isUrdu ? "بنیادی تنخواہ:" : "Base Salary:"}{" "}
                    <strong className="text-[#10261c] font-mono">
                      PKR {editingPayslip.base_salary.toLocaleString()}
                    </strong>
                  </span>
                </div>
              </div>

              <form onSubmit={handleSaveEditPayslip} className="space-y-3.5">
                {/* Bonus Amount & Reason */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-emerald-800">
                      {isUrdu ? "بونس رقم (PKR)" : "Bonus Amount (PKR)"}
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={editForm.bonus_amount}
                      onChange={(e) =>
                        setEditForm({ ...editForm, bonus_amount: Number(e.target.value) || 0 })
                      }
                      className="w-full rounded-lg border border-[#d5e5db] bg-white px-3 py-2 text-xs font-bold text-[#10261c] focus:border-[#0c3a2b] focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#5d7a6b]">
                      {isUrdu ? "بونس کی وجہ" : "Bonus Reason"}
                    </label>
                    <input
                      type="text"
                      placeholder={isUrdu ? "مثال: عید بونس، عمدہ کارکردگی" : "e.g. Eid Bonus, Performance"}
                      value={editForm.bonus_reason}
                      onChange={(e) => setEditForm({ ...editForm, bonus_reason: e.target.value })}
                      className="w-full rounded-lg border border-[#d5e5db] bg-white px-3 py-2 text-xs font-medium text-[#10261c] focus:border-[#0c3a2b] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Deduction Amount & Reason */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-red-800">
                      {isUrdu ? "کٹوتی رقم (PKR)" : "Deduction Amount (PKR)"}
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={editForm.deduction_amount}
                      onChange={(e) =>
                        setEditForm({ ...editForm, deduction_amount: Number(e.target.value) || 0 })
                      }
                      className="w-full rounded-lg border border-[#d5e5db] bg-white px-3 py-2 text-xs font-bold text-red-700 focus:border-[#0c3a2b] focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#5d7a6b]">
                      {isUrdu ? "کٹوتی کی وجہ" : "Deduction Reason"}
                    </label>
                    <input
                      type="text"
                      placeholder={isUrdu ? "مثال: غیر حاضری، لیٹ آمد" : "e.g. Absence, Advance recovery"}
                      value={editForm.deduction_reason}
                      onChange={(e) => setEditForm({ ...editForm, deduction_reason: e.target.value })}
                      className="w-full rounded-lg border border-[#d5e5db] bg-white px-3 py-2 text-xs font-medium text-[#10261c] focus:border-[#0c3a2b] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Remarks */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#5d7a6b]">
                    {isUrdu ? "ریمارکس (اختیاری)" : "Remarks (Optional)"}
                  </label>
                  <input
                    type="text"
                    placeholder="Notes..."
                    value={editForm.remarks}
                    onChange={(e) => setEditForm({ ...editForm, remarks: e.target.value })}
                    className="w-full rounded-lg border border-[#d5e5db] bg-white px-3 py-2 text-xs text-[#10261c] focus:border-[#0c3a2b] focus:outline-none"
                  />
                </div>

                {/* Real-time Net Salary Calculation */}
                <div className="rounded-xl border border-[#d5e5db] bg-[#fbfdfc] p-3 text-xs flex items-center justify-between">
                  <span className="font-bold text-[#5d7a6b]">
                    {isUrdu ? "حتمی خالص تنخواہ (Net Salary):" : "Calculated Net Salary:"}
                  </span>
                  <span className="font-mono text-base font-black text-[#0c3a2b]">
                    PKR{" "}
                    {Math.max(
                      0,
                      editingPayslip.base_salary +
                        Number(editForm.bonus_amount || 0) -
                        Number(editForm.deduction_amount || 0)
                    ).toLocaleString()}
                  </span>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#edf3ef]">
                  <button
                    type="button"
                    onClick={() => setIsEditModalOpen(false)}
                    className="rounded-lg border border-[#d5e5db] bg-white px-4 py-2.5 text-xs font-bold text-[#10261c] hover:bg-[#f3f7f4] cursor-pointer"
                  >
                    {isUrdu ? "منسوخ کریں" : "Cancel"}
                  </button>
                  <button
                    type="submit"
                    disabled={savingEdit}
                    className="rounded-lg bg-[#0c3a2b] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#15533e] transition disabled:opacity-50 cursor-pointer shadow-xs border border-[#d5e5db]"
                  >
                    {savingEdit ? (isUrdu ? "محفوظ ہو رہا ہے..." : "Saving...") : isUrdu ? "محفوظ کریں" : "Save Payslip"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ============================================================== */}
      {/* MODAL 3: VIEW / PRINTABLE PAYSLIP DETAIL                       */}
      {/* ============================================================== */}
      <AnimatePresence>
        {isViewModalOpen && viewingPayslip && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg rounded-2xl border border-[#d5e5db] bg-white shadow-2xl overflow-hidden"
            >
              {/* Printable Card Area */}
              <div id="printable-payslip" className="p-8 space-y-6 bg-white">
                {/* School Header */}
                <div className="border-b-2 border-[#0c3a2b] pb-4 flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-black text-[#0c3a2b] tracking-tight">
                      Al Harmain School System
                    </h2>
                    <p className="text-[11px] font-semibold text-[#5d7a6b]">
                      Bin Qasim Town, Karachi • Teacher Salary Payslip
                    </p>
                  </div>
                  <div className="text-end">
                    <span className="font-mono text-xs font-bold text-[#0c3a2b]">
                      {viewingPayslip.payslip_number}
                    </span>
                    <p className="text-[10px] text-[#7d9a8b]">
                      Period: {viewingPayslip.payroll_month} {viewingPayslip.payroll_year}
                    </p>
                  </div>
                </div>

                {/* Teacher Details */}
                <div className="grid grid-cols-2 gap-3 text-xs bg-[#f8faf9] p-3.5 rounded-xl border border-[#edf3ef]">
                  <div>
                    <span className="text-[#7d9a8b] block">{isUrdu ? "استاد کا نام:" : "Teacher Name:"}</span>
                    <strong className="text-[#10261c]">{viewingPayslip.teacher?.full_name}</strong>
                  </div>
                  <div>
                    <span className="text-[#7d9a8b] block">{isUrdu ? "ملازم ID:" : "Employee ID:"}</span>
                    <strong className="font-mono text-[#0c3a2b]">{viewingPayslip.teacher?.employee_id}</strong>
                  </div>
                  <div>
                    <span className="text-[#7d9a8b] block">{isUrdu ? "عہدہ:" : "Designation:"}</span>
                    <strong className="capitalize text-[#10261c]">
                      {viewingPayslip.teacher?.designation?.replace("_", " ")}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#7d9a8b] block">{isUrdu ? "رابطہ:" : "Phone:"}</span>
                    <strong className="font-mono text-[#5d7a6b]">
                      {viewingPayslip.teacher?.phone_number || "—"}
                    </strong>
                  </div>
                </div>

                {/* Earnings & Deductions Breakdown */}
                <div className="rounded-xl border border-[#d5e5db] overflow-hidden">
                  <table className="w-full text-xs">
                    <thead className="bg-[#f8faf9] border-b border-[#d5e5db] text-[10px] font-extrabold uppercase tracking-wider text-[#5d7a6b]">
                      <tr>
                        <th className="py-2 px-3 text-start">{isUrdu ? "تفصیل" : "Salary Component"}</th>
                        <th className="py-2 px-3 text-end">{isUrdu ? "رقم (PKR)" : "Amount (PKR)"}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#edf3ef]">
                      <tr>
                        <td className="py-2.5 px-3 font-semibold text-[#10261c]">
                          {isUrdu ? "بنیادی تنخواہ (Base Salary)" : "Base Monthly Salary"}
                        </td>
                        <td className="py-2.5 px-3 text-end font-mono font-bold text-[#10261c]">
                          PKR {viewingPayslip.base_salary.toLocaleString()}
                        </td>
                      </tr>

                      {viewingPayslip.bonus_amount > 0 && (
                        <tr className="bg-emerald-50/40">
                          <td className="py-2.5 px-3 text-emerald-800">
                            <span className="font-bold">{isUrdu ? "بونس / اضافی الاؤنس" : "Bonus / Allowance"}</span>
                            {viewingPayslip.bonus_reason && (
                              <span className="block text-[10px] text-emerald-600">
                                ({viewingPayslip.bonus_reason})
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-end font-mono font-bold text-emerald-700">
                            +PKR {viewingPayslip.bonus_amount.toLocaleString()}
                          </td>
                        </tr>
                      )}

                      {viewingPayslip.deduction_amount > 0 && (
                        <tr className="bg-red-50/40">
                          <td className="py-2.5 px-3 text-red-800">
                            <span className="font-bold">{isUrdu ? "کٹوتیاں" : "Deductions"}</span>
                            {viewingPayslip.deduction_reason && (
                              <span className="block text-[10px] text-red-600">
                                ({viewingPayslip.deduction_reason})
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-end font-mono font-bold text-red-600">
                            -PKR {viewingPayslip.deduction_amount.toLocaleString()}
                          </td>
                        </tr>
                      )}

                      {/* Net Salary Row */}
                      <tr className="bg-[#f4faf6] border-t-2 border-[#0c3a2b]">
                        <td className="py-3 px-3 font-black text-sm text-[#0c3a2b]">
                          {isUrdu ? "قابل ادائیگی خالص تنخواہ (Net Payable)" : "Net Payable Salary"}
                        </td>
                        <td className="py-3 px-3 text-end font-mono text-base font-black text-[#0c3a2b]">
                          PKR {viewingPayslip.net_salary.toLocaleString()}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Status Stamp & Signatures */}
                <div className="flex items-center justify-between pt-4 border-t border-[#edf3ef]">
                  <div>
                    {viewingPayslip.payment_status === "paid" ? (
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-100 border border-emerald-300 px-3 py-1 text-xs font-black text-emerald-800">
                        <Check className="h-4 w-4" />
                        <span>PAID • {viewingPayslip.payment_date ? new Date(viewingPayslip.payment_date).toLocaleDateString() : ""}</span>
                      </span>
                    ) : viewingPayslip.payment_status === "void" ? (
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-gray-100 border border-gray-300 px-3 py-1 text-xs font-black text-gray-700">
                        <span>VOID</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-100 border border-amber-300 px-3 py-1 text-xs font-black text-amber-800">
                        <Clock className="h-4 w-4" />
                        <span>UNPAID</span>
                      </span>
                    )}
                  </div>

                  <div className="text-center text-[10px] text-[#7d9a8b]">
                    <div className="w-28 border-b border-gray-400 mb-1" />
                    <span>Principal / Accounts Stamp</span>
                  </div>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="flex items-center justify-end gap-2 p-4 border-t border-[#edf3ef] bg-[#fbfdfc]">
                <button
                  type="button"
                  onClick={() => setIsViewModalOpen(false)}
                  className="rounded-lg border border-[#d5e5db] bg-white px-4 py-2.5 text-xs font-bold text-[#10261c] hover:bg-[#f3f7f4] cursor-pointer"
                >
                  {isUrdu ? "بند کریں" : "Close"}
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0c3a2b] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#15533e] transition cursor-pointer shadow-xs border border-[#d5e5db]"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>{isUrdu ? "پرنٹ کریں" : "Print Payslip"}</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ============================================================== */}
      {/* MODAL 4: CONFIRMATION MODAL - Long Rectangular Shape           */}
      {/* ============================================================== */}
      <AnimatePresence>
        {confirmModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="w-full max-w-xl md:max-w-2xl rounded-2xl border border-[#d5e5db] bg-white p-5 shadow-2xl z-10"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                      confirmModal.danger
                        ? "bg-red-50 text-red-600"
                        : "bg-[#e7f5ec] text-[#0c3a2b]"
                    }`}
                  >
                    {confirmModal.danger ? (
                      <AlertCircle className="h-5 w-5" />
                    ) : (
                      <ShieldCheck className="h-5 w-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-[#10261c]">{confirmModal.title}</h3>
                    <p className="text-xs text-[#5d7a6b] mt-0.5 line-clamp-2">
                      {confirmModal.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setConfirmModal(null)}
                    className="rounded-lg border border-[#d5e5db] bg-white px-4 py-2.5 text-xs font-bold text-[#10261c] hover:bg-[#f3f7f4] transition cursor-pointer"
                  >
                    {isUrdu ? "منسوخ کریں" : "Cancel"}
                  </button>
                  <button
                    type="button"
                    onClick={confirmModal.onConfirm}
                    disabled={actionLoading}
                    className={`rounded-lg px-5 py-2.5 text-xs font-bold text-white transition cursor-pointer shadow-xs ${
                      confirmModal.danger
                        ? "bg-red-600 hover:bg-red-700"
                        : "bg-[#0c3a2b] hover:bg-[#15533e] border border-[#d5e5db]"
                    }`}
                  >
                    {actionLoading ? (isUrdu ? "پراسیس..." : "Processing...") : confirmModal.confirmText}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
