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
  Briefcase,
  GraduationCap,
  Calendar,
  Phone,
  Mail,
  User,
  ShieldCheck,
  FileText,
} from "lucide-react";
import { teachersService, CreateTeacherInput } from "@/services/teachers.service";
import { ModernSelect } from "@/components/ModernSelect";
import { useTranslation } from "@/lib/i18n";
import { toast } from "sonner";
import type {
  Designation,
  EmploymentStatus,
  EmploymentType,
  Gender,
  TeacherItem,
  TeachersStats,
} from "@/lib/api";

const DESIGNATION_OPTIONS: { value: Designation; labelEn: string; labelUr: string }[] = [
  { value: "principal", labelEn: "Principal", labelUr: "پرنسپل" },
  { value: "vice_principal", labelEn: "Vice Principal", labelUr: "نائب پرنسپل" },
  { value: "senior_teacher", labelEn: "Senior Teacher", labelUr: "سینئر استاد" },
  { value: "junior_teacher", labelEn: "Junior Teacher", labelUr: "جونیئر استاد" },
  { value: "subject_teacher", labelEn: "Subject Teacher", labelUr: "مضمون کے استاد" },
  { value: "class_teacher", labelEn: "Class Teacher", labelUr: "کلاس ٹیچر" },
  { value: "assistant_teacher", labelEn: "Assistant Teacher", labelUr: "معاون استاد" },
];

const EMPLOYMENT_TYPES: { value: EmploymentType; labelEn: string; labelUr: string }[] = [
  { value: "full_time", labelEn: "Full Time", labelUr: "مکمل وقت" },
  { value: "part_time", labelEn: "Part Time", labelUr: "جزوی وقت" },
  { value: "contract", labelEn: "Contract", labelUr: "معاہدہ" },
];

const EMPLOYMENT_STATUSES: { value: EmploymentStatus; labelEn: string; labelUr: string }[] = [
  { value: "active", labelEn: "Active", labelUr: "فعال" },
  { value: "terminated", labelEn: "Terminated", labelUr: "ختم شدہ" },
];

export default function TeachersPage() {
  const { t, isUrdu } = useTranslation();

  const [teachers, setTeachers] = useState<TeacherItem[]>([]);
  const [stats, setStats] = useState<TeachersStats | null>(null);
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
  const [designationFilter, setDesignationFilter] = useState<string>("all");
  const [genderFilter, setGenderFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Modal State: Create / Edit Teacher
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<TeacherItem | null>(null);
  const [activeTab, setActiveTab] = useState<number>(1);
  const [saving, setSaving] = useState(false);

  // Form State
  const [formData, setFormData] = useState<CreateTeacherInput>({
    employee_id: "",
    full_name: "",
    father_name: "",
    gender: "male",
    date_of_birth: "",
    phone_number: "",
    email: "",
    cnic_number: "",
    address: "",
    qualification: "",
    specialization: "",
    experience_years: 0,
    previous_school: "",
    designation: "subject_teacher",
    joining_date: new Date().toISOString().split("T")[0],
    employment_type: "full_time",
    base_salary: 40000,
    employment_status: "active",
    probation_period: 3,
    confirmation_date: "",
    contract_end_date: "",
    resignation_date: "",
    leaving_reason: "",
    emergency_contact_name: "",
    emergency_contact_number: "",
    emergency_contact_relation: "",
    remarks: "",
  });

  // Modal State: View Details
  const [viewingTeacher, setViewingTeacher] = useState<TeacherItem | null>(null);

  // Modal State: Delete / Status Confirmation
  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    id: string;
    name: string;
    status: EmploymentStatus;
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
      const [teachersRes, statsRes] = await Promise.all([
        teachersService.getTeachers({
          search: search.trim() || undefined,
          status: statusFilter,
          designation: designationFilter,
          gender: genderFilter,
          page,
          limit,
        }),
        teachersService.getTeacherStats().catch(() => null),
      ]);

      setTeachers(teachersRes.items || []);
      setTotalPages(teachersRes.totalPages || 1);
      setTotalCount(teachersRes.total || 0);
      if (statsRes) setStats(statsRes);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load teachers";
      setError(msg);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, statusFilter, designationFilter, genderFilter, page]);

  const resetForm = () => {
    setFormData({
      employee_id: "",
      full_name: "",
      father_name: "",
      gender: "male",
      date_of_birth: "",
      phone_number: "",
      email: "",
      cnic_number: "",
      address: "",
      qualification: "",
      specialization: "",
      experience_years: 0,
      previous_school: "",
      designation: "subject_teacher",
      joining_date: new Date().toISOString().split("T")[0],
      employment_type: "full_time",
      base_salary: 40000,
      employment_status: "active",
      probation_period: 3,
      confirmation_date: "",
      contract_end_date: "",
      resignation_date: "",
      leaving_reason: "",
      emergency_contact_name: "",
      emergency_contact_number: "",
      emergency_contact_relation: "",
      remarks: "",
    });
    setEditingTeacher(null);
    setActiveTab(1);
  };

  const openCreateModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const openEditModal = (teacher: TeacherItem) => {
    setEditingTeacher(teacher);
    setFormData({
      employee_id: teacher.employee_id || "",
      full_name: teacher.full_name || "",
      father_name: teacher.father_name || "",
      gender: teacher.gender || "male",
      date_of_birth: teacher.date_of_birth ? teacher.date_of_birth.substring(0, 10) : "",
      phone_number: teacher.phone_number || "",
      email: teacher.email || "",
      cnic_number: teacher.cnic_number || "",
      address: teacher.address || "",
      qualification: teacher.qualification || "",
      specialization: teacher.specialization || "",
      experience_years: teacher.experience_years ? Number(teacher.experience_years) : 0,
      previous_school: teacher.previous_school || "",
      designation: teacher.designation || "subject_teacher",
      joining_date: teacher.joining_date ? teacher.joining_date.substring(0, 10) : "",
      employment_type: teacher.employment_type || "full_time",
      base_salary: teacher.base_salary !== undefined && teacher.base_salary !== null ? Number(teacher.base_salary) : 40000,
      employment_status: teacher.employment_status || "active",
      probation_period: teacher.probation_period ?? 3,
      confirmation_date: teacher.confirmation_date ? teacher.confirmation_date.substring(0, 10) : "",
      contract_end_date: teacher.contract_end_date ? teacher.contract_end_date.substring(0, 10) : "",
      resignation_date: teacher.resignation_date ? teacher.resignation_date.substring(0, 10) : "",
      leaving_reason: teacher.leaving_reason || "",
      emergency_contact_name: teacher.emergency_contact_name || "",
      emergency_contact_number: teacher.emergency_contact_number || "",
      emergency_contact_relation: teacher.emergency_contact_relation || "",
      remarks: teacher.remarks || "",
    });

    setActiveTab(1);
    setIsModalOpen(true);
  };

  const handleSaveTeacher = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.full_name.trim()) {
      const msg = isUrdu ? "استاد کا نام درج کریں" : "Full name is required";
      toast.error(msg);
      setFeedback({ type: "error", message: msg });
      setActiveTab(1);
      return;
    }

    if (!formData.phone_number.trim()) {
      const msg = isUrdu ? "فون نمبر درج کریں" : "Phone number is required";
      toast.error(msg);
      setFeedback({ type: "error", message: msg });
      setActiveTab(1);
      return;
    }

    if (!formData.qualification.trim()) {
      const msg = isUrdu ? "تعلیمی قابلیت درج کریں" : "Qualification is required";
      toast.error(msg);
      setFeedback({ type: "error", message: msg });
      setActiveTab(2);
      return;
    }

    setSaving(true);
    try {
      // Build safe payload omitting empty strings to avoid class-validator 400 errors
      const payload: Partial<CreateTeacherInput> = {
        full_name: formData.full_name.trim(),
        phone_number: formData.phone_number.trim(),
        gender: formData.gender,
        qualification: formData.qualification.trim(),
        designation: formData.designation,
        employment_type: formData.employment_type,
        joining_date: formData.joining_date,
        base_salary: formData.base_salary !== undefined && formData.base_salary !== null ? Number(formData.base_salary) : 40000,
        experience_years: Number(formData.experience_years) || 0,
        employment_status: formData.employment_status || "active",
        probation_period: Number(formData.probation_period) || 0,
      };

      if (formData.father_name?.trim()) payload.father_name = formData.father_name.trim();
      if (formData.email?.trim()) payload.email = formData.email.trim();
      if (formData.cnic_number?.trim()) payload.cnic_number = formData.cnic_number.trim();
      if (formData.date_of_birth?.trim()) payload.date_of_birth = formData.date_of_birth.trim();
      if (formData.address?.trim()) payload.address = formData.address.trim();
      if (formData.specialization?.trim()) payload.specialization = formData.specialization.trim();
      if (formData.previous_school?.trim()) payload.previous_school = formData.previous_school.trim();
      if (formData.emergency_contact_name?.trim()) payload.emergency_contact_name = formData.emergency_contact_name.trim();
      if (formData.emergency_contact_number?.trim()) payload.emergency_contact_number = formData.emergency_contact_number.trim();
      if (formData.emergency_contact_relation?.trim()) payload.emergency_contact_relation = formData.emergency_contact_relation.trim();
      if (formData.remarks?.trim()) payload.remarks = formData.remarks.trim();

      if (editingTeacher) {
        await teachersService.updateTeacher(editingTeacher.id, payload as CreateTeacherInput);
        const successMsg = isUrdu ? "استاد کی معلومات کامیابی سے محفوظ ہوگئیں!" : "Teacher updated successfully!";
        toast.success(successMsg);
        setFeedback({ type: "success", message: successMsg });
      } else {
        await teachersService.createTeacher(payload as CreateTeacherInput);
        const successMsg = isUrdu ? "نیا استاد کامیابی سے شامل کر دیا گیا!" : "Teacher created successfully!";
        toast.success(successMsg);
        setFeedback({ type: "success", message: successMsg });
      }

      setIsModalOpen(false);
      resetForm();
      loadData(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to save teacher";
      toast.error(msg);
      setFeedback({ type: "error", message: msg });
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteConfirmation) return;
    setSaving(true);
    try {
      const isAlreadyTerminated = deleteConfirmation.status === "terminated";

      await teachersService.deleteTeacher(deleteConfirmation.id, isAlreadyTerminated);

      const successMsg = isAlreadyTerminated
        ? isUrdu
          ? "استاد کا ریکارڈ مستقل طور پر حذف کر دیا گیا۔"
          : "Teacher record permanently deleted."
        : isUrdu
        ? "استاد کو غیر فعال (Terminated) کر دیا گیا۔"
        : "Teacher status set to Terminated (soft deleted).";

      toast.success(successMsg);
      setFeedback({ type: "success", message: successMsg });
      setDeleteConfirmation(null);
      loadData(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to delete teacher";
      toast.error(msg);
      setFeedback({ type: "error", message: msg });
    } finally {
      setSaving(false);
    }
  };

  const handleReactivate = async (id: string) => {
    try {
      await teachersService.toggleTeacherStatus(id, "active");
      const successMsg = isUrdu ? "استاد کو دوبارہ فعال کر دیا گیا!" : "Teacher reactivated successfully!";
      toast.success(successMsg);
      setFeedback({ type: "success", message: successMsg });
      loadData(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to reactivate";
      toast.error(msg);
      setFeedback({ type: "error", message: msg });
    }
  };

  const formatDesignation = (des: Designation) => {
    const item = DESIGNATION_OPTIONS.find((d) => d.value === des);
    return isUrdu ? item?.labelUr || des : item?.labelEn || des;
  };

  const formatEmploymentType = (type: EmploymentType) => {
    const item = EMPLOYMENT_TYPES.find((t) => t.value === type);
    return isUrdu ? item?.labelUr || type : item?.labelEn || type;
  };

  // Dropdown options mapping
  const statusFilterOptions = [
    { value: "all", label: isUrdu ? "تمام حیثیتیں" : "All Status" },
    { value: "active", label: isUrdu ? "فعال (Active)" : "Active" },
    { value: "terminated", label: isUrdu ? "ختم شدہ (Terminated)" : "Terminated" },
  ];

  const designationFilterOptions = [
    { value: "all", label: isUrdu ? "تمام عہدے" : "All Designations" },
    ...DESIGNATION_OPTIONS.map((d) => ({
      value: d.value,
      label: isUrdu ? d.labelUr : d.labelEn,
    })),
  ];

  const genderFilterOptions = [
    { value: "all", label: isUrdu ? "تمام جنس" : "All Genders" },
    { value: "male", label: isUrdu ? "مرد (Male)" : "Male" },
    { value: "female", label: isUrdu ? "خاتون (Female)" : "Female" },
  ];

  const formGenderOptions = [
    { value: "male", label: isUrdu ? "مرد" : "Male" },
    { value: "female", label: isUrdu ? "خاتون" : "Female" },
    { value: "other", label: isUrdu ? "دیگر" : "Other" },
  ];

  const formDesignationOptions = DESIGNATION_OPTIONS.map((d) => ({
    value: d.value,
    label: isUrdu ? d.labelUr : d.labelEn,
  }));

  const formEmploymentTypeOptions = EMPLOYMENT_TYPES.map((et) => ({
    value: et.value,
    label: isUrdu ? et.labelUr : et.labelEn,
  }));

  const formStatusOptions = EMPLOYMENT_STATUSES.map((st) => ({
    value: st.value,
    label: isUrdu ? st.labelUr : st.labelEn,
  }));

  const fullTimeCount = teachers.filter((t) => t.employment_type === "full_time").length;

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
            {t("dashboard.teachers.title")}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0c3a2b] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#15533e] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>{t("dashboard.teachers.createTeacher")}</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-2xl border border-[#d5e5db] bg-white p-5 shadow-sm transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6b8c7a]">
              {t("dashboard.teachers.totalTeachers")}
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eaf4ee] text-[#1f7a45]">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-black text-[#10261c]">
            {stats ? stats.totalTeachers : totalCount}
          </div>
        </div>

        <div className="rounded-2xl border border-[#d5e5db] bg-white p-5 shadow-sm transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6b8c7a]">
              {t("dashboard.teachers.activeTeachers")}
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e7f5ec] text-[#0c3a2b]">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-black text-[#0c3a2b]">
            {stats ? stats.activeTeachers : teachers.filter((t) => t.employment_status === "active").length}
          </div>
        </div>

        <div className="rounded-2xl border border-[#d5e5db] bg-white p-5 shadow-sm transition hover:shadow-md col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6b8c7a]">
              {isUrdu ? "ختم شدہ اساتذہ" : "Terminated Teachers"}
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <XCircle className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-black text-rose-600">
            {stats ? stats.inactiveTeachers : teachers.filter((t) => t.employment_status === "terminated").length}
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
            placeholder={t("dashboard.teachers.searchPlaceholder")}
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

          {/* Modern Designation Filter */}
          <div className="min-w-[170px]">
            <ModernSelect
              value={designationFilter}
              onChange={(val) => {
                setDesignationFilter(val);
                setPage(1);
              }}
              options={designationFilterOptions}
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

      {/* Teachers Table */}
      <div className="overflow-hidden rounded-2xl border border-[#d5e5db] bg-white shadow-sm">
        {loading ? (
          <div className="flex min-h-[300px] items-center justify-center">
            <div className="flex items-center gap-3 text-sm font-medium text-[#527863]">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#0c3a2b] border-t-transparent" />
              <span>{isUrdu ? "اساتذہ کی معلومات لوڈ ہو رہی ہیں..." : "Loading faculty records..."}</span>
            </div>
          </div>
        ) : error ? (
          <div className="flex min-h-[250px] flex-col items-center justify-center p-6 text-center">
            <AlertCircle className="h-10 w-10 text-red-500" />
            <p className="mt-3 text-sm font-semibold text-red-900">{error}</p>
            <button
              onClick={() => loadData()}
              className="mt-4 rounded-lg bg-[#0c3a2b] px-4 py-2 text-xs font-bold text-white hover:bg-[#15533e] cursor-pointer"
            >
              {t("dashboard.teachers.refresh")}
            </button>
          </div>
        ) : teachers.length === 0 ? (
          <div className="flex min-h-[260px] flex-col items-center justify-center p-8 text-center">
            <Users className="h-12 w-12 text-[#9bb8a8]" />
            <p className="mt-3 text-base font-bold text-[#10261c]">
              {t("dashboard.teachers.noTeachers")}
            </p>
            <p className="mt-1 text-xs text-[#6b8c7a]">
              {isUrdu
                ? "کوئی استاد موجود نہیں ہے، اوپر دیے گئے بٹن سے نیا استاد شامل کریں۔"
                : "No faculty records found. Click 'Add Teacher' above to create one."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-sm">
              <thead className="border-b border-[#e2ede6] bg-[#f8faf8] text-[12px] font-bold uppercase tracking-wider text-[#527863]">
                <tr>
                  <th className="px-5 py-3.5 text-start">{isUrdu ? "استاد کا نام" : "Faculty Member"}</th>
                  <th className="px-4 py-3.5 text-start">{isUrdu ? "عہدہ و قابلیت" : "Designation & Degree"}</th>
                  <th className="px-4 py-3.5 text-start">{isUrdu ? "رابطہ نمبر" : "Contact"}</th>
                  <th className="px-4 py-3.5 text-start">{isUrdu ? "ملازمت کی قسم" : "Type"}</th>
                  <th className="px-4 py-3.5 text-start">{isUrdu ? "بنیادی تنخواہ" : "Base Salary"}</th>
                  <th className="px-4 py-3.5 text-start">{isUrdu ? "حیثیت" : "Status"}</th>
                  <th className="px-5 py-3.5 text-end">{isUrdu ? "اقدامات" : "Actions"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf4ef]">
                {teachers.map((teacher) => {
                  const firstWord = teacher.full_name?.split(/\s+/)[0] || "T";
                  const isInactive = teacher.employment_status === "terminated";

                  return (
                    <tr
                      key={teacher.id}
                      className={`transition hover:bg-[#f6faf7] ${isInactive ? "opacity-60 bg-stone-50/50" : ""}`}
                    >
                      {/* Name & Avatar */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0c3a2b] text-xs font-black uppercase text-white shadow-sm ring-2 ring-[#0c3a2b]/15">
                            {firstWord.slice(0, 2)}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-bold text-[#10261c]">
                              {teacher.full_name}
                            </p>
                            <span className="inline-block rounded-md bg-[#ebf4ee] px-2 py-0.5 text-[11px] font-mono font-semibold text-[#1f7a45]">
                              {teacher.employee_id}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Designation & Degree */}
                      <td className="px-4 py-4">
                        <div className="min-w-0">
                          <p className="font-semibold text-[#10261c]">
                            {formatDesignation(teacher.designation)}
                          </p>
                          <p className="text-xs text-[#527863]">
                            {teacher.qualification} {teacher.specialization ? `• ${teacher.specialization}` : ""}
                          </p>
                        </div>
                      </td>

                      {/* Contact */}
                      <td className="px-4 py-4">
                        <div className="flex flex-col gap-0.5 text-xs">
                          <span className="font-medium text-[#10261c] flex items-center gap-1.5">
                            <Phone className="h-3 w-3 text-[#1f7a45]" />
                            {teacher.phone_number}
                          </span>
                          {teacher.email && (
                            <span className="text-[#6b8c7a] flex items-center gap-1.5 truncate max-w-[170px]">
                              <Mail className="h-3 w-3 text-[#6b8c7a]" />
                              {teacher.email}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Employment Type */}
                      <td className="px-4 py-4">
                        <span className="inline-block rounded-lg border border-[#d5e5db] bg-[#fbfdfb] px-2.5 py-1 text-xs font-semibold text-[#10261c]">
                          {formatEmploymentType(teacher.employment_type)}
                        </span>
                      </td>

                      {/* Base Salary */}
                      <td className="px-4 py-4">
                        <span className="inline-block font-mono font-bold text-xs text-[#0c3a2b] bg-[#e7f5ec] border border-[#bfe2ce] px-2.5 py-1 rounded-lg">
                          PKR {Number(teacher.base_salary || 0).toLocaleString()}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${
                            teacher.employment_status === "active"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                              : "bg-rose-50 text-rose-700 border border-rose-200/60"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              teacher.employment_status === "active"
                                ? "bg-emerald-500"
                                : "bg-rose-500"
                            }`}
                          />
                          {teacher.employment_status === "active"
                            ? isUrdu
                              ? "فعال"
                              : "Active"
                            : isUrdu
                            ? "ختم شدہ"
                            : "Terminated"}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 text-end">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setViewingTeacher(teacher)}
                            className="rounded-lg p-2 text-[#527863] transition hover:bg-[#eaf4ee] hover:text-[#0c3a2b] cursor-pointer"
                            title={t("dashboard.teachers.viewTeacher")}
                          >
                            <Eye className="h-4 w-4" />
                          </button>

                          <button
                            onClick={() => !isInactive && openEditModal(teacher)}
                            disabled={isInactive}
                            className={`rounded-lg p-2 transition ${
                              isInactive
                                ? "text-stone-300 dark:text-stone-600 cursor-not-allowed opacity-40 hover:bg-transparent"
                                : "text-[#527863] hover:bg-[#eaf4ee] hover:text-[#0c3a2b] cursor-pointer"
                            }`}
                            title={
                              isInactive
                                ? isUrdu
                                  ? "معطل استاد کو ایڈٹ نہیں کیا جا سکتا"
                                  : "Cannot edit terminated teacher"
                                : t("dashboard.teachers.editTeacher")
                            }
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>

                          {isInactive ? (
                            <button
                              onClick={() => handleReactivate(teacher.id)}
                              className="rounded-lg p-2 text-[#1f7a45] transition hover:bg-[#eaf4ee] cursor-pointer"
                              title={isUrdu ? "دوبارہ فعال کریں" : "Reactivate"}
                            >
                              <RotateCcw className="h-4 w-4" />
                            </button>
                          ) : (
                            <button
                              onClick={() =>
                                setDeleteConfirmation({
                                  id: teacher.id,
                                  name: teacher.full_name,
                                  status: teacher.employment_status,
                                })
                              }
                              className="rounded-lg p-2 text-[#7f9f8e] transition hover:bg-red-50 hover:text-red-600 cursor-pointer"
                              title={isUrdu ? "حذف یا معطل کریں" : "Deactivate / Delete"}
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
              {isUrdu ? "صفحہ" : "Page"} {page} {isUrdu ? "از" : "of"} {totalPages} ({totalCount} {isUrdu ? "اساتذہ" : "total"})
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

      {/* CREATE / EDIT TEACHER MODAL (4 Segmented Tabs, Modern Inputs) */}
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
              className="relative flex h-[90vh] max-h-[780px] w-full max-w-3xl flex-col rounded-3xl bg-white shadow-2xl overflow-hidden"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-[#e2ede6] bg-[#f8faf8] px-6 py-4">
                <div>
                  <h3 className="text-lg font-black text-[#10261c]">
                    {editingTeacher
                      ? t("dashboard.teachers.editTeacher")
                      : t("dashboard.teachers.createTeacher")}
                  </h3>
                  <p className="text-xs text-[#527863]">
                    {isUrdu
                      ? "فیکلٹی ممبر کی تمام معلومات درج کریں"
                      : "Fill in the faculty member's information"}
                  </p>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg p-2 text-stone-400 transition hover:bg-stone-200 hover:text-stone-700 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Segmented Tab Navigator */}
              <div className="flex border-b border-[#e2ede6] bg-white px-6 overflow-x-auto">
                {[
                  { num: 1, label: t("dashboard.teachers.tabPersonal") },
                  { num: 2, label: t("dashboard.teachers.tabProfessional") },
                  { num: 3, label: t("dashboard.teachers.tabEmployment") },
                  { num: 4, label: t("dashboard.teachers.tabAdditional") },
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

              {/* Modal Form Body */}
              <form onSubmit={handleSaveTeacher} className="flex flex-1 flex-col overflow-hidden">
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
                            {t("dashboard.teachers.fullName")} <span className="text-red-500 font-bold ml-0.5">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            value={formData.full_name}
                            onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                            placeholder="e.g. Ali Ahmed"
                            className="w-full rounded-lg border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                            {t("dashboard.teachers.fatherName")}
                          </label>
                          <input
                            type="text"
                            value={formData.father_name || ""}
                            onChange={(e) => setFormData({ ...formData, father_name: e.target.value })}
                            placeholder="e.g. Muhammad Iqbal"
                            className="w-full rounded-lg border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                          />
                        </div>

                        {/* Modern Gender Dropdown */}
                        <div>
                          <ModernSelect
                            label={t("dashboard.teachers.gender")}
                            required
                            value={formData.gender}
                            onChange={(val) => setFormData({ ...formData, gender: val as Gender })}
                            options={formGenderOptions}
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                            {t("dashboard.teachers.phoneNumber")} <span className="text-red-500 font-bold ml-0.5">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            value={formData.phone_number}
                            onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
                            placeholder="03001234567"
                            className="w-full rounded-lg border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                            {t("dashboard.teachers.email")}
                          </label>
                          <input
                            type="email"
                            value={formData.email || ""}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            placeholder="teacher@school.edu.pk"
                            className="w-full rounded-lg border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                            {t("dashboard.teachers.cnicNumber")}
                          </label>
                          <input
                            type="text"
                            value={formData.cnic_number || ""}
                            onChange={(e) => setFormData({ ...formData, cnic_number: e.target.value })}
                            placeholder="42201-1234567-1"
                            className="w-full rounded-lg border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                            {t("dashboard.teachers.dateOfBirth")}
                          </label>
                          <input
                            type="date"
                            value={formData.date_of_birth || ""}
                            onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                            className="w-full rounded-lg border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                          {t("dashboard.teachers.address")}
                        </label>
                        <textarea
                          rows={2}
                          value={formData.address || ""}
                          onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                          placeholder="House #, Street, Bin Qasim Town, Karachi"
                          className="w-full rounded-lg border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                        />
                      </div>
                    </motion.div>
                  )}

                  {/* TAB 2: Professional Information */}
                  {activeTab === 2 && (
                    <motion.div
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="space-y-4"
                    >
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                            {t("dashboard.teachers.qualification")} <span className="text-red-500 font-bold ml-0.5">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            value={formData.qualification}
                            onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                            placeholder="e.g. M.Sc Mathematics, B.Ed"
                            className="w-full rounded-lg border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                            {t("dashboard.teachers.specialization")}
                          </label>
                          <input
                            type="text"
                            value={formData.specialization || ""}
                            onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                            placeholder="e.g. Pure Mathematics, Physics"
                            className="w-full rounded-lg border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                          />
                        </div>

                        {/* Modern Designation Dropdown */}
                        <div>
                          <ModernSelect
                            label={t("dashboard.teachers.designation")}
                            required
                            value={formData.designation}
                            onChange={(val) => setFormData({ ...formData, designation: val as Designation })}
                            options={formDesignationOptions}
                          />
                        </div>

                        {/* Modern Employment Type Dropdown */}
                        <div>
                          <ModernSelect
                            label={t("dashboard.teachers.employmentType")}
                            required
                            value={formData.employment_type}
                            onChange={(val) => setFormData({ ...formData, employment_type: val as EmploymentType })}
                            options={formEmploymentTypeOptions}
                          />
                        </div>

                        {/* Monthly Base Salary */}
                        <div>
                          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                            {isUrdu ? "ماہانہ بنیادی تنخواہ (PKR)" : "Monthly Base Salary (PKR)"} <span className="text-red-500 font-bold ml-0.5">*</span>
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="500"
                            required
                            value={formData.base_salary ?? 40000}
                            onChange={(e) => setFormData({ ...formData, base_salary: parseFloat(e.target.value) || 0 })}
                            placeholder="e.g. 40000"
                            className="w-full rounded-lg border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                            {t("dashboard.teachers.joiningDate")} <span className="text-red-500 font-bold ml-0.5">*</span>
                          </label>
                          <input
                            type="date"
                            required
                            value={formData.joining_date}
                            onChange={(e) => setFormData({ ...formData, joining_date: e.target.value })}
                            className="w-full rounded-lg border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                            {t("dashboard.teachers.experienceYears")}
                          </label>
                          <input
                            type="number"
                            step="0.5"
                            min="0"
                            value={formData.experience_years || 0}
                            onChange={(e) => setFormData({ ...formData, experience_years: parseFloat(e.target.value) || 0 })}
                            className="w-full rounded-lg border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                          {t("dashboard.teachers.previousSchool")}
                        </label>
                        <input
                          type="text"
                          value={formData.previous_school || ""}
                          onChange={(e) => setFormData({ ...formData, previous_school: e.target.value })}
                          placeholder="e.g. Karachi Public School"
                          className="w-full rounded-lg border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                        />
                      </div>
                    </motion.div>
                  )}

                  {/* TAB 3: Employment Information */}
                  {activeTab === 3 && (
                    <motion.div
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="space-y-4"
                    >
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {/* Modern Status Dropdown */}
                        <div>
                          <ModernSelect
                            label={t("dashboard.teachers.status")}
                            required
                            value={formData.employment_status || "active"}
                            onChange={(val) =>
                              setFormData({ ...formData, employment_status: val as EmploymentStatus })
                            }
                            options={formStatusOptions}
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                            {t("dashboard.teachers.probationPeriod")} ({isUrdu ? "ماہ" : "Months"})
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={formData.probation_period ?? 3}
                            onChange={(e) =>
                              setFormData({ ...formData, probation_period: parseInt(e.target.value) || 0 })
                            }
                            className="w-full rounded-lg border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* TAB 4: Emergency & Remarks */}
                  {activeTab === 4 && (
                    <motion.div
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="space-y-4"
                    >
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div>
                          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                            {t("dashboard.teachers.emergencyName")}
                          </label>
                          <input
                            type="text"
                            value={formData.emergency_contact_name || ""}
                            onChange={(e) => setFormData({ ...formData, emergency_contact_name: e.target.value })}
                            placeholder="Contact Person Name"
                            className="w-full rounded-lg border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                            {t("dashboard.teachers.emergencyPhone")}
                          </label>
                          <input
                            type="text"
                            value={formData.emergency_contact_number || ""}
                            onChange={(e) => setFormData({ ...formData, emergency_contact_number: e.target.value })}
                            placeholder="03009876543"
                            className="w-full rounded-lg border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                            {t("dashboard.teachers.emergencyRelation")}
                          </label>
                          <input
                            type="text"
                            value={formData.emergency_contact_relation || ""}
                            onChange={(e) => setFormData({ ...formData, emergency_contact_relation: e.target.value })}
                            placeholder="e.g. Brother, Spouse, Father"
                            className="w-full rounded-lg border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                          {t("dashboard.teachers.remarks")}
                        </label>
                        <textarea
                          rows={3}
                          value={formData.remarks || ""}
                          onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                          placeholder="Internal admin notes, qualifications review, or observations"
                          className="w-full rounded-lg border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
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
                    {activeTab < 4 && (
                      <button
                        type="button"
                        onClick={() => setActiveTab((prev) => prev + 1)}
                        className="rounded-lg border border-[#0c3a2b] bg-[#eaf4ee] px-4 py-2.5 text-xs font-bold text-[#0c3a2b] transition hover:bg-[#d5e8dc] cursor-pointer"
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
                      {t("dashboard.teachers.cancel")}
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#0c3a2b] px-5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#15533e] disabled:opacity-60 cursor-pointer"
                    >
                      {saving && <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />}
                      <span>
                        {editingTeacher
                          ? t("dashboard.teachers.saveChanges")
                          : t("dashboard.teachers.saveTeacher")}
                      </span>
                    </button>
                  </div>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* VIEW TEACHER DETAILS MODAL - Modern Executive Faculty Profile */}
      <AnimatePresence>
        {viewingTeacher && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setViewingTeacher(null)}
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
                  onClick={() => setViewingTeacher(null)}
                  className="absolute end-4 top-4 rounded-lg bg-white/10 p-2 text-white/80 backdrop-blur-md transition hover:bg-white/20 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>

                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-xl font-black text-white tracking-tight">
                        {viewingTeacher.full_name}
                      </h3>
                      <span className="rounded-full bg-white/15 border border-white/20 px-2.5 py-0.5 text-xs font-mono font-semibold text-[#bbf7d0]">
                        {viewingTeacher.employee_id}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          viewingTeacher.employment_status === "active"
                            ? "bg-emerald-400/20 text-emerald-200 border border-emerald-400/30"
                            : "bg-rose-400/20 text-rose-200 border border-rose-400/30"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            viewingTeacher.employment_status === "active"
                              ? "bg-emerald-400"
                              : "bg-rose-400"
                          }`}
                        />
                        {viewingTeacher.employment_status === "active"
                          ? isUrdu ? "فعال" : "Active"
                          : isUrdu ? "ختم شدہ" : "Terminated"}
                      </span>
                    </div>

                    <p className="mt-1 text-xs text-emerald-100/90 font-medium">
                      {formatDesignation(viewingTeacher.designation)} • {formatEmploymentType(viewingTeacher.employment_type)}
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-emerald-100/80">
                      <span className="inline-flex items-center gap-1.5 font-mono">
                        <Phone className="h-3.5 w-3.5 text-emerald-300" />
                        {viewingTeacher.phone_number}
                      </span>
                      {viewingTeacher.email && (
                        <span className="inline-flex items-center gap-1.5">
                          <Mail className="h-3.5 w-3.5 text-emerald-300" />
                          {viewingTeacher.email}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Profile Details Body */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs text-[#10261c]">
                {/* Section 1: Professional & Academic Details */}
                <div>
                  <div className="flex items-center gap-2 pb-2 mb-3 border-b border-[#edf4ef]">
                    <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#eaf4ee] text-[#1f7a45]">
                      <GraduationCap className="h-3.5 w-3.5" />
                    </div>
                    <h4 className="font-bold uppercase tracking-wider text-[#0c3a2b]">
                      {isUrdu ? "تعلیمی اور پیشہ ورانہ تفصیلات" : "Academic & Professional Info"}
                    </h4>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-3.5 gap-x-4">
                    <div>
                      <span className="text-[#6b8c7a] block mb-0.5">{t("dashboard.teachers.qualification")}</span>
                      <span className="font-bold text-sm text-[#10261c]">{viewingTeacher.qualification}</span>
                    </div>
                    <div>
                      <span className="text-[#6b8c7a] block mb-0.5">{t("dashboard.teachers.specialization")}</span>
                      <span className="font-semibold text-[#10261c]">{viewingTeacher.specialization || "—"}</span>
                    </div>
                    <div>
                      <span className="text-[#6b8c7a] block mb-0.5">{t("dashboard.teachers.experienceYears")}</span>
                      <span className="font-semibold text-[#10261c]">
                        {viewingTeacher.experience_years ?? 0} {isUrdu ? "سال" : "Years"}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#6b8c7a] block mb-0.5">{t("dashboard.teachers.joiningDate")}</span>
                      <span className="font-semibold text-[#10261c]">
                        {viewingTeacher.joining_date?.substring(0, 10)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#6b8c7a] block mb-0.5">{t("dashboard.teachers.employmentType")}</span>
                      <span className="font-semibold text-[#10261c]">
                        {formatEmploymentType(viewingTeacher.employment_type)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#6b8c7a] block mb-0.5">{isUrdu ? "ماہانہ بنیادی تنخواہ" : "Monthly Base Salary"}</span>
                      <span className="font-mono font-bold text-xs text-[#0c3a2b] bg-[#e7f5ec] border border-[#bfe2ce] px-2.5 py-1 rounded-lg inline-block">
                        PKR {Number(viewingTeacher.base_salary || 0).toLocaleString()}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#6b8c7a] block mb-0.5">{t("dashboard.teachers.previousSchool")}</span>
                      <span className="font-semibold text-[#10261c]">{viewingTeacher.previous_school || "—"}</span>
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
                      {isUrdu ? "ذاتی اور شناختی معلومات" : "Personal Information"}
                    </h4>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-3.5 gap-x-4">
                    <div>
                      <span className="text-[#6b8c7a] block mb-0.5">{t("dashboard.teachers.fatherName")}</span>
                      <span className="font-semibold text-[#10261c]">{viewingTeacher.father_name || "—"}</span>
                    </div>
                    <div>
                      <span className="text-[#6b8c7a] block mb-0.5">{t("dashboard.teachers.gender")}</span>
                      <span className="font-semibold capitalize text-[#10261c]">
                        {viewingTeacher.gender === "male"
                          ? isUrdu ? "مرد" : "Male"
                          : viewingTeacher.gender === "female"
                          ? isUrdu ? "خاتون" : "Female"
                          : viewingTeacher.gender}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#6b8c7a] block mb-0.5">{t("dashboard.teachers.cnicNumber")}</span>
                      <span className="font-mono font-semibold text-[#10261c]">{viewingTeacher.cnic_number || "—"}</span>
                    </div>
                    <div>
                      <span className="text-[#6b8c7a] block mb-0.5">{t("dashboard.teachers.dateOfBirth")}</span>
                      <span className="font-semibold text-[#10261c]">
                        {viewingTeacher.date_of_birth ? viewingTeacher.date_of_birth.substring(0, 10) : "—"}
                      </span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-[#6b8c7a] block mb-0.5">{t("dashboard.teachers.address")}</span>
                      <span className="font-semibold text-[#10261c]">{viewingTeacher.address || "—"}</span>
                    </div>
                  </div>
                </div>

                {/* Section 3: Administrative & Emergency Contact */}
                <div>
                  <div className="flex items-center gap-2 pb-2 mb-3 border-b border-[#edf4ef]">
                    <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#eaf4ee] text-[#1f7a45]">
                      <ShieldCheck className="h-3.5 w-3.5" />
                    </div>
                    <h4 className="font-bold uppercase tracking-wider text-[#0c3a2b]">
                      {isUrdu ? "انتظامی اور ہنگامی رابطہ" : "Administrative & Emergency"}
                    </h4>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-3.5 gap-x-4">
                    <div>
                      <span className="text-[#6b8c7a] block mb-0.5">{t("dashboard.teachers.probationPeriod")}</span>
                      <span className="font-semibold text-[#10261c]">
                        {viewingTeacher.probation_period ?? 3} {isUrdu ? "ماہ" : "Months"}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#6b8c7a] block mb-0.5">{t("dashboard.teachers.emergencyName")}</span>
                      <span className="font-semibold text-[#10261c]">
                        {viewingTeacher.emergency_contact_name
                          ? `${viewingTeacher.emergency_contact_name} (${viewingTeacher.emergency_contact_relation || "Contact"})`
                          : "—"}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#6b8c7a] block mb-0.5">{t("dashboard.teachers.emergencyPhone")}</span>
                      <span className="font-mono font-semibold text-[#1f7a45]">
                        {viewingTeacher.emergency_contact_number || "—"}
                      </span>
                    </div>
                    {viewingTeacher.remarks && (
                      <div className="col-span-3 rounded-xl bg-[#f8faf8] border border-[#e2ede6] p-3">
                        <span className="text-[#6b8c7a] block font-semibold mb-0.5">{t("dashboard.teachers.remarks")}:</span>
                        <p className="text-[#10261c] leading-relaxed">{viewingTeacher.remarks}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-between border-t border-[#edf4ef] bg-[#f8faf8] px-6 py-3.5 shrink-0">
                <span className="text-xs text-[#6b8c7a]">
                  {isUrdu ? "ریکارڈ کی تفصیلات" : "Faculty Record Details"}
                </span>
                <div className="flex items-center gap-2">
                  {viewingTeacher.employment_status === "active" && (
                    <button
                      type="button"
                      onClick={() => {
                        const t = viewingTeacher;
                        setViewingTeacher(null);
                        openEditModal(t);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#d5e5db] bg-white px-4 py-2 text-xs font-bold text-[#0c3a2b] hover:bg-[#eaf4ee] transition cursor-pointer"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                      <span>{t("dashboard.teachers.editTeacher")}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setViewingTeacher(null)}
                    className="rounded-lg bg-[#0c3a2b] px-5 py-2 text-xs font-bold text-white hover:bg-[#15533e] transition cursor-pointer shadow-xs"
                  >
                    {isUrdu ? "بند کریں" : "Close"}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* DELETE / DEACTIVATE LONG RECTANGULAR CONFIRMATION MODAL */}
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
                      {t("dashboard.teachers.deleteConfirmTitle")}
                    </h4>
                    <p className="text-xs text-[#527863] mt-0.5 line-clamp-2">
                      {deleteConfirmation.status === "terminated"
                        ? isUrdu
                          ? `کیا آپ واقعی ${deleteConfirmation.name} کا ریکارڈ ہمیشہ کے لیے حذف کرنا چاہتے ہیں؟ یہ عمل واپس نہیں ہو سکے گا۔`
                          : `Are you sure you want to permanently delete ${deleteConfirmation.name}? This action cannot be undone.`
                        : isUrdu
                        ? `کیا آپ ${deleteConfirmation.name} کو غیر فعال (Terminated) کرنا چاہتے ہیں؟ اس سے ان کا اکاؤنٹ معطل ہو جائے گا مگر ریکارڈ محفوظ رہے گا۔`
                        : `Do you want to deactivate ${deleteConfirmation.name}? Their status will be set to Terminated.`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setDeleteConfirmation(null)}
                    className="rounded-lg border border-[#d5e5db] bg-white px-4 py-2 text-xs font-bold text-[#10261c] hover:bg-stone-50 transition cursor-pointer"
                  >
                    {t("dashboard.teachers.cancel")}
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleConfirmDelete}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-red-700 transition disabled:opacity-60 cursor-pointer"
                  >
                    {saving && <div className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />}
                    <span>{t("dashboard.teachers.deleteConfirm")}</span>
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
