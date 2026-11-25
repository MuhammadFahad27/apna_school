"use client";

import { useEffect, useState, useCallback, useMemo, useId } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  X,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Eye,
  Receipt,
  Wallet,
  TrendingDown,
  Calendar,
  CreditCard,
  Building2,
  FolderOpen,
  PieChart,
  ArrowUpRight,
  ArrowDownRight,
  FileText,
  Upload,
  Download,
  ExternalLink,
  Layers,
  DollarSign,
  AlertTriangle,
} from "lucide-react";
import { expensesService, GetExpensesParams } from "@/services/expenses.service";
import { ModernSelect } from "@/components/ModernSelect";
import { YearCalendarPicker } from "@/components/YearCalendarPicker";
import { useTranslation } from "@/lib/i18n";
import type {
  ExpenseCategoryItem,
  ExpenseCategoryStatus,
  ExpenseItem,
  ExpensePaymentMethod,
  ExpenseStatsResponse,
  FinancialSummaryResponse,
  CreateExpensePayload,
  CreateCategoryPayload,
} from "@/lib/api";

const PAYMENT_METHODS: { value: ExpensePaymentMethod; labelEn: string; labelUr: string }[] = [
  { value: "cash", labelEn: "Cash", labelUr: "نقد (Cash)" },
  { value: "bank_transfer", labelEn: "Bank Transfer", labelUr: "بینک ٹرانسفر (Bank Transfer)" },
  { value: "cheque", labelEn: "Cheque", labelUr: "چیک (Cheque)" },
  { value: "online", labelEn: "Online / Mobile Payment", labelUr: "آن لائن / ایزی پیسہ (Online)" },
  { value: "other", labelEn: "Other", labelUr: "دیگر (Other)" },
];

export default function ExpensesPage() {
  const { isUrdu } = useTranslation();
  const fileInputId = useId();

  // Active Main Tab: 1: Expenses & Overview, 2: Financial Summary
  const [activeTab, setActiveTab] = useState<"expenses" | "financial">("expenses");

  // State
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [categories, setCategories] = useState<ExpenseCategoryItem[]>([]);
  const [stats, setStats] = useState<ExpenseStatsResponse | null>(null);
  const [financialSummary, setFinancialSummary] = useState<FinancialSummaryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Filters & Pagination
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [paymentMethodFilter, setPaymentMethodFilter] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Modal State: Create / Edit Expense
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<ExpenseItem | null>(null);
  const [savingExpense, setSavingExpense] = useState(false);
  const [uploadingReceipt, setUploadingReceipt] = useState(false);
  const [expenseForm, setExpenseForm] = useState<CreateExpensePayload>({
    title: "",
    category_id: "",
    amount: 0,
    expense_date: new Date().toISOString().split("T")[0],
    payment_method: "cash",
    vendor_name: "",
    description: "",
    receipt_url: "",
  });

  // Financial Year Filter & State
  const currentCalYear = new Date().getFullYear();
  const [financialYear, setFinancialYear] = useState<number>(currentCalYear);
  const [loadingFinancial, setLoadingFinancial] = useState(false);

  const financialYearOptions = useMemo(() => {
    return Array.from({ length: 8 }, (_, i) => currentCalYear - 4 + i)
      .reverse()
      .map((y) => ({
        value: String(y),
        label: String(y),
      }));
  }, [currentCalYear]);

  // Modal State: View Expense Details
  const [viewingExpense, setViewingExpense] = useState<ExpenseItem | null>(null);

  // Modal State: Delete Expense
  const [deletingExpense, setDeletingExpense] = useState<ExpenseItem | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const showFeedback = (type: "success" | "error", message: string) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 5000);
  };

  // Load Data
  const loadData = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    else setRefreshing(true);

    try {
      const params: GetExpensesParams = {
        page,
        limit,
        search,
        category_id: categoryFilter,
        payment_method: paymentMethodFilter,
        start_date: startDate || undefined,
        end_date: endDate || undefined,
      };

      const [expRes, catRes, statsRes, finRes] = await Promise.all([
        expensesService.getAllExpenses(params),
        expensesService.getCategories(true),
        expensesService.getExpenseStats(),
        expensesService.getFinancialSummary(financialYear),
      ]);

      setExpenses(expRes.items || []);
      setTotalPages(expRes.totalPages || 1);
      setTotalCount(expRes.total || 0);
      setCategories(catRes || []);
      setStats(statsRes);
      setFinancialSummary(finRes);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load expenses data";
      showFeedback("error", msg);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [page, limit, search, categoryFilter, paymentMethodFilter, startDate, endDate, financialYear]);

  // Handle switching financial summary year
  const handleFinancialYearChange = async (year: number) => {
    setFinancialYear(year);
    setLoadingFinancial(true);
    try {
      const finRes = await expensesService.getFinancialSummary(year);
      setFinancialSummary(finRes);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load financial summary for " + year;
      showFeedback("error", msg);
    } finally {
      setLoadingFinancial(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Open Create Expense
  const handleOpenCreateExpense = () => {
    const activeCats = categories.filter((c) => c.status === "active");
    setEditingExpense(null);
    setExpenseForm({
      title: "",
      category_id: activeCats.length > 0 ? activeCats[0].id : "",
      amount: 0,
      expense_date: new Date().toISOString().split("T")[0],
      payment_method: "cash",
      vendor_name: "",
      description: "",
      receipt_url: "",
    });
    setIsExpenseModalOpen(true);
  };

  // Open Edit Expense
  const handleOpenEditExpense = (item: ExpenseItem) => {
    setEditingExpense(item);
    setExpenseForm({
      title: item.title,
      category_id: item.category_id,
      amount: Number(item.amount),
      expense_date: item.expense_date.split("T")[0],
      payment_method: item.payment_method,
      vendor_name: item.vendor_name || "",
      description: item.description || "",
      receipt_url: item.receipt_url || "",
    });
    setIsExpenseModalOpen(true);
  };

  // Handle Receipt Upload
  const handleReceiptUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/") && file.type !== "application/pdf") {
      showFeedback("error", isUrdu ? "صرف تصویر یا پی ڈی ایف فائل اپلوڈ کریں۔" : "Please upload an image or PDF file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showFeedback("error", isUrdu ? "فائل کا سائز 5MB سے کم ہونا چاہیے۔" : "File size must be under 5MB.");
      return;
    }

    setUploadingReceipt(true);
    try {
      const res = await expensesService.uploadReceipt(file);
      setExpenseForm((prev) => ({ ...prev, receipt_url: res.url }));
      showFeedback("success", isUrdu ? "رسید کامیابی سے اپلوڈ ہو گئی۔" : "Receipt uploaded successfully.");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to upload receipt";
      showFeedback("error", msg);
    } finally {
      setUploadingReceipt(false);
    }
  };

  // Save Expense
  const handleSaveExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expenseForm.title?.trim()) {
      showFeedback("error", isUrdu ? "خرچے کا عنوان لازمی ہے۔" : "Expense title is required.");
      return;
    }
    if (!expenseForm.category_id) {
      showFeedback("error", isUrdu ? "کیٹیگری منتخب کرنا لازمی ہے۔" : "Category is required.");
      return;
    }
    if (!expenseForm.amount || Number(expenseForm.amount) <= 0) {
      showFeedback("error", isUrdu ? "رقم صفر سے زیادہ ہونی چاہیے۔" : "Amount must be greater than zero.");
      return;
    }

    setSavingExpense(true);
    try {
      if (editingExpense) {
        await expensesService.updateExpense(editingExpense.id, expenseForm);
        showFeedback(
          "success",
          isUrdu
            ? `خرچہ "${expenseForm.title}" کامیابی سے اپ ڈیٹ ہو گیا۔`
            : `Expense "${expenseForm.title}" updated successfully.`,
        );
      } else {
        await expensesService.createExpense(expenseForm);
        showFeedback(
          "success",
          isUrdu
            ? `نیا خرچہ "${expenseForm.title}" ریکارڈ کر لیا گیا۔`
            : `Expense "${expenseForm.title}" recorded successfully.`,
        );
      }
      setIsExpenseModalOpen(false);
      setEditingExpense(null);
      loadData(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to save expense";
      showFeedback("error", msg);
    } finally {
      setSavingExpense(false);
    }
  };

  // Delete Expense
  const handleDeleteExpense = async () => {
    if (!deletingExpense) return;
    setDeleteLoading(true);
    try {
      await expensesService.deleteExpense(deletingExpense.id);
      showFeedback(
        "success",
        isUrdu
          ? `خرچہ "${deletingExpense.title}" حذف کر دیا گیا۔`
          : `Expense "${deletingExpense.title}" deleted successfully.`,
      );
      setDeletingExpense(null);
      loadData(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to delete expense";
      showFeedback("error", msg);
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
      {/* Top Banner / Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-[#d5e5db]">
        <div>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#e7f5ec] flex items-center justify-center text-[#0c3a2b]">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-[#10261c]">
                {isUrdu ? "اسکول کے اخراجات کا انتظام" : "Expense & Financial Management"}
              </h1>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleOpenCreateExpense}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0c3a2b] hover:bg-[#15533e] text-white px-4 py-2.5 text-xs font-bold transition cursor-pointer shadow-xs active:scale-95"
          >
            <Plus className="h-4 w-4" />
            <span>{isUrdu ? "نیا خرچہ درج کریں" : "Record Expense"}</span>
          </button>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-[#d5e5db]">
        <button
          onClick={() => setActiveTab("expenses")}
          className={`pb-3 px-4 text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
            activeTab === "expenses"
              ? "border-[#0c3a2b] text-[#0c3a2b]"
              : "border-transparent text-[#5d7a6b] hover:text-[#10261c]"
          }`}
        >
          <Receipt className="w-4 h-4" />
          <span>{isUrdu ? "1. اخراجات اور فہرست" : "1. Expenses & Overview"}</span>
        </button>

        <button
          onClick={() => setActiveTab("financial")}
          className={`pb-3 px-4 text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
            activeTab === "financial"
              ? "border-[#0c3a2b] text-[#0c3a2b]"
              : "border-transparent text-[#5d7a6b] hover:text-[#10261c]"
          }`}
        >
          <Wallet className="w-4 h-4" />
          <span>{isUrdu ? "2. مالیاتی خلاصہ" : "2. Financial Summary"}</span>
        </button>
      </div>

      {/* Toast Feedback */}
      <AnimatePresence>
        {feedback && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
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

      {/* TAB 1: EXPENSES & OVERVIEW */}
      {activeTab === "expenses" && (
        <div className="space-y-6">
          {/* Top 3 Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* 1. Total Expenses */}
            <div className="flex items-center justify-between rounded-xl border border-[#d5e5db] bg-white p-5 sm:p-6 shadow-xs">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#5d7a6b]">
                  {isUrdu ? "کل اخراجات" : "Total Expenses"}
                </p>
                <p className="mt-1.5 text-2xl sm:text-3xl font-black font-mono text-[#10261c]">
                  PKR {Number(stats?.total_expenses || 0).toLocaleString()}
                </p>
                <p className="mt-1 text-xs text-[#7d9a8b]">
                  {isUrdu ? "تمام ریکارڈ شدہ اخراجات" : "All recorded expenditures"}
                </p>
              </div>
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#e7f5ec] text-[#0c3a2b]">
                <TrendingDown className="h-6 w-6" />
              </div>
            </div>

            {/* 2. This Month */}
            <div className="flex items-center justify-between rounded-xl border border-[#d5e5db] bg-white p-5 sm:p-6 shadow-xs">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#5d7a6b]">
                  {isUrdu ? "رواں ماہ کے اخراجات" : "This Month"}
                </p>
                <p className="mt-1.5 text-2xl sm:text-3xl font-black font-mono text-[#0c3a2b]">
                  PKR {Number(stats?.this_month_expenses || 0).toLocaleString()}
                </p>
                <p className="mt-1 text-xs text-[#7d9a8b]">
                  {isUrdu ? "موجودہ مہینے کے اخراجات" : "Spent in current month"}
                </p>
              </div>
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#e7f5ec] text-[#0c3a2b]">
                <Calendar className="h-6 w-6" />
              </div>
            </div>

            {/* 3. Today */}
            <div className="flex items-center justify-between rounded-xl border border-[#d5e5db] bg-white p-5 sm:p-6 shadow-xs">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#5d7a6b]">
                  {isUrdu ? "آج کے اخراجات" : "Today's Expenses"}
                </p>
                <p className="mt-1.5 text-2xl sm:text-3xl font-black font-mono text-[#10261c]">
                  PKR {Number(stats?.today_expenses || 0).toLocaleString()}
                </p>
                <p className="mt-1 text-xs text-[#7d9a8b]">
                  {isUrdu ? "آج کے دن کے بلز و اخراجات" : "Recorded today"}
                </p>
              </div>
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#e7f5ec] text-[#0c3a2b]">
                <DollarSign className="h-6 w-6" />
              </div>
            </div>
          </div>

          {/* Filters & Search Bar */}
          <div className="rounded-xl border border-[#d5e5db] bg-white p-4 shadow-xs space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* Search */}
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7d9a8b]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder={
                    isUrdu
                      ? "خرچہ، دکاندار یا واؤچر نمبر تلاش کریں..."
                      : "Search title, vendor, voucher..."
                  }
                  className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm rounded-lg border border-[#d5e5db] bg-white text-[#10261c] placeholder:text-[#8aa396] focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10 focus:outline-none transition"
                />
              </div>

              {/* Category Filter */}
              <ModernSelect
                value={categoryFilter}
                onChange={(val) => {
                  setCategoryFilter(val);
                  setPage(1);
                }}
                options={[
                  { value: "all", label: isUrdu ? "تمام کیٹیگریز (All)" : "All Categories" },
                  ...categories.map((c) => ({
                    value: c.id,
                    label: c.name,
                  })),
                ]}
                placeholder={isUrdu ? "کیٹیگری منتخب کریں" : "Filter by Category"}
                size="md"
              />

              {/* Payment Method Filter */}
              <ModernSelect
                value={paymentMethodFilter}
                onChange={(val) => {
                  setPaymentMethodFilter(val);
                  setPage(1);
                }}
                options={[
                  { value: "all", label: isUrdu ? "تمام ادائیگی طریقے (All)" : "All Methods" },
                  ...PAYMENT_METHODS.map((p) => ({
                    value: p.value,
                    label: isUrdu ? p.labelUr : p.labelEn,
                  })),
                ]}
                placeholder={isUrdu ? "طریقہ منتخب کریں" : "Payment Method"}
                size="md"
              />

              {/* Date Filter */}
              <div className="flex items-center gap-1.5">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    setPage(1);
                  }}
                  className="w-1/2 px-2.5 py-2 text-xs rounded-lg border border-[#d5e5db] bg-white text-[#10261c] focus:border-[#0c3a2b] focus:outline-none"
                  title={isUrdu ? "ابتدائی تاریخ" : "From Date"}
                />
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    setPage(1);
                  }}
                  className="w-1/2 px-2.5 py-2 text-xs rounded-lg border border-[#d5e5db] bg-white text-[#10261c] focus:border-[#0c3a2b] focus:outline-none"
                  title={isUrdu ? "آخری تاریخ" : "To Date"}
                />
              </div>
            </div>
          </div>

          {/* Expenses Table */}
          <div className="rounded-xl border border-[#d5e5db] bg-white overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead className="bg-[#f8faf9] border-b border-[#d5e5db] text-[#5d7a6b] font-extrabold text-[11px] uppercase tracking-wider">
                  <tr>
                    <th className="px-5 py-3.5">{isUrdu ? "واؤچر نمبر" : "Voucher #"}</th>
                    <th className="px-5 py-3.5">{isUrdu ? "خرچے کا عنوان" : "Expense Title"}</th>
                    <th className="px-5 py-3.5">{isUrdu ? "کیٹیگری" : "Category"}</th>
                    <th className="px-5 py-3.5">{isUrdu ? "رقم" : "Amount"}</th>
                    <th className="px-5 py-3.5">{isUrdu ? "تاریخ" : "Date"}</th>
                    <th className="px-5 py-3.5">{isUrdu ? "ادائیگی کا طریقہ" : "Method"}</th>
                    <th className="px-5 py-3.5">{isUrdu ? "وینڈر / دکاندار" : "Paid To"}</th>
                    <th className="px-5 py-3.5">{isUrdu ? "رسید" : "Receipt"}</th>
                    <th className="px-5 py-3.5 text-right">{isUrdu ? "ایکشنز" : "Actions"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#edf3ef]">
                  {loading ? (
                    <tr>
                      <td colSpan={9} className="py-12 text-center text-neutral-500 dark:text-neutral-400">
                        <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-emerald-600" />
                        <span>{isUrdu ? "اخراجات لوڈ ہو رہے ہیں..." : "Loading expenses..."}</span>
                      </td>
                    </tr>
                  ) : expenses.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-12 text-center text-neutral-500 dark:text-neutral-400">
                        <Receipt className="w-8 h-8 mx-auto mb-2 opacity-40" />
                        <p className="font-medium text-neutral-700 dark:text-neutral-300">
                          {isUrdu ? "کوئی خرچہ ریکارڈ نہیں ملا" : "No expense entries found"}
                        </p>
                        <p className="text-xs text-neutral-500 mt-1">
                          {isUrdu
                            ? "اوپر دیے گئے بٹن سے نیا خرچہ شامل کریں۔"
                            : "Click 'Record Expense' above to add one."}
                        </p>
                      </td>
                    </tr>
                  ) : (
                    expenses.map((item) => (
                      <tr
                        key={item.id}
                        className="hover:bg-neutral-50/60 dark:hover:bg-neutral-800/40 transition-colors"
                      >
                        {/* Voucher # */}
                        <td className="px-5 py-3.5 font-mono text-xs font-semibold">
                          <span className="px-2 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                            {item.expense_number}
                          </span>
                        </td>

                        {/* Title */}
                        <td className="px-5 py-3.5">
                          <div className="font-semibold text-neutral-900 dark:text-neutral-100">
                            {item.title}
                          </div>
                          {item.description && (
                            <div className="text-xs text-neutral-500 truncate max-w-xs">
                              {item.description}
                            </div>
                          )}
                        </td>

                        {/* Category */}
                        <td className="px-5 py-3.5">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200">
                            <FolderOpen className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                            {item.category?.name || "General"}
                          </span>
                        </td>

                        {/* Amount */}
                        <td className="px-5 py-3.5 font-mono text-xs font-bold text-red-600 dark:text-red-400">
                          PKR {Number(item.amount).toLocaleString()}
                        </td>

                        {/* Date */}
                        <td className="px-5 py-3.5 text-xs text-neutral-700 dark:text-neutral-300 font-mono">
                          {item.expense_date.split("T")[0]}
                        </td>

                        {/* Payment Method */}
                        <td className="px-5 py-3.5">
                          <span className="capitalize text-xs font-medium text-neutral-700 dark:text-neutral-300">
                            {item.payment_method.replace("_", " ")}
                          </span>
                        </td>

                        {/* Paid To */}
                        <td className="px-5 py-3.5 text-xs text-neutral-600 dark:text-neutral-400">
                          {item.vendor_name || "—"}
                        </td>

                        {/* Receipt */}
                        <td className="px-5 py-3.5 text-xs">
                          {item.receipt_url ? (
                            <a
                              href={item.receipt_url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 hover:underline"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span>{isUrdu ? "رسید" : "View"}</span>
                            </a>
                          ) : (
                            <span className="text-neutral-400 text-xs">—</span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="px-5 py-3.5 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => setViewingExpense(item)}
                              className="rounded-lg p-1.5 text-[#5d7a6b] hover:bg-[#e7f5ec] hover:text-[#0c3a2b] transition cursor-pointer"
                              title={isUrdu ? "تفصیلات دیکھیں" : "View Details"}
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            <button
                              onClick={() => handleOpenEditExpense(item)}
                              className="rounded-lg p-1.5 text-[#5d7a6b] hover:bg-[#e7f5ec] hover:text-[#0c3a2b] transition cursor-pointer"
                              title={isUrdu ? "تبدیل کریں" : "Edit Expense"}
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>

                            <button
                              onClick={() => setDeletingExpense(item)}
                              className="rounded-lg p-1.5 text-[#7d9a8b] hover:bg-red-50 hover:text-red-600 transition cursor-pointer"
                              title={isUrdu ? "حذف کریں" : "Delete Expense"}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Bar */}
            {totalPages > 1 && (
              <div className="px-5 py-3.5 border-t border-[#edf3ef] flex items-center justify-between text-xs text-[#5d7a6b]">
                <span className="font-semibold">
                  {isUrdu
                    ? `صفحہ ${page} از ${totalPages} (کل ${totalCount} اخراجات)`
                    : `Showing page ${page} of ${totalPages} (${totalCount} total)`}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page <= 1}
                    className="px-3 py-1.5 rounded-lg border border-[#d5e5db] bg-white text-[#10261c] hover:bg-[#f3f7f4] disabled:opacity-40 transition cursor-pointer flex items-center gap-1 font-bold"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>{isUrdu ? "پچھلا" : "Previous"}</span>
                  </button>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page >= totalPages}
                    className="px-3 py-1.5 rounded-lg border border-[#d5e5db] bg-white text-[#10261c] hover:bg-[#f3f7f4] disabled:opacity-40 transition cursor-pointer flex items-center gap-1 font-bold"
                  >
                    <span>{isUrdu ? "اگلا" : "Next"}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: FINANCIAL SUMMARY (CASH FLOW) */}
      {activeTab === "financial" && (
        <div className="space-y-6">
          {/* Top Key Financial Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* 1. Total Fee Income */}
            <div className="flex items-center justify-between rounded-xl border border-[#d5e5db] bg-white p-4 sm:p-4.5 shadow-xs">
              <div className="min-w-0 pr-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#5d7a6b] truncate">
                  {isUrdu ? "وصول شدہ فیس آمدنی" : "Fee Income Collected"}
                </p>
                <p className="mt-1 text-lg sm:text-xl font-bold font-mono tracking-tight text-[#0c3a2b] whitespace-nowrap">
                  PKR {Number(financialSummary?.total_fee_income || 0).toLocaleString()}
                </p>
              </div>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e7f5ec] text-[#0c3a2b]">
                <ArrowUpRight className="h-5 w-5" />
              </div>
            </div>

            {/* 2. Total General Expenses */}
            <div className="flex items-center justify-between rounded-xl border border-[#d5e5db] bg-white p-4 sm:p-4.5 shadow-xs">
              <div className="min-w-0 pr-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#5d7a6b] truncate">
                  {isUrdu ? "عام اخراجات (بلز وغیرہ)" : "General Expenses"}
                </p>
                <p className="mt-1 text-lg sm:text-xl font-bold font-mono tracking-tight text-[#10261c] whitespace-nowrap">
                  PKR {Number(financialSummary?.total_general_expenses || 0).toLocaleString()}
                </p>
              </div>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                <TrendingDown className="h-5 w-5" />
              </div>
            </div>

            {/* 3. Total Payroll Paid */}
            <div className="flex items-center justify-between rounded-xl border border-[#d5e5db] bg-white p-4 sm:p-4.5 shadow-xs">
              <div className="min-w-0 pr-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#5d7a6b] truncate">
                  {isUrdu ? "ادا شدہ تنخواہیں (Payroll)" : "Paid Payroll"}
                </p>
                <p className="mt-1 text-lg sm:text-xl font-bold font-mono tracking-tight text-[#10261c] whitespace-nowrap">
                  PKR {Number(financialSummary?.total_payroll_paid || 0).toLocaleString()}
                </p>
              </div>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e7f5ec] text-[#0c3a2b]">
                <ArrowDownRight className="h-5 w-5" />
              </div>
            </div>

            {/* 4. Net Cash Balance */}
            <div
              className={`flex items-center justify-between rounded-xl border p-4 sm:p-4.5 shadow-xs ${
                (financialSummary?.net_cash_balance || 0) >= 0
                  ? "border-[#b7dcc8] bg-[#f0faf4]"
                  : "border-red-200 bg-red-50/70"
              }`}
            >
              <div className="min-w-0 pr-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#5d7a6b] truncate">
                  {isUrdu ? "خالص نقد بیلنس" : "Net Cash Balance"}
                </p>
                <p
                  className={`mt-1 text-lg sm:text-xl font-bold font-mono tracking-tight whitespace-nowrap ${
                    (financialSummary?.net_cash_balance || 0) >= 0
                      ? "text-[#0c3a2b]"
                      : "text-red-700"
                  }`}
                >
                  PKR {Number(financialSummary?.net_cash_balance || 0).toLocaleString()}
                </p>
              </div>
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  (financialSummary?.net_cash_balance || 0) >= 0
                    ? "bg-[#e7f5ec] text-[#0c3a2b]"
                    : "bg-red-100 text-red-700"
                }`}
              >
                <Wallet className="h-5 w-5" />
              </div>
            </div>
          </div>

          {/* 12-Month Cash Flow Table */}
          <div className="rounded-xl border border-[#d5e5db] bg-white overflow-hidden shadow-xs">
            <div className="px-5 py-4 border-b border-[#edf3ef] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-sm text-[#10261c] flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#0c3a2b]" />
                  <span>
                    {isUrdu
                      ? `سالانہ کیش فلو بریک ڈاؤن (${financialSummary?.year || financialYear})`
                      : `12-Month Financial Flow (${financialSummary?.year || financialYear})`}
                  </span>
                </h3>
                <p className="text-xs text-[#5d7a6b] mt-0.5">
                  {isUrdu
                    ? "منتخب سال کی ماہانہ فیس آمدنی اور مجموعی اخراجات"
                    : "Monthly fee collection vs general expenditures & payroll"}
                </p>
              </div>

              {/* Proper Year Calendar Picker Component */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#5d7a6b] whitespace-nowrap">
                  {isUrdu ? "سال منتخب کریں:" : "Calendar Year:"}
                </span>
                <YearCalendarPicker
                  value={financialYear}
                  onChange={handleFinancialYearChange}
                  size="sm"
                  align="right"
                />
                {loadingFinancial && (
                  <RefreshCw className="w-4 h-4 text-[#0c3a2b] animate-spin shrink-0" />
                )}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead className="bg-[#f8faf9] border-b border-[#d5e5db] text-[#5d7a6b] font-extrabold text-[11px] uppercase tracking-wider">
                  <tr>
                    <th className="px-5 py-3">{isUrdu ? "مہینہ" : "Month"}</th>
                    <th className="px-5 py-3 text-right">{isUrdu ? "فیس آمدنی (+)" : "Fee Income (+)"}</th>
                    <th className="px-5 py-3 text-right">{isUrdu ? "عام اخراجات (-)" : "General Expenses (-)"}</th>
                    <th className="px-5 py-3 text-right">{isUrdu ? "تنخواہیں (-)" : "Payroll Paid (-)"}</th>
                    <th className="px-5 py-3 text-right">{isUrdu ? "کل آؤٹ گوئنگ" : "Total Outgoing"}</th>
                    <th className="px-5 py-3 text-right">{isUrdu ? "خالص بیلنس" : "Net Balance"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#edf3ef] text-xs">
                  {financialSummary?.monthly_cash_flow.map((m) => (
                    <tr
                      key={m.month}
                      className="hover:bg-[#fbfdfc] transition-colors"
                    >
                      <td className="px-5 py-3 font-bold text-[#10261c]">
                        {m.month}
                      </td>
                      <td className="px-5 py-3 text-right font-mono text-[#0c3a2b] font-bold">
                        PKR {Number(m.fee_income).toLocaleString()}
                      </td>
                      <td className="px-5 py-3 text-right font-mono text-[#5d7a6b]">
                        PKR {Number(m.general_expenses).toLocaleString()}
                      </td>
                      <td className="px-5 py-3 text-right font-mono text-[#5d7a6b]">
                        PKR {Number(m.payroll_paid).toLocaleString()}
                      </td>
                      <td className="px-5 py-3 text-right font-mono text-amber-700 font-bold">
                        PKR {Number(m.total_outgoing).toLocaleString()}
                      </td>
                      <td
                        className={`px-5 py-3 text-right font-mono font-bold ${
                          m.net_balance >= 0
                            ? "text-[#0c3a2b]"
                            : "text-red-600"
                        }`}
                      >
                        PKR {Number(m.net_balance).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* CREATE / EDIT EXPENSE MODAL */}
      <AnimatePresence>
        {isExpenseModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white border border-[#d5e5db] rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden my-8"
            >
              <div className="px-6 py-4.5 border-b border-[#edf3ef] flex items-center justify-between bg-white">
                <div className="flex items-center gap-2.5">
                  <div className="h-10 w-10 rounded-xl bg-[#e7f5ec] flex items-center justify-center text-[#0c3a2b]">
                    <Receipt className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-[#10261c]">
                      {editingExpense
                        ? isUrdu
                          ? `خرچہ تبدیل کریں (${editingExpense.expense_number})`
                          : `Edit Expense (${editingExpense.expense_number})`
                        : isUrdu
                        ? "نیا خرچہ درج کریں"
                        : "Record New Expense"}
                    </h2>
                  </div>
                </div>
                <button
                  onClick={() => setIsExpenseModalOpen(false)}
                  className="rounded-lg p-1 text-[#7d9a8b] hover:bg-[#f3f7f4] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveExpense} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Title */}
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-[#10261c] mb-1.5">
                      {isUrdu ? "خرچے کا عنوان " : "Expense Title "}
                      <span className="text-red-500 font-bold">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={expenseForm.title}
                      onChange={(e) =>
                        setExpenseForm({ ...expenseForm, title: e.target.value })
                      }
                      placeholder={
                        isUrdu
                          ? "جیسے: کے الیکٹرک بل اگست، پرنٹر پیپرز، پلمبر فیس"
                          : "e.g. K-Electric Bill August, Exam Stationery, Plumbing Repair"
                      }
                      className="w-full rounded-lg border border-[#d5e5db] bg-white px-3.5 py-2.5 text-xs sm:text-sm text-[#10261c] placeholder:text-[#8aa396] focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10 focus:outline-none transition"
                    />
                  </div>

                  {/* Category */}
                  <div>
                    <label className="block text-xs font-bold text-[#10261c] mb-1.5">
                      {isUrdu ? "کیٹیگری " : "Expense Category "}
                      <span className="text-red-500 font-bold">*</span>
                    </label>
                    <ModernSelect
                      value={expenseForm.category_id}
                      onChange={(val) =>
                        setExpenseForm({ ...expenseForm, category_id: val })
                      }
                      options={
                        categories.filter((c) => c.status === "active").length > 0
                          ? categories
                              .filter((c) => c.status === "active")
                              .map((c) => ({
                                value: c.id,
                                label: c.name,
                              }))
                          : [
                              { value: "cat-elec", label: "Electricity Bill (بجلی کا بل)" },
                              { value: "cat-gas", label: "Sui Gas Bill (سوئی گیس کا بل)" },
                              { value: "cat-water", label: "Water & Tanker Supply (پانی و ٹینکر)" },
                              { value: "cat-gen", label: "Generator & Diesel Fuel (جنریٹر و ایندھن)" },
                              { value: "cat-rent", label: "Building Rent (عمارت کا کرایہ)" },
                              { value: "cat-net", label: "Internet & Telephone (انٹرنیٹ و ٹیلیفون)" },
                              { value: "cat-stat", label: "Stationery & Printing (اسٹیشنری و پرنٹنگ)" },
                              { value: "cat-exam", label: "Exam Papers & Photocopy (امتحانی پیپرز و فوٹو کاپی)" },
                              { value: "cat-maint", label: "Repair & Maintenance (مرمت و دیکھ بھال)" },
                              { value: "cat-clean", label: "Cleaning & Janitorial Supplies (صفائی ستھرائی)" },
                              { value: "cat-tea", label: "Tea & Refreshment (چائے و ریفریشمنٹ)" },
                              { value: "cat-event", label: "School Events & Functions (تقریبات و فنکشنز)" },
                              { value: "cat-sports", label: "Sports Goods & Equipment (کھیلوں کا سامان)" },
                              { value: "cat-lab", label: "Science Lab & IT Equipment (سائنس لیب و کمپیوٹر)" },
                              { value: "cat-van", label: "Van Fuel & Transport (ٹرانسپورٹ و وین)" },
                              { value: "cat-adv", label: "Advertising & Marketing (اشتہارات و تشہیر)" },
                              { value: "cat-med", label: "First Aid & Medical (طبی سامان)" },
                              { value: "cat-furn", label: "Furniture & Fixtures (فرنیچر و فکسچرز)" },
                              { value: "cat-misc", label: "Miscellaneous (متفرق اخراجات)" },
                            ]
                      }
                      placeholder={isUrdu ? "کیٹیگری منتخب کریں" : "Select Category"}
                      size="md"
                    />
                  </div>

                  {/* Amount */}
                  <div>
                    <label className="block text-xs font-bold text-[#10261c] mb-1.5">
                      {isUrdu ? "رقم (PKR) " : "Amount (PKR) "}
                      <span className="text-red-500 font-bold">*</span>
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      step="any"
                      value={expenseForm.amount || ""}
                      onChange={(e) =>
                        setExpenseForm({
                          ...expenseForm,
                          amount: Number(e.target.value) || 0,
                        })
                      }
                      placeholder="15000"
                      className="w-full rounded-lg border border-[#d5e5db] bg-white px-3.5 py-2.5 text-xs sm:text-sm font-mono font-bold text-[#10261c] placeholder:text-[#8aa396] focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10 focus:outline-none transition"
                    />
                  </div>

                  {/* Expense Date */}
                  <div>
                    <label className="block text-xs font-bold text-[#10261c] mb-1.5">
                      {isUrdu ? "تاریخ " : "Expense Date "}
                      <span className="text-red-500 font-bold">*</span>
                    </label>
                    <input
                      type="date"
                      required
                      value={expenseForm.expense_date}
                      onChange={(e) =>
                        setExpenseForm({ ...expenseForm, expense_date: e.target.value })
                      }
                      className="w-full rounded-lg border border-[#d5e5db] bg-white px-3.5 py-2.5 text-xs sm:text-sm text-[#10261c] focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10 focus:outline-none transition"
                    />
                  </div>

                  {/* Payment Method */}
                  <div>
                    <label className="block text-xs font-bold text-[#10261c] mb-1.5">
                      {isUrdu ? "ادائیگی کا طریقہ" : "Payment Method"}
                    </label>
                    <ModernSelect
                      value={expenseForm.payment_method || "cash"}
                      onChange={(val) =>
                        setExpenseForm({
                          ...expenseForm,
                          payment_method: val as ExpensePaymentMethod,
                        })
                      }
                      options={PAYMENT_METHODS.map((p) => ({
                        value: p.value,
                        label: isUrdu ? p.labelUr : p.labelEn,
                      }))}
                      size="md"
                    />
                  </div>

                  {/* Paid To / Vendor Name */}
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-[#10261c] mb-1.5">
                      {isUrdu ? "وینڈر / دکاندار کا نام" : "Paid To / Vendor Name"}
                    </label>
                    <input
                      type="text"
                      value={expenseForm.vendor_name || ""}
                      onChange={(e) =>
                        setExpenseForm({ ...expenseForm, vendor_name: e.target.value })
                      }
                      placeholder={
                        isUrdu
                          ? "جیسے: کے الیکٹرک، اقبال اسٹیشنرز، شاہ ٹاؤن واٹر سپلائی"
                          : "e.g. K-Electric, Iqbal Stationers, Local Electrician"
                      }
                      className="w-full rounded-lg border border-[#d5e5db] bg-white px-3.5 py-2.5 text-xs sm:text-sm text-[#10261c] placeholder:text-[#8aa396] focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10 focus:outline-none transition"
                    />
                  </div>

                  {/* Description */}
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-[#10261c] mb-1.5">
                      {isUrdu ? "تفصیل / ریمارکس" : "Description / Notes"}
                    </label>
                    <textarea
                      rows={2}
                      value={expenseForm.description || ""}
                      onChange={(e) =>
                        setExpenseForm({ ...expenseForm, description: e.target.value })
                      }
                      placeholder={
                        isUrdu
                          ? "مزید کوئی خاص تفصیل لکھیں..."
                          : "Any details, bill numbers, or purpose..."
                      }
                      className="w-full rounded-lg border border-[#d5e5db] bg-white px-3.5 py-2.5 text-xs sm:text-sm text-[#10261c] placeholder:text-[#8aa396] focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10 focus:outline-none transition"
                    />
                  </div>

                  {/* Receipt Upload */}
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-[#10261c] mb-1.5">
                      {isUrdu ? "رسید / انوائس تصویر اپلوڈ کریں" : "Receipt / Invoice Attachment"}
                    </label>

                    <div className="flex items-center gap-3">
                      <label
                        htmlFor={fileInputId}
                        className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-dashed border-[#d5e5db] hover:border-[#0c3a2b] text-xs font-bold text-[#10261c] hover:bg-[#f3f7f4] transition"
                      >
                        {uploadingReceipt ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin text-[#0c3a2b]" />
                            <span>{isUrdu ? "اپلوڈ ہو رہا ہے..." : "Uploading..."}</span>
                          </>
                        ) : (
                          <>
                            <Upload className="w-4 h-4 text-[#0c3a2b]" />
                            <span>{isUrdu ? "فائل منتخب کریں" : "Upload Receipt Image"}</span>
                          </>
                        )}
                      </label>
                      <input
                        id={fileInputId}
                        type="file"
                        accept="image/*,application/pdf"
                        onChange={handleReceiptUpload}
                        disabled={uploadingReceipt}
                        className="hidden"
                      />

                      {expenseForm.receipt_url && (
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-[#0c3a2b] font-bold">
                            ✓ {isUrdu ? "رسید منسلک ہو گئی" : "Receipt Attached"}
                          </span>
                          <a
                            href={expenseForm.receipt_url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs text-[#0c3a2b] font-bold underline"
                          >
                            {isUrdu ? "دیکھیں" : "Preview"}
                          </a>
                          <button
                            type="button"
                            onClick={() =>
                              setExpenseForm({ ...expenseForm, receipt_url: "" })
                            }
                            className="text-xs text-red-500 font-bold hover:underline cursor-pointer"
                          >
                            {isUrdu ? "ہٹائیں" : "Remove"}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Form Action Buttons */}
                <div className="pt-4 border-t border-[#edf3ef] flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsExpenseModalOpen(false)}
                    className="rounded-lg border border-[#d5e5db] bg-white px-4 py-2.5 text-xs font-bold text-[#10261c] hover:bg-stone-50 transition cursor-pointer"
                  >
                    {isUrdu ? "منسوخ" : "Cancel"}
                  </button>
                  <button
                    type="submit"
                    disabled={savingExpense}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0c3a2b] hover:bg-[#15533e] text-white px-6 py-2.5 text-xs font-bold transition cursor-pointer shadow-xs disabled:opacity-50"
                  >
                    {savingExpense ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>{isUrdu ? "محفوظ ہو رہا ہے..." : "Saving..."}</span>
                      </>
                    ) : (
                      <span>
                        {editingExpense
                          ? isUrdu
                            ? "تبدیلیاں محفوظ کریں"
                            : "Save Changes"
                          : isUrdu
                          ? "خرچہ درج کریں"
                          : "Save Expense"}
                      </span>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* VIEW EXPENSE MODAL */}
      <AnimatePresence>
        {viewingExpense && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border border-[#d5e5db] rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden"
            >
              <div className="bg-[#0c3a2b] text-white p-6 relative">
                <button
                  onClick={() => setViewingExpense(null)}
                  className="absolute top-4 right-4 p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>

                <div className="inline-block px-2.5 py-1 rounded-md bg-white/15 text-xs font-mono font-bold mb-1">
                  {viewingExpense.expense_number}
                </div>
                <h2 className="text-xl font-bold">{viewingExpense.title}</h2>
                <div className="text-2xl font-mono font-black text-[#b7f0cf] mt-2">
                  PKR {Number(viewingExpense.amount).toLocaleString()}
                </div>
              </div>

              <div className="p-6 space-y-4 text-sm divide-y divide-[#edf3ef]">
                <div className="grid grid-cols-2 gap-3 pb-3">
                  <div>
                    <div className="text-xs font-bold text-[#5d7a6b]">{isUrdu ? "کیٹیگری" : "Category"}</div>
                    <div className="font-bold text-[#10261c]">
                      {viewingExpense.category?.name || "General"}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#5d7a6b]">{isUrdu ? "خرچے کی تاریخ" : "Expense Date"}</div>
                    <div className="font-bold font-mono text-[#10261c]">
                      {viewingExpense.expense_date.split("T")[0]}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 py-3">
                  <div>
                    <div className="text-xs font-bold text-[#5d7a6b]">{isUrdu ? "طریقہ ادائیگی" : "Payment Method"}</div>
                    <div className="font-bold capitalize text-[#10261c]">
                      {viewingExpense.payment_method.replace("_", " ")}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#5d7a6b]">{isUrdu ? "وینڈر / دکاندار" : "Paid To"}</div>
                    <div className="font-bold text-[#10261c]">
                      {viewingExpense.vendor_name || "—"}
                    </div>
                  </div>
                </div>

                {viewingExpense.description && (
                  <div className="py-3">
                    <div className="text-xs font-bold text-[#5d7a6b] mb-1">{isUrdu ? "تفصیل" : "Description"}</div>
                    <div className="text-xs text-[#10261c] bg-[#f8faf9] p-2.5 rounded-lg border border-[#edf3ef]">
                      {viewingExpense.description}
                    </div>
                  </div>
                )}

                {viewingExpense.receipt_url && (
                  <div className="pt-3">
                    <div className="text-xs font-bold text-[#5d7a6b] mb-2">{isUrdu ? "منسلک رسید" : "Attached Receipt"}</div>
                    <div className="border border-[#d5e5db] rounded-lg overflow-hidden p-2 bg-[#f8faf9]">
                      <a
                        href={viewingExpense.receipt_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs text-[#0c3a2b] font-bold hover:underline"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>{isUrdu ? "مکمل رسید تصویر دیکھیں / ڈاؤنلوڈ کریں" : "View Full Receipt Image"}</span>
                      </a>
                    </div>
                  </div>
                )}
              </div>

              <div className="px-6 py-4 bg-[#f8faf9] border-t border-[#edf3ef] flex justify-end">
                <button
                  onClick={() => setViewingExpense(null)}
                  className="px-5 py-2.5 rounded-lg border border-[#d5e5db] bg-white hover:bg-stone-50 text-xs font-bold text-[#10261c] transition cursor-pointer"
                >
                  {isUrdu ? "بند کریں" : "Close"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* DELETE EXPENSE MODAL */}
      <AnimatePresence>
        {deletingExpense && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/50 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="bg-white border border-red-200 rounded-2xl w-full max-w-xl md:max-w-2xl p-5 shadow-2xl z-10"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                  <div className="h-11 w-11 shrink-0 rounded-xl bg-red-100 flex items-center justify-center text-red-600">
                    <Trash2 className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-[#10261c]">
                      {isUrdu ? "خرچہ حذف کریں؟" : "Delete Expense Entry?"}
                    </h3>
                    <p className="text-xs text-[#5d7a6b] mt-0.5 line-clamp-1">
                      {deletingExpense.title} ({deletingExpense.expense_number}) — {isUrdu
                        ? "کیا آپ واقعی یہ خرچہ ریکارڈ حذف کرنا چاہتے ہیں؟"
                        : "Are you sure you want to permanently delete this expense?"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setDeletingExpense(null)}
                    className="px-4 py-2 rounded-lg border border-[#d5e5db] bg-white text-xs font-bold text-[#10261c] hover:bg-stone-50 transition cursor-pointer"
                  >
                    {isUrdu ? "منسوخ" : "Cancel"}
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteExpense}
                    disabled={deleteLoading}
                    className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition flex items-center gap-1.5 shadow-xs disabled:opacity-50 cursor-pointer"
                  >
                    {deleteLoading ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>{isUrdu ? "حذف..." : "Deleting..."}</span>
                      </>
                    ) : (
                      <span>{isUrdu ? "ہاں، حذف کریں" : "Yes, Delete"}</span>
                    )}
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
