"use client";

import { useEffect, useState } from "react";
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
  RotateCcw,
  BookOpen,
  BookMarked,
  Layers,
} from "lucide-react";
import { subjectsService } from "@/services/subjects.service";
import { useTranslation } from "@/lib/i18n";
import { ModernSelect } from "@/components/ModernSelect";
import type { SubjectItem, SubjectsStats, SubjectStatus } from "@/lib/api";

export default function SubjectsPage() {
  const { t, isUrdu } = useTranslation();

  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [stats, setStats] = useState<SubjectsStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Filters & Pagination
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Modal State: Create / Edit Subject
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<SubjectItem | null>(null);
  const [form, setForm] = useState({
    name: "",
    code: "",
    description: "",
    status: "active" as SubjectStatus,
  });
  const [saving, setSaving] = useState(false);

  // Delete Confirmation
  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    id: string;
    name: string;
    status: SubjectStatus;
  } | null>(null);

  useEffect(() => {
    if (feedback) {
      const timer = setTimeout(() => setFeedback(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [feedback]);

  const loadData = async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    else setRefreshing(true);
    setError(null);

    try {
      const [res, statsData] = await Promise.all([
        subjectsService.getSubjects({
          page,
          limit,
          search: search.trim() || undefined,
          status: statusFilter !== "all" ? statusFilter : undefined,
        }),
        subjectsService.getSubjectStats().catch(() => null),
      ]);

      setSubjects(res.items || []);
      setTotalPages(res.totalPages || 1);
      setTotalCount(res.total || 0);
      if (statsData) setStats(statsData);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load subjects";
      setError(msg);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [page, statusFilter]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      loadData(true);
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  const handleOpenCreate = () => {
    setEditingSubject(null);
    setForm({
      name: "",
      code: "",
      description: "",
      status: "active",
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (sub: SubjectItem) => {
    setEditingSubject(sub);
    setForm({
      name: sub.name,
      code: sub.code,
      description: sub.description || "",
      status: sub.status,
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.code.trim()) {
      setFeedback({
        type: "error",
        message: isUrdu
          ? "مضمون کا نام اور کوڈ لازمی ہیں۔"
          : "Subject name and code are required.",
      });
      return;
    }

    setSaving(true);
    try {
      if (editingSubject) {
        await subjectsService.updateSubject(editingSubject.id, {
          name: form.name.trim(),
          code: form.code.trim().toUpperCase(),
          description: form.description.trim() || undefined,
          status: form.status,
        });
        setFeedback({
          type: "success",
          message: isUrdu
            ? `مضمون '${form.name}' کامیابی سے اپ ڈیٹ ہو گیا۔`
            : `Subject '${form.name}' updated successfully.`,
        });
      } else {
        await subjectsService.createSubject({
          name: form.name.trim(),
          code: form.code.trim().toUpperCase(),
          description: form.description.trim() || undefined,
          status: form.status,
        });
        setFeedback({
          type: "success",
          message: isUrdu
            ? `نیا مضمون '${form.name}' کامیابی سے شامل کر دیا گیا۔`
            : `Subject '${form.name}' created successfully.`,
        });
      }
      setIsModalOpen(false);
      loadData(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to save subject";
      setFeedback({ type: "error", message: msg });
    } finally {
      setSaving(false);
    }
  };

  const handleReactivate = async (sub: SubjectItem) => {
    try {
      await subjectsService.toggleStatus(sub.id, "active");
      setFeedback({
        type: "success",
        message: isUrdu
          ? `مضمون '${sub.name}' دوبارہ فعال کر دیا گیا۔`
          : `Subject '${sub.name}' reactivated successfully.`,
      });
      loadData(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to reactivate";
      setFeedback({ type: "error", message: msg });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteConfirmation) return;
    setSaving(true);
    try {
      const isPermanent = deleteConfirmation.status === "inactive";
      const res = await subjectsService.deleteSubject(
        deleteConfirmation.id,
        isPermanent
      );
      setFeedback({
        type: "success",
        message: res.message,
      });
      setDeleteConfirmation(null);
      loadData(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to delete";
      setFeedback({ type: "error", message: msg });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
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
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#10261c]">
              {isUrdu ? "مضامین کی فہرست (Subjects)" : "Subject Management"}
            </h1>
            <span className="inline-flex items-center rounded-full bg-[#e7f5ec] px-2.5 py-0.5 text-xs font-bold text-[#0c3a2b]">
              {totalCount} {isUrdu ? "کل" : "Total"}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0c3a2b] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#15533e] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>{isUrdu ? "نیا مضمون شامل کریں" : "Create Subject"}</span>
          </button>
        </div>
      </div>

      {/* 2. Top Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="flex items-center justify-between rounded-2xl border border-[#d7e6dc] bg-white p-5 shadow-xs">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#7d9a8b]">
              {isUrdu ? "کل مضامین" : "Total Subjects"}
            </p>
            <p className="mt-1 text-2xl font-black text-[#10261c]">
              {stats?.totalSubjects ?? totalCount}
            </p>
            <p className="mt-0.5 text-[11px] text-[#5d7a6b]">
              {isUrdu ? "نصاب میں رجسٹرڈ" : "Registered curriculum"}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#e7f5ec] text-[#0c3a2b]">
            <BookOpen className="h-5 w-5" />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-[#d7e6dc] bg-white p-5 shadow-xs">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#7d9a8b]">
              {isUrdu ? "فعال مضامین" : "Active Subjects"}
            </p>
            <p className="mt-1 text-2xl font-black text-[#10261c]">
              {stats?.activeSubjects ?? "—"}
            </p>
            <p className="mt-0.5 text-[11px] text-[#5d7a6b]">
              {isUrdu ? "کلاسز میں پڑھائے جانے والے" : "Currently taught"}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#e7f5ec] text-[#1f7a45]">
            <BookMarked className="h-5 w-5" />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-[#d7e6dc] bg-white p-5 shadow-xs">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#7d9a8b]">
              {isUrdu ? "غیر فعال" : "Inactive"}
            </p>
            <p className="mt-1 text-2xl font-black text-[#10261c]">
              {stats?.inactiveSubjects ?? 0}
            </p>
            <p className="mt-0.5 text-[11px] text-[#5d7a6b]">
              {isUrdu ? "عارضی طور پر موقوف" : "Archived or paused"}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f3f7f4] text-[#7d9a8b]">
            <Layers className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* 3. Search & Modern Dropdown Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#d5e5db] bg-white p-3 sm:p-3.5 shadow-xs md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7f9f8e]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isUrdu ? "مضمون کا نام، کوڈ (MATH)، یا ID تلاش کریں..." : "Search subject name, code (MATH), or ID..."}
            className="w-full rounded-lg border border-[#d5e5db] bg-white py-2.5 pe-10 ps-10 text-sm text-[#10261c] outline-none transition placeholder:text-[#8aa396] focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
          />
          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setPage(1);
              }}
              className="absolute end-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 cursor-pointer p-0.5 rounded-full hover:bg-stone-100 transition"
              title={isUrdu ? "تلاش ختم کریں" : "Clear search"}
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Status Filter */}
          <div className="min-w-[160px]">
            <ModernSelect
              value={statusFilter}
              onChange={(val) => {
                setStatusFilter(val);
                setPage(1);
              }}
              options={[
                { value: "all", label: isUrdu ? "تمام حیثیتیں (All)" : "All Status" },
                { value: "active", label: isUrdu ? "فعال (Active)" : "Active Subjects" },
                { value: "inactive", label: isUrdu ? "غیر فعال (Inactive)" : "Inactive Subjects" },
              ]}
              size="sm"
            />
          </div>
        </div>
      </div>

      {/* 4. Data Table */}
      <div className="rounded-2xl border border-[#d7e6dc] bg-white shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-20 text-center">
            <RefreshCw className="mx-auto h-7 w-7 animate-spin text-[#0c3a2b]" />
            <p className="mt-3 text-sm font-semibold text-[#5d7a6b]">
              {isUrdu ? "مضامین لوڈ ہو رہے ہیں..." : "Loading subjects..."}
            </p>
          </div>
        ) : error ? (
          <div className="py-16 text-center">
            <AlertCircle className="mx-auto h-8 w-8 text-red-500" />
            <p className="mt-2 text-sm font-bold text-red-700">{error}</p>
            <button
              onClick={() => loadData()}
              className="mt-4 rounded-xl bg-[#0c3a2b] px-4 py-2 text-xs font-bold text-white hover:bg-[#124d3a]"
            >
              {isUrdu ? "دوبارہ کوشش کریں" : "Try Again"}
            </button>
          </div>
        ) : subjects.length === 0 ? (
          <div className="py-16 text-center">
            <BookOpen className="mx-auto h-9 w-9 text-[#8ea89a]" />
            <p className="mt-2 text-sm font-bold text-[#10261c]">
              {isUrdu ? "کوئی مضمون نہیں ملا۔" : "No subjects found."}
            </p>
            {!search && (
              <button
                type="button"
                onClick={handleOpenCreate}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#0c3a2b] px-4 py-2 text-xs font-bold text-white hover:bg-[#124d3a] transition cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>{isUrdu ? "نیا مضمون شامل کریں" : "Create Subject"}</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead className="border-b border-[#d7e6dc] bg-[#f8faf9] text-[11px] font-extrabold uppercase tracking-wider text-[#5d7a6b]">
                <tr>
                  <th className="w-14 py-3.5 px-4 text-center">#</th>
                  <th className="py-3.5 px-4 text-start">{isUrdu ? "مضمون کا نام" : "Subject Name"}</th>
                  <th className="py-3.5 px-4 text-start">{isUrdu ? "کوڈ" : "Code"}</th>
                  <th className="py-3.5 px-4 text-start">{isUrdu ? "سسٹم ID" : "Subject ID"}</th>
                  <th className="py-3.5 px-4 text-start">{isUrdu ? "وضاحت" : "Description"}</th>
                  <th className="w-28 py-3.5 px-4 text-start">{isUrdu ? "حالت" : "Status"}</th>
                  <th className="w-32 py-3.5 px-4 text-end">{isUrdu ? "اقدامات" : "Actions"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf3ef]">
                {subjects.map((sub, idx) => (
                  <tr key={sub.id} className="transition hover:bg-[#fbfdfc]">
                    <td className="w-14 py-3.5 px-4 text-center font-bold text-[#7d9a8b] text-xs">
                      {(page - 1) * limit + idx + 1}
                    </td>

                    {/* Subject Name */}
                    <td className="py-3.5 px-4 text-start">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#e7f5ec] text-xs font-black text-[#0c3a2b]">
                          <BookMarked className="h-4 w-4" />
                        </div>
                        <span className="font-bold text-[#10261c] text-sm">
                          {sub.name}
                        </span>
                      </div>
                    </td>

                    {/* Subject Code */}
                    <td className="py-3.5 px-4 text-start font-mono font-bold text-[#0c3a2b]">
                      {sub.code}
                    </td>

                    {/* Sequential ID */}
                    <td className="py-3.5 px-4 text-start font-mono text-xs font-semibold text-[#5d7a6b]">
                      {sub.subject_id}
                    </td>

                    {/* Description */}
                    <td className="py-3.5 px-4 text-start text-xs text-[#5d7a6b] max-w-xs truncate">
                      {sub.description || "—"}
                    </td>

                    {/* Status */}
                    <td className="w-28 py-3.5 px-4 text-start">
                      <span
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold ${
                          sub.status === "active"
                            ? "bg-[#e7f5ec] text-[#0c3a2b]"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            sub.status === "active" ? "bg-[#10b981]" : "bg-gray-400"
                          }`}
                        />
                        <span className="capitalize">{sub.status}</span>
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="w-32 py-3.5 px-4 text-end">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(sub)}
                          className="rounded-lg p-1.5 text-[#5d7a6b] hover:bg-[#e7f5ec] hover:text-[#0c3a2b] transition cursor-pointer"
                          title={isUrdu ? "ترمیم کریں" : "Edit Subject"}
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>

                        {sub.status === "inactive" ? (
                          <button
                            type="button"
                            onClick={() => handleReactivate(sub)}
                            className="rounded-lg p-1.5 text-emerald-700 hover:bg-emerald-50 transition cursor-pointer"
                            title={isUrdu ? "دوبارہ فعال کریں" : "Reactivate"}
                          >
                            <RotateCcw className="h-4 w-4" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteConfirmation({
                                id: sub.id,
                                name: sub.name,
                                status: sub.status,
                              })
                            }
                            className="rounded-lg p-1.5 text-[#7d9a8b] hover:bg-red-50 hover:text-red-600 transition cursor-pointer"
                            title={isUrdu ? "حذف کریں" : "Delete Subject"}
                          >
                            <Trash2 className="h-4 w-4" />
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
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-[#edf3ef] px-4 py-3 text-xs text-[#5d7a6b]">
            <p>
              {isUrdu ? "صفحہ" : "Page"} <strong>{page}</strong> {isUrdu ? "از" : "of"} <strong>{totalPages}</strong>
            </p>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="rounded-lg border border-[#d7e6dc] p-1.5 disabled:opacity-40 hover:bg-[#f3f7f4] cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="rounded-lg border border-[#d7e6dc] p-1.5 disabled:opacity-40 hover:bg-[#f3f7f4] cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 5. Create / Edit Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md rounded-2xl border border-[#d7e6dc] bg-white p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[#edf3ef] pb-3">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-[#0c3a2b]" />
                  <h3 className="text-base font-bold text-[#10261c]">
                    {editingSubject
                      ? isUrdu
                        ? "مضمون میں ترمیم کریں"
                        : "Edit Subject"
                      : isUrdu
                      ? "نیا مضمون شامل کریں"
                      : "Create New Subject"}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg p-1 text-[#7d9a8b] hover:bg-[#f3f7f4] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-4">
                {/* Subject Name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#10261c]">
                    {isUrdu ? "مضمون کا نام" : "Subject Name"} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={isUrdu ? "مثال: Mathematics, English, Science" : "e.g. Mathematics, English, Science"}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-lg border border-[#d5e5db] bg-white px-3.5 py-2 text-sm text-[#10261c] outline-none transition focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                  />
                </div>

                {/* Subject Code */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#10261c]">
                    {isUrdu ? "مضمون کا کوڈ" : "Subject Code"} <span className="text-red-500 font-bold ml-0.5">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={isUrdu ? "مثال: MATH, ENG, SCI, URDU" : "e.g. MATH, ENG, SCI, URDU"}
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                    className="w-full rounded-lg border border-[#d5e5db] bg-white px-3.5 py-2 text-sm font-mono font-bold text-[#10261c] uppercase outline-none transition focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                  />
                </div>

                {/* Description */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#10261c]">
                    {isUrdu ? "وضاحت (اختیاری)" : "Description (Optional)"}
                  </label>
                  <textarea
                    rows={2}
                    placeholder={isUrdu ? "مضمون کی تفصیل یا سلیبس نوٹس..." : "Brief summary or syllabus description..."}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="w-full rounded-lg border border-[#d5e5db] bg-white px-3.5 py-2 text-sm text-[#10261c] outline-none transition focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10 resize-none"
                  />
                </div>

                {/* Status */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#10261c]">
                    {isUrdu ? "اسٹیٹس" : "Status"}
                  </label>
                  <ModernSelect
                    value={form.status}
                    onChange={(val) => setForm({ ...form, status: val as SubjectStatus })}
                    options={[
                      { value: "active", label: isUrdu ? "فعال (Active)" : "Active" },
                      { value: "inactive", label: isUrdu ? "غیر فعال (Inactive)" : "Inactive" },
                    ]}
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#edf3ef]">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="rounded-lg border border-[#d5e5db] bg-white px-4 py-2.5 text-xs font-bold text-[#10261c] hover:bg-stone-50 transition cursor-pointer"
                  >
                    {isUrdu ? "منسوخ کریں" : "Cancel"}
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0c3a2b] px-6 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#15533e] transition disabled:opacity-50 cursor-pointer"
                  >
                    {saving && <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />}
                    <span>{saving ? (isUrdu ? "محفوظ ہو رہا ہے..." : "Saving...") : isUrdu ? "محفوظ کریں" : "Save Subject"}</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 6. Delete Confirmation Modal - Long Rectangular Shape */}
      <AnimatePresence>
        {deleteConfirmation && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="w-full max-w-xl md:max-w-2xl rounded-2xl border border-red-200 bg-white p-5 shadow-2xl z-10"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                    <AlertCircle className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-[#10261c]">
                      {deleteConfirmation.status === "inactive"
                        ? isUrdu
                          ? "مضمون مستقل حذف کریں؟"
                          : "Permanently Delete Subject?"
                        : isUrdu
                        ? "مضمون کو غیر فعال کریں؟"
                        : "Deactivate Subject?"}
                    </h3>
                    <p className="text-xs text-[#5d7a6b] mt-0.5 line-clamp-2">
                      {deleteConfirmation.status === "inactive"
                        ? isUrdu
                          ? `کیا آپ واقعی '${deleteConfirmation.name}' کو مستقل حذف کرنا چاہتے ہیں؟ یہ عمل واپس نہیں ہو سکے گا۔`
                          : `Are you sure you want to permanently delete '${deleteConfirmation.name}'? This action cannot be undone.`
                        : isUrdu
                        ? `کیا آپ واقعی '${deleteConfirmation.name}' کو غیر فعال کرنا چاہتے ہیں؟ اس کا تمام پرانا تعلیمی ریکارڈ محفوظ رہے گا۔`
                        : `Are you sure you want to mark '${deleteConfirmation.name}' as inactive? Academic history will remain intact.`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setDeleteConfirmation(null)}
                    className="rounded-lg border border-[#d5e5db] bg-white px-4 py-2.5 text-xs font-bold text-[#10261c] hover:bg-stone-50 transition cursor-pointer"
                  >
                    {isUrdu ? "منسوخ کریں" : "Cancel"}
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmDelete}
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-red-700 transition cursor-pointer shadow-xs disabled:opacity-50"
                  >
                    {saving && <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />}
                    <span>
                      {saving
                        ? isUrdu
                          ? "حذف..."
                          : "Deleting..."
                        : deleteConfirmation.status === "inactive"
                        ? isUrdu
                          ? "مستقل حذف کریں"
                          : "Permanently Delete"
                        : isUrdu
                        ? "غیر فعال کریں"
                        : "Deactivate"}
                    </span>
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
