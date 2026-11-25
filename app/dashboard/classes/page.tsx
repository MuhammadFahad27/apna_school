"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  X,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Eye,
  RotateCcw,
} from "lucide-react";
import { classesService } from "@/services/classes.service";
import { ModernSelect } from "@/components/ModernSelect";
import { useTranslation } from "@/lib/i18n";
import type {
  ClassItem,
  ClassesStats,
  ClassStatus,
} from "@/lib/api";

function generateSectionId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return "sec_" + Math.random().toString(36).substring(2, 9);
}

interface InlineSectionInput {
  id: string;
  name: string;
  room_number: string;
  capacity: number;
}

export default function ClassesPage() {
  const router = useRouter();
  const { t, isUrdu } = useTranslation();

  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [stats, setStats] = useState<ClassesStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Filters & Pagination
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("active");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Modal State: Create / Edit Class
  const [isClassModalOpen, setIsClassModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<ClassItem | null>(null);
  const [classForm, setClassForm] = useState({
    name: "",
    code: "",
    description: "",
    status: "active" as ClassStatus,
  });

  // Sections inside modal with unique IDs (fixes delete row bug)
  const [sectionsInput, setSectionsInput] = useState<InlineSectionInput[]>([
    { id: generateSectionId(), name: "A", room_number: "", capacity: 40 },
  ]);

  // Modal State: View Details
  const [viewingClass, setViewingClass] = useState<ClassItem | null>(null);

  // Modal State: Delete Confirmation
  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    id: string;
    name: string;
    status: ClassStatus;
  } | null>(null);

  const [saving, setSaving] = useState(false);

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
      const [classesRes, statsRes] = await Promise.all([
        classesService.getClasses({
          search: search.trim() || undefined,
          status: statusFilter,
          page,
          limit,
        }),
        classesService.getClassStats().catch(() => null),
      ]);

      setClasses(classesRes.items || []);
      setTotalPages(classesRes.totalPages || 1);
      setTotalCount(classesRes.total || 0);
      if (statsRes) setStats(statsRes);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load classes";
      setError(msg);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [page, statusFilter]);

  useEffect(() => {
    const handler = setTimeout(() => {
      setPage(1);
      loadData();
    }, 350);
    return () => clearTimeout(handler);
  }, [search]);

  // Open Create Modal
  const handleOpenCreateClass = () => {
    setEditingClass(null);
    setClassForm({
      name: "",
      code: "",
      description: "",
      status: "active",
    });
    setSectionsInput([
      { id: generateSectionId(), name: "A", room_number: "", capacity: 40 },
    ]);
    setIsClassModalOpen(true);
  };

  // Open Edit Modal (Prefills all details + existing sections!)
  const handleOpenEditClass = (cls: ClassItem) => {
    setEditingClass(cls);
    setClassForm({
      name: cls.name || "",
      code: cls.code || "",
      description: cls.description || "",
      status: cls.status,
    });

    if (cls.sections && cls.sections.length > 0) {
      setSectionsInput(
        cls.sections.map((s) => ({
          id: s.id || generateSectionId(),
          name: s.name || "",
          room_number: s.room_number || "",
          capacity: s.capacity || 40,
        }))
      );
    } else {
      setSectionsInput([
        { id: generateSectionId(), name: "A", room_number: "", capacity: 40 },
      ]);
    }

    setIsClassModalOpen(true);
  };

  // Add Section to form
  const handleAddInlineSection = () => {
    const letters = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];
    const nextChar =
      letters[sectionsInput.length] || `S${sectionsInput.length + 1}`;
    setSectionsInput((prev) => [
      ...prev,
      { id: generateSectionId(), name: nextChar, room_number: "", capacity: 40 },
    ]);
  };

  // Remove specific section by unique ID (never deletes wrong row)
  const handleRemoveInlineSection = (idToRemove: string) => {
    setSectionsInput((prev) => prev.filter((sec) => sec.id !== idToRemove));
  };

  const handleUpdateInlineSection = (
    idToUpdate: string,
    field: keyof InlineSectionInput,
    value: string | number
  ) => {
    setSectionsInput((prev) =>
      prev.map((sec) => (sec.id === idToUpdate ? { ...sec, [field]: value } : sec))
    );
  };

  // Save Class (Create or Update with sections)
  const handleSaveClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!classForm.name.trim()) {
      setFeedback({
        type: "error",
        message: isUrdu
          ? "کلاس کا نام درج کرنا ضروری ہے۔"
          : "Class name is required.",
      });
      return;
    }

    setSaving(true);
    try {
      const validSections = sectionsInput
        .filter((s) => s.name.trim().length > 0)
        .map((s) => ({
          name: s.name.trim().toUpperCase(),
          room_number: s.room_number.trim() || undefined,
          capacity: Number(s.capacity) || 40,
        }));

      if (editingClass) {
        await classesService.updateClass(editingClass.id, {
          name: classForm.name,
          code: classForm.code.trim() || undefined,
          description: classForm.description,
          status: classForm.status,
          sections: validSections,
        });
        setFeedback({
          type: "success",
          message: isUrdu
            ? `کلاس '${classForm.name}' کامیابی سے اپ ڈیٹ ہو گئی۔`
            : `Class '${classForm.name}' updated successfully.`,
        });
      } else {
        await classesService.createClass({
          name: classForm.name,
          code: classForm.code.trim() || undefined,
          description: classForm.description,
          status: classForm.status,
          sections: validSections.length > 0 ? validSections : undefined,
        });
        setFeedback({
          type: "success",
          message: isUrdu
            ? `کلاس '${classForm.name}' کامیابی سے بنا دی گئی۔`
            : `Class '${classForm.name}' created successfully.`,
        });
      }

      setIsClassModalOpen(false);
      loadData(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to save class";
      setFeedback({ type: "error", message: msg });
    } finally {
      setSaving(false);
    }
  };

  // Reactivate Inactive Class
  const handleReactivateClass = async (cls: ClassItem) => {
    setSaving(true);
    try {
      await classesService.toggleClassStatus(cls.id, "active");
      setClasses((prev) =>
        prev.map((item) =>
          item.id === cls.id ? { ...item, status: "active" } : item
        )
      );
      setFeedback({
        type: "success",
        message: isUrdu
          ? `کلاس '${cls.name}' دوبارہ فعال کر دی گئی ہے۔`
          : `Class '${cls.name}' reactivated successfully.`,
      });
      classesService.getClassStats().then(setStats).catch(() => {});
      loadData(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to reactivate";
      setFeedback({ type: "error", message: msg });
    } finally {
      setSaving(false);
    }
  };

  // Delete Action: Soft deletes to Inactive (or permanently deletes if already Inactive)
  const handleConfirmDelete = async () => {
    if (!deleteConfirmation) return;
    setSaving(true);

    try {
      const isAlreadyInactive = deleteConfirmation.status === "inactive";
      const res = await classesService.deleteClass(
        deleteConfirmation.id,
        isAlreadyInactive // Permanent delete if already inactive
      );

      setFeedback({
        type: "success",
        message: res.message || (isUrdu ? "کلاس حذف ہو گئی۔" : "Class deleted."),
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
              {t("dashboard.classes.title", "Classes & Sections")}
            </h1>
            <span className="inline-flex items-center rounded-full bg-[#e7f5ec] px-2.5 py-0.5 text-xs font-bold text-[#0c3a2b]">
              {totalCount} {isUrdu ? "کل" : "Total"}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleOpenCreateClass}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0c3a2b] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#124d3a] transition shadow-sm active:scale-98 cursor-pointer"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            <span>{t("dashboard.classes.createClass", "Create Class")}</span>
          </button>
        </div>
      </div>

      {/* 2. Stat Badges */}
      {stats && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-[#d7e6dc] bg-white p-4 shadow-2xs">
            <p className="text-xs font-semibold text-[#5d7a6b]">
              {t("dashboard.classes.totalClasses", "Total Classes")}
            </p>
            <p className="mt-1 text-2xl font-extrabold text-[#10261c]">
              {stats.totalClasses}
            </p>
          </div>
          <div className="rounded-xl border border-[#d7e6dc] bg-white p-4 shadow-2xs">
            <p className="text-xs font-semibold text-[#5d7a6b]">
              {t("dashboard.classes.activeClasses", "Active Classes")}
            </p>
            <p className="mt-1 text-2xl font-extrabold text-[#1f7a45]">
              {stats.activeClasses}
            </p>
          </div>
          <div className="rounded-xl border border-[#d7e6dc] bg-white p-4 shadow-2xs">
            <p className="text-xs font-semibold text-[#5d7a6b]">
              {t("dashboard.classes.totalSections", "Total Sections")}
            </p>
            <p className="mt-1 text-2xl font-extrabold text-[#0c3a2b]">
              {stats.totalSections}
            </p>
          </div>
          <div className="rounded-xl border border-[#d7e6dc] bg-white p-4 shadow-2xs">
            <p className="text-xs font-semibold text-[#5d7a6b]">
              {t("dashboard.classes.inactiveClasses", "Inactive Classes")}
            </p>
            <p className="mt-1 text-2xl font-extrabold text-amber-600">
              {stats.inactiveClasses}
            </p>
          </div>
        </div>
      )}

      {/* 3. Search & Modern Dropdown Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#d5e5db] bg-white p-3 sm:p-3.5 shadow-xs md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7f9f8e]" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={isUrdu ? "کلاس کا نام یا کوڈ تلاش کریں..." : "Search class name or code..."}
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
                { value: "active", label: isUrdu ? "فعال (Active)" : "Active Classes" },
                { value: "inactive", label: isUrdu ? "غیر فعال (Inactive)" : "Inactive Classes" },
              ]}
              size="sm"
            />
          </div>
        </div>
      </div>

      {/* 4. Classes Table - Strictly Aligned Headers & Cells */}
      <div className="overflow-hidden rounded-xl border border-[#d7e6dc] bg-white shadow-2xs">
        {loading ? (
          <div className="py-20 text-center">
            <RefreshCw className="mx-auto h-7 w-7 animate-spin text-[#0c3a2b]" />
            <p className="mt-3 text-sm font-semibold text-[#5d7a6b]">
              {isUrdu ? "کلاسز لوڈ ہو رہی ہیں..." : "Loading classes..."}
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
        ) : classes.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-sm font-bold text-[#10261c]">
              {statusFilter === "inactive"
                ? isUrdu
                  ? "کوئی غیر فعال (Inactive) کلاس نہیں ملی۔"
                  : "No inactive classes found."
                : t("dashboard.classes.noClasses", "No classes found")}
            </p>
            {statusFilter !== "inactive" && !search && (
              <button
                type="button"
                onClick={handleOpenCreateClass}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#0c3a2b] px-4 py-2 text-xs font-bold text-white hover:bg-[#124d3a] transition cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>{t("dashboard.classes.createClass", "Create Class")}</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead className="border-b border-[#d7e6dc] bg-[#f8faf9] text-[11px] font-extrabold uppercase tracking-wider text-[#5d7a6b]">
                <tr>
                  <th className="w-14 py-3.5 px-4 text-center">#</th>
                  <th className="py-3.5 px-4 text-start">
                    {t("dashboard.classes.className", "Class")}
                  </th>
                  <th className="py-3.5 px-4 text-start">
                    {t("dashboard.classes.sections", "Sections")}
                  </th>
                  <th className="w-28 py-3.5 px-4 text-start">
                    {t("dashboard.classes.capacity", "Capacity")}
                  </th>
                  <th className="w-28 py-3.5 px-4 text-start">
                    {t("dashboard.classes.status", "Status")}
                  </th>
                  <th className="w-36 py-3.5 px-4 text-end">
                    {isUrdu ? "اقدامات" : "Actions"}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf3ef]">
                {classes.map((cls, idx) => {
                  const sections = cls.sections || [];
                  // Total sum of all sections' capacities
                  const totalSumCapacity = sections.reduce(
                    (sum, s) => sum + (Number(s.capacity) || 0),
                    0
                  );

                  // Extract initial / first word for row avatar
                  const avatarChar =
                    cls.name.trim().charAt(0).toUpperCase() || "C";

                  return (
                    <tr
                      key={cls.id}
                      className="transition hover:bg-[#fbfdfc]"
                    >
                      {/* S.No */}
                      <td className="w-14 py-3.5 px-4 text-center font-bold text-[#7d9a8b] text-xs">
                        {(page - 1) * limit + idx + 1}
                      </td>

                      {/* Class Name with Profile Avatar Circle */}
                      <td className="py-3.5 px-4 text-start">
                        <Link
                          href={`/dashboard/classes/${cls.id}`}
                          className="group/cls flex items-center gap-3 transition hover:opacity-90"
                        >
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e7f5ec] text-xs font-black text-[#0c3a2b] shadow-2xs ring-1 ring-[#b7dcc8] transition group-hover/cls:bg-[#0c3a2b] group-hover/cls:text-white">
                            {avatarChar}
                          </div>
                          <div>
                            <span className="font-bold text-[#10261c] text-sm group-hover/cls:text-[#0c3a2b] group-hover/cls:underline">
                              {cls.name}
                            </span>
                            {cls.code && (
                              <span className="ms-2 font-mono text-[10px] text-[#7d9a8b]">
                                ({cls.code})
                              </span>
                            )}
                          </div>
                        </Link>
                      </td>

                      {/* Sections: ONLY SECTION NAME BADGES (No room, no individual cap clutter) */}
                      <td className="py-3.5 px-4 text-start">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {sections.length === 0 ? (
                            <span className="text-xs italic text-[#8ea89a]">
                              {isUrdu ? "کوئی سیکشن نہیں" : "No sections"}
                            </span>
                          ) : (
                            sections.map((sec) => (
                              <span
                                key={sec.id}
                                className="inline-flex items-center justify-center rounded-md border border-[#d7e6dc] bg-[#f8faf9] px-2.5 py-0.5 text-xs font-bold text-[#10261c]"
                              >
                                {sec.name}
                              </span>
                            ))
                          )}
                        </div>
                      </td>

                      {/* Capacity: Total Sum of all sections */}
                      <td className="w-28 py-3.5 px-4 text-start font-bold text-[#10261c] text-xs">
                        {totalSumCapacity > 0 ? (
                          <span>{totalSumCapacity}</span>
                        ) : (
                          <span className="text-[#8ea89a] font-normal">—</span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="w-28 py-3.5 px-4 text-start">
                        <span
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold ${
                            cls.status === "active"
                              ? "bg-[#e7f5ec] text-[#0c3a2b]"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              cls.status === "active"
                                ? "bg-[#10b981]"
                                : "bg-gray-400"
                            }`}
                          />
                          <span>
                            {cls.status === "active"
                              ? t("dashboard.classes.active", "Active")
                              : t("dashboard.classes.inactive", "Inactive")}
                          </span>
                        </span>
                      </td>

                      {/* Actions: View, Edit, Reactivate / Delete */}
                      <td className="w-36 py-3.5 px-4 text-end">
                        <div className="flex items-center justify-end gap-1">
                          {/* View Icon (Navigates to detailed class overview workspace) */}
                          <Link
                            href={`/dashboard/classes/${cls.id}`}
                            className="rounded-lg p-1.5 text-[#5d7a6b] hover:bg-[#e7f5ec] hover:text-[#0c3a2b] transition cursor-pointer"
                            title={isUrdu ? "تفصیلات دیکھیں" : "View Details & Workspace"}
                          >
                            <Eye className="h-4 w-4" />
                          </Link>

                          {/* Edit Icon */}
                          <button
                            type="button"
                            onClick={() => handleOpenEditClass(cls)}
                            className="rounded-lg p-1.5 text-[#5d7a6b] hover:bg-[#e7f5ec] hover:text-[#0c3a2b] transition cursor-pointer"
                            title={isUrdu ? "ترمیم کریں" : "Edit Class"}
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>

                          {/* Reactivate option if Inactive */}
                          {cls.status === "inactive" ? (
                            <button
                              type="button"
                              onClick={() => handleReactivateClass(cls)}
                              className="rounded-lg p-1.5 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800 transition cursor-pointer"
                              title={isUrdu ? "دوبارہ فعال کریں" : "Reactivate Class"}
                            >
                              <RotateCcw className="h-4 w-4" />
                            </button>
                          ) : (
                            /* Delete Icon (Soft delete to inactive) */
                            <button
                              type="button"
                              onClick={() =>
                                setDeleteConfirmation({
                                  id: cls.id,
                                  name: cls.name,
                                  status: cls.status,
                                })
                              }
                              className="rounded-lg p-1.5 text-[#7d9a8b] hover:bg-red-50 hover:text-red-600 transition cursor-pointer"
                              title={isUrdu ? "حذف کریں" : "Delete Class"}
                            >
                              <Trash2 className="h-4 w-4" />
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

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-[#d7e6dc] px-4 py-3 bg-[#fbfdfc]">
            <p className="text-xs font-medium text-[#5d7a6b]">
              {isUrdu
                ? `صفحہ ${page} از ${totalPages} (${totalCount} کلاسز)`
                : `Showing Page ${page} of ${totalPages} (${totalCount} classes)`}
            </p>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-[#d7e6dc] bg-white px-3 py-1 text-xs font-semibold text-[#10261c] hover:bg-[#f3f7f4] disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
              >
                <ChevronLeft className={`h-3.5 w-3.5 ${isUrdu ? "rotate-180" : ""}`} />
                <span>{isUrdu ? "پچھلا" : "Prev"}</span>
              </button>

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-[#d7e6dc] bg-white px-3 py-1 text-xs font-semibold text-[#10261c] hover:bg-[#f3f7f4] disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
              >
                <span>{isUrdu ? "اگلا" : "Next"}</span>
                <ChevronRight className={`h-3.5 w-3.5 ${isUrdu ? "rotate-180" : ""}`} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 5. CREATE / EDIT MODAL - Clean Rectangular Shape, No Extra Text Lines */}
      <AnimatePresence>
        {isClassModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !saving && setIsClassModalOpen(false)}
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.98, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 12 }}
              transition={{ duration: 0.2 }}
              className="relative w-full max-w-lg rounded-2xl border border-[#d7e6dc] bg-white p-6 shadow-xl z-10 max-h-[90vh] overflow-y-auto"
            >
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-[#edf3ef]">
                <h3 className="text-lg font-bold text-[#10261c]">
                  {editingClass
                    ? isUrdu
                      ? "کلاس میں ترمیم"
                      : "Edit Class"
                    : isUrdu
                    ? "نئی کلاس بنائیں"
                    : "Create Class"}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsClassModalOpen(false)}
                  className="rounded-lg p-1.5 text-[#7d9a8b] hover:bg-[#f3f7f4] hover:text-[#10261c] transition cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSaveClass} className="mt-4 space-y-4">
                {/* Class Name */}
                <div>
                  <label className="block text-xs font-bold text-[#10261c] mb-1">
                    {t("dashboard.classes.className", "Class Name")} <span className="text-red-500 font-bold ml-0.5">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Nursery, KG, Class 1"
                    value={classForm.name}
                    onChange={(e) =>
                      setClassForm({ ...classForm, name: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#d5e5db] bg-white px-3.5 py-2 text-xs font-semibold text-[#10261c] placeholder-[#8ea89a] outline-none transition focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-bold text-[#10261c] mb-1">
                    {t("dashboard.classes.description", "Description")} (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="Short description..."
                    value={classForm.description}
                    onChange={(e) =>
                      setClassForm({
                        ...classForm,
                        description: e.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-[#d5e5db] bg-white px-3.5 py-2 text-xs text-[#10261c] placeholder-[#8ea89a] outline-none transition focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                  />
                </div>

                {/* REDESIGNED SECTIONS CONTAINER - Clean table-like rows, No bloated text */}
                <div className="rounded-xl border border-[#d5e5db] bg-[#f8faf9] p-3 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#10261c]">
                      {t("dashboard.classes.sections", "Sections")}
                    </span>

                    <button
                      type="button"
                      onClick={handleAddInlineSection}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#c2ded0] bg-[#e7f5ec] px-3 py-1.5 text-xs font-bold text-[#0c3a2b] hover:bg-[#d8eedf] hover:border-[#a8d5be] transition cursor-pointer shadow-2xs"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>{t("dashboard.classes.addSection", "Add Section")}</span>
                    </button>
                  </div>

                  <div className="space-y-2">
                    {sectionsInput.map((sec) => (
                      <div
                        key={sec.id}
                        className="flex items-center gap-2 rounded-lg border border-[#d5e5db] bg-white p-2"
                      >
                        {/* Section Name */}
                        <div className="w-20">
                          <label className="block text-[10px] font-bold text-[#5d7a6b] mb-0.5">
                            {isUrdu ? "سیکشن" : "Name"} <span className="text-red-500 font-bold">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="A"
                            value={sec.name}
                            onChange={(e) =>
                              handleUpdateInlineSection(
                                sec.id,
                                "name",
                                e.target.value.toUpperCase()
                              )
                            }
                            className="w-full rounded-lg border border-[#d5e5db] bg-white px-2 py-1 text-xs font-bold uppercase text-[#10261c] focus:border-[#0c3a2b] focus:outline-none"
                          />
                        </div>

                        {/* Room Number */}
                        <div className="flex-1">
                          <label className="block text-[10px] font-bold text-[#5d7a6b] mb-0.5">
                            {t("dashboard.classes.roomNumber", "Room")}
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. 101"
                            value={sec.room_number}
                            onChange={(e) =>
                              handleUpdateInlineSection(
                                sec.id,
                                "room_number",
                                e.target.value
                              )
                            }
                            className="w-full rounded-lg border border-[#d5e5db] bg-white px-2 py-1 text-xs text-[#10261c] focus:border-[#0c3a2b] focus:outline-none"
                          />
                        </div>

                        {/* Capacity */}
                        <div className="w-20">
                          <label className="block text-[10px] font-bold text-[#5d7a6b] mb-0.5">
                            {t("dashboard.classes.capacity", "Capacity")}
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={200}
                            value={sec.capacity}
                            onChange={(e) =>
                              handleUpdateInlineSection(
                                sec.id,
                                "capacity",
                                parseInt(e.target.value) || 40
                              )
                            }
                            className="w-full rounded-lg border border-[#d5e5db] bg-white px-2 py-1 text-xs font-bold text-[#10261c] focus:border-[#0c3a2b] focus:outline-none"
                          />
                        </div>

                        {/* Delete button (only if > 1 section) */}
                        {sectionsInput.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveInlineSection(sec.id)}
                            className="self-end p-1.5 text-gray-400 hover:text-red-600 transition cursor-pointer"
                            title="Remove section"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Status */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#10261c]">
                    {t("dashboard.classes.status", "Status")}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setClassForm({ ...classForm, status: "active" })
                      }
                      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold transition cursor-pointer border ${
                        classForm.status === "active"
                          ? "bg-[#0c3a2b] border-[#0c3a2b] text-white shadow-xs"
                          : "bg-white border-[#d5e5db] text-[#5d7a6b] hover:bg-[#f3f7f4] hover:text-[#10261c]"
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>{t("dashboard.classes.active", "Active")}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setClassForm({ ...classForm, status: "inactive" })
                      }
                      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold transition cursor-pointer border ${
                        classForm.status === "inactive"
                          ? "bg-rose-700 border-rose-700 text-white shadow-xs"
                          : "bg-white border-[#d5e5db] text-[#5d7a6b] hover:bg-[#f3f7f4] hover:text-[#10261c]"
                      }`}
                    >
                      <XCircle className="h-4 w-4" />
                      <span>{t("dashboard.classes.inactive", "Inactive")}</span>
                    </button>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#edf3ef]">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => setIsClassModalOpen(false)}
                    className="rounded-lg border border-[#d5e5db] bg-white px-4 py-2.5 text-xs font-bold text-[#10261c] hover:bg-stone-50 transition cursor-pointer"
                  >
                    {t("dashboard.classes.cancel", "Cancel")}
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0c3a2b] px-6 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#15533e] transition disabled:opacity-50 cursor-pointer"
                  >
                    {saving && <RefreshCw className="h-3.5 w-3.5 animate-spin" />}
                    <span>
                      {saving
                        ? isUrdu
                          ? "محفوظ ہو رہا ہے..."
                          : "Saving..."
                        : editingClass
                        ? t("dashboard.classes.saveChanges", "Save Changes")
                        : t("dashboard.classes.saveClass", "Create Class")}
                    </span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 6. VIEW DETAILS MODAL - Clean Rectangular Shape with All Details */}
      <AnimatePresence>
        {viewingClass && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setViewingClass(null)}
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.98, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 12 }}
              className="relative w-full max-w-md rounded-2xl border border-[#d7e6dc] bg-white p-6 shadow-xl z-10"
            >
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-[#edf3ef]">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e7f5ec] text-xs font-black text-[#0c3a2b]">
                    {viewingClass.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#10261c]">
                      {viewingClass.name}
                    </h3>
                    <p className="text-[11px] text-[#5d7a6b]">
                      Code: {viewingClass.code || "—"}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setViewingClass(null)}
                  className="rounded-lg p-1.5 text-[#7d9a8b] hover:bg-[#f3f7f4] hover:text-[#10261c] transition cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Body */}
              <div className="mt-4 space-y-3.5 text-xs text-[#2d4739]">
                <div className="grid grid-cols-2 gap-2 bg-[#f8faf9] p-3 rounded-xl border border-[#d7e6dc]">
                  <div>
                    <span className="text-[#5d7a6b] font-medium block">
                      {t("dashboard.classes.status", "Status")}:
                    </span>
                    <span
                      className={`inline-block mt-0.5 px-2 py-0.5 rounded text-[11px] font-bold ${
                        viewingClass.status === "active"
                          ? "bg-[#e7f5ec] text-[#0c3a2b]"
                          : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      {viewingClass.status === "active" ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <div>
                    <span className="text-[#5d7a6b] font-medium block">
                      Total Capacity:
                    </span>
                    <span className="font-extrabold text-[#10261c] text-sm">
                      {(viewingClass.sections || []).reduce(
                        (acc, s) => acc + (s.capacity || 0),
                        0
                      )}{" "}
                      seats
                    </span>
                  </div>
                </div>

                {viewingClass.description && (
                  <div>
                    <span className="text-[#5d7a6b] font-medium block mb-1">
                      Description:
                    </span>
                    <p className="rounded-lg bg-[#f8faf9] p-2.5 text-xs text-[#10261c] border border-[#d7e6dc]">
                      {viewingClass.description}
                    </p>
                  </div>
                )}

                {/* Sections Breakdown */}
                <div>
                  <span className="text-[#5d7a6b] font-bold uppercase tracking-wider text-[10px] block mb-1.5">
                    Sections ({(viewingClass.sections || []).length})
                  </span>

                  {(viewingClass.sections || []).length === 0 ? (
                    <p className="text-xs text-[#8ea89a] italic">
                      No sections added to this class.
                    </p>
                  ) : (
                    <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                      {(viewingClass.sections || []).map((sec) => (
                        <div
                          key={sec.id}
                          className="flex items-center justify-between rounded-lg border border-[#d7e6dc] bg-[#fbfdfc] px-3 py-2 text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-[#10261c]">
                              Section {sec.name}
                            </span>
                            {sec.room_number && (
                              <span className="text-[#5d7a6b]">
                                (Room {sec.room_number})
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="rounded bg-[#e7f5ec] px-1.5 py-0.5 text-[11px] font-bold text-[#0c3a2b]">
                              Cap: {sec.capacity}
                            </span>
                            <span
                              className={`text-[10px] font-bold ${
                                sec.status === "active"
                                  ? "text-emerald-700"
                                  : "text-gray-400"
                              }`}
                            >
                              {sec.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Close Button */}
              <div className="mt-5 pt-3 flex justify-end border-t border-[#edf3ef]">
                <button
                  type="button"
                  onClick={() => setViewingClass(null)}
                  className="rounded-lg bg-[#0c3a2b] px-6 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#15533e] transition cursor-pointer"
                >
                  {isUrdu ? "بند کریں" : "Close"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 7. DELETE CONFIRMATION MODAL - Modern Long Rectangular Shape */}
      <AnimatePresence>
        {deleteConfirmation && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !saving && setDeleteConfirmation(null)}
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative w-full max-w-xl md:max-w-2xl rounded-2xl border border-red-200 bg-white p-5 shadow-2xl z-10"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600">
                    <Trash2 className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-[#10261c]">
                      {deleteConfirmation.status === "inactive"
                        ? isUrdu
                          ? "مستقل حذف کریں؟"
                          : "Permanently Delete Class?"
                        : isUrdu
                        ? "کلاس غیر فعال (Delete) کریں؟"
                        : "Deactivate Class?"}
                    </h4>
                    <p className="text-xs text-[#5d7a6b] mt-0.5 line-clamp-2">
                      {deleteConfirmation.status === "inactive"
                        ? isUrdu
                          ? `کیا آپ واقعی "${deleteConfirmation.name}" کو مستقل حذف کرنا چاہتے ہیں؟`
                          : `Are you sure you want to permanently delete "${deleteConfirmation.name}"?`
                        : isUrdu
                        ? `"${deleteConfirmation.name}" غیر فعال ہو جائے گی اور آپ اسے بعد میں دوبارہ فعال کر سکتے ہیں۔`
                        : `"${deleteConfirmation.name}" will be moved to Inactive records.`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2.5 shrink-0">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => setDeleteConfirmation(null)}
                    className="rounded-lg border border-[#d5e5db] bg-white px-4 py-2.5 text-xs font-bold text-[#10261c] hover:bg-stone-50 transition cursor-pointer"
                  >
                    {t("dashboard.classes.cancel", "Cancel")}
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleConfirmDelete}
                    className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-red-700 transition shadow-xs disabled:opacity-50 cursor-pointer"
                  >
                    {saving && <RefreshCw className="h-3.5 w-3.5 animate-spin" />}
                    <span>
                      {deleteConfirmation.status === "inactive"
                        ? isUrdu
                          ? "مستقل حذف"
                          : "Delete Forever"
                        : isUrdu
                        ? "غیر فعال کریں"
                        : "Confirm Delete"}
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
