"use client";

import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  Eye,
  CheckCircle2,
  AlertCircle,
  X,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  RotateCcw,
  CreditCard,
  Calendar,
  Users,
  Receipt,
  Check,
  Clock,
  ArrowRight,
  FileText,
  DollarSign,
  TrendingUp,
} from "lucide-react";
import { feesService } from "@/services/fees.service";
import { classesService } from "@/services/classes.service";
import { ModernSelect } from "@/components/ModernSelect";
import { YearCalendarPicker } from "@/components/YearCalendarPicker";
import { useTranslation } from "@/lib/i18n";
import type {
  FeeStudentItem,
  FeeStats,
  StudentFeeLedgerResponse,
  StudentFeeMonthItem,
  ClassItem,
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

const PAYMENT_METHODS = [
  { value: "cash", label: "Cash (نقد)" },
  { value: "bank_transfer", label: "Bank Transfer (بینک ٹرانسفر)" },
  { value: "online", label: "Online (Easypaisa / JazzCash / Card)" },
  { value: "cheque", label: "Cheque (چیک)" },
];

export default function FeesPage() {
  const { isUrdu } = useTranslation();

  // Current month & year defaults
  const now = new Date();
  const currentMonthName = MONTHS[now.getMonth()];
  const currentYear = now.getFullYear();

  const [selectedMonth, setSelectedMonth] = useState(currentMonthName);
  const [selectedYear, setSelectedYear] = useState(currentYear);

  // Data states
  const [students, setStudents] = useState<FeeStudentItem[]>([]);
  const [stats, setStats] = useState<FeeStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Filters & Pagination
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("all");
  const [sectionFilter, setSectionFilter] = useState("all");
  const [genderFilter, setGenderFilter] = useState("all");
  const [feeStatusFilter, setFeeStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Classes & Sections list for filters
  const [classesList, setClassesList] = useState<ClassItem[]>([]);

  // Feedback Toast
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // MODAL 1: Eye Icon - Student 12-Month Fee Ledger
  const [isLedgerModalOpen, setIsLedgerModalOpen] = useState(false);
  const [selectedStudentForLedger, setSelectedStudentForLedger] = useState<FeeStudentItem | null>(null);
  const [ledgerYear, setLedgerYear] = useState<number>(currentYear);
  const [ledgerData, setLedgerData] = useState<StudentFeeLedgerResponse | null>(null);
  const [loadingLedger, setLoadingLedger] = useState(false);

  // MODAL 2: Collect Fee
  const [isCollectModalOpen, setIsCollectModalOpen] = useState(false);
  const [collectTarget, setCollectTarget] = useState<{
    student_id: string;
    student_name: string;
    student_roll: string;
    class_name: string;
    month: string;
    year: number;
    due_amount: number;
  } | null>(null);
  const [collectForm, setCollectForm] = useState({
    paid_amount: 0,
    has_extra_charges: false,
    extra_charges: 0,
    extra_charges_reason: "",
    payment_date: new Date().toISOString().split("T")[0],
    payment_method: "cash",
    remarks: "",
  });
  const [collecting, setCollecting] = useState(false);

  // MODAL 3: Revert Confirmation
  const [revertConfirm, setRevertConfirm] = useState<{
    feeId: string;
    studentName: string;
    month: string;
    year: number;
  } | null>(null);
  const [reverting, setReverting] = useState(false);

  useEffect(() => {
    if (feedback) {
      const timer = setTimeout(() => setFeedback(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [feedback]);

  // Load Classes for Filter Dropdowns
  useEffect(() => {
    classesService
      .getClasses({ limit: 100, status: "active" })
      .then((res) => setClassesList(res.items || []))
      .catch(() => {});
  }, []);

  // Filter sections options depending on selected class
  const availableSections = useMemo(() => {
    if (classFilter === "all") return [];
    const cls = classesList.find((c) => c.id === classFilter);
    return cls?.sections || [];
  }, [classFilter, classesList]);

  // Load Fee Students & Stats
  const loadData = async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    else setRefreshing(true);
    setError(null);

    try {
      const [studentsRes, statsRes] = await Promise.all([
        feesService.getFeeStudents({
          page,
          limit,
          search: search.trim() || undefined,
          class_id: classFilter !== "all" ? classFilter : undefined,
          section_id: sectionFilter !== "all" ? sectionFilter : undefined,
          gender: genderFilter !== "all" ? genderFilter : undefined,
          month: selectedMonth,
          year: selectedYear,
          fee_status: feeStatusFilter !== "all" ? feeStatusFilter : undefined,
        }),
        feesService.getFeeStats(selectedMonth, selectedYear).catch(() => null),
      ]);

      setStudents(studentsRes.items || []);
      setTotalPages(studentsRes.totalPages || 1);
      setTotalCount(studentsRes.total || 0);
      if (statsRes) setStats(statsRes);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load fee data.";
      setError(msg);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [page, classFilter, sectionFilter, genderFilter, feeStatusFilter, selectedMonth, selectedYear]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      loadData(true);
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  // Open 12-Month Ledger (Eye Icon)
  const handleOpenLedger = async (std: FeeStudentItem, yearParam?: number) => {
    setSelectedStudentForLedger(std);
    setIsLedgerModalOpen(true);
    const targetYear = yearParam || selectedYear;
    setLedgerYear(targetYear);
    setLoadingLedger(true);
    try {
      const data = await feesService.getStudentFeeLedger(std.id, targetYear);
      setLedgerData(data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load student fee ledger.";
      setFeedback({ type: "error", message: msg });
    } finally {
      setLoadingLedger(false);
    }
  };

  // Change Year inside 12-Month Ledger Modal
  const handleLedgerYearChange = async (newYear: number) => {
    if (!selectedStudentForLedger) return;
    setLedgerYear(newYear);
    setLoadingLedger(true);
    try {
      const data = await feesService.getStudentFeeLedger(selectedStudentForLedger.id, newYear);
      setLedgerData(data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load student fee ledger.";
      setFeedback({ type: "error", message: msg });
    } finally {
      setLoadingLedger(false);
    }
  };

  // Open Collect Fee Modal
  const handleOpenCollectModal = (
    studentId: string,
    studentName: string,
    studentRoll: string,
    className: string,
    month: string,
    year: number,
    dueAmount: number
  ) => {
    setCollectTarget({
      student_id: studentId,
      student_name: studentName,
      student_roll: studentRoll,
      class_name: className,
      month,
      year,
      due_amount: dueAmount,
    });
    setCollectForm({
      paid_amount: dueAmount,
      has_extra_charges: false,
      extra_charges: 0,
      extra_charges_reason: "",
      payment_date: new Date().toISOString().split("T")[0],
      payment_method: "cash",
      remarks: "",
    });
    setIsCollectModalOpen(true);
  };

  // Submit Collect Fee
  const handleCollectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!collectTarget) return;

    setCollecting(true);
    try {
      const extraAmt = collectForm.has_extra_charges ? Number(collectForm.extra_charges || 0) : undefined;
      const extraReason = collectForm.has_extra_charges ? collectForm.extra_charges_reason?.trim() || undefined : undefined;

      const res = await feesService.collectFee({
        student_id: collectTarget.student_id,
        month: collectTarget.month,
        year: collectTarget.year,
        paid_amount: Number(collectForm.paid_amount),
        extra_charges: extraAmt,
        extra_charges_reason: extraReason,
        payment_date: collectForm.payment_date,
        payment_method: collectForm.payment_method,
        remarks: collectForm.remarks.trim() || undefined,
      });

      setFeedback({ type: "success", message: res.message });
      setIsCollectModalOpen(false);

      // Refresh both list and open ledger if open
      loadData(true);
      if (selectedStudentForLedger?.id === collectTarget.student_id) {
        const updatedLedger = await feesService.getStudentFeeLedger(
          collectTarget.student_id,
          selectedYear
        );
        setLedgerData(updatedLedger);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to collect fee.";
      setFeedback({ type: "error", message: msg });
    } finally {
      setCollecting(false);
    }
  };

  // Revert Fee Payment
  const handleRevertConfirm = async () => {
    if (!revertConfirm) return;
    setReverting(true);
    try {
      const res = await feesService.revertFee(revertConfirm.feeId);
      setFeedback({ type: "success", message: res.message });
      setRevertConfirm(null);

      // Refresh list & ledger
      loadData(true);
      if (selectedStudentForLedger) {
        const updatedLedger = await feesService.getStudentFeeLedger(
          selectedStudentForLedger.id,
          selectedYear
        );
        setLedgerData(updatedLedger);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to revert fee.";
      setFeedback({ type: "error", message: msg });
    } finally {
      setReverting(false);
    }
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

      {/* 1. Page Header with Title, Month & Year Selector */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#10261c]">
              {isUrdu ? "فیس مینجمنٹ اور وصولی" : "Fee Management & Collection"}
            </h1>
            <span className="inline-flex items-center rounded-lg border border-[#d5e5db] bg-[#e7f5ec] px-2.5 py-1 text-xs font-bold text-[#0c3a2b]">
              {selectedMonth} {selectedYear}
            </span>
          </div>
        </div>

        {/* Month, Year Selector & Refresh Toolbar (Inside Styled Outer Div) */}
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#d5e5db] bg-white p-1.5 sm:p-2 shadow-xs self-start md:self-center">
          <div className="flex items-center gap-1.5 px-2 py-1 text-xs font-bold text-[#0c3a2b]">
            <Calendar className="h-4 w-4 text-[#0c3a2b] shrink-0" />
            <span className="hidden sm:inline font-bold text-[#5d7a6b]">
              {isUrdu ? "فیس کا مہینہ و سال:" : "Fee Period:"}
            </span>
          </div>

          {/* Month Selector */}
          <div className="w-32 sm:w-36">
            <ModernSelect
              value={selectedMonth}
              onChange={setSelectedMonth}
              options={MONTHS.map((m) => ({ value: m, label: m }))}
              size="sm"
            />
          </div>

          {/* Year Calendar Picker */}
          <YearCalendarPicker
            value={selectedYear}
            onChange={(val) => setSelectedYear(val)}
            size="sm"
          />
        </div>
      </div>

      {/* 2. Top 4 Statistics Cards (Descriptions Intact) */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Students */}
        <div className="flex items-center justify-between rounded-xl border border-[#d5e5db] bg-white p-4 sm:p-4.5 shadow-xs">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#7d9a8b]">
              {isUrdu ? "کل طلبہ" : "Total Students"}
            </p>
            <p className="mt-1 text-xl sm:text-2xl font-bold font-mono tracking-tight text-[#10261c]">
              {stats?.totalStudents ?? totalCount}
            </p>
            <p className="mt-0.5 text-[11px] text-[#5d7a6b]">
              {isUrdu ? "اسکول میں زیر تعلیم" : "Active enrolled students"}
            </p>
          </div>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e7f5ec] text-[#0c3a2b]">
            <Users className="h-5 w-5" />
          </div>
        </div>

        {/* Expected Fee */}
        <div className="flex items-center justify-between rounded-xl border border-[#d5e5db] bg-white p-4 sm:p-4.5 shadow-xs">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#7d9a8b]">
              {isUrdu ? `متوقع فیس (${selectedMonth})` : `Expected Fee (${selectedMonth})`}
            </p>
            <p className="mt-1 text-xl sm:text-2xl font-bold font-mono tracking-tight text-[#10261c]">
              Rs. {(stats?.totalExpectedFee ?? 0).toLocaleString()}
            </p>
            <p className="mt-0.5 text-[11px] text-[#5d7a6b]">
              {isUrdu ? "تمام طلبہ کی ماہانہ فیس کا مجموعہ" : "Total monthly tuition sum"}
            </p>
          </div>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e7f5ec] text-[#1f7a45]">
            <CreditCard className="h-5 w-5" />
          </div>
        </div>

        {/* Collected Fee */}
        <div className="flex items-center justify-between rounded-xl border border-[#d5e5db] bg-white p-4 sm:p-4.5 shadow-xs">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#7d9a8b]">
              {isUrdu ? "وصول شدہ فیس" : "Collected Fee"}
            </p>
            <p className="mt-1 text-xl sm:text-2xl font-bold font-mono tracking-tight text-emerald-700">
              Rs. {(stats?.totalCollectedFee ?? 0).toLocaleString()}
            </p>
            <p className="mt-0.5 text-[11px] font-semibold text-emerald-600">
              {stats?.paidStudentsCount ?? 0} {isUrdu ? "طلبہ نے ادا کر دی" : "students paid"}
            </p>
          </div>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <Check className="h-5 w-5" />
          </div>
        </div>

        {/* Pending Fee */}
        <div className="flex items-center justify-between rounded-xl border border-[#d5e5db] bg-white p-4 sm:p-4.5 shadow-xs">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#7d9a8b]">
              {isUrdu ? "بقایا / نا دہندہ فیس" : "Pending / Overdue"}
            </p>
            <p className="mt-1 text-xl sm:text-2xl font-bold font-mono tracking-tight text-amber-700">
              Rs. {(stats?.totalPendingFee ?? 0).toLocaleString()}
            </p>
            <p className="mt-0.5 text-[11px] font-semibold text-amber-600">
              {stats?.unpaidStudentsCount ?? 0} {isUrdu ? "طلبہ کی فیس باقی ہے" : "students unpaid"}
            </p>
          </div>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
            <Clock className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* 3. Filter Toolbar Card */}
      <div className="rounded-xl border border-[#d5e5db] bg-white p-3.5 shadow-xs">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
          {/* Search - Takes 2 columns on large screens for ample text room */}
          <div className="relative sm:col-span-2 md:col-span-1 lg:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7d9a8b]" />
            <input
              type="text"
              placeholder={isUrdu ? "نام، رول نمبر، داخلہ نمبر تلاش کریں..." : "Search name, roll no, adm no..."}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 w-full rounded-lg border border-[#d5e5db] bg-white pl-10 pr-8 text-xs font-semibold text-[#10261c] placeholder:text-[#8ea89a] focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10 focus:outline-none transition"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#7d9a8b] hover:bg-[#f3f7f4] hover:text-[#10261c] transition cursor-pointer"
                title={isUrdu ? "صاف کریں" : "Clear"}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Class Filter */}
          <div className="lg:col-span-1">
            <ModernSelect
              value={classFilter}
              onChange={(val) => {
                setClassFilter(val);
                setSectionFilter("all");
              }}
              options={[
                { value: "all", label: isUrdu ? "تمام کلاسز (All)" : "All Classes" },
                ...classesList.map((c) => ({ value: c.id, label: c.name })),
              ]}
              buttonClassName="!h-10"
              size="sm"
            />
          </div>

          {/* Section Filter */}
          <div className="lg:col-span-1">
            <ModernSelect
              value={sectionFilter}
              onChange={setSectionFilter}
              disabled={classFilter === "all"}
              options={[
                { value: "all", label: isUrdu ? "تمام سیکشنز (All)" : "All Sections" },
                ...availableSections.map((s) => ({ value: s.id, label: `Section ${s.name}` })),
              ]}
              buttonClassName="!h-10"
              size="sm"
            />
          </div>

          {/* Gender Filter */}
          <div className="lg:col-span-1">
            <ModernSelect
              value={genderFilter}
              onChange={setGenderFilter}
              options={[
                { value: "all", label: isUrdu ? "تمام جنس (All)" : "All Genders" },
                { value: "male", label: isUrdu ? "طلبہ (Boys)" : "Boys" },
                { value: "female", label: isUrdu ? "طالبات (Girls)" : "Girls" },
              ]}
              buttonClassName="!h-10"
              size="sm"
            />
          </div>

          {/* Fee Status Filter */}
          <div className="lg:col-span-1">
            <ModernSelect
              value={feeStatusFilter}
              onChange={setFeeStatusFilter}
              options={[
                { value: "all", label: isUrdu ? "تمام فیس اسٹیٹس" : "All Fee Status" },
                { value: "paid", label: isUrdu ? "ادا شدہ (Paid)" : "Paid" },
                { value: "unpaid", label: isUrdu ? "غیر ادا شدہ (Unpaid)" : "Unpaid" },
              ]}
              buttonClassName="!h-10"
              size="sm"
            />
          </div>
        </div>
      </div>

      {/* 4. Students Fee Table */}
      <div className="rounded-xl border border-[#d5e5db] bg-white shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-20 text-center">
            <RefreshCw className="mx-auto h-7 w-7 animate-spin text-[#0c3a2b]" />
            <p className="mt-3 text-sm font-semibold text-[#5d7a6b]">
              {isUrdu ? "طلبہ کا فیس ریکارڈ لوڈ ہو رہا ہے..." : "Loading student fee records..."}
            </p>
          </div>
        ) : error ? (
          <div className="py-16 text-center">
            <AlertCircle className="mx-auto h-8 w-8 text-red-500" />
            <p className="mt-2 text-sm font-bold text-red-700">{error}</p>
            <button
              onClick={() => loadData()}
              className="mt-4 rounded-lg bg-[#0c3a2b] px-4 py-2 text-xs font-bold text-white hover:bg-[#15533e] transition cursor-pointer shadow-xs"
            >
              {isUrdu ? "دوبارہ کوشش کریں" : "Try Again"}
            </button>
          </div>
        ) : students.length === 0 ? (
          <div className="py-16 text-center">
            <CreditCard className="mx-auto h-9 w-9 text-[#8ea89a]" />
            <p className="mt-2 text-sm font-bold text-[#10261c]">
              {isUrdu ? "کوئی طالب علم نہیں ملا۔" : "No students found matching your filters."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs">
              <thead className="border-b border-[#d5e5db] bg-[#f8faf9] text-[11px] font-extrabold uppercase tracking-wider text-[#5d7a6b]">
                <tr>
                  <th className="w-12 py-3 px-4 text-center">#</th>
                  <th className="py-3 px-4 text-start">{isUrdu ? "طالب علم کا نام" : "Student"}</th>
                  <th className="py-3 px-4 text-start">{isUrdu ? "رول نمبر / داخلہ" : "Roll No / Adm"}</th>
                  <th className="py-3 px-4 text-start">{isUrdu ? "کلاس اور سیکشن" : "Class & Section"}</th>
                  <th className="py-3 px-4 text-start">{isUrdu ? "جنس" : "Gender"}</th>
                  <th className="py-3 px-4 text-start">{isUrdu ? "ماہانہ فیس" : "Monthly Fee"}</th>
                  <th className="py-3 px-4 text-start">
                    {isUrdu ? `حالت (${selectedMonth})` : `Status (${selectedMonth})`}
                  </th>
                  <th className="w-36 py-3 px-4 text-end">{isUrdu ? "اقدامات" : "Actions"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf3ef]">
                {students.map((std, idx) => {
                  const isPaid = std.current_fee.status === "paid";
                  const monthlyFeeNum = Number(std.monthly_fee || 0);

                  return (
                    <tr key={std.id} className="transition hover:bg-[#fbfdfc]">
                      {/* S.No */}
                      <td className="w-12 py-3 px-4 text-center font-bold text-[#7d9a8b]">
                        {(page - 1) * limit + idx + 1}
                      </td>

                      {/* Student Profile & Name */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          {std.profile_picture ? (
                            <img
                              src={std.profile_picture}
                              alt={std.full_name}
                              className="h-8 w-8 rounded-full object-cover ring-1 ring-[#b7dcc8]"
                            />
                          ) : (
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e7f5ec] text-xs font-bold text-[#0c3a2b] ring-1 ring-[#b7dcc8]">
                              {std.full_name.charAt(0)}
                            </div>
                          )}
                          <div>
                            <p className="font-bold text-[#10261c]">{std.full_name}</p>
                            <p className="text-[10px] text-[#7d9a8b]">{std.father_name}</p>
                          </div>
                        </div>
                      </td>

                      {/* Roll No & Adm No */}
                      <td className="py-3 px-4">
                        <div className="flex flex-col">
                          <span className="font-mono font-bold text-[#0c3a2b]">{std.student_id}</span>
                          <span className="font-mono text-[10px] text-[#7d9a8b]">{std.admission_number}</span>
                        </div>
                      </td>

                      {/* Class & Section */}
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center rounded-md border border-[#d5e5db] bg-[#f8faf9] px-2 py-0.5 text-[11px] font-bold text-[#10261c]">
                          {std.class_name || "—"} {std.section_name ? `- ${std.section_name}` : ""}
                        </span>
                      </td>

                      {/* Gender */}
                      <td className="py-3 px-4 capitalize font-medium text-[#5d7a6b]">
                        {std.gender}
                      </td>

                      {/* Monthly Fee */}
                      <td className="py-3 px-4 font-mono font-bold text-[#10261c]">
                        Rs. {monthlyFeeNum.toLocaleString()}
                      </td>

                      {/* Current Month Status */}
                      <td className="py-3 px-4">
                        {isPaid ? (
                          <div className="flex flex-col">
                            <span className="inline-flex items-center gap-1 w-fit rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                              <Check className="h-3 w-3" />
                              <span>{isUrdu ? "ادا شدہ (Paid)" : "Paid"}</span>
                            </span>
                            {std.current_fee.receipt_number && (
                              <span className="mt-0.5 font-mono text-[10px] text-[#5d7a6b]">
                                {std.current_fee.receipt_number} ({std.current_fee.payment_date})
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                            <Clock className="h-3 w-3" />
                            <span>{isUrdu ? "غیر ادا شدہ (Unpaid)" : "Unpaid"}</span>
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="w-36 py-3 px-4 text-end">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Eye Icon: 12-Month Fee Ledger Modal */}
                          <button
                            type="button"
                            onClick={() => handleOpenLedger(std)}
                            className="rounded-lg p-1.5 text-[#5d7a6b] hover:bg-[#e7f5ec] hover:text-[#0c3a2b] transition cursor-pointer"
                            title={isUrdu ? "فیس کا مکمل سالانہ لیجر دیکھیں" : "View Full Fee Ledger"}
                          >
                            <Eye className="h-4 w-4" />
                          </button>

                          {/* Quick Collect if unpaid */}
                          {!isPaid && (
                            <button
                              type="button"
                              onClick={() =>
                                handleOpenCollectModal(
                                  std.id,
                                  std.full_name,
                                  std.student_id,
                                  std.class_name,
                                  selectedMonth,
                                  selectedYear,
                                  monthlyFeeNum
                                )
                              }
                              className="inline-flex items-center justify-center rounded-md bg-[#0c3a2b] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#15533e] transition cursor-pointer shadow-xs"
                            >
                              <span>{isUrdu ? "فیس لیں" : "Collect"}</span>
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
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-[#edf3ef] px-4 py-3 text-xs text-[#5d7a6b]">
            <p>
              {isUrdu ? "صفحہ" : "Page"} <strong>{page}</strong> {isUrdu ? "از" : "of"}{" "}
              <strong>{totalPages}</strong>
            </p>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="rounded-lg border border-[#d5e5db] p-1.5 disabled:opacity-40 hover:bg-[#f3f7f4] transition cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="rounded-lg border border-[#d5e5db] p-1.5 disabled:opacity-40 hover:bg-[#f3f7f4] transition cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ============================================================== */}
      {/* MODAL 1: EYE ICON - 12-MONTH FEE LEDGER & STRUCTURE           */}
      {/* ============================================================== */}
      <AnimatePresence>
        {isLedgerModalOpen && selectedStudentForLedger && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-xl border border-[#d5e5db] bg-white shadow-2xl overflow-hidden"
            >
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#edf3ef] p-4 sm:p-5 bg-[#fbfdfc]">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0c3a2b] text-white">
                    <Receipt className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#10261c]">
                      {isUrdu ? "طالب علم کا فیس لیجر (سالانہ ریکارڈ)" : "Student Fee Ledger & Structure"}
                    </h3>
                    <p className="text-xs text-[#5d7a6b]">
                      {selectedStudentForLedger.full_name} ({selectedStudentForLedger.student_id}) • {selectedStudentForLedger.class_name}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 self-end sm:self-center">
                  {/* Year Switcher inside Ledger Modal */}
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-[#5d7a6b] whitespace-nowrap">
                      {isUrdu ? "سال:" : "Year:"}
                    </span>
                    <YearCalendarPicker
                      value={ledgerYear}
                      onChange={handleLedgerYearChange}
                      size="sm"
                      align="right"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsLedgerModalOpen(false)}
                    className="rounded-lg p-1.5 text-[#7d9a8b] hover:bg-[#f3f7f4] hover:text-[#10261c] cursor-pointer transition"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Scrollable Content */}
              <div className="p-6 overflow-y-auto space-y-6">
                {/* Student Mini Profile & 3 Summary Chips */}
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-[#d5e5db] bg-[#f8faf9] p-4">
                    <p className="text-[11px] font-bold text-[#7d9a8b] uppercase tracking-wider">
                      {isUrdu ? "سالانہ کل واجب الادا" : "Total Annual Due"}
                    </p>
                    <p className="mt-1 text-xl font-bold font-mono text-[#10261c]">
                      Rs. {(ledgerData?.summary.totalYearDue ?? 0).toLocaleString()}
                    </p>
                  </div>

                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
                    <p className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">
                      {isUrdu ? "کل ادا شدہ فیس" : "Total Paid Fees"}
                    </p>
                    <p className="mt-1 text-xl font-bold font-mono text-emerald-800">
                      Rs. {(ledgerData?.summary.totalYearPaid ?? 0).toLocaleString()}
                    </p>
                  </div>

                  <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
                    <p className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">
                      {isUrdu ? "کل بقایا جات" : "Total Pending Balance"}
                    </p>
                    <p className="mt-1 text-xl font-bold font-mono text-amber-800">
                      Rs. {(ledgerData?.summary.totalYearPending ?? 0).toLocaleString()}
                    </p>
                  </div>
                </div>

                {/* 12-Month Fee Table */}
                <div className="rounded-xl border border-[#d5e5db] overflow-hidden">
                  {loadingLedger ? (
                    <div className="py-16 text-center">
                      <RefreshCw className="mx-auto h-6 w-6 animate-spin text-[#0c3a2b]" />
                      <p className="mt-2 text-xs font-semibold text-[#5d7a6b]">
                        {isUrdu ? "لیجر لوڈ ہو رہا ہے..." : "Loading fee months..."}
                      </p>
                    </div>
                  ) : (
                    <table className="w-full border-collapse text-xs">
                      <thead className="border-b border-[#d5e5db] bg-[#f8faf9] text-[11px] font-extrabold uppercase tracking-wider text-[#5d7a6b]">
                        <tr>
                          <th className="py-2.5 px-3 text-center w-10">#</th>
                          <th className="py-2.5 px-3 text-start">{isUrdu ? "مہینہ" : "Month"}</th>
                          <th className="py-2.5 px-3 text-start">{isUrdu ? "واجب الادا" : "Due Amount"}</th>
                          <th className="py-2.5 px-3 text-start">{isUrdu ? "ادا شدہ" : "Paid Amount"}</th>
                          <th className="py-2.5 px-3 text-start">{isUrdu ? "حالت" : "Status"}</th>
                          <th className="py-2.5 px-3 text-start">{isUrdu ? "ادائیگی کی تاریخ / طریقہ" : "Payment Date / Method"}</th>
                          <th className="py-2.5 px-3 text-start">{isUrdu ? "رسید نمبر" : "Receipt No"}</th>
                          <th className="py-2.5 px-3 text-end w-28">{isUrdu ? "اقدام" : "Action"}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#edf3ef]">
                        {ledgerData?.months.map((m) => {
                          const isNotEnrolled = m.status === "not_enrolled";
                          const isMonthPaid = m.status === "paid";

                          return (
                            <tr key={m.month} className="transition hover:bg-[#fbfdfc]">
                              <td className="py-2.5 px-3 text-center font-bold text-[#7d9a8b]">
                                {m.month_index}
                              </td>
                              <td className="py-2.5 px-3 font-bold text-[#10261c]">
                                {m.month} {m.year}
                              </td>
                              <td className="py-2.5 px-3 font-mono font-bold text-[#10261c]">
                                {isNotEnrolled ? (
                                  <span className="text-[#8ea89a]">Rs. 0</span>
                                ) : (
                                  `Rs. ${m.due_amount.toLocaleString()}`
                                )}
                              </td>
                              <td className="py-2.5 px-3 font-mono font-bold text-emerald-700">
                                {isNotEnrolled ? (
                                  <span className="text-[#8ea89a]">—</span>
                                ) : (
                                  `Rs. ${m.paid_amount.toLocaleString()}`
                                )}
                              </td>
                              <td className="py-2.5 px-3">
                                {isNotEnrolled ? (
                                  <span className="inline-flex items-center gap-1 rounded-md bg-stone-100 border border-stone-200 px-2 py-0.5 text-[10px] font-bold text-stone-500">
                                    <span>{isUrdu ? "داخلہ سے قبل" : "Not Enrolled"}</span>
                                  </span>
                                ) : isMonthPaid ? (
                                  <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                                    <Check className="h-3 w-3" />
                                    <span>{isUrdu ? "ادا شدہ" : "Paid"}</span>
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                                    <Clock className="h-3 w-3" />
                                    <span>{isUrdu ? "غیر ادا شدہ" : "Unpaid"}</span>
                                  </span>
                                )}
                              </td>
                              <td className="py-2.5 px-3 text-[11px] text-[#5d7a6b]">
                                {m.payment_date ? (
                                  <div>
                                    <span className="font-semibold text-[#10261c]">{m.payment_date}</span>
                                    {m.payment_method && (
                                      <span className="ms-1.5 capitalize text-[#7d9a8b]">({m.payment_method})</span>
                                    )}
                                  </div>
                                ) : (
                                  "—"
                                )}
                              </td>
                              <td className="py-2.5 px-3 font-mono font-bold text-[#0c3a2b]">
                                {m.receipt_number || "—"}
                              </td>
                              <td className="py-2.5 px-3 text-end">
                                {!isNotEnrolled && !isMonthPaid ? (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleOpenCollectModal(
                                        selectedStudentForLedger.id,
                                        selectedStudentForLedger.full_name,
                                        selectedStudentForLedger.student_id,
                                        selectedStudentForLedger.class_name,
                                        m.month,
                                        m.year,
                                        m.due_amount
                                      )
                                    }
                                    className="inline-flex items-center justify-center rounded-md bg-[#0c3a2b] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#15533e] transition cursor-pointer shadow-xs"
                                  >
                                    <span>{isUrdu ? "فیس لیں" : "Collect"}</span>
                                  </button>
                                ) : (
                                  <span className="text-[#8ea89a] text-xs font-mono">—</span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-end p-4 border-t border-[#edf3ef] bg-[#fbfdfc]">
                <button
                  type="button"
                  onClick={() => setIsLedgerModalOpen(false)}
                  className="rounded-lg border border-[#d5e5db] px-4 py-2 text-xs font-bold text-[#5d7a6b] hover:bg-[#f3f7f4] transition cursor-pointer"
                >
                  {isUrdu ? "بند کریں" : "Close"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ============================================================== */}
      {/* MODAL 2: COLLECT FEE MODAL                                    */}
      {/* ============================================================== */}
      <AnimatePresence>
        {isCollectModalOpen && collectTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md rounded-xl border border-[#d5e5db] bg-white p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[#edf3ef] pb-3">
                <div className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-[#0c3a2b]" />
                  <h3 className="text-base font-bold text-[#10261c]">
                    {isUrdu ? "فیس وصول کریں" : "Collect Student Fee"}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCollectModalOpen(false)}
                  className="rounded-lg p-1 text-[#7d9a8b] hover:bg-[#f3f7f4] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Student Summary Banner */}
              <div className="rounded-lg bg-[#f8faf9] p-3.5 border border-[#edf3ef] text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#10261c] text-sm">{collectTarget.student_name}</span>
                  <span className="font-mono font-bold text-[#0c3a2b]">{collectTarget.student_roll}</span>
                </div>
                <div className="mt-1 flex items-center gap-3 text-[#5d7a6b] font-medium">
                  <span>{collectTarget.class_name}</span>
                  <span>•</span>
                  <span>
                    {isUrdu ? "مہینہ:" : "Month:"}{" "}
                    <strong className="text-[#10261c]">
                      {collectTarget.month} {collectTarget.year}
                    </strong>
                  </span>
                </div>
              </div>

              <form onSubmit={handleCollectSubmit} className="space-y-3.5">
                {/* Extra Charges Option */}
                <div className="rounded-lg border border-[#e2ece5] bg-[#f8faf9] p-3 space-y-2.5">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={collectForm.has_extra_charges}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        const extra = checked ? Number(collectForm.extra_charges || 0) : 0;
                        setCollectForm({
                          ...collectForm,
                          has_extra_charges: checked,
                          paid_amount: collectTarget.due_amount + extra,
                        });
                      }}
                      className="h-4 w-4 rounded border-[#d5e5db] text-[#0c3a2b] focus:ring-[#0c3a2b]"
                    />
                    <span className="text-xs font-bold text-[#10261c]">
                      {isUrdu ? "اضافی چارجز شامل کریں (سالانہ فیس / دیگر فنڈ)" : "Add Extra / Annual Charges"}
                    </span>
                  </label>

                  {collectForm.has_extra_charges && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-[#e8f1eb]">
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-[#10261c]">
                          {isUrdu ? "اضافی رقم (روپے)" : "Extra Amount (Rs.)"} <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="number"
                          min="0"
                          required={collectForm.has_extra_charges}
                          value={collectForm.extra_charges || ""}
                          placeholder="0"
                          onChange={(e) => {
                            const val = Number(e.target.value) || 0;
                            setCollectForm({
                              ...collectForm,
                              extra_charges: val,
                              paid_amount: collectTarget.due_amount + val,
                            });
                          }}
                          className="w-full rounded-lg border border-[#d5e5db] bg-white px-3 py-1.5 text-xs font-bold text-[#10261c] focus:border-[#0c3a2b] focus:ring-2 focus:ring-[#0c3a2b]/10 focus:outline-none transition"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-[#10261c]">
                          {isUrdu ? "وجہ / تفصیل" : "Reason / Title"}
                        </label>
                        <input
                          type="text"
                          placeholder={isUrdu ? "مثال: سالانہ چارجز، داخلہ فیس، پیپر فنڈ" : "e.g. Annual Charges, Exam Fee"}
                          value={collectForm.extra_charges_reason}
                          onChange={(e) =>
                            setCollectForm({
                              ...collectForm,
                              extra_charges_reason: e.target.value,
                            })
                          }
                          className="w-full rounded-lg border border-[#d5e5db] bg-white px-3 py-1.5 text-xs font-medium text-[#10261c] focus:border-[#0c3a2b] focus:ring-2 focus:ring-[#0c3a2b]/10 focus:outline-none transition"
                        />
                      </div>
                      <div className="sm:col-span-2 text-[10px] text-[#5d7a6b] font-medium bg-[#e7f5ec] px-2.5 py-1.5 rounded-md flex items-center justify-between">
                        <span>{isUrdu ? "کل واجب الادا فیس:" : "Total Payable Due:"}</span>
                        <strong className="text-[#0c3a2b]">
                          Rs. {collectTarget.due_amount.toLocaleString()} + Rs. {(collectForm.extra_charges || 0).toLocaleString()} = Rs. {(collectTarget.due_amount + (collectForm.extra_charges || 0)).toLocaleString()}
                        </strong>
                      </div>
                    </div>
                  )}
                </div>

                {/* Paid Amount */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#10261c]">
                    {isUrdu ? "وصول شدہ رقم (روپے)" : "Paid Amount (Rs.)"} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={collectForm.paid_amount}
                    onChange={(e) =>
                      setCollectForm({ ...collectForm, paid_amount: Number(e.target.value) || 0 })
                    }
                    className="w-full rounded-lg border border-[#d5e5db] bg-white px-3.5 py-2 text-xs font-bold text-[#10261c] focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10 focus:outline-none transition"
                  />
                  <p className="text-[10px] text-[#7d9a8b]">
                    {isUrdu ? "طالب علم کی ماہانہ فیس:" : "Standard monthly fee:"} Rs.{" "}
                    {collectTarget.due_amount.toLocaleString()}
                  </p>
                </div>

                {/* Payment Date */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#10261c]">
                    {isUrdu ? "ادائیگی کی تاریخ" : "Payment Date"} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={collectForm.payment_date}
                    onChange={(e) => setCollectForm({ ...collectForm, payment_date: e.target.value })}
                    className="w-full rounded-lg border border-[#d5e5db] bg-white px-3.5 py-2 text-xs font-semibold text-[#10261c] focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10 focus:outline-none transition"
                  />
                </div>

                {/* Payment Method */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#10261c]">
                    {isUrdu ? "ادائیگی کا طریقہ" : "Payment Method"} <span className="text-red-500">*</span>
                  </label>
                  <ModernSelect
                    value={collectForm.payment_method}
                    onChange={(val) => setCollectForm({ ...collectForm, payment_method: val })}
                    options={PAYMENT_METHODS}
                    size="sm"
                  />
                </div>

                {/* Remarks */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#10261c]">
                    {isUrdu ? "ریمارکس / نوٹ (اختیاری)" : "Remarks (Optional)"}
                  </label>
                  <input
                    type="text"
                    placeholder={isUrdu ? "مثال: کیش وصول کیا، فیس رعایت، وغیرہ" : "e.g. Paid in full via cash"}
                    value={collectForm.remarks}
                    onChange={(e) => setCollectForm({ ...collectForm, remarks: e.target.value })}
                    className="w-full rounded-lg border border-[#d5e5db] bg-white px-3.5 py-2 text-xs font-medium text-[#10261c] focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10 focus:outline-none transition"
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#edf3ef]">
                  <button
                    type="button"
                    onClick={() => setIsCollectModalOpen(false)}
                    className="rounded-lg border border-[#d5e5db] px-4 py-2 text-xs font-bold text-[#5d7a6b] hover:bg-[#f3f7f4] transition cursor-pointer"
                  >
                    {isUrdu ? "منسوخ کریں" : "Cancel"}
                  </button>
                  <button
                    type="submit"
                    disabled={collecting}
                    className="rounded-lg bg-[#0c3a2b] px-4 py-2 text-xs font-bold text-white hover:bg-[#15533e] transition disabled:opacity-50 cursor-pointer shadow-xs"
                  >
                    {collecting
                      ? isUrdu
                        ? "رسید جاری ہو رہی ہے..."
                        : "Processing..."
                      : isUrdu
                      ? "فیس وصول کریں اور رسید بنائیں"
                      : "Confirm & Issue Receipt"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ============================================================== */}
      {/* MODAL 3: REVERT CONFIRMATION DIALOG - Long Rectangular Shape    */}
      {/* ============================================================== */}
      <AnimatePresence>
        {revertConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="w-full max-w-xl md:max-w-2xl rounded-xl border border-[#d5e5db] bg-white p-5 shadow-2xl z-10"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                    <AlertCircle className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-[#10261c]">
                      {isUrdu ? "فیس کی ادائیگی واپس کریں؟" : "Revert Fee Payment?"}
                    </h3>
                    <p className="text-xs text-[#5d7a6b] mt-0.5 line-clamp-2">
                      {isUrdu
                        ? `کیا آپ واقعی ${revertConfirm.studentName} کی ${revertConfirm.month} ${revertConfirm.year} کی فیس کو غیر ادا شدہ (Unpaid) کرنا چاہتے ہیں؟`
                        : `Are you sure you want to revert ${revertConfirm.studentName}'s fee payment for ${revertConfirm.month} ${revertConfirm.year} back to Unpaid?`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setRevertConfirm(null)}
                    className="rounded-lg border border-[#d5e5db] px-4 py-2 text-xs font-bold text-[#5d7a6b] hover:bg-[#f3f7f4] transition cursor-pointer"
                  >
                    {isUrdu ? "منسوخ کریں" : "Cancel"}
                  </button>
                  <button
                    type="button"
                    onClick={handleRevertConfirm}
                    disabled={reverting}
                    className="rounded-lg bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700 transition cursor-pointer shadow-xs disabled:opacity-50"
                  >
                    {reverting ? (isUrdu ? "واپس..." : "Reverting...") : isUrdu ? "ہاں، واپس کریں" : "Yes, Revert"}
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
