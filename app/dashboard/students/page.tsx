"use client";

import { useEffect, useState } from "react";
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
  Users,
  GraduationCap,
  Calendar,
  Phone,
  User,
  MapPin,
  HeartPulse,
  FileText,
  BookOpen,
} from "lucide-react";
import { studentsService, CreateStudentInput } from "@/services/students.service";
import { classesService } from "@/services/classes.service";
import { ModernSelect } from "@/components/ModernSelect";
import { useTranslation } from "@/lib/i18n";
import { toast } from "sonner";
import type {
  ClassItem,
  StudentGender,
  StudentItem,
  StudentsStats,
  StudentStatus,
} from "@/lib/api";

const GENDER_OPTIONS: { value: StudentGender; labelEn: string; labelUr: string }[] = [
  { value: "male", labelEn: "Boy (Male)", labelUr: "لڑکا (مرد)" },
  { value: "female", labelEn: "Girl (Female)", labelUr: "لڑکی (خاتون)" },
  { value: "other", labelEn: "Other", labelUr: "دیگر" },
];

const STATUS_OPTIONS: { value: StudentStatus; labelEn: string; labelUr: string }[] = [
  { value: "active", labelEn: "Active", labelUr: "فعال (Active)" },
  { value: "inactive", labelEn: "Terminated", labelUr: "برطرف (Terminated)" },
];

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function StudentsPage() {
  const { t, isUrdu } = useTranslation();

  const [students, setStudents] = useState<StudentItem[]>([]);
  const [stats, setStats] = useState<StudentsStats | null>(null);
  const [classesList, setClassesList] = useState<ClassItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Filters & Pagination
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [classFilter, setClassFilter] = useState<string>("all");
  const [genderFilter, setGenderFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Modal State: Create / Edit Student
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<StudentItem | null>(null);
  const [activeTab, setActiveTab] = useState<number>(1);
  const [saving, setSaving] = useState(false);

  // Form State
  const [formData, setFormData] = useState<CreateStudentInput>({
    student_id: "",
    admission_number: "",
    first_name: "",
    last_name: "",
    date_of_birth: "",
    gender: "male",
    blood_group: "O+",
    nationality: "Pakistani",
    father_name: "",
    father_contact_number: "",
    father_occupation: "",
    mother_name: "",
    mother_contact_number: "",
    guardian_name: "",
    guardian_relation: "",
    emergency_contact_number: "",
    admission_date: new Date().toISOString().split("T")[0],
    academic_session: "2024-2025",
    class_id: "",
    section_id: "",
    previous_school: "",
    previous_class: "",
    previous_academic_record: "",
    student_status: "active",
    monthly_fee: 0,
    country: "Pakistan",
    city: "Karachi",
    area: "Bin Qasim Town",
    complete_address: "",
    medical_notes: "",
    allergies: "",
    birth_certificate_or_bform: "",
    remarks: "",
  });

  // Modal State: View Details
  const [viewingStudent, setViewingStudent] = useState<StudentItem | null>(null);

  // Modal State: Delete / Status Confirmation
  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    id: string;
    name: string;
    status: StudentStatus;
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
      const [studentsRes, statsRes, classesRes] = await Promise.all([
        studentsService.getStudents({
          search: search.trim() || undefined,
          status: statusFilter,
          class_id: classFilter,
          gender: genderFilter,
          page,
          limit,
        }),
        studentsService.getStudentStats().catch(() => null),
        classesService.getClasses({ limit: 100 }).catch(() => null),
      ]);

      setStudents(studentsRes.items || []);
      setTotalPages(studentsRes.totalPages || 1);
      setTotalCount(studentsRes.total || 0);
      if (statsRes) setStats(statsRes);
      if (classesRes?.items) setClassesList(classesRes.items);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load students";
      setError(msg);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, statusFilter, classFilter, genderFilter, page]);

  const resetForm = () => {
    const defaultClass = classesList[0];
    const defaultSection = defaultClass?.sections?.[0];

    setFormData({
      student_id: "",
      admission_number: "",
      first_name: "",
      last_name: "",
      date_of_birth: "",
      gender: "male",
      blood_group: "O+",
      nationality: "Pakistani",
      father_name: "",
      father_contact_number: "",
      father_occupation: "",
      mother_name: "",
      mother_contact_number: "",
      guardian_name: "",
      guardian_relation: "",
      emergency_contact_number: "",
      admission_date: new Date().toISOString().split("T")[0],
      academic_session: "2024-2025",
      class_id: defaultClass?.id || "",
      section_id: defaultSection?.id || "",
      previous_school: "",
      previous_class: "",
      previous_academic_record: "",
      student_status: "active",
      monthly_fee: 0,
      country: "Pakistan",
      city: "Karachi",
      area: "Bin Qasim Town",
      complete_address: "",
      medical_notes: "",
      allergies: "",
      birth_certificate_or_bform: "",
      remarks: "",
    });
    setEditingStudent(null);
    setActiveTab(1);
  };

  const openCreateModal = () => {
    resetForm();
    classesService.getClasses({ limit: 100 }).then((res) => {
      if (res?.items) setClassesList(res.items);
    }).catch(() => {});
    setIsModalOpen(true);
  };

  const openEditModal = (student: StudentItem) => {
    setEditingStudent(student);
    classesService.getClasses({ limit: 100 }).then((res) => {
      if (res?.items) setClassesList(res.items);
    }).catch(() => {});
    setFormData({
      student_id: student.student_id || "",
      admission_number: student.admission_number || "",
      first_name: student.first_name || "",
      last_name: student.last_name || "",
      date_of_birth: student.date_of_birth ? student.date_of_birth.substring(0, 10) : "",
      gender: student.gender || "male",
      blood_group: student.blood_group || "O+",
      nationality: student.nationality || "Pakistani",
      father_name: student.father_name || "",
      father_contact_number: student.father_contact_number || "",
      father_occupation: student.father_occupation || "",
      mother_name: student.mother_name || "",
      mother_contact_number: student.mother_contact_number || "",
      guardian_name: student.guardian_name || "",
      guardian_relation: student.guardian_relation || "",
      emergency_contact_number: student.emergency_contact_number || "",
      admission_date: student.admission_date ? student.admission_date.substring(0, 10) : "",
      academic_session: student.academic_session || "2024-2025",
      class_id: student.class_id || student.class?.id || "",
      section_id: student.section_id || student.section?.id || "",
      previous_school: student.previous_school || "",
      previous_class: student.previous_class || "",
      previous_academic_record: student.previous_academic_record || "",
      student_status: student.student_status || "active",
      monthly_fee: student.monthly_fee ?? 0,
      country: student.country || "Pakistan",
      city: student.city || "Karachi",
      area: student.area || "",
      complete_address: student.complete_address || "",
      medical_notes: student.medical_notes || "",
      allergies: student.allergies || "",
      birth_certificate_or_bform: student.birth_certificate_or_bform || "",
      remarks: student.remarks || "",
    });
    setActiveTab(1);
    setIsModalOpen(true);
  };

  const showFeedback = (type: "success" | "error", message: string) => {
    setFeedback({ type, message });
    if (type === "success") {
      toast.success(message);
    } else {
      toast.error(message);
    }
  };

  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.first_name.trim() || !formData.last_name.trim()) {
      showFeedback("error", isUrdu ? "طالب علم کا نام درج کریں" : "First and last name are required");
      setActiveTab(1);
      return;
    }

    if (!formData.date_of_birth) {
      showFeedback("error", isUrdu ? "تاریخ پیدائش درج کریں" : "Date of birth is required");
      setActiveTab(1);
      return;
    }

    if (!formData.father_name.trim() || !formData.father_contact_number.trim()) {
      showFeedback("error", isUrdu ? "والد کا نام اور رابطہ نمبر درج کریں" : "Father name and contact number are required");
      setActiveTab(2);
      return;
    }

    if (!formData.emergency_contact_number.trim()) {
      formData.emergency_contact_number = formData.father_contact_number;
    }

    if (!formData.class_id || !formData.section_id) {
      showFeedback("error", isUrdu ? "کلاس اور سیکشن منتخب کریں" : "Class and Section are required");
      setActiveTab(3);
      return;
    }

    setSaving(true);
    try {
      const payload = { ...formData };
      if (!payload.student_id?.trim()) delete payload.student_id;
      if (!payload.admission_number?.trim()) delete payload.admission_number;

      if (editingStudent) {
        await studentsService.updateStudent(editingStudent.id, payload);
        showFeedback(
          "success",
          isUrdu ? "طالب علم کی معلومات کامیابی سے محفوظ ہوگئیں!" : "Student profile updated successfully!"
        );
      } else {
        await studentsService.createStudent(payload);
        showFeedback(
          "success",
          isUrdu ? "طالب علم کا داخلہ کامیابی سے مکمل ہو گیا!" : "Student admitted successfully!"
        );
      }

      setIsModalOpen(false);
      resetForm();
      loadData(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to save student";
      showFeedback("error", msg);
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteConfirmation) return;
    setSaving(true);
    try {
      const isAlreadyInactive = deleteConfirmation.status === "inactive";
      await studentsService.deleteStudent(deleteConfirmation.id, isAlreadyInactive);

      setFeedback({
        type: "success",
        message: isAlreadyInactive
          ? isUrdu
            ? "طالب علم کا ریکارڈ مستقل طور پر حذف کر دیا گیا۔"
            : "Student permanently deleted."
          : isUrdu
          ? "طالب علم کو غیر فعال کر دیا گیا۔"
          : "Student status set to Inactive (soft deleted).",
      });

      setDeleteConfirmation(null);
      loadData(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to delete student";
      setFeedback({ type: "error", message: msg });
    } finally {
      setSaving(false);
    }
  };

  const handleReactivate = async (id: string) => {
    try {
      await studentsService.toggleStudentStatus(id, "active");
      setFeedback({
        type: "success",
        message: isUrdu ? "طالب علم کو دوبارہ فعال کر دیا گیا!" : "Student reactivated successfully!",
      });
      loadData(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to reactivate";
      setFeedback({ type: "error", message: msg });
    }
  };

  // Dropdown options
  const statusFilterOptions = [
    { value: "all", label: isUrdu ? "تمام حیثیتیں" : "All Status" },
    ...STATUS_OPTIONS.map((s) => ({
      value: s.value,
      label: isUrdu ? s.labelUr : s.labelEn,
    })),
  ];

  const classFilterOptions = [
    { value: "all", label: isUrdu ? "تمام کلاسز" : "All Classes" },
    ...classesList.map((c) => ({
      value: c.id,
      label: c.name,
    })),
  ];

  const genderFilterOptions = [
    { value: "all", label: isUrdu ? "تمام جنس" : "All Genders" },
    { value: "male", label: isUrdu ? "لڑکے (Boys)" : "Boys" },
    { value: "female", label: isUrdu ? "لڑکیاں (Girls)" : "Girls" },
  ];

  const formGenderOptions = GENDER_OPTIONS.map((g) => ({
    value: g.value,
    label: isUrdu ? g.labelUr : g.labelEn,
  }));

  const formBloodGroupOptions = BLOOD_GROUPS.map((b) => ({
    value: b,
    label: b,
  }));

  const formClassOptions = classesList.map((c) => ({
    value: c.id,
    label: c.name,
  }));

  const selectedClassObj = classesList.find((c) => c.id === formData.class_id);
  const formSectionOptions =
    selectedClassObj?.sections?.map((s) => ({
      value: s.id,
      label: `${s.name} ${s.room_number ? `(Room ${s.room_number})` : ""}`,
    })) || [];

  const formStatusOptions = STATUS_OPTIONS.map((s) => ({
    value: s.value,
    label: isUrdu ? s.labelUr : s.labelEn,
  }));

  return (
    <div className="space-y-6 pb-12">
      {/* Feedback Toast Banner */}
      <AnimatePresence>
        {feedback && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className={`flex items-center gap-3 rounded-2xl px-5 py-3.5 text-sm font-medium shadow-md ${
              feedback.type === "success"
                ? "border border-[#b7f0cf] bg-[#f0f9f4] text-[#0c3a2b]"
                : "border border-red-200 bg-red-50 text-red-900"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#1f7a45]" />
            ) : (
              <AlertCircle className="h-5 w-5 shrink-0 text-red-600" />
            )}
            <span className="flex-1">{feedback.message}</span>
            <button
              onClick={() => setFeedback(null)}
              className="text-stone-400 hover:text-stone-600"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Header & Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-[#10261c] sm:text-3xl">
            {t("dashboard.students.title")}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0c3a2b] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#15533e] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>{t("dashboard.students.createStudent")}</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#d5e5db] bg-white p-5 shadow-sm transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6b8c7a]">
              {t("dashboard.students.totalStudents")}
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eaf4ee] text-[#1f7a45]">
              <GraduationCap className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-black text-[#10261c]">
            {stats ? stats.totalStudents : totalCount}
          </div>
        </div>

        <div className="rounded-2xl border border-[#d5e5db] bg-white p-5 shadow-sm transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6b8c7a]">
              {t("dashboard.students.activeStudents")}
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e6f7ec] text-[#1f7a45]">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-black text-[#1f7a45]">
            {stats ? stats.activeStudents : students.filter((s) => s.student_status === "active").length}
          </div>
        </div>

        <div className="rounded-2xl border border-[#d5e5db] bg-white p-5 shadow-sm transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6b8c7a]">
              {t("dashboard.students.boysCount")}
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e0f2fe] text-[#0284c7]">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-black text-[#0284c7]">
            {stats ? stats.genderBreakdown.male : students.filter((s) => s.gender === "male").length}
          </div>
        </div>

        <div className="rounded-2xl border border-[#d5e5db] bg-white p-5 shadow-sm transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6b8c7a]">
              {t("dashboard.students.girlsCount")}
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-pink-50 text-pink-600">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-black text-pink-600">
            {stats ? stats.genderBreakdown.female : students.filter((s) => s.gender === "female").length}
          </div>
        </div>
      </div>

      {/* Search & Modern Dropdown Filters */}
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
            placeholder={t("dashboard.students.searchPlaceholder")}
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
          {/* Modern Status Filter */}
          <div className="min-w-[150px]">
            <ModernSelect
              value={statusFilter}
              onChange={(val) => {
                setStatusFilter(val);
                setPage(1);
              }}
              options={statusFilterOptions}
              size="sm"
            />
          </div>

          {/* Modern Class Filter */}
          <div className="min-w-[160px]">
            <ModernSelect
              value={classFilter}
              onChange={(val) => {
                setClassFilter(val);
                setPage(1);
              }}
              options={classFilterOptions}
              size="sm"
            />
          </div>

          {/* Modern Gender Filter */}
          <div className="min-w-[140px]">
            <ModernSelect
              value={genderFilter}
              onChange={(val) => {
                setGenderFilter(val);
                setPage(1);
              }}
              options={genderFilterOptions}
              size="sm"
            />
          </div>
        </div>
      </div>

      {/* Students Table */}
      <div className="overflow-hidden rounded-2xl border border-[#d5e5db] bg-white shadow-sm">
        {loading ? (
          <div className="flex min-h-[300px] items-center justify-center">
            <div className="flex items-center gap-3 text-sm font-medium text-[#527863]">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#0c3a2b] border-t-transparent" />
              <span>{isUrdu ? "طلباء کی معلومات لوڈ ہو رہی ہیں..." : "Loading student records..."}</span>
            </div>
          </div>
        ) : error ? (
          <div className="flex min-h-[250px] flex-col items-center justify-center p-6 text-center">
            <AlertCircle className="h-10 w-10 text-red-500" />
            <p className="mt-3 text-sm font-semibold text-red-900">{error}</p>
            <button
              onClick={() => loadData()}
              className="mt-4 rounded-xl bg-[#0c3a2b] px-4 py-2 text-xs font-semibold text-white hover:bg-[#15533e]"
            >
              {t("dashboard.students.refresh")}
            </button>
          </div>
        ) : students.length === 0 ? (
          <div className="flex min-h-[260px] flex-col items-center justify-center p-8 text-center">
            <GraduationCap className="h-12 w-12 text-[#9bb8a8]" />
            <p className="mt-3 text-base font-bold text-[#10261c]">
              {t("dashboard.students.noStudents")}
            </p>
            <p className="mt-1 text-xs text-[#6b8c7a]">
              {isUrdu
                ? "کوئی طالب علم موجود نہیں ہے، اوپر دیے گئے بٹن سے نیا داخلہ کریں۔"
                : "No student records found. Click 'Admit Student' above to enroll a student."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-sm">
              <thead className="border-b border-[#e2ede6] bg-[#f8faf8] text-[12px] font-bold uppercase tracking-wider text-[#527863]">
                <tr>
                  <th className="px-5 py-3.5 text-start">{isUrdu ? "طالب علم کا نام و رول نمبر" : "Student & Roll No"}</th>
                  <th className="px-4 py-3.5 text-start">{isUrdu ? "کلاس و سیکشن" : "Class & Section"}</th>
                  <th className="px-4 py-3.5 text-start">{isUrdu ? "والد کا نام و رابطہ" : "Father & Contact"}</th>
                  <th className="px-4 py-3.5 text-start">{isUrdu ? "داخلہ نمبر" : "Admission No"}</th>
                  <th className="px-4 py-3.5 text-start">{isUrdu ? "حیثیت" : "Status"}</th>
                  <th className="px-5 py-3.5 text-end">{isUrdu ? "اقدامات" : "Actions"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf4ef]">
                {students.map((student) => {
                  const firstWord = student.first_name || "S";
                  const isInactive = student.student_status !== "active";

                  return (
                    <tr
                      key={student.id}
                      className={`transition hover:bg-[#f6faf7] ${isInactive ? "opacity-60 bg-stone-50/50" : ""}`}
                    >
                      {/* Name & Roll No (student_id) */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-black uppercase text-white shadow-sm ring-2 ${
                              student.gender === "female"
                                ? "bg-pink-700 ring-pink-700/15"
                                : "bg-[#0c3a2b] ring-[#0c3a2b]/15"
                            }`}
                          >
                            {firstWord.slice(0, 2)}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-bold text-[#10261c]">
                              {student.full_name}
                            </p>
                            <span className="inline-block rounded-md bg-[#ebf4ee] px-2 py-0.5 text-[11px] font-mono font-semibold text-[#1f7a45]">
                              {student.student_id}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Class & Section */}
                      <td className="px-4 py-4">
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#cbe4d4] bg-[#f0f7f2] px-2.5 py-1 text-xs font-bold text-[#0c3a2b]">
                          <BookOpen className="h-3.5 w-3.5 text-[#1f7a45]" />
                          {student.class?.name || "Class"} {student.section?.name ? `(${student.section.name})` : ""}
                        </span>
                      </td>

                      {/* Father & Contact */}
                      <td className="px-4 py-4">
                        <div className="flex flex-col gap-0.5 text-xs">
                          <span className="font-semibold text-[#10261c]">
                            {student.father_name}
                          </span>
                          <span className="text-[#527863] flex items-center gap-1">
                            <Phone className="h-3 w-3 text-[#1f7a45]" />
                            {student.father_contact_number}
                          </span>
                        </div>
                      </td>

                      {/* Admission Number */}
                      <td className="px-4 py-4">
                        <div className="text-xs">
                          <span className="font-mono font-bold text-[#10261c] block">
                            {student.admission_number}
                          </span>
                          <span className="text-[11px] text-[#799b88]">
                            {student.admission_date?.substring(0, 10)}
                          </span>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                            student.student_status === "active"
                              ? "bg-[#e8f6ed] text-[#1f7a45]"
                              : "bg-red-100 text-red-700 border border-red-200"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              student.student_status === "active"
                                ? "bg-[#1f7a45]"
                                : "bg-red-500"
                            }`}
                          />
                          {student.student_status === "active"
                            ? isUrdu
                              ? "فعال"
                              : "Active"
                            : isUrdu
                            ? "برطرف"
                            : "Terminated"}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 text-end">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setViewingStudent(student)}
                            className="rounded-lg p-2 text-[#527863] transition hover:bg-[#eaf4ee] hover:text-[#0c3a2b] cursor-pointer"
                            title={t("dashboard.students.viewStudent")}
                          >
                            <Eye className="h-4 w-4" />
                          </button>

                          <button
                            onClick={() => !isInactive && openEditModal(student)}
                            disabled={isInactive}
                            className={`rounded-lg p-2 transition ${
                              isInactive
                                ? "text-stone-300 dark:text-stone-600 cursor-not-allowed opacity-40 hover:bg-transparent"
                                : "text-[#527863] hover:bg-[#eaf4ee] hover:text-[#0c3a2b] cursor-pointer"
                            }`}
                            title={
                              isInactive
                                ? isUrdu
                                  ? "برطرف طالب علم کو ایڈٹ نہیں کیا جا سکتا"
                                  : "Cannot edit terminated student"
                                : t("dashboard.students.editStudent")
                            }
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>

                          {isInactive ? (
                            <button
                              onClick={() => handleReactivate(student.id)}
                              className="rounded-lg p-2 text-[#1f7a45] transition hover:bg-[#eaf4ee] cursor-pointer"
                              title={isUrdu ? "دوبارہ فعال کریں" : "Reactivate"}
                            >
                              <RotateCcw className="h-4 w-4" />
                            </button>
                          ) : (
                            <button
                              onClick={() =>
                                setDeleteConfirmation({
                                  id: student.id,
                                  name: student.full_name,
                                  status: student.student_status,
                                })
                              }
                              className="rounded-lg p-2 text-[#7f9f8e] transition hover:bg-red-50 hover:text-red-600 cursor-pointer"
                              title={isUrdu ? "حذف یا غیر فعال کریں" : "Deactivate / Delete"}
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

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-[#e2ede6] px-5 py-3.5 text-xs text-[#527863]">
            <span>
              {isUrdu ? "صفحہ" : "Page"} {page} {isUrdu ? "از" : "of"} {totalPages} ({totalCount} {isUrdu ? "طلباء" : "total"})
            </span>
            <div className="flex items-center gap-1.5">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-lg border border-[#d5e5db] p-1.5 hover:bg-[#f3f7f4] disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="rounded-lg border border-[#d5e5db] p-1.5 hover:bg-[#f3f7f4] disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ADMIT / EDIT STUDENT MODAL (5 Segmented Tabs + ModernSelect) */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative flex h-[90vh] max-h-[820px] w-full max-w-4xl flex-col rounded-3xl bg-white shadow-2xl overflow-hidden"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-[#e2ede6] bg-[#f8faf8] px-6 py-4">
                <div>
                  <h3 className="text-lg font-black text-[#10261c]">
                    {editingStudent
                      ? t("dashboard.students.editStudent")
                      : t("dashboard.students.createStudent")}
                  </h3>
                  <p className="text-xs text-[#527863]">
                    {isUrdu
                      ? "طلباء کے داخلے کے 5 سیکشنز مکمل کریں"
                      : "Fill in the student admission information"}
                  </p>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg p-2 text-stone-400 hover:bg-stone-100 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Segmented Tab Navigator */}
              <div className="flex border-b border-[#e2ede6] bg-white px-6 overflow-x-auto">
                {[
                  { num: 1, label: t("dashboard.students.tabPersonal") },
                  { num: 2, label: t("dashboard.students.tabParent") },
                  { num: 3, label: t("dashboard.students.tabAcademic") },
                  { num: 4, label: t("dashboard.students.tabAddress") },
                  { num: 5, label: t("dashboard.students.tabAdditional") },
                ].map((tab) => (
                  <button
                    key={tab.num}
                    type="button"
                    onClick={() => setActiveTab(tab.num)}
                    className={`shrink-0 border-b-2 px-4 py-3 text-xs font-bold transition cursor-pointer ${
                      activeTab === tab.num
                        ? "border-[#0c3a2b] text-[#0c3a2b]"
                        : "border-transparent text-[#6b8c7a] hover:text-[#10261c]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Form Body */}
              <form onSubmit={handleSaveStudent} className="flex flex-1 flex-col overflow-hidden">
                <div className="flex-1 overflow-y-auto p-6 space-y-5">
                  {/* TAB 1: Personal Information */}
                  {activeTab === 1 && (
                    <motion.div
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="space-y-4"
                    >
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                            {t("dashboard.students.firstName")} <span className="text-red-500 font-bold ml-0.5">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            value={formData.first_name}
                            onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                            placeholder="e.g. Muhammad"
                            className="w-full rounded-xl border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                            {t("dashboard.students.lastName")} <span className="text-red-500 font-bold ml-0.5">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            value={formData.last_name}
                            onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                            placeholder="e.g. Ahmed"
                            className="w-full rounded-xl border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                            {t("dashboard.students.dateOfBirth")} <span className="text-red-500 font-bold ml-0.5">*</span>
                          </label>
                          <input
                            type="date"
                            required
                            value={formData.date_of_birth}
                            onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                            className="w-full rounded-xl border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                          />
                        </div>

                        {/* Modern Gender Select */}
                        <div>
                          <ModernSelect
                            label={t("dashboard.students.gender")}
                            required
                            value={formData.gender}
                            onChange={(val) => setFormData({ ...formData, gender: val as StudentGender })}
                            options={formGenderOptions}
                          />
                        </div>

                        {/* Modern Blood Group Select */}
                        <div>
                          <ModernSelect
                            label={t("dashboard.students.bloodGroup")}
                            value={formData.blood_group || "O+"}
                            onChange={(val) => setFormData({ ...formData, blood_group: val })}
                            options={formBloodGroupOptions}
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                            {t("dashboard.students.nationality")}
                          </label>
                          <input
                            type="text"
                            value={formData.nationality || "Pakistani"}
                            onChange={(e) => setFormData({ ...formData, nationality: e.target.value })}
                            className="w-full rounded-xl border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* TAB 2: Parent / Guardian Information */}
                  {activeTab === 2 && (
                    <motion.div
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="space-y-4"
                    >
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                            {t("dashboard.students.fatherName")} <span className="text-red-500 font-bold ml-0.5">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            value={formData.father_name}
                            onChange={(e) => setFormData({ ...formData, father_name: e.target.value })}
                            placeholder="Father Full Name"
                            className="w-full rounded-xl border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                            {t("dashboard.students.fatherContact")} <span className="text-red-500 font-bold ml-0.5">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            value={formData.father_contact_number}
                            onChange={(e) => setFormData({ ...formData, father_contact_number: e.target.value })}
                            placeholder="03001234567"
                            className="w-full rounded-xl border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                            {t("dashboard.students.fatherOccupation")}
                          </label>
                          <input
                            type="text"
                            value={formData.father_occupation || ""}
                            onChange={(e) => setFormData({ ...formData, father_occupation: e.target.value })}
                            placeholder="e.g. Business, Engineer, Teacher"
                            className="w-full rounded-xl border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                            {t("dashboard.students.emergencyContact")} <span className="text-red-500 font-bold ml-0.5">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            value={formData.emergency_contact_number}
                            onChange={(e) => setFormData({ ...formData, emergency_contact_number: e.target.value })}
                            placeholder="03009876543"
                            className="w-full rounded-xl border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                            {t("dashboard.students.motherName")}
                          </label>
                          <input
                            type="text"
                            value={formData.mother_name || ""}
                            onChange={(e) => setFormData({ ...formData, mother_name: e.target.value })}
                            placeholder="Mother Full Name"
                            className="w-full rounded-xl border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                            {t("dashboard.students.motherContact")}
                          </label>
                          <input
                            type="text"
                            value={formData.mother_contact_number || ""}
                            onChange={(e) => setFormData({ ...formData, mother_contact_number: e.target.value })}
                            placeholder="03001122334"
                            className="w-full rounded-xl border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                            {t("dashboard.students.guardianName")}
                          </label>
                          <input
                            type="text"
                            value={formData.guardian_name || ""}
                            onChange={(e) => setFormData({ ...formData, guardian_name: e.target.value })}
                            placeholder="Guardian Name (if not father)"
                            className="w-full rounded-xl border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                            {t("dashboard.students.guardianRelation")}
                          </label>
                          <input
                            type="text"
                            value={formData.guardian_relation || ""}
                            onChange={(e) => setFormData({ ...formData, guardian_relation: e.target.value })}
                            placeholder="e.g. Uncle, Brother, Grandfather"
                            className="w-full rounded-xl border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* TAB 3: Academic Information */}
                  {activeTab === 3 && (
                    <motion.div
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="space-y-4"
                    >
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {/* Modern Class Select */}
                        <div>
                          <ModernSelect
                            label={t("dashboard.students.class")}
                            required
                            placeholder={isUrdu ? "کلاس منتخب کریں" : "Select Class..."}
                            value={formData.class_id}
                            onChange={(val) => {
                              const found = classesList.find((c) => c.id === val);
                              setFormData({
                                ...formData,
                                class_id: val,
                                section_id: found?.sections?.[0]?.id || "",
                              });
                            }}
                            options={formClassOptions}
                          />
                        </div>

                        {/* Modern Section Select */}
                        <div>
                          <ModernSelect
                            label={t("dashboard.students.section")}
                            required
                            placeholder={isUrdu ? "سیکشن منتخب کریں" : "Select Section..."}
                            value={formData.section_id}
                            onChange={(val) => setFormData({ ...formData, section_id: val })}
                            options={formSectionOptions}
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                            {t("dashboard.students.academicSession")} <span className="text-red-500 font-bold ml-0.5">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            value={formData.academic_session}
                            onChange={(e) => setFormData({ ...formData, academic_session: e.target.value })}
                            placeholder="e.g. 2024-2025"
                            className="w-full rounded-xl border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                            {t("dashboard.students.admissionDate")}
                          </label>
                          <input
                            type="date"
                            value={formData.admission_date}
                            onChange={(e) => setFormData({ ...formData, admission_date: e.target.value })}
                            className="w-full rounded-xl border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                          />
                        </div>

                        {/* Modern Status Select */}
                        <div>
                          <ModernSelect
                            label={t("dashboard.students.status")}
                            value={formData.student_status || "active"}
                            onChange={(val) => setFormData({ ...formData, student_status: val as StudentStatus })}
                            options={formStatusOptions}
                          />
                        </div>

                        {/* Monthly Fee (Mandatory) */}
                        <div>
                          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                            {isUrdu ? "ماہانہ فیس (روپے)" : "Monthly Tuition Fee (Rs.)"} <span className="text-red-500 font-bold ml-0.5">*</span>
                          </label>
                          <input
                            type="number"
                            min="0"
                            required
                            value={formData.monthly_fee ?? 0}
                            onChange={(e) => setFormData({ ...formData, monthly_fee: Number(e.target.value) || 0 })}
                            placeholder="e.g. 3500"
                            className="w-full rounded-xl border border-[#d5e5db] px-3.5 py-2.5 text-sm font-bold text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                            {t("dashboard.students.previousSchool")}
                          </label>
                          <input
                            type="text"
                            value={formData.previous_school || ""}
                            onChange={(e) => setFormData({ ...formData, previous_school: e.target.value })}
                            placeholder="Previous Institute Name"
                            className="w-full rounded-xl border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                          {t("dashboard.students.previousRecord")}
                        </label>
                        <textarea
                          rows={2}
                          value={formData.previous_academic_record || ""}
                          onChange={(e) => setFormData({ ...formData, previous_academic_record: e.target.value })}
                          placeholder="Grade, percentage, or previous academic background"
                          className="w-full rounded-xl border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                        />
                      </div>
                    </motion.div>
                  )}

                  {/* TAB 4: Address Information */}
                  {activeTab === 4 && (
                    <motion.div
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="space-y-4"
                    >
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div>
                          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                            {t("dashboard.students.country")}
                          </label>
                          <input
                            type="text"
                            value={formData.country || "Pakistan"}
                            onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                            className="w-full rounded-xl border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b]"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                            {t("dashboard.students.city")}
                          </label>
                          <input
                            type="text"
                            value={formData.city || "Karachi"}
                            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                            className="w-full rounded-xl border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b]"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                            {t("dashboard.students.area")}
                          </label>
                          <input
                            type="text"
                            value={formData.area || ""}
                            onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                            placeholder="e.g. Steel Town, Bin Qasim"
                            className="w-full rounded-xl border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                          {t("dashboard.students.completeAddress")}
                        </label>
                        <textarea
                          rows={3}
                          value={formData.complete_address || ""}
                          onChange={(e) => setFormData({ ...formData, complete_address: e.target.value })}
                          placeholder="Complete residential address"
                          className="w-full rounded-xl border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b]"
                        />
                      </div>
                    </motion.div>
                  )}

                  {/* TAB 5: Additional Information */}
                  {activeTab === 5 && (
                    <motion.div
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="space-y-4"
                    >
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                            {t("dashboard.students.bFormNumber")}
                          </label>
                          <input
                            type="text"
                            value={formData.birth_certificate_or_bform || ""}
                            onChange={(e) =>
                              setFormData({ ...formData, birth_certificate_or_bform: e.target.value })
                            }
                            placeholder="42201-XXXXXXXX-X"
                            className="w-full rounded-xl border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b]"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                            {t("dashboard.students.allergies")}
                          </label>
                          <input
                            type="text"
                            value={formData.allergies || ""}
                            onChange={(e) => setFormData({ ...formData, allergies: e.target.value })}
                            placeholder="Dust, Peanuts, Medicine allergies"
                            className="w-full rounded-xl border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                          {t("dashboard.students.medicalNotes")}
                        </label>
                        <textarea
                          rows={2}
                          value={formData.medical_notes || ""}
                          onChange={(e) => setFormData({ ...formData, medical_notes: e.target.value })}
                          placeholder="Any special medical care notes or health instructions"
                          className="w-full rounded-xl border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b]"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                          {t("dashboard.students.remarks")}
                        </label>
                        <textarea
                          rows={2}
                          value={formData.remarks || ""}
                          onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                          placeholder="Administrative notes, admission concession, or general comments"
                          className="w-full rounded-xl border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b]"
                        />
                      </div>
                    </motion.div>
                  )}
                </div>

                {/* Modal Footer Controls */}
                <div className="flex items-center justify-between border-t border-[#e2ede6] bg-[#f8faf8] px-6 py-4">
                  <div className="flex items-center gap-2">
                    {activeTab > 1 && (
                      <button
                        type="button"
                        onClick={() => setActiveTab((prev) => prev - 1)}
                        className="rounded-lg border border-[#d5e5db] bg-white px-4 py-2.5 text-xs font-bold text-[#10261c] transition hover:bg-[#f0f4f1] cursor-pointer"
                      >
                        {isUrdu ? "← پچھلا" : "← Previous"}
                      </button>
                    )}
                    {activeTab < 5 && (
                      <button
                        type="button"
                        onClick={() => setActiveTab((prev) => prev + 1)}
                        className="rounded-lg border border-[#c2ded0] bg-[#e7f5ec] px-4 py-2.5 text-xs font-bold text-[#0c3a2b] transition hover:bg-[#d8eedf] cursor-pointer"
                      >
                        {isUrdu ? "اگلا →" : "Next →"}
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setIsModalOpen(false)}
                      className="rounded-lg border border-[#d5e5db] bg-white px-4 py-2.5 text-xs font-bold text-[#10261c] hover:bg-stone-50 cursor-pointer"
                    >
                      {t("dashboard.students.cancel")}
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#0c3a2b] px-6 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#15533e] disabled:opacity-60 cursor-pointer"
                    >
                      {saving && <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />}
                      <span>
                        {editingStudent
                          ? t("dashboard.students.saveChanges")
                          : t("dashboard.students.saveStudent")}
                      </span>
                    </button>
                  </div>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* VIEW STUDENT DETAILS MODAL (Matching Teacher Executive Design) */}
      <AnimatePresence>
        {viewingStudent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setViewingStudent(null)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative max-h-[90vh] w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl z-10 flex flex-col"
            >
              {/* Profile Hero Header */}
              <div className="relative bg-gradient-to-r from-[#0c3a2b] via-[#124d3a] to-[#1b6b52] p-6 text-white shrink-0">
                <button
                  type="button"
                  onClick={() => setViewingStudent(null)}
                  className="absolute end-4 top-4 rounded-xl bg-white/10 p-2 text-white/80 backdrop-blur-md transition hover:bg-white/20 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>

                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-xl font-black text-white tracking-tight">
                        {viewingStudent.full_name}
                      </h3>
                      <span className="rounded-full bg-white/15 border border-white/20 px-2.5 py-0.5 text-xs font-mono font-semibold text-[#bbf7d0]">
                        {viewingStudent.student_id}
                      </span>
                      {viewingStudent.admission_number && (
                        <span className="rounded-full bg-white/10 border border-white/15 px-2.5 py-0.5 text-xs font-mono font-medium text-emerald-100">
                          Adm: {viewingStudent.admission_number}
                        </span>
                      )}
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          viewingStudent.student_status === "active"
                            ? "bg-emerald-400/20 text-emerald-200 border border-emerald-400/30"
                            : "bg-rose-400/20 text-rose-200 border border-rose-400/30"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            viewingStudent.student_status === "active"
                              ? "bg-emerald-400"
                              : "bg-rose-400"
                          }`}
                        />
                        {viewingStudent.student_status === "active"
                          ? isUrdu ? "فعال" : "Active"
                          : isUrdu ? "برطرف" : "Terminated"}
                      </span>
                    </div>

                    <p className="mt-1 text-xs text-emerald-100/90 font-medium">
                      {viewingStudent.class?.name || "Class"} {viewingStudent.section?.name ? `(${viewingStudent.section.name})` : ""} • Session {viewingStudent.academic_session}
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-emerald-100/80">
                      <span className="inline-flex items-center gap-1.5 font-mono">
                        <Phone className="h-3.5 w-3.5 text-emerald-300" />
                        {viewingStudent.father_contact_number}
                      </span>
                      {viewingStudent.emergency_contact_number && (
                        <span className="inline-flex items-center gap-1.5 font-mono">
                          <span className="text-emerald-300 font-semibold">{isUrdu ? "ہنگامی:" : "Emergency:"}</span>
                          {viewingStudent.emergency_contact_number}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Profile Details Body */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs text-[#10261c]">
                {/* Section 1: Academic & Admission Details */}
                <div>
                  <div className="flex items-center gap-2 pb-2 mb-3 border-b border-[#edf4ef]">
                    <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#eaf4ee] text-[#1f7a45]">
                      <GraduationCap className="h-3.5 w-3.5" />
                    </div>
                    <h4 className="font-bold uppercase tracking-wider text-[#0c3a2b]">
                      {isUrdu ? "تعلیمی اور داخلہ تفصیلات" : "Academic & Admission Info"}
                    </h4>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-3.5 gap-x-4">
                    <div>
                      <span className="text-[#6b8c7a] block mb-0.5">{t("dashboard.students.class")}</span>
                      <span className="font-bold text-sm text-[#0c3a2b]">
                        {viewingStudent.class?.name || "—"} {viewingStudent.section?.name ? `(${viewingStudent.section.name})` : ""}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#6b8c7a] block mb-0.5">{t("dashboard.students.academicSession")}</span>
                      <span className="font-semibold text-[#10261c]">{viewingStudent.academic_session}</span>
                    </div>
                    <div>
                      <span className="text-[#6b8c7a] block mb-0.5">{t("dashboard.students.admissionDate")}</span>
                      <span className="font-semibold text-[#10261c]">
                        {viewingStudent.admission_date?.substring(0, 10) || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#6b8c7a] block mb-0.5">{isUrdu ? "ماہانہ فیس" : "Monthly Tuition Fee"}</span>
                      <span className="font-extrabold text-[#0c3a2b]">
                        Rs. {Number(viewingStudent.monthly_fee || 0).toLocaleString()}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#6b8c7a] block mb-0.5">{t("dashboard.students.previousSchool")}</span>
                      <span className="font-semibold text-[#10261c]">{viewingStudent.previous_school || "—"}</span>
                    </div>
                    <div>
                      <span className="text-[#6b8c7a] block mb-0.5">{t("dashboard.students.previousRecord")}</span>
                      <span className="font-semibold text-[#10261c]">{viewingStudent.previous_academic_record || "—"}</span>
                    </div>
                  </div>
                </div>

                {/* Section 2: Personal & Identity Details */}
                <div>
                  <div className="flex items-center gap-2 pb-2 mb-3 border-b border-[#edf4ef]">
                    <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#eaf4ee] text-[#1f7a45]">
                      <User className="h-3.5 w-3.5" />
                    </div>
                    <h4 className="font-bold uppercase tracking-wider text-[#0c3a2b]">
                      {isUrdu ? "ذاتی اور شناختی معلومات" : "Personal & Identity Info"}
                    </h4>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-3.5 gap-x-4">
                    <div>
                      <span className="text-[#6b8c7a] block mb-0.5">{t("dashboard.students.dateOfBirth")}</span>
                      <span className="font-semibold text-[#10261c]">
                        {viewingStudent.date_of_birth ? viewingStudent.date_of_birth.substring(0, 10) : "—"}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#6b8c7a] block mb-0.5">{t("dashboard.students.gender")}</span>
                      <span className="font-semibold capitalize text-[#10261c]">
                        {viewingStudent.gender === "male"
                          ? isUrdu ? "لڑکا (مرد)" : "Male"
                          : viewingStudent.gender === "female"
                          ? isUrdu ? "لڑکی (خاتون)" : "Female"
                          : viewingStudent.gender}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#6b8c7a] block mb-0.5">{t("dashboard.students.bloodGroup")}</span>
                      <span className="font-bold text-red-700">{viewingStudent.blood_group || "—"}</span>
                    </div>
                    <div>
                      <span className="text-[#6b8c7a] block mb-0.5">{t("dashboard.students.bFormNumber")}</span>
                      <span className="font-mono font-semibold text-[#10261c]">
                        {viewingStudent.birth_certificate_or_bform || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#6b8c7a] block mb-0.5">{t("dashboard.students.nationality")}</span>
                      <span className="font-semibold text-[#10261c]">{viewingStudent.nationality || "Pakistani"}</span>
                    </div>
                    <div>
                      <span className="text-[#6b8c7a] block mb-0.5">{t("dashboard.students.allergies")}</span>
                      <span className="font-semibold text-amber-700">{viewingStudent.allergies || "None"}</span>
                    </div>
                  </div>
                </div>

                {/* Section 3: Parents & Contact Information */}
                <div>
                  <div className="flex items-center gap-2 pb-2 mb-3 border-b border-[#edf4ef]">
                    <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#eaf4ee] text-[#1f7a45]">
                      <Users className="h-3.5 w-3.5" />
                    </div>
                    <h4 className="font-bold uppercase tracking-wider text-[#0c3a2b]">
                      {isUrdu ? "والدین اور رابطہ کی تفصیلات" : "Parents & Contact Details"}
                    </h4>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-3.5 gap-x-4">
                    <div>
                      <span className="text-[#6b8c7a] block mb-0.5">{t("dashboard.students.fatherName")}</span>
                      <span className="font-bold text-[#10261c]">{viewingStudent.father_name}</span>
                    </div>
                    <div>
                      <span className="text-[#6b8c7a] block mb-0.5">{t("dashboard.students.fatherContact")}</span>
                      <span className="font-mono font-semibold text-[#1f7a45]">
                        {viewingStudent.father_contact_number}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#6b8c7a] block mb-0.5">{t("dashboard.students.fatherOccupation")}</span>
                      <span className="font-semibold text-[#10261c]">{viewingStudent.father_occupation || "—"}</span>
                    </div>
                    <div>
                      <span className="text-[#6b8c7a] block mb-0.5">{t("dashboard.students.emergencyContact")}</span>
                      <span className="font-mono font-bold text-red-600">
                        {viewingStudent.emergency_contact_number}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#6b8c7a] block mb-0.5">{t("dashboard.students.motherName")}</span>
                      <span className="font-semibold text-[#10261c]">{viewingStudent.mother_name || "—"}</span>
                    </div>
                    <div>
                      <span className="text-[#6b8c7a] block mb-0.5">{t("dashboard.students.guardianName")}</span>
                      <span className="font-semibold text-[#10261c]">
                        {viewingStudent.guardian_name
                          ? `${viewingStudent.guardian_name} (${viewingStudent.guardian_relation || "Guardian"})`
                          : "—"}
                      </span>
                    </div>
                    <div className="col-span-2 sm:col-span-3">
                      <span className="text-[#6b8c7a] block mb-0.5">{t("dashboard.students.completeAddress")}</span>
                      <span className="font-semibold text-[#10261c]">
                        {viewingStudent.complete_address ? `${viewingStudent.complete_address}, ${viewingStudent.city}` : `${viewingStudent.city}, ${viewingStudent.country}`}
                      </span>
                    </div>
                    {viewingStudent.remarks && (
                      <div className="col-span-2 sm:col-span-3 rounded-xl bg-[#f8faf8] border border-[#e2ede6] p-3">
                        <span className="text-[#6b8c7a] block font-semibold mb-0.5">{isUrdu ? "اضافی نوٹس" : "Internal Remarks"}:</span>
                        <p className="text-[#10261c] leading-relaxed">{viewingStudent.remarks}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-between border-t border-[#edf4ef] bg-[#f8faf8] px-6 py-3.5 shrink-0">
                <span className="text-xs text-[#6b8c7a]">
                  {isUrdu ? "طالب علم ریکارڈ کی تفصیلات" : "Student Record Details"}
                </span>
                <div className="flex items-center gap-2">
                  {viewingStudent.student_status === "active" && (
                    <button
                      type="button"
                      onClick={() => {
                        const s = viewingStudent;
                        setViewingStudent(null);
                        openEditModal(s);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#c2ded0] bg-[#e7f5ec] px-4 py-2 text-xs font-bold text-[#0c3a2b] hover:bg-[#d8eedf] transition cursor-pointer"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                      <span>{t("dashboard.students.editStudent")}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setViewingStudent(null)}
                    className="rounded-lg bg-[#0c3a2b] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#15533e] transition cursor-pointer shadow-xs"
                  >
                    {isUrdu ? "بند کریں" : "Close"}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* DELETE / DEACTIVATE LONG RECTANGULAR MODAL */}
      <AnimatePresence>
        {deleteConfirmation && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeleteConfirmation(null)}
              className="fixed inset-0 bg-black/50 backdrop-blur-xs"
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
                      {t("dashboard.students.deleteConfirmTitle")}
                    </h4>
                    <p className="text-xs text-[#527863] mt-0.5 line-clamp-2">
                      {deleteConfirmation.status === "inactive"
                        ? isUrdu
                          ? `کیا آپ واقعی ${deleteConfirmation.name} کا ریکارڈ ہمیشہ کے لیے حذف کرنا چاہتے ہیں؟ یہ عمل واپس نہیں ہو سکے گا۔`
                          : `Are you sure you want to permanently delete ${deleteConfirmation.name}? This action cannot be undone.`
                        : isUrdu
                        ? `کیا آپ ${deleteConfirmation.name} کو غیر فعال (Inactive) کرنا چاہتے ہیں؟`
                        : `Do you want to deactivate ${deleteConfirmation.name}? Their status will be set to Inactive.`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setDeleteConfirmation(null)}
                    className="rounded-lg border border-[#d5e5db] bg-white px-4 py-2.5 text-xs font-bold text-[#10261c] hover:bg-stone-50 transition cursor-pointer"
                  >
                    {t("dashboard.students.cancel")}
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleConfirmDelete}
                    className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-red-700 transition disabled:opacity-60 cursor-pointer"
                  >
                    {saving && <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />}
                    <span>{t("dashboard.students.deleteConfirm")}</span>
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
