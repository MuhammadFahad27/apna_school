"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Ticket,
  Printer,
  Search,
  RefreshCw,
  Plus,
  Trash2,
  Calendar,
  CreditCard,
  Building2,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  CheckCircle2,
  Users,
  GraduationCap,
  Scissors,
  FileText,
  X,
  Eye,
  Clock,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { feesService } from "@/services/fees.service";
import { classesService } from "@/services/classes.service";
import { studentsService } from "@/services/students.service";
import { ModernSelect } from "@/components/ModernSelect";
import { YearCalendarPicker } from "@/components/YearCalendarPicker";
import { useTranslation } from "@/lib/i18n";
import type {
  ClassItem,
  FeeVoucherItem,
  GenerateVouchersPayload,
  CustomFeeHead,
  StudentItem,
} from "@/lib/api";

const MONTHS_LIST = [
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

export default function FeeVouchersPage() {
  const { isUrdu } = useTranslation();

  const currentMonthName = MONTHS_LIST[new Date().getMonth()];
  const currentYearNum = new Date().getFullYear();

  // Active Billing Period Filters
  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonthName);
  const [selectedYear, setSelectedYear] = useState<number>(currentYearNum);
  const [classFilter, setClassFilter] = useState<string>("all");
  const [sectionFilter, setSectionFilter] = useState<string>("all");
  const [search, setSearch] = useState<string>("");

  // Pagination for Vouchers Table
  const [page, setPage] = useState<number>(1);
  const pageSize = 10;

  // Classes list for filters & creation
  const [classesList, setClassesList] = useState<ClassItem[]>([]);

  // Vouchers state
  const [vouchers, setVouchers] = useState<FeeVoucherItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Modal 1: View / Print Single Voucher
  const [singlePrintVoucher, setSinglePrintVoucher] = useState<FeeVoucherItem | null>(null);

  // Modal 2: Create / Generate Vouchers Modal
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Modal 3: Delete Confirmation Modal
  const [deleteTarget, setDeleteTarget] = useState<FeeVoucherItem | null>(null);
  const [deleting, setDeleting] = useState<boolean>(false);
  const [generationMode, setGenerationMode] = useState<"bulk" | "single">("bulk");
  const [modalClassId, setModalClassId] = useState<string>("");
  const [modalSectionId, setModalSectionId] = useState<string>("all");
  const [modalStudentId, setModalStudentId] = useState<string>("");
  const [modalStudentsList, setModalStudentsList] = useState<StudentItem[]>([]);
  const [loadingModalStudents, setLoadingModalStudents] = useState<boolean>(false);

  // Modal Voucher Dates & Options
  const [modalMonth, setModalMonth] = useState<string>(currentMonthName);
  const [modalYear, setModalYear] = useState<number>(currentYearNum);
  const [modalIssueDate, setModalIssueDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );
  const [modalDueDate, setModalDueDate] = useState<string>(() => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    return `${y}-${m}-10`;
  });
  const [modalLateFee, setModalLateFee] = useState<number>(100);

  // Bank Info Collapsible
  const [showBankDetails, setShowBankDetails] = useState<boolean>(false);
  const [bankName, setBankName] = useState<string>("School Cash Counter / Allied Bank");
  const [accountTitle, setAccountTitle] = useState<string>("School Fee Account");
  const [accountNo, setAccountNo] = useState<string>("1122-3344-5566-77");
  const [branchNote, setBranchNote] = useState<string>(
    "Campus Accounts Office"
  );

  // Sync School Info from Session
  const [currentSchool, setCurrentSchool] = useState<{ name: string; address: string } | null>(null);

  useEffect(() => {
    try {
      const uStr = localStorage.getItem("school_user");
      if (uStr) {
        const u = JSON.parse(uStr);
        if (u.school) {
          setCurrentSchool({
            name: u.school.name || "School Fee Voucher",
            address: u.school.address || "",
          });
          if (u.school.name) setAccountTitle(u.school.name);
          if (u.school.address) setBranchNote(u.school.address);
        }
      }
    } catch {}
  }, []);

  // Custom Extra Fee Heads Collapsible
  const [showCustomHeads, setShowCustomHeads] = useState<boolean>(false);
  const [customHeads, setCustomHeads] = useState<CustomFeeHead[]>([]);
  const [newHeadTitle, setNewHeadTitle] = useState<string>("");
  const [newHeadAmount, setNewHeadAmount] = useState<number>(0);

  const [generating, setGenerating] = useState<boolean>(false);

  // Feedback Toast
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const showFeedback = (type: "success" | "error", message: string) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 5000);
  };

  // Load Classes List on Mount
  useEffect(() => {
    classesService
      .getClasses({ limit: 100, status: "active" })
      .then((res) => {
        const items = res.items || [];
        setClassesList(items);
        if (items.length > 0) {
          setModalClassId(items[0].id);
        }
      })
      .catch(() => {});
  }, []);

  // Filter sections for top filter toolbar
  const availableSections = useMemo(() => {
    if (classFilter === "all") return [];
    const cls = classesList.find((c) => c.id === classFilter);
    return cls?.sections || [];
  }, [classFilter, classesList]);

  // Modal selected class sections
  const modalSections = useMemo(() => {
    if (!modalClassId) return [];
    const cls = classesList.find((c) => c.id === modalClassId);
    return cls?.sections || [];
  }, [modalClassId, classesList]);

  // Load students for modal whenever modal class or section changes
  useEffect(() => {
    if (generationMode === "single" && modalClassId) {
      setLoadingModalStudents(true);
      studentsService
        .getStudents({
          class_id: modalClassId,
          section_id: modalSectionId !== "all" ? modalSectionId : undefined,
          status: "active",
          limit: 100,
        })
        .then((res) => {
          const items = res.items || [];
          setModalStudentsList(items);
          if (items.length > 0) {
            setModalStudentId(items[0].id);
          } else {
            setModalStudentId("");
          }
        })
        .catch(() => {
          setModalStudentsList([]);
          setModalStudentId("");
        })
        .finally(() => {
          setLoadingModalStudents(false);
        });
    }
  }, [generationMode, modalClassId, modalSectionId]);

  // Load Created Vouchers for Selected Billing Month & Year
  const loadVouchers = useCallback(
    async (isSilent = false) => {
      if (!isSilent) setLoading(true);
      else setRefreshing(true);
      setError(null);

      try {
        const res = await feesService.getVouchers({
          month: selectedMonth,
          year: selectedYear,
          class_id: classFilter !== "all" ? classFilter : undefined,
          section_id: sectionFilter !== "all" ? sectionFilter : undefined,
          search: search.trim() || undefined,
        });
        setVouchers(res || []);
        setPage(1);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Failed to load fee vouchers.";
        setError(msg);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [selectedMonth, selectedYear, classFilter, sectionFilter, search]
  );

  useEffect(() => {
    loadVouchers();
  }, [loadVouchers]);

  // Reset Create Voucher Form
  const resetCreateForm = () => {
    setGenerationMode("bulk");
    if (classesList.length > 0) {
      setModalClassId(classesList[0].id);
    }
    setModalSectionId("all");
    setModalStudentId("");
    setModalStudentsList([]);
    setModalMonth(selectedMonth);
    setModalYear(selectedYear);
    setModalIssueDate(new Date().toISOString().split("T")[0]);
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    setModalDueDate(`${y}-${m}-10`);
    setModalLateFee(100);
    setCustomHeads([]);
    setNewHeadTitle("");
    setNewHeadAmount(0);
    setShowCustomHeads(false);
    setShowBankDetails(false);
    setModalError(null);
  };

  // Handle Create / Generate Submit from Modal
  const handleGenerateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);

    if (generationMode === "bulk" && !modalClassId) {
      const err = isUrdu ? "کلاس منتخب کرنا لازمی ہے۔" : "Please select a class.";
      setModalError(err);
      showFeedback("error", err);
      return;
    }
    if (generationMode === "single" && !modalStudentId) {
      const err = isUrdu ? "طالب علم منتخب کرنا لازمی ہے۔" : "Please select a student.";
      setModalError(err);
      showFeedback("error", err);
      return;
    }

    setGenerating(true);
    try {
      const payload: GenerateVouchersPayload = {
        month: modalMonth,
        year: Number(modalYear),
        issue_date: modalIssueDate,
        due_date: modalDueDate,
        late_fee: Number(modalLateFee) || 0,
        bank_name: bankName,
        account_title: accountTitle,
        account_no: accountNo,
        branch_note: branchNote,
        custom_heads: customHeads.length > 0 ? customHeads : undefined,
      };

      if (generationMode === "bulk") {
        payload.class_id = modalClassId;
        if (modalSectionId && modalSectionId !== "all") {
          payload.section_id = modalSectionId;
        }
      } else {
        payload.student_id = modalStudentId;
      }

      const res = await feesService.generateVouchers(payload);
      if (res && res.length > 0) {
        setVouchers(res);
        setSelectedMonth(modalMonth);
        setSelectedYear(modalYear);
        resetCreateForm();
        setIsCreateModalOpen(false);
        showFeedback(
          "success",
          isUrdu
            ? `${res.length} طلباء کے 3-کاپی فیس چالان کامیابی سے تیار ہو گئے۔`
            : `Successfully generated ${res.length} 3-copy fee voucher(s).`
        );
      } else {
        const notFoundMsg = isUrdu
          ? "اس کلاس یا طالب علم کا کوئی فعال فیس ریکارڈ نہیں ملا۔"
          : "No active students found for selected criteria.";
        setModalError(notFoundMsg);
        showFeedback("error", notFoundMsg);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to generate vouchers";
      setModalError(msg);
      showFeedback("error", msg);
    } finally {
      setGenerating(false);
    }
  };

  // Handle Hard Delete Fee Voucher
  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await feesService.deleteVoucher({
        id: (deleteTarget as any).id,
        student_id: deleteTarget.student.id,
        month: deleteTarget.billing_month,
        year: deleteTarget.billing_year,
      });

      // Remove from table immediately
      setVouchers((prev) =>
        prev.filter((v) => v.voucher_number !== deleteTarget.voucher_number)
      );

      showFeedback("success", res.message || (isUrdu ? "فیس چالان مستقل طور پر ڈیلیٹ کر دیا گیا۔" : "Fee voucher permanently deleted."));
      setDeleteTarget(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to delete fee voucher.";
      showFeedback("error", msg);
    } finally {
      setDeleting(false);
    }
  };

  // Add Custom Fee Head
  const handleAddCustomHead = () => {
    if (!newHeadTitle.trim() || Number(newHeadAmount) <= 0) {
      showFeedback("error", isUrdu ? "مد کا نام اور درست رقم درج کریں۔" : "Enter a valid head title and amount.");
      return;
    }
    setCustomHeads([...customHeads, { title: newHeadTitle.trim(), amount: Number(newHeadAmount) }]);
    setNewHeadTitle("");
    setNewHeadAmount(0);
  };

  // Remove Custom Fee Head
  const handleRemoveCustomHead = (index: number) => {
    setCustomHeads(customHeads.filter((_, i) => i !== index));
  };

  // Filter vouchers by search keyword
  const filteredVouchers = useMemo(() => {
    if (!search.trim()) return vouchers;
    const term = search.toLowerCase();
    return vouchers.filter(
      (v) =>
        v.voucher_number.toLowerCase().includes(term) ||
        v.student.full_name.toLowerCase().includes(term) ||
        v.student.student_id.toLowerCase().includes(term) ||
        v.student.father_name.toLowerCase().includes(term) ||
        v.student.class_name.toLowerCase().includes(term)
    );
  }, [vouchers, search]);

  // Paginated Vouchers
  const totalPages = Math.ceil(filteredVouchers.length / pageSize) || 1;
  const paginatedVouchers = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredVouchers.slice(start, start + pageSize);
  }, [filteredVouchers, page]);

  // Print All Vouchers
  const handlePrintAll = () => {
    window.print();
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
      {/* Print Stylesheet Overrides */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-vouchers-container,
          #printable-vouchers-container *,
          #single-print-modal-container,
          #single-print-modal-container * {
            visibility: visible;
          }
          #printable-vouchers-container,
          #single-print-modal-container {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            margin: 0;
            padding: 0;
            background: white !important;
          }
          .voucher-sheet {
            page-break-after: always;
            break-after: page;
            margin: 0 !important;
            padding: 8mm 5mm !important;
            width: 100% !important;
            box-shadow: none !important;
            border: none !important;
          }
          @page {
            size: landscape A4;
            margin: 5mm;
          }
        }
      `}</style>

      {/* 1. Header & Quick Actions */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between print:hidden">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e7f5ec] text-[#0c3a2b] shadow-2xs">
              <Ticket className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#10261c]">
                {isUrdu ? "فیس چالان / واؤچر سسٹم" : "Fee Vouchers"}
              </h1>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {vouchers.length > 0 && (
            <button
              type="button"
              onClick={handlePrintAll}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#d5e5db] bg-white px-3.5 py-2 text-xs font-bold text-[#10261c] hover:bg-[#f3f7f4] transition shadow-2xs cursor-pointer"
            >
              <Printer className="h-4 w-4 text-[#0c3a2b]" />
              <span>{isUrdu ? "تمام پرنٹ کریں (Ctrl+P)" : `Print All (${vouchers.length})`}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              resetCreateForm();
              setIsCreateModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0c3a2b] px-4 py-2 text-xs font-bold text-white hover:bg-[#15533e] transition shadow-xs cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>{isUrdu ? "نیا واؤچر بنائیں" : "Create Voucher"}</span>
          </button>
        </div>
      </div>

      {/* Toast Feedback (Always visible on top of all modals) */}
      <AnimatePresence>
        {feedback && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className={`fixed top-6 z-[100] flex items-center gap-3 rounded-xl px-5 py-3.5 shadow-2xl border backdrop-blur-md print:hidden ${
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

      {/* 2. Filter Toolbar Card */}
      <div className="rounded-xl border border-[#d5e5db] bg-white p-3.5 shadow-xs print:hidden space-y-3">
        {/* Row 1: Period Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#edf3ef]">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 px-2 py-1 text-xs font-bold text-[#0c3a2b]">
              <Calendar className="h-4 w-4 text-[#0c3a2b] shrink-0" />
              <span className="font-bold text-[#5d7a6b]">
                {isUrdu ? "چالان کا مہینہ و سال:" : "Voucher Period:"}
              </span>
            </div>

            {/* Month Selector */}
            <div className="w-32 sm:w-36">
              <ModernSelect
                value={selectedMonth}
                onChange={setSelectedMonth}
                options={MONTHS_LIST.map((m) => ({ value: m, label: m }))}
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

          <div className="text-xs font-bold text-[#5d7a6b]">
            {isUrdu ? "دکھائے گئے واؤچرز:" : "Showing Vouchers:"}{" "}
            <strong className="text-[#10261c]">{filteredVouchers.length}</strong>
          </div>
        </div>

        {/* Row 2: Search & Class Filters */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
          {/* Search Bar - 2 columns */}
          <div className="relative sm:col-span-2 md:col-span-1 lg:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7d9a8b]" />
            <input
              type="text"
              placeholder={
                isUrdu
                  ? "چالان نمبر، طالب علم کا نام یا رول نمبر..."
                  : "Search voucher no, student name, roll no..."
              }
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 w-full rounded-lg border border-[#d5e5db] bg-white pl-10 pr-8 text-xs font-semibold text-[#10261c] placeholder:text-[#8ea89a] focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10 focus:outline-none transition"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#7d9a8b] hover:bg-[#f3f7f4] hover:text-[#10261c] transition cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Class Filter */}
          <div className="lg:col-span-2">
            <ModernSelect
              value={classFilter}
              onChange={(val) => {
                setClassFilter(val);
                setSectionFilter("all");
              }}
              options={[
                { value: "all", label: isUrdu ? "تمام کلاسز (All Classes)" : "All Classes" },
                ...classesList.map((c) => ({ value: c.id, label: c.name })),
              ]}
              buttonClassName="!h-10"
              size="sm"
            />
          </div>

          {/* Section Filter */}
          <div className="lg:col-span-2">
            <ModernSelect
              value={sectionFilter}
              onChange={setSectionFilter}
              disabled={classFilter === "all"}
              options={[
                { value: "all", label: isUrdu ? "تمام سیکشنز (All Sections)" : "All Sections" },
                ...availableSections.map((s) => ({ value: s.id, label: `Section ${s.name}` })),
              ]}
              buttonClassName="!h-10"
              size="sm"
            />
          </div>
        </div>
      </div>

      {/* 4. Vouchers Table */}
      <div className="rounded-xl border border-[#d5e5db] bg-white shadow-xs overflow-hidden print:hidden">
        {loading ? (
          <div className="py-20 text-center">
            <RefreshCw className="mx-auto h-7 w-7 animate-spin text-[#0c3a2b]" />
            <p className="mt-3 text-sm font-semibold text-[#5d7a6b]">
              {isUrdu ? "فیس چالان لوڈ ہو رہے ہیں..." : "Loading fee vouchers..."}
            </p>
          </div>
        ) : error ? (
          <div className="py-16 text-center">
            <AlertCircle className="mx-auto h-8 w-8 text-red-500" />
            <p className="mt-2 text-sm font-bold text-red-700">{error}</p>
            <button
              onClick={() => loadVouchers()}
              className="mt-4 rounded-lg bg-[#0c3a2b] px-4 py-2 text-xs font-bold text-white hover:bg-[#15533e] transition cursor-pointer shadow-xs"
            >
              {isUrdu ? "دوبارہ کوشش کریں" : "Try Again"}
            </button>
          </div>
        ) : filteredVouchers.length === 0 ? (
          <div className="py-16 text-center">
            <Ticket className="mx-auto h-9 w-9 text-[#8ea89a]" />
            <p className="mt-2 text-sm font-bold text-[#10261c]">
              {isUrdu
                ? `${selectedMonth} ${selectedYear} کے لیے کوئی فیس چالان دستیاب نہیں ہے۔`
                : `No fee vouchers found for ${selectedMonth} ${selectedYear}.`}
            </p>
            <p className="mt-1 text-xs text-[#5d7a6b]">
              {isUrdu
                ? "اوپر 'نیا واؤچر بنائیں' پر کلک کر کے چالان تیار کریں۔"
                : "Click '+ Create Voucher' above to generate vouchers for this period."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs">
              <thead className="border-b border-[#d5e5db] bg-[#f8faf9] text-[11px] font-extrabold uppercase tracking-wider text-[#5d7a6b]">
                <tr>
                  <th className="py-3 px-4 text-start">{isUrdu ? "چالان نمبر" : "Voucher No"}</th>
                  <th className="py-3 px-4 text-start">{isUrdu ? "طالب علم کا نام" : "Student"}</th>
                  <th className="py-3 px-4 text-start">{isUrdu ? "رول نمبر / شناختی نمبر" : "Roll / ID"}</th>
                  <th className="py-3 px-4 text-start">{isUrdu ? "کلاس اور سیکشن" : "Class & Section"}</th>
                  <th className="py-3 px-4 text-start">{isUrdu ? "تاریخ اجراء" : "Issue Date"}</th>
                  <th className="w-36 py-3 px-4 text-end">{isUrdu ? "اقدامات" : "Actions"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf3ef]">
                {paginatedVouchers.map((v) => (
                  <tr key={v.voucher_number} className="transition hover:bg-[#fbfdfc]">
                    {/* Voucher Number */}
                    <td className="py-3 px-4 font-mono font-bold text-[#0c3a2b]">
                      {v.voucher_number}
                    </td>

                    {/* Student Profile & Name */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#e7f5ec] text-xs font-bold text-[#0c3a2b] ring-1 ring-[#b7dcc8]">
                          {v.student.full_name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-[#10261c]">{v.student.full_name}</p>
                          <p className="text-[10px] text-[#7d9a8b]">S/O {v.student.father_name}</p>
                        </div>
                      </div>
                    </td>

                    {/* Roll / ID */}
                    <td className="py-3 px-4 font-mono font-bold text-[#5d7a6b]">
                      {v.student.student_id}
                    </td>

                    {/* Class & Section */}
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center rounded-md border border-[#d5e5db] bg-[#f8faf9] px-2 py-0.5 text-[11px] font-semibold text-[#10261c]">
                        {v.student.class_name} - {v.student.section_name}
                      </span>
                    </td>

                    {/* Issue Date */}
                    <td className="py-3 px-4 font-medium text-[#5d7a6b]">
                      {v.issue_date}
                    </td>

                    {/* Actions: View (Eye), Print & Hard Delete */}
                    <td className="w-36 py-3 px-4 text-end">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* View Voucher Modal (Eye Icon) */}
                        <button
                          type="button"
                          onClick={() => setSinglePrintVoucher(v)}
                          className="rounded-md border border-[#d5e5db] p-1.5 text-[#5d7a6b] hover:bg-[#e7f5ec] hover:text-[#0c3a2b] transition cursor-pointer shadow-2xs"
                          title={isUrdu ? "واؤچر دیکھیں" : "View Voucher Slip"}
                        >
                          <Eye className="h-4 w-4" />
                        </button>

                        {/* Quick Print */}
                        <button
                          type="button"
                          onClick={() => {
                            setSinglePrintVoucher(v);
                            setTimeout(() => window.print(), 250);
                          }}
                          className="rounded-md border border-[#d5e5db] p-1.5 text-[#5d7a6b] hover:bg-[#e7f5ec] hover:text-[#0c3a2b] transition cursor-pointer shadow-2xs"
                          title={isUrdu ? "پرنٹ کریں" : "Print Voucher"}
                        >
                          <Printer className="h-4 w-4" />
                        </button>

                        {/* Delete Voucher (Hard Delete) */}
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(v)}
                          className="rounded-md border border-[#d5e5db] p-1.5 text-red-500 hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition cursor-pointer shadow-2xs"
                          title={isUrdu ? "واؤچر مستقل ڈیلیٹ کریں" : "Hard Delete Voucher"}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {!loading && filteredVouchers.length > pageSize && (
          <div className="flex items-center justify-between border-t border-[#edf3ef] bg-[#f8faf9] px-4 py-3 text-xs text-[#5d7a6b]">
            <div>
              {isUrdu ? "کل ریکارڈز:" : "Total:"}{" "}
              <strong className="text-[#10261c]">{filteredVouchers.length}</strong> (صفحہ{" "}
              {page} از {totalPages})
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="rounded-md border border-[#d5e5db] bg-white p-1.5 text-[#10261c] hover:bg-[#f3f7f4] transition disabled:opacity-40 cursor-pointer shadow-2xs"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="rounded-md border border-[#d5e5db] bg-white p-1.5 text-[#10261c] hover:bg-[#f3f7f4] transition disabled:opacity-40 cursor-pointer shadow-2xs"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Hidden Container for Print All */}
      <div id="printable-vouchers-container" className="hidden print:block">
        {filteredVouchers.map((voucher) => (
          <div key={voucher.voucher_number} className="voucher-sheet bg-white text-black p-4">
            <div className="grid grid-cols-3 gap-2">
              <SingleVoucherSlip
                voucher={voucher}
                copyTitleEn="SCHOOL / OFFICE COPY"
                copyTitleUr="اسکول / دفتری کاپی"
                badgeColor="bg-emerald-100 text-emerald-900 border border-emerald-300"
              />
              <SingleVoucherSlip
                voucher={voucher}
                copyTitleEn="BANK / CASHIER COPY"
                copyTitleUr="بینک / کیشئر کاپی"
                badgeColor="bg-blue-100 text-blue-900 border border-blue-300"
                hasLeftBorder
              />
              <SingleVoucherSlip
                voucher={voucher}
                copyTitleEn="STUDENT / PARENT COPY"
                copyTitleUr="طالب علم / والدین کاپی"
                badgeColor="bg-amber-100 text-amber-900 border border-amber-300"
                hasLeftBorder
              />
            </div>
          </div>
        ))}
      </div>

      {/* MODAL 1: VIEW & PRINT SINGLE VOUCHER (Eye Icon Click) */}
      <AnimatePresence>
        {singlePrintVoucher && (
          <div
            id="single-print-modal-container"
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="bg-white rounded-2xl w-full max-w-6xl shadow-2xl overflow-hidden my-4 p-5 sm:p-6 space-y-4 border border-[#d5e5db]"
            >
              {/* Modal Top Action Bar */}
              <div className="flex items-center justify-between pb-3 border-b border-[#edf3ef] print:hidden">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e7f5ec] text-[#0c3a2b]">
                    <Ticket className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm sm:text-base text-[#10261c]">
                      {isUrdu ? "فیس چالان (3-کاپی پرنٹ پریویو)" : "Fee Voucher (3-Copy Print Preview)"}
                    </h3>
                    <p className="text-xs text-[#5d7a6b] font-mono">
                      {singlePrintVoucher.voucher_number} • {singlePrintVoucher.student.full_name} ({singlePrintVoucher.student.student_id})
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0c3a2b] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#15533e] transition shadow-xs cursor-pointer"
                  >
                    <Printer className="h-4 w-4" />
                    <span>{isUrdu ? "پرنٹ کریں (Print)" : "Print"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSinglePrintVoucher(null)}
                    className="rounded-lg p-2 text-[#7d9a8b] hover:bg-[#f3f7f4] hover:text-[#10261c] transition cursor-pointer"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* 3 Authentic Copies Side by Side */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 border border-[#d5e5db] rounded-xl p-3 bg-[#fbfdfc] overflow-x-auto print:border-none print:p-0">
                <SingleVoucherSlip
                  voucher={singlePrintVoucher}
                  copyTitleEn="SCHOOL / OFFICE COPY"
                  copyTitleUr="اسکول / دفتری کاپی"
                  badgeColor="bg-[#e7f5ec] text-[#0c3a2b] border border-[#b7dcc8]"
                />
                <SingleVoucherSlip
                  voucher={singlePrintVoucher}
                  copyTitleEn="BANK / CASHIER COPY"
                  copyTitleUr="بینک / کیشئر کاپی"
                  badgeColor="bg-blue-50 text-blue-900 border border-blue-200"
                  hasLeftBorder
                />
                <SingleVoucherSlip
                  voucher={singlePrintVoucher}
                  copyTitleEn="STUDENT / PARENT COPY"
                  copyTitleUr="طالب علم / والدین کاپی"
                  badgeColor="bg-amber-50 text-amber-900 border border-amber-200"
                  hasLeftBorder
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 2: CREATE / GENERATE VOUCHERS MODAL (+ Create Voucher Click) */}
      <AnimatePresence>
        {isCreateModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden my-6 border border-[#d5e5db]"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-[#edf3ef] bg-[#f8faf9]">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e7f5ec] text-[#0c3a2b]">
                    <Plus className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm sm:text-base text-[#10261c]">
                      {isUrdu ? "نیا فیس چالان / واؤچر جنریٹ کریں" : "Generate Fee Vouchers"}
                    </h3>
                    <p className="text-xs text-[#5d7a6b]">
                      {isUrdu
                        ? "کلاس کے تمام طلباء یا انفرادی طالب علم کے لیے چالان تیار کریں"
                        : "Generate 3-copy vouchers for a full class or a specific student"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    resetCreateForm();
                    setIsCreateModalOpen(false);
                  }}
                  className="rounded-lg p-2 text-[#7d9a8b] hover:bg-[#f3f7f4] hover:text-[#10261c] transition cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Modal Body Form */}
              <form onSubmit={handleGenerateSubmit} className="p-6 space-y-4">
                {/* Internal Modal Error Alert */}
                {modalError && (
                  <div className="p-3 rounded-xl bg-red-50 text-red-700 border border-red-200 text-xs font-semibold flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
                      <span>{modalError}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setModalError(null)}
                      className="text-red-400 hover:text-red-700 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                {/* Generation Mode Switcher */}
                <div className="flex items-center gap-2 p-1 bg-[#f3f7f4] rounded-xl w-fit border border-[#e2ece5]">
                  <button
                    type="button"
                    onClick={() => setGenerationMode("bulk")}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                      generationMode === "bulk"
                        ? "bg-white text-[#0c3a2b] shadow-xs"
                        : "text-[#5d7a6b] hover:text-[#10261c]"
                    }`}
                  >
                    <Users className="h-3.5 w-3.5" />
                    <span>{isUrdu ? "پوری کلاس (Bulk)" : "Class-wise Bulk"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setGenerationMode("single")}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                      generationMode === "single"
                        ? "bg-white text-[#0c3a2b] shadow-xs"
                        : "text-[#5d7a6b] hover:text-[#10261c]"
                    }`}
                  >
                    <GraduationCap className="h-3.5 w-3.5" />
                    <span>{isUrdu ? "انفرادی طالب علم (Single)" : "Single Student"}</span>
                  </button>
                </div>

                {/* Form Fields Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {/* Select Class */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#10261c]">
                      {isUrdu ? "کلاس منتخب کریں" : "Select Class"} <span className="text-red-500">*</span>
                    </label>
                    <ModernSelect
                      value={modalClassId}
                      onChange={(val) => {
                        setModalClassId(val);
                        setModalSectionId("all");
                      }}
                      options={classesList.map((c) => ({
                        value: c.id,
                        label: c.name,
                      }))}
                      size="sm"
                    />
                  </div>

                  {/* Select Section */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#10261c]">
                      {isUrdu ? "سیکشن (اختیاری)" : "Section (Optional)"}
                    </label>
                    <ModernSelect
                      value={modalSectionId}
                      onChange={setModalSectionId}
                      options={[
                        { value: "all", label: isUrdu ? "تمام سیکشنز (All Sections)" : "All Sections" },
                        ...modalSections.map((s) => ({
                          value: s.id,
                          label: `Section ${s.name}`,
                        })),
                      ]}
                      size="sm"
                    />
                  </div>

                  {/* If Single Student Mode: Filtered Student Selector */}
                  {generationMode === "single" && (
                    <div className="sm:col-span-2 space-y-1">
                      <label className="text-xs font-bold text-[#10261c]">
                        {isUrdu ? "طالب علم منتخب کریں" : "Select Student"} <span className="text-red-500">*</span>
                      </label>
                      {loadingModalStudents ? (
                        <div className="flex items-center gap-2 py-2 text-xs text-[#5d7a6b]">
                          <RefreshCw className="h-3.5 w-3.5 animate-spin text-[#0c3a2b]" />
                          <span>{isUrdu ? "منتخب کلاس کے طلباء لوڈ ہو رہے ہیں..." : "Loading students for selected class..."}</span>
                        </div>
                      ) : modalStudentsList.length === 0 ? (
                        <p className="text-xs text-amber-600 bg-amber-50 p-2.5 rounded-lg border border-amber-200">
                          {isUrdu
                            ? "اس کلاس یا سیکشن میں کوئی فعال طالب علم موجود نہیں ہے۔"
                            : "No active students found in this class/section."}
                        </p>
                      ) : (
                        <ModernSelect
                          value={modalStudentId}
                          onChange={setModalStudentId}
                          options={modalStudentsList.map((st) => ({
                            value: st.id,
                            label: `${st.full_name} (${st.student_id}) - Fee: Rs. ${st.monthly_fee}`,
                          }))}
                          size="sm"
                        />
                      )}
                      <p className="text-[10px] text-[#7d9a8b]">
                        {isUrdu
                          ? "اوپر منتخب کی گئی کلاس کے مطابق صرف اسی کلاس کے طلباء دکھائے جا رہے ہیں۔"
                          : "Showing only students from the selected class/section for clean filtering."}
                      </p>
                    </div>
                  )}

                  {/* Billing Month */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#10261c]">
                      {isUrdu ? "فیس کا مہینہ" : "Billing Month"} <span className="text-red-500">*</span>
                    </label>
                    <ModernSelect
                      value={modalMonth}
                      onChange={setModalMonth}
                      options={MONTHS_LIST.map((m) => ({ value: m, label: m }))}
                      size="sm"
                    />
                  </div>

                  {/* Billing Year */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#10261c]">
                      {isUrdu ? "سال" : "Billing Year"} <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      value={modalYear}
                      onChange={(e) => setModalYear(Number(e.target.value) || currentYearNum)}
                      className="w-full rounded-lg border border-[#d5e5db] bg-white px-3.5 py-2 text-xs font-bold text-[#10261c] focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10 focus:outline-none transition"
                    />
                  </div>

                  {/* Issue Date */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#10261c]">
                      {isUrdu ? "تاریخ اجراء (Issue Date)" : "Issue Date"} <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={modalIssueDate}
                      onChange={(e) => setModalIssueDate(e.target.value)}
                      className="w-full rounded-lg border border-[#d5e5db] bg-white px-3.5 py-2 text-xs font-semibold text-[#10261c] focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10 focus:outline-none transition"
                    />
                  </div>

                  {/* Due Date */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#10261c]">
                      {isUrdu ? "آخری تاریخ (Due Date)" : "Due Date"} <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={modalDueDate}
                      onChange={(e) => setModalDueDate(e.target.value)}
                      className="w-full rounded-lg border border-[#d5e5db] bg-white px-3.5 py-2 text-xs font-semibold text-[#10261c] focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10 focus:outline-none transition"
                    />
                  </div>

                  {/* Late Fine Surcharge */}
                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-xs font-bold text-[#10261c]">
                      {isUrdu ? "بعد از میعاد جرمانہ (Late Fine PKR)" : "Late Fine Surcharge (PKR)"}
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={modalLateFee}
                      onChange={(e) => setModalLateFee(Number(e.target.value) || 0)}
                      className="w-full rounded-lg border border-[#d5e5db] bg-white px-3.5 py-2 text-xs font-bold text-[#10261c] focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10 focus:outline-none transition"
                    />
                  </div>
                </div>

                {/* Collapsible: Bank Account Details */}
                <div className="pt-2 border-t border-[#edf3ef]">
                  <button
                    type="button"
                    onClick={() => setShowBankDetails(!showBankDetails)}
                    className="flex items-center gap-2 text-xs font-bold text-[#0c3a2b] hover:underline cursor-pointer"
                  >
                    <Building2 className="h-4 w-4" />
                    <span>{isUrdu ? "بینک اکاؤنٹ اور کاؤنٹر کی معلومات" : "Bank & Payment Slip Info"}</span>
                    {showBankDetails ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                  </button>

                  {showBankDetails && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 p-3 bg-[#f8faf9] rounded-xl border border-[#edf3ef]">
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-[#5d7a6b]">
                          {isUrdu ? "بینک / کاؤنٹر نام" : "Bank / Counter"}
                        </label>
                        <input
                          type="text"
                          value={bankName}
                          onChange={(e) => setBankName(e.target.value)}
                          className="w-full px-3 py-1.5 text-xs rounded-lg border border-[#d5e5db] bg-white text-[#10261c]"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-[#5d7a6b]">
                          {isUrdu ? "اکاؤنٹ ٹائٹل" : "Account Title"}
                        </label>
                        <input
                          type="text"
                          value={accountTitle}
                          onChange={(e) => setAccountTitle(e.target.value)}
                          className="w-full px-3 py-1.5 text-xs rounded-lg border border-[#d5e5db] bg-white text-[#10261c]"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-[#5d7a6b]">
                          {isUrdu ? "اکاؤنٹ نمبر" : "Account Number"}
                        </label>
                        <input
                          type="text"
                          value={accountNo}
                          onChange={(e) => setAccountNo(e.target.value)}
                          className="w-full px-3 py-1.5 text-xs rounded-lg border border-[#d5e5db] bg-white text-[#10261c] font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-[#5d7a6b]">
                          {isUrdu ? "برانچ نوٹ / پتہ" : "Branch Address / Note"}
                        </label>
                        <input
                          type="text"
                          value={branchNote}
                          onChange={(e) => setBranchNote(e.target.value)}
                          className="w-full px-3 py-1.5 text-xs rounded-lg border border-[#d5e5db] bg-white text-[#10261c]"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Collapsible: Custom Fee Heads */}
                <div className="pt-2 border-t border-[#edf3ef]">
                  <button
                    type="button"
                    onClick={() => setShowCustomHeads(!showCustomHeads)}
                    className="flex items-center gap-2 text-xs font-bold text-[#0c3a2b] hover:underline cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>
                      {isUrdu
                        ? "اضافی فیس کی مدیں شامل کریں (امتحان فیس، سالانہ فنڈ وغیرہ)"
                        : "Add Custom Fee Heads (Exam Fee, Annual Charges, etc.)"}
                      {customHeads.length > 0 && ` (${customHeads.length})`}
                    </span>
                    {showCustomHeads ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                  </button>

                  {showCustomHeads && (
                    <div className="mt-3 p-3 bg-[#f8faf9] rounded-xl border border-[#edf3ef] space-y-3">
                      <div className="flex flex-col sm:flex-row items-center gap-2">
                        <input
                          type="text"
                          value={newHeadTitle}
                          onChange={(e) => setNewHeadTitle(e.target.value)}
                          placeholder={isUrdu ? "مد کا نام (جیسے: Exam Fee)" : "Head Name (e.g. Exam Fee)"}
                          className="w-full sm:w-1/2 px-3 py-1.5 text-xs rounded-lg border border-[#d5e5db] bg-white"
                        />
                        <input
                          type="number"
                          min="0"
                          value={newHeadAmount || ""}
                          onChange={(e) => setNewHeadAmount(Number(e.target.value) || 0)}
                          placeholder="Amount (PKR)"
                          className="w-full sm:w-1/3 px-3 py-1.5 text-xs rounded-lg border border-[#d5e5db] bg-white font-mono"
                        />
                        <button
                          type="button"
                          onClick={handleAddCustomHead}
                          className="w-full sm:w-auto px-4 py-1.5 rounded-lg bg-[#0c3a2b] text-white text-xs font-bold hover:bg-[#15533e] transition cursor-pointer shrink-0"
                        >
                          {isUrdu ? "+ شامل کریں" : "+ Add Head"}
                        </button>
                      </div>

                      {customHeads.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {customHeads.map((head, i) => (
                            <span
                              key={i}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-[#d5e5db] text-xs font-medium"
                            >
                              <span>{head.title}:</span>
                              <span className="font-mono font-bold text-[#0c3a2b]">
                                PKR {head.amount}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleRemoveCustomHead(i)}
                                className="text-red-500 hover:text-red-700 ml-1 cursor-pointer"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Form Actions */}
                <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#edf3ef]">
                  <button
                    type="button"
                    onClick={() => {
                      resetCreateForm();
                      setIsCreateModalOpen(false);
                    }}
                    className="rounded-lg border border-[#d5e5db] px-4 py-2 text-xs font-bold text-[#5d7a6b] hover:bg-[#f3f7f4] transition cursor-pointer"
                  >
                    {isUrdu ? "منسوخ کریں" : "Cancel"}
                  </button>
                  <button
                    type="submit"
                    disabled={generating}
                    className="rounded-lg bg-[#0c3a2b] px-4 py-2 text-xs font-bold text-white hover:bg-[#15533e] transition disabled:opacity-50 cursor-pointer shadow-xs flex items-center gap-1.5"
                  >
                    {generating ? (
                      <>
                        <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                        <span>{isUrdu ? "چالان تیار ہو رہے ہیں..." : "Generating..."}</span>
                      </>
                    ) : (
                      <>
                        <Ticket className="h-3.5 w-3.5" />
                        <span>{isUrdu ? "چالان تیار کریں (Generate)" : "Generate Vouchers"}</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* MODAL 3: HARD DELETE VOUCHER CONFIRMATION */}
      <AnimatePresence>
        {deleteTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden border border-[#d5e5db] p-5 space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600 border border-red-100">
                  <Trash2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-[#10261c]">
                    {isUrdu ? "فیس چالان مستقل ڈیلیٹ کریں؟" : "Hard Delete Fee Voucher?"}
                  </h3>
                  <p className="text-xs text-[#5d7a6b]">
                    {isUrdu ? "یہ عمل ناقابل واپسی ہے" : "This action cannot be undone"}
                  </p>
                </div>
              </div>

              {/* Voucher Details Card */}
              <div className="rounded-xl bg-[#f8faf9] p-3.5 border border-[#edf3ef] text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-[#7d9a8b]">{isUrdu ? "چالان نمبر:" : "Voucher No:"}</span>
                  <span className="font-mono font-bold text-[#0c3a2b]">{deleteTarget.voucher_number}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#7d9a8b]">{isUrdu ? "طالب علم:" : "Student:"}</span>
                  <span className="font-bold text-[#10261c]">{deleteTarget.student.full_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#7d9a8b]">{isUrdu ? "رول نمبر / کلاس:" : "Roll / Class:"}</span>
                  <span className="font-semibold text-[#10261c]">
                    {deleteTarget.student.student_id} • {deleteTarget.student.class_name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#7d9a8b]">{isUrdu ? "مہینہ و سال:" : "Billing Period:"}</span>
                  <span className="font-semibold text-[#10261c]">
                    {deleteTarget.billing_month} {deleteTarget.billing_year}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#edf3ef] pt-1.5 font-bold">
                  <span className="text-[#10261c]">{isUrdu ? "کل فیس:" : "Total Amount:"}</span>
                  <span className="text-emerald-700 font-mono">
                    Rs. {deleteTarget.total_within_due.toLocaleString()}
                  </span>
                </div>
              </div>

              <p className="text-xs text-red-600 bg-red-50 p-2.5 rounded-lg border border-red-200 font-medium">
                {isUrdu
                  ? "تنبیہ: ڈیلیٹ کرنے پر یہ فیس چالان ریکارڈ سے مستقل ختم ہو جائے گا۔"
                  : "Warning: Permanently deleting this voucher will completely remove it from records."}
              </p>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#edf3ef]">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setDeleteTarget(null)}
                  className="rounded-lg border border-[#d5e5db] px-4 py-2 text-xs font-bold text-[#5d7a6b] hover:bg-[#f3f7f4] transition cursor-pointer"
                >
                  {isUrdu ? "منسوخ کریں" : "Cancel"}
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleDeleteConfirm}
                  className="rounded-lg bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 transition disabled:opacity-50 cursor-pointer shadow-xs flex items-center gap-1.5"
                >
                  {deleting ? (
                    <>
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                      <span>{isUrdu ? "ڈیلیٹ ہو رہا ہے..." : "Deleting..."}</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>{isUrdu ? "مستقل ڈیلیٹ کریں (Hard Delete)" : "Delete Permanently"}</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------------- SUBCOMPONENT: SINGLE SLIP (1 of 3 identical copies) ----------------
function SingleVoucherSlip({
  voucher,
  copyTitleEn,
  copyTitleUr,
  badgeColor,
  hasLeftBorder = false,
}: {
  voucher: FeeVoucherItem;
  copyTitleEn: string;
  copyTitleUr: string;
  badgeColor: string;
  hasLeftBorder?: boolean;
}) {
  return (
    <div
      className={`flex flex-col justify-between text-[11px] leading-tight p-3 bg-white text-[#10261c] border border-[#d5e5db] rounded-xl relative ${
        hasLeftBorder
          ? "md:border-l-2 md:border-dashed md:border-l-[#a3c2b2] print:border-l-2 print:border-dashed print:border-l-neutral-400"
          : ""
      }`}
    >
      {/* Scissor icon at left border for dashed separation */}
      {hasLeftBorder && (
        <div className="hidden md:flex print:flex absolute -left-2.5 top-2 bg-white px-0.5 text-[#7d9a8b] text-[10px]">
          <Scissors className="w-3.5 h-3.5" />
        </div>
      )}

      {/* Header */}
      <div>
        <div className="text-center pb-2 border-b border-[#edf3ef]">
          <div className="font-extrabold text-[12px] tracking-tight uppercase text-[#0c3a2b] font-serif">
            {voucher.school_name || currentSchool?.name || "SCHOOL FEE VOUCHER"}
          </div>
          <div className="text-[9px] text-[#5d7a6b] font-sans">
            {voucher.school_address || currentSchool?.address || ""}
          </div>
          <div
            className={`mt-1 inline-block px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${badgeColor}`}
          >
            {copyTitleEn}
          </div>
        </div>

        {/* Bank & Account Box */}
        <div className="mt-1.5 p-1.5 rounded-lg bg-[#f8faf9] border border-[#edf3ef] text-[9.5px] space-y-0.5">
          <div className="flex justify-between">
            <span className="text-[#7d9a8b]">Bank / Mode:</span>
            <span className="font-bold text-[#10261c]">{voucher.bank_info.bank_name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#7d9a8b]">A/C Title:</span>
            <span className="font-semibold text-[#10261c]">{voucher.bank_info.account_title}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#7d9a8b]">A/C No:</span>
            <span className="font-mono font-bold text-[#0c3a2b]">{voucher.bank_info.account_no}</span>
          </div>
        </div>

        {/* Voucher Meta */}
        <div className="mt-2 text-[10px] space-y-0.5 border-b border-[#edf3ef] pb-1.5">
          <div className="flex justify-between font-mono">
            <span className="text-[#7d9a8b]">Challan No:</span>
            <span className="font-bold text-[#0c3a2b]">{voucher.voucher_number}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#7d9a8b]">Billing Month:</span>
            <span className="font-bold text-[#10261c]">
              {voucher.billing_month} {voucher.billing_year}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#7d9a8b]">Issue Date:</span>
            <span className="text-[#10261c]">{voucher.issue_date}</span>
          </div>
          <div className="flex justify-between font-semibold">
            <span className="text-red-700">Due Date:</span>
            <span className="text-red-700 font-bold">{voucher.due_date}</span>
          </div>
        </div>

        {/* Student Particulars */}
        <div className="mt-1.5 text-[10px] space-y-0.5 border-b border-[#edf3ef] pb-1.5">
          <div className="flex justify-between">
            <span className="text-[#7d9a8b]">Student ID / Roll:</span>
            <span className="font-mono font-bold text-[#10261c]">{voucher.student.student_id}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#7d9a8b]">Student Name:</span>
            <span className="font-bold truncate max-w-[150px] text-[#10261c]">{voucher.student.full_name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#7d9a8b]">Father Name:</span>
            <span className="truncate max-w-[150px] text-[#5d7a6b]">{voucher.student.father_name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#7d9a8b]">Class & Section:</span>
            <span className="font-semibold text-[#10261c]">
              {voucher.student.class_name} - {voucher.student.section_name}
            </span>
          </div>
        </div>

        {/* Itemized Fee Breakdown Table */}
        <div className="mt-2">
          <table className="w-full text-[10px]">
            <thead>
              <tr className="border-b border-[#d5e5db] font-bold text-[#5d7a6b]">
                <th className="text-left pb-1">Fee Description</th>
                <th className="text-right pb-1">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf3ef]">
              <tr>
                <td className="py-0.5 text-[#10261c]">Monthly Tuition Fee</td>
                <td className="text-right font-mono font-semibold text-[#10261c]">
                  PKR {voucher.tuition_fee.toLocaleString()}
                </td>
              </tr>
              {voucher.arrears > 0 && (
                <tr className="font-semibold text-red-700 bg-red-50/50">
                  <td className="py-0.5">Arrears (پچھلا بقایا)</td>
                  <td className="text-right font-mono">
                    PKR {voucher.arrears.toLocaleString()}
                  </td>
                </tr>
              )}
              {voucher.custom_heads?.map((h, idx) => (
                <tr key={idx}>
                  <td className="py-0.5 text-[#10261c]">{h.title}</td>
                  <td className="text-right font-mono text-[#10261c]">
                    PKR {h.amount.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals Box */}
          <div className="mt-2 border-t-2 border-[#10261c] pt-1 text-[10.5px] space-y-1">
            <div className="flex justify-between font-bold text-[#0c3a2b] bg-[#e7f5ec] px-1.5 py-0.5 rounded">
              <span>Payable By Due Date:</span>
              <span className="font-mono">PKR {voucher.total_within_due.toLocaleString()}</span>
            </div>

            <div className="flex justify-between text-[9px] text-[#5d7a6b] px-1.5">
              <span>Late Surcharge (بعد از میعاد):</span>
              <span className="font-mono">+ PKR {voucher.late_fee}</span>
            </div>

            <div className="flex justify-between font-bold text-red-900 bg-red-50 px-1.5 py-0.5 rounded">
              <span>Payable After Due Date:</span>
              <span className="font-mono">PKR {voucher.total_after_due.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Instructions & Signatures */}
      <div className="mt-3 pt-2 border-t border-[#edf3ef] text-[8.5px] text-[#7d9a8b] space-y-3">
        <p className="leading-tight italic">
          * Fee must be deposited by due date. Fee once paid is non-refundable. Please keep this receipt safe.
        </p>

        <div className="flex justify-between pt-4 text-center">
          <div>
            <div className="w-20 border-b border-[#7d9a8b] mb-0.5 mx-auto"></div>
            <span>Cashier / Officer</span>
          </div>
          <div>
            <div className="w-20 border-b border-[#7d9a8b] mb-0.5 mx-auto"></div>
            <span>Depositor Sign</span>
          </div>
        </div>
      </div>
    </div>
  );
}
