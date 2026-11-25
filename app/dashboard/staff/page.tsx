"use client";

import { useEffect, useState, useCallback } from "react";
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
  UserCheck,
  Users,
  Briefcase,
  Phone,
  CreditCard,
  MapPin,
  Calendar,
  FileText,
  BadgeCheck,
  Shield,
  HeartHandshake,
} from "lucide-react";
import { staffService, GetStaffParams } from "@/services/staff.service";
import { ModernSelect } from "@/components/ModernSelect";
import { useTranslation } from "@/lib/i18n";
import { toast } from "sonner";
import type {
  StaffGender,
  StaffEmploymentStatus,
  StaffEmploymentType,
  StaffItem,
  StaffStatsResponse,
  CreateStaffPayload,
} from "@/lib/api";

const ROLE_OPTIONS = [
  { value: "Peon", labelEn: "Peon (Office Assistant)", labelUr: "چپڑاسی (Peon)" },
  { value: "Security Guard", labelEn: "Security Guard", labelUr: "سیکیورٹی گارڈ (Guard)" },
  { value: "Driver", labelEn: "Van / Bus Driver", labelUr: "ڈرائیور (Driver)" },
  { value: "Aya / Maid", labelEn: "Aya / Female Attendant", labelUr: "آیا / ملازمہ (Aya)" },
  { value: "Cleaner / Sweeper", labelEn: "Cleaner / Sweeper", labelUr: "صفائی عملہ (Cleaner)" },
  { value: "Mali / Gardener", labelEn: "Mali / Gardener", labelUr: "مالی (Gardener)" },
  { value: "Office Boy", labelEn: "Office Boy", labelUr: "آفس بوائے (Office Boy)" },
  { value: "Accountant / Clerk", labelEn: "Accountant / Clerk", labelUr: "اکاؤنٹنٹ / کلرک" },
  { value: "Lab Attendant", labelEn: "Lab Attendant", labelUr: "لیب اٹینڈنٹ" },
  { value: "Gatekeeper", labelEn: "Gatekeeper / Chowkidar", labelUr: "چوکیدار (Gatekeeper)" },
  { value: "Electrician / Maintenance", labelEn: "Electrician / Maintenance", labelUr: "الیکٹریشن / مینٹیننس" },
  { value: "Cook / Canteen Staff", labelEn: "Cook / Canteen Staff", labelUr: "باورچی / کینٹین عملہ" },
  { value: "Other", labelEn: "Other Support Staff", labelUr: "دیگر عملہ (Other)" },
];

const GENDER_OPTIONS = [
  { value: "male", labelEn: "Male", labelUr: "مرد (Male)" },
  { value: "female", labelEn: "Female", labelUr: "خواتین (Female)" },
  { value: "other", labelEn: "Other", labelUr: "دیگر (Other)" },
];

const STATUS_OPTIONS = [
  { value: "active", labelEn: "Active", labelUr: "فعال (Active)" },
  { value: "terminated", labelEn: "Terminated", labelUr: "برطرف (Terminated)" },
];

const EMPLOYMENT_TYPES = [
  { value: "full_time", labelEn: "Full Time", labelUr: "مکمل وقت (Full Time)" },
  { value: "part_time", labelEn: "Part Time", labelUr: "جزوی وقت (Part Time)" },
  { value: "contract", labelEn: "Contract", labelUr: "معاہدہ (Contract)" },
  { value: "daily_wages", labelEn: "Daily Wages", labelUr: "ڈیلی ویجز (Daily Wages)" },
];

export default function StaffPage() {
  const { isUrdu } = useTranslation();

  const [staffList, setStaffList] = useState<StaffItem[]>([]);
  const [stats, setStats] = useState<StaffStatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Filters & Pagination
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");
  const [genderFilter, setGenderFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Modal State: Create / Edit
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<StaffItem | null>(null);
  const [activeTab, setActiveTab] = useState<number>(1);
  const [saving, setSaving] = useState(false);

  // Form Fields
  const [formData, setFormData] = useState<CreateStaffPayload>({
    staff_id: "",
    full_name: "",
    father_or_husband_name: "",
    cnic_number: "",
    phone_number: "",
    gender: "male",
    role_title: "",
    employment_status: "active",
    employment_type: "full_time",
    joining_date: "",
    base_salary: 25000,
    home_address: "",
    emergency_contact_name: "",
    emergency_contact_number: "",
    notes: "",
  });

  // Modal State: View Details
  const [viewingStaff, setViewingStaff] = useState<StaffItem | null>(null);

  // Modal State: Delete Confirm
  const [deletingStaff, setDeletingStaff] = useState<StaffItem | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const showFeedback = (type: "success" | "error", message: string) => {
    if (type === "success") {
      toast.success(message);
    } else {
      toast.error(message);
    }
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 5000);
  };

  const loadStaffData = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    else setRefreshing(true);

    try {
      const params: GetStaffParams = {
        page,
        limit,
        search,
        status: statusFilter,
        role_title: roleFilter,
        gender: genderFilter,
      };

      const [listRes, statsRes] = await Promise.all([
        staffService.getAllStaff(params),
        staffService.getStaffStats(),
      ]);

      setStaffList(listRes.items || []);
      setTotalPages(listRes.totalPages || 1);
      setTotalCount(listRes.total || 0);
      setStats(statsRes);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load staff list";
      showFeedback("error", msg);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [page, limit, search, statusFilter, roleFilter, genderFilter]);

  useEffect(() => {
    loadStaffData();
  }, [loadStaffData]);

  const handleOpenCreateModal = () => {
    setEditingStaff(null);
    setActiveTab(1);
    setFormData({
      staff_id: "",
      full_name: "",
      father_or_husband_name: "",
      cnic_number: "",
      phone_number: "",
      gender: "male",
      role_title: "",
      employment_status: "active",
      employment_type: "full_time",
      joining_date: new Date().toISOString().split("T")[0],
      base_salary: 25000,
      home_address: "",
      emergency_contact_name: "",
      emergency_contact_number: "",
      notes: "",
    });
    setIsFormOpen(true);
  };

  const handleOpenEditModal = (staff: StaffItem) => {
    setEditingStaff(staff);
    setActiveTab(1);
    setFormData({
      staff_id: staff.staff_id,
      full_name: staff.full_name,
      father_or_husband_name: staff.father_or_husband_name || "",
      cnic_number: staff.cnic_number || "",
      phone_number: staff.phone_number,
      gender: staff.gender,
      role_title: staff.role_title,
      employment_status: staff.employment_status,
      employment_type: staff.employment_type,
      joining_date: staff.joining_date ? staff.joining_date.split("T")[0] : "",
      base_salary: staff.base_salary || 0,
      home_address: staff.home_address || "",
      emergency_contact_name: staff.emergency_contact_name || "",
      emergency_contact_number: staff.emergency_contact_number || "",
      notes: staff.notes || "",
    });
    setIsFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.full_name?.trim()) {
      showFeedback("error", isUrdu ? "نام لکھنا لازمی ہے۔" : "Full name is required.");
      setActiveTab(1);
      return;
    }
    if (!formData.phone_number?.trim()) {
      showFeedback("error", isUrdu ? "فون نمبر لکھنا لازمی ہے۔" : "Phone number is required.");
      setActiveTab(1);
      return;
    }
    if (!formData.role_title?.trim()) {
      showFeedback("error", isUrdu ? "عہدہ لکھنا لازمی ہے۔" : "Designation is required.");
      setActiveTab(2);
      return;
    }

    setSaving(true);
    try {
      const payload: Partial<CreateStaffPayload> = {
        full_name: formData.full_name.trim(),
        phone_number: formData.phone_number.trim(),
        gender: formData.gender,
        role_title: formData.role_title.trim(),
        employment_status: formData.employment_status || "active",
        employment_type: formData.employment_type || "full_time",
        base_salary: Number(formData.base_salary) || 0,
      };

      if (formData.father_or_husband_name?.trim()) {
        payload.father_or_husband_name = formData.father_or_husband_name.trim();
      }
      if (formData.cnic_number?.trim()) {
        payload.cnic_number = formData.cnic_number.trim();
      }
      if (formData.joining_date?.trim()) {
        payload.joining_date = formData.joining_date.trim();
      }
      if (formData.home_address?.trim()) {
        payload.home_address = formData.home_address.trim();
      }
      if (formData.emergency_contact_name?.trim()) {
        payload.emergency_contact_name = formData.emergency_contact_name.trim();
      }
      if (formData.emergency_contact_number?.trim()) {
        payload.emergency_contact_number = formData.emergency_contact_number.trim();
      }
      if (formData.notes?.trim()) {
        payload.notes = formData.notes.trim();
      }

      if (editingStaff) {
        if (formData.staff_id?.trim()) payload.staff_id = formData.staff_id.trim();
        await staffService.updateStaff(editingStaff.id, payload as CreateStaffPayload);
        showFeedback(
          "success",
          isUrdu
            ? `ملازم "${formData.full_name}" کی معلومات کامیابی سے تبدیل ہو گئیں۔`
            : `Staff member "${formData.full_name}" updated successfully.`,
        );
      } else {
        await staffService.createStaff(payload as CreateStaffPayload);
        showFeedback(
          "success",
          isUrdu
            ? `نیا ملازم "${formData.full_name}" کامیابی سے شامل کر دیا گیا۔`
            : `New staff member "${formData.full_name}" registered successfully.`,
        );
      }
      setIsFormOpen(false);
      setEditingStaff(null);
      loadStaffData(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to save staff record";
      showFeedback("error", msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteStaff = async () => {
    if (!deletingStaff) return;
    setDeleteLoading(true);
    try {
      await staffService.deleteStaff(deletingStaff.id);
      showFeedback(
        "success",
        isUrdu
          ? `ملازم "${deletingStaff.full_name}" کا ریکارڈ حذف کر دیا گیا۔`
          : `Staff member "${deletingStaff.full_name}" deleted successfully.`,
      );
      setDeletingStaff(null);
      loadStaffData(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to delete staff";
      showFeedback("error", msg);
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
      {/* Top Banner / Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-[#10261c] sm:text-3xl">
            {isUrdu ? "نان ٹیچنگ اسٹاف" : "Non-Teaching Staff"}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleOpenCreateModal}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0c3a2b] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#15533e] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>{isUrdu ? "نیا اسٹاف شامل کریں" : "Add Staff Member"}</span>
          </button>
        </div>
      </div>

      {/* Toast Feedback */}
      <AnimatePresence>
        {feedback && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`p-4 rounded-xl flex items-center justify-between text-sm ${
              feedback.type === "success"
                ? "bg-emerald-50 text-emerald-900 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800"
                : "bg-red-50 text-red-900 border border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800"
            }`}
          >
            <div className="flex items-center gap-3">
              {feedback.type === "success" ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />
              )}
              <span className="font-medium">{feedback.message}</span>
            </div>
            <button
              onClick={() => setFeedback(null)}
              className="text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-[#d5e5db] bg-white p-5 shadow-sm transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6b8c7a]">
              {isUrdu ? "کل ملازمین" : "Total Staff"}
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eaf4ee] text-[#1f7a45]">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-black text-[#10261c]">
            {stats?.total ?? 0}
          </div>
        </div>

        <div className="rounded-2xl border border-[#d5e5db] bg-white p-5 shadow-sm transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6b8c7a]">
              {isUrdu ? "فعال ملازمین" : "Active Staff"}
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e7f5ec] text-[#0c3a2b]">
              <BadgeCheck className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-black text-[#0c3a2b]">
            {stats?.active ?? 0}
          </div>
        </div>

        <div className="rounded-2xl border border-[#d5e5db] bg-white p-5 shadow-sm transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6b8c7a]">
              {isUrdu ? "مرد عملہ" : "Male Staff"}
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Shield className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-black text-[#10261c]">
            {stats?.male ?? 0}
          </div>
        </div>

        <div className="rounded-2xl border border-[#d5e5db] bg-white p-5 shadow-sm transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6b8c7a]">
              {isUrdu ? "خواتین عملہ" : "Female Staff"}
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-pink-50 text-pink-600">
              <HeartHandshake className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-black text-[#10261c]">
            {stats?.female ?? 0}
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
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
            placeholder={
              isUrdu
                ? "نام، اسٹاف آئی ڈی، شناختی کارڈ، فون نمبر..."
                : "Search name, ID, CNIC, phone..."
            }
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
          <div className="min-w-[150px]">
            <ModernSelect
              value={statusFilter}
              onChange={(val) => {
                setStatusFilter(val);
                setPage(1);
              }}
              options={[
                { value: "all", label: isUrdu ? "تمام حیثیتیں" : "All Status" },
                ...STATUS_OPTIONS.map((s) => ({
                  value: s.value,
                  label: isUrdu ? s.labelUr : s.labelEn,
                })),
              ]}
              size="sm"
            />
          </div>

          {/* Gender Filter */}
          <div className="min-w-[140px]">
            <ModernSelect
              value={genderFilter}
              onChange={(val) => {
                setGenderFilter(val);
                setPage(1);
              }}
              options={[
                { value: "all", label: isUrdu ? "تمام جنس" : "All Gender" },
                ...GENDER_OPTIONS.map((g) => ({
                  value: g.value,
                  label: isUrdu ? g.labelUr : g.labelEn,
                })),
              ]}
              size="sm"
            />
          </div>
        </div>
      </div>

      {/* Staff Table */}
      <div className="bg-white dark:bg-neutral-900 border border-emerald-950/10 dark:border-emerald-500/10 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-neutral-50/80 dark:bg-neutral-800/40 border-b border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 font-semibold text-xs uppercase tracking-wider">
              <tr>
                <th className="px-5 py-3.5">{isUrdu ? "اسٹاف آئی ڈی" : "Staff ID"}</th>
                <th className="px-5 py-3.5">{isUrdu ? "نام و ولدیت" : "Name / Guardian"}</th>
                <th className="px-5 py-3.5">{isUrdu ? "عہدہ (Role)" : "Role / Designation"}</th>
                <th className="px-5 py-3.5">{isUrdu ? "شناختی کارڈ نمبر" : "CNIC Number"}</th>
                <th className="px-5 py-3.5">{isUrdu ? "رابطہ نمبر" : "Phone Number"}</th>
                <th className="px-5 py-3.5">{isUrdu ? "ماہانہ تنخواہ" : "Base Salary"}</th>
                <th className="px-5 py-3.5">{isUrdu ? "اسٹیٹس" : "Status"}</th>
                <th className="px-5 py-3.5 text-right">{isUrdu ? "ایکشنز" : "Actions"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200/70 dark:divide-neutral-800/70">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-neutral-500 dark:text-neutral-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-emerald-600" />
                    <span>{isUrdu ? "معلومات لوڈ ہو رہی ہیں..." : "Loading staff records..."}</span>
                  </td>
                </tr>
              ) : staffList.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-neutral-500 dark:text-neutral-400">
                    <UserCheck className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    <p className="font-medium text-neutral-700 dark:text-neutral-300">
                      {isUrdu ? "کوئی اسٹاف ریکارڈ نہیں ملا" : "No staff members found"}
                    </p>
                    <p className="text-xs text-neutral-500 mt-1">
                      {isUrdu
                        ? "اوپر دیے گئے بٹن سے نیا ملازم شامل کریں۔"
                        : "Click 'Add Staff Member' above to create one."}
                    </p>
                  </td>
                </tr>
              ) : (
                staffList.map((staff) => (
                  <tr
                    key={staff.id}
                    className="hover:bg-neutral-50/60 dark:hover:bg-neutral-800/40 transition-colors"
                  >
                    {/* Staff ID */}
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold">
                      <span className="px-2 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                        {staff.staff_id}
                      </span>
                    </td>

                    {/* Name & Guardian */}
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-neutral-900 dark:text-neutral-100">
                        {staff.full_name}
                      </div>
                      {staff.father_or_husband_name && (
                        <div className="text-xs text-neutral-500 dark:text-neutral-400">
                          {isUrdu ? "ولد / زوجہ: " : "S/O, D/O, W/O: "}
                          {staff.father_or_husband_name}
                        </div>
                      )}
                    </td>

                    {/* Role */}
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200">
                        <Briefcase className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                        {staff.role_title}
                      </span>
                    </td>

                    {/* CNIC */}
                    <td className="px-5 py-3.5 font-mono text-xs text-neutral-700 dark:text-neutral-300">
                      {staff.cnic_number || (
                        <span className="text-neutral-400 italic">
                          {isUrdu ? "درج نہیں" : "Not Provided"}
                        </span>
                      )}
                    </td>

                    {/* Phone */}
                    <td className="px-5 py-3.5 text-xs text-neutral-700 dark:text-neutral-300">
                      <div className="flex items-center gap-1.5 font-mono">
                        <Phone className="w-3 h-3 text-neutral-400" />
                        {staff.phone_number}
                      </div>
                    </td>

                    {/* Salary */}
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                      {staff.base_salary ? (
                        <span>PKR {Number(staff.base_salary).toLocaleString()}</span>
                      ) : (
                        <span className="text-neutral-400">PKR 0</span>
                      )}
                    </td>

                    {/* Status */}
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                          staff.employment_status === "active"
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                            : "bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300 border border-red-200 dark:border-red-800"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            staff.employment_status === "active"
                              ? "bg-emerald-500"
                              : "bg-red-500"
                          }`}
                        />
                        {staff.employment_status === "active"
                          ? isUrdu ? "فعال" : "ACTIVE"
                          : isUrdu ? "برطرف" : "TERMINATED"}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setViewingStaff(staff)}
                          className="p-1.5 rounded-lg text-neutral-600 hover:text-emerald-700 hover:bg-emerald-50 dark:text-neutral-400 dark:hover:text-emerald-400 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                          title={isUrdu ? "تفصیلات دیکھیں" : "View Details"}
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        <button
                          disabled={staff.employment_status === "terminated"}
                          onClick={() => staff.employment_status !== "terminated" && handleOpenEditModal(staff)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            staff.employment_status === "terminated"
                              ? "text-neutral-300 dark:text-neutral-600 cursor-not-allowed opacity-40 hover:bg-transparent"
                              : "text-neutral-600 hover:text-blue-700 hover:bg-blue-50 dark:text-neutral-400 dark:hover:text-blue-400 dark:hover:bg-neutral-800 cursor-pointer"
                          }`}
                          title={
                            staff.employment_status === "terminated"
                              ? isUrdu
                                ? "برطرف ملازم میں ترمیم نہیں ہو سکتی"
                                : "Terminated staff cannot be edited"
                              : isUrdu
                              ? "تبدیل کریں"
                              : "Edit Staff"
                          }
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => setDeletingStaff(staff)}
                          className="p-1.5 rounded-lg text-neutral-600 hover:text-red-700 hover:bg-red-50 dark:text-neutral-400 dark:hover:text-red-400 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                          title={isUrdu ? "حذف کریں" : "Delete Staff"}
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
          <div className="px-5 py-3.5 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between text-xs text-neutral-600 dark:text-neutral-400">
            <span>
              {isUrdu
                ? `صفحہ ${page} از ${totalPages} (کل ${totalCount} ملازمین)`
                : `Showing page ${page} of ${totalPages} (${totalCount} total staff)`}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-800 disabled:opacity-40 transition-colors flex items-center gap-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>{isUrdu ? "پچھلا" : "Previous"}</span>
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-800 disabled:opacity-40 transition-colors flex items-center gap-1"
              >
                <span>{isUrdu ? "اگلا" : "Next"}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* CREATE / EDIT STAFF MODAL */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFormOpen(false)}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative flex h-[90vh] max-h-[720px] w-full max-w-2xl flex-col rounded-3xl bg-white shadow-2xl overflow-hidden"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-[#e2ede6] bg-[#f8faf8] px-6 py-4">
                <div>
                  <h3 className="text-lg font-black text-[#10261c]">
                    {editingStaff
                      ? isUrdu
                        ? `ملازم ریکارڈ ایڈٹ کریں (${editingStaff.staff_id})`
                        : `Edit Staff Member (${editingStaff.staff_id})`
                      : isUrdu
                      ? "نیا نان ٹیچنگ ملازم شامل کریں"
                      : "Add Non-Teaching Staff Member"}
                  </h3>
                  <p className="text-xs text-[#527863]">
                    {isUrdu
                      ? "اسٹاف ممبر کی تمام معلومات درج کریں"
                      : "Fill in the non-teaching staff member's information"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="rounded-xl p-2 text-stone-400 transition hover:bg-stone-200 hover:text-stone-700 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Segmented Tab Navigator */}
              <div className="flex border-b border-[#e2ede6] bg-white px-6 overflow-x-auto">
                {[
                  { num: 1, label: isUrdu ? "ذاتی معلومات" : "Personal Info" },
                  { num: 2, label: isUrdu ? "عہدہ و ملازمت" : "Designation & Employment" },
                  { num: 3, label: isUrdu ? "پتہ و ہنگامی رابطہ" : "Address & Emergency" },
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

              {/* Modal Body / Form */}
              <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  {/* TAB 1: Personal Info */}
                  {activeTab === 1 && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="grid grid-cols-1 gap-4 sm:grid-cols-2"
                    >
                      {/* Full Name */}
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                          {isUrdu ? "مکمل نام" : "Full Name"} <span className="text-red-500 font-bold ml-0.5">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.full_name}
                          onChange={(e) =>
                            setFormData({ ...formData, full_name: e.target.value })
                          }
                          placeholder={isUrdu ? "جیسے: محمد شفیق" : "e.g. Muhammad Shafiq"}
                          className="w-full rounded-xl border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                        />
                      </div>

                      {/* Father / Husband Name */}
                      <div>
                        <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                          {isUrdu ? "والد / شوہر کا نام" : "Father / Husband Name"}
                        </label>
                        <input
                          type="text"
                          value={formData.father_or_husband_name || ""}
                          onChange={(e) =>
                            setFormData({ ...formData, father_or_husband_name: e.target.value })
                          }
                          placeholder={isUrdu ? "جیسے: عبد الرحمٰن" : "e.g. Abdul Rehman"}
                          className="w-full rounded-xl border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                        />
                      </div>

                      {/* Gender */}
                      <div>
                        <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                          {isUrdu ? "جنس" : "Gender"} <span className="text-red-500 font-bold ml-0.5">*</span>
                        </label>
                        <ModernSelect
                          value={formData.gender}
                          onChange={(val) =>
                            setFormData({ ...formData, gender: val as StaffGender })
                          }
                          options={GENDER_OPTIONS.map((g) => ({
                            value: g.value,
                            label: isUrdu ? g.labelUr : g.labelEn,
                          }))}
                          size="md"
                        />
                      </div>

                      {/* CNIC Number */}
                      <div>
                        <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                          {isUrdu ? "شناختی کارڈ نمبر (CNIC)" : "CNIC Number"}
                        </label>
                        <input
                          type="text"
                          value={formData.cnic_number || ""}
                          onChange={(e) =>
                            setFormData({ ...formData, cnic_number: e.target.value })
                          }
                          placeholder="42101-1234567-1"
                          className="w-full rounded-xl border border-[#d5e5db] px-3.5 py-2.5 text-sm font-mono text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                        />
                      </div>

                      {/* Phone Number */}
                      <div>
                        <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                          {isUrdu ? "موبائل / فون نمبر" : "Phone Number"} <span className="text-red-500 font-bold ml-0.5">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.phone_number}
                          onChange={(e) =>
                            setFormData({ ...formData, phone_number: e.target.value })
                          }
                          placeholder="0300-1234567"
                          className="w-full rounded-xl border border-[#d5e5db] px-3.5 py-2.5 text-sm font-mono text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                        />
                      </div>
                    </motion.div>
                  )}

                  {/* TAB 2: Designation & Employment */}
                  {activeTab === 2 && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="grid grid-cols-1 gap-4 sm:grid-cols-2"
                    >
                      {/* Designation (Custom text input - NOT dropdown) */}
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                          {isUrdu ? "عہدہ (Designation)" : "Designation"} <span className="text-red-500 font-bold ml-0.5">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.role_title}
                          onChange={(e) =>
                            setFormData({ ...formData, role_title: e.target.value })
                          }
                          placeholder={isUrdu ? "جیسے: چوکیدار، ڈرائیور، آیا، مالی" : "e.g. Guard, Peon, Aya, Driver, Cleaner"}
                          className="w-full rounded-xl border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                        />
                      </div>

                      {/* Employment Type */}
                      <div>
                        <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                          {isUrdu ? "ملازمت کی قسم" : "Employment Type"}
                        </label>
                        <ModernSelect
                          value={formData.employment_type || "full_time"}
                          onChange={(val) =>
                            setFormData({
                              ...formData,
                              employment_type: val as StaffEmploymentType,
                            })
                          }
                          options={EMPLOYMENT_TYPES.map((t) => ({
                            value: t.value,
                            label: isUrdu ? t.labelUr : t.labelEn,
                          }))}
                          size="md"
                        />
                      </div>

                      {/* Status */}
                      <div>
                        <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                          {isUrdu ? "اسٹیٹس" : "Status"}
                        </label>
                        <ModernSelect
                          value={formData.employment_status || "active"}
                          onChange={(val) =>
                            setFormData({
                              ...formData,
                              employment_status: val as StaffEmploymentStatus,
                            })
                          }
                          options={STATUS_OPTIONS.map((s) => ({
                            value: s.value,
                            label: isUrdu ? s.labelUr : s.labelEn,
                          }))}
                          size="md"
                        />
                      </div>

                      {/* Joining Date */}
                      <div>
                        <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                          {isUrdu ? "شمولیت کی تاریخ" : "Joining Date"}
                        </label>
                        <input
                          type="date"
                          value={formData.joining_date || ""}
                          onChange={(e) =>
                            setFormData({ ...formData, joining_date: e.target.value })
                          }
                          className="w-full rounded-xl border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                        />
                      </div>

                      {/* Base Salary */}
                      <div>
                        <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                          {isUrdu ? "ماہانہ بنیادی تنخواہ (PKR)" : "Monthly Base Salary (PKR)"}
                        </label>
                        <div className="relative">
                          <CreditCard className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                          <input
                            type="number"
                            min="0"
                            value={formData.base_salary}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                base_salary: Number(e.target.value) || 0,
                              })
                            }
                            placeholder="25000"
                            className="w-full rounded-xl border border-[#d5e5db] pl-9 pr-4 py-2.5 text-sm font-mono text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* TAB 3: Address & Emergency */}
                  {activeTab === 3 && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="grid grid-cols-1 gap-4 sm:grid-cols-2"
                    >
                      {/* Home Address */}
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                          {isUrdu ? "مکمل رہائشی پتہ" : "Home Address"}
                        </label>
                        <textarea
                          rows={2}
                          value={formData.home_address || ""}
                          onChange={(e) =>
                            setFormData({ ...formData, home_address: e.target.value })
                          }
                          placeholder={
                            isUrdu
                              ? "جیسے: مکان نمبر 12، فیز 1، شاہ ٹاؤن، بن قاسم، کراچی"
                              : "e.g. House #12, Phase-1, Shah Town, Bin Qasim, Karachi"
                          }
                          className="w-full rounded-xl border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                        />
                      </div>

                      {/* Emergency Contact Name */}
                      <div>
                        <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                          {isUrdu ? "ہنگامی رابطہ دار کا نام" : "Emergency Contact Name"}
                        </label>
                        <input
                          type="text"
                          value={formData.emergency_contact_name || ""}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              emergency_contact_name: e.target.value,
                            })
                          }
                          placeholder={isUrdu ? "بھائی / والد / رشتہ دار کا نام" : "Relative or friend name"}
                          className="w-full rounded-xl border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                        />
                      </div>

                      {/* Emergency Contact Phone */}
                      <div>
                        <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                          {isUrdu ? "ہنگامی رابطہ دار کا فون نمبر" : "Emergency Contact Phone"}
                        </label>
                        <input
                          type="text"
                          value={formData.emergency_contact_number || ""}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              emergency_contact_number: e.target.value,
                            })
                          }
                          placeholder="0300-7654321"
                          className="w-full rounded-xl border border-[#d5e5db] px-3.5 py-2.5 text-sm font-mono text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                        />
                      </div>

                      {/* Notes / Remarks */}
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#527863]">
                          {isUrdu ? "اضافی نوٹس یا ریمارکس" : "Additional Notes / Remarks"}
                        </label>
                        <textarea
                          rows={2}
                          value={formData.notes || ""}
                          onChange={(e) =>
                            setFormData({ ...formData, notes: e.target.value })
                          }
                          placeholder={
                            isUrdu
                              ? "کوئی خاص نوٹ یا ڈیوٹی کا وقت وغیرہ"
                              : "Any shift timings, duties, or specific details"
                          }
                          className="w-full rounded-xl border border-[#d5e5db] px-3.5 py-2.5 text-sm text-[#10261c] outline-none focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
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
                        className="rounded-xl border border-[#d5e5db] bg-white px-4 py-2.5 text-xs font-bold text-[#10261c] transition hover:bg-[#f0f4f1] cursor-pointer"
                      >
                        {isUrdu ? "← پچھلا" : "← Previous"}
                      </button>
                    )}
                    {activeTab < 3 && (
                      <button
                        type="button"
                        onClick={() => setActiveTab((prev) => prev + 1)}
                        className="rounded-xl border border-[#0c3a2b] bg-[#eaf4ee] px-4 py-2.5 text-xs font-bold text-[#0c3a2b] transition hover:bg-[#d5e8dc] cursor-pointer"
                      >
                        {isUrdu ? "اگلا →" : "Next →"}
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setIsFormOpen(false)}
                      className="rounded-xl border border-[#d5e5db] bg-white px-4 py-2.5 text-xs font-bold text-[#10261c] hover:bg-stone-50 cursor-pointer"
                    >
                      {isUrdu ? "منسوخ" : "Cancel"}
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#0c3a2b] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#15533e] disabled:opacity-60 cursor-pointer"
                    >
                      {saving && (
                        <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      )}
                      <span>
                        {editingStaff
                          ? isUrdu
                            ? "تبدیلیاں محفوظ کریں"
                            : "Save Changes"
                          : isUrdu
                          ? "ملازم محفوظ کریں"
                          : "Save Staff Member"}
                      </span>
                    </button>
                  </div>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* VIEW STAFF DETAILS MODAL */}
      <AnimatePresence>
        {viewingStaff && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden"
            >
              {/* Header card banner */}
              <div className="bg-gradient-to-r from-emerald-800 to-teal-900 text-white p-6 relative">
                <button
                  onClick={() => setViewingStaff(null)}
                  className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center text-white text-2xl font-bold">
                    {viewingStaff.full_name.charAt(0)}
                  </div>
                  <div>
                    <div className="inline-block px-2 py-0.5 rounded-md bg-white/20 text-xs font-mono font-medium mb-1">
                      {viewingStaff.staff_id}
                    </div>
                    <h2 className="text-xl font-bold">{viewingStaff.full_name}</h2>
                    <p className="text-sm text-emerald-200">
                      {viewingStaff.role_title} •{" "}
                      <span className="capitalize">{viewingStaff.gender}</span> •{" "}
                      <span className={`font-semibold ${viewingStaff.employment_status === "active" ? "text-emerald-300" : "text-red-300"}`}>
                        {viewingStaff.employment_status === "active" ? (isUrdu ? "فعال" : "Active") : (isUrdu ? "برطرف" : "Terminated")}
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Detail fields */}
              <div className="p-6 space-y-4 text-sm divide-y divide-neutral-100 dark:divide-neutral-800/80">
                <div className="grid grid-cols-2 gap-3 pb-3">
                  <div>
                    <div className="text-xs text-neutral-500">
                      {isUrdu ? "ولدیت / شوہر کا نام" : "Father / Husband"}
                    </div>
                    <div className="font-semibold text-neutral-800 dark:text-neutral-200">
                      {viewingStaff.father_or_husband_name || "—"}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs text-neutral-500">
                      {isUrdu ? "شناختی کارڈ نمبر" : "CNIC Number"}
                    </div>
                    <div className="font-semibold font-mono text-neutral-800 dark:text-neutral-200">
                      {viewingStaff.cnic_number || "—"}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 py-3">
                  <div>
                    <div className="text-xs text-neutral-500">
                      {isUrdu ? "موبائل فون نمبر" : "Phone Number"}
                    </div>
                    <div className="font-semibold font-mono text-neutral-800 dark:text-neutral-200">
                      {viewingStaff.phone_number}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs text-neutral-500">
                      {isUrdu ? "ماہانہ بنیادی تنخواہ" : "Monthly Base Salary"}
                    </div>
                    <div className="font-semibold font-mono text-emerald-700 dark:text-emerald-400">
                      PKR {Number(viewingStaff.base_salary || 0).toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 py-3">
                  <div>
                    <div className="text-xs text-neutral-500">
                      {isUrdu ? "ملازمت کی قسم" : "Employment Type"}
                    </div>
                    <div className="font-semibold capitalize text-neutral-800 dark:text-neutral-200">
                      {viewingStaff.employment_type.replace("_", " ")}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs text-neutral-500">
                      {isUrdu ? "شمولیت کی تاریخ" : "Joining Date"}
                    </div>
                    <div className="font-semibold text-neutral-800 dark:text-neutral-200">
                      {viewingStaff.joining_date
                        ? viewingStaff.joining_date.split("T")[0]
                        : "—"}
                    </div>
                  </div>
                </div>

                {viewingStaff.home_address && (
                  <div className="py-3">
                    <div className="text-xs text-neutral-500 mb-1">
                      {isUrdu ? "رہائشی پتہ" : "Home Address"}
                    </div>
                    <div className="text-neutral-800 dark:text-neutral-200 bg-neutral-50 dark:bg-neutral-800/40 p-2.5 rounded-xl border border-neutral-200/60 dark:border-neutral-800 text-xs">
                      {viewingStaff.home_address}
                    </div>
                  </div>
                )}

                {(viewingStaff.emergency_contact_name ||
                  viewingStaff.emergency_contact_number) && (
                  <div className="grid grid-cols-2 gap-3 py-3">
                    <div>
                      <div className="text-xs text-neutral-500">
                        {isUrdu ? "ہنگامی رابطہ دار" : "Emergency Contact"}
                      </div>
                      <div className="font-semibold text-neutral-800 dark:text-neutral-200">
                        {viewingStaff.emergency_contact_name || "—"}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-neutral-500">
                        {isUrdu ? "ہنگامی رابطہ فون" : "Emergency Phone"}
                      </div>
                      <div className="font-semibold font-mono text-neutral-800 dark:text-neutral-200">
                        {viewingStaff.emergency_contact_number || "—"}
                      </div>
                    </div>
                  </div>
                )}

                {viewingStaff.notes && (
                  <div className="pt-3">
                    <div className="text-xs text-neutral-500 mb-1">
                      {isUrdu ? "نوٹس" : "Notes"}
                    </div>
                    <div className="text-neutral-700 dark:text-neutral-300 text-xs italic">
                      {viewingStaff.notes}
                    </div>
                  </div>
                )}
              </div>

              <div className="px-6 py-4 bg-neutral-50 dark:bg-neutral-800/40 border-t border-neutral-200 dark:border-neutral-800 flex justify-end">
                <button
                  onClick={() => setViewingStaff(null)}
                  className="px-4 py-2 rounded-xl bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-xs font-semibold text-neutral-800 dark:text-neutral-200 transition-colors"
                >
                  {isUrdu ? "بند کریں" : "Close"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* DELETE CONFIRMATION MODAL - Long Rectangular Shape */}
      <AnimatePresence>
        {deletingStaff && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/50 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="bg-white dark:bg-neutral-900 border border-red-200 dark:border-red-900/50 rounded-2xl w-full max-w-xl md:max-w-2xl p-5 shadow-2xl z-10"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                  <div className="h-11 w-11 shrink-0 rounded-xl bg-red-100 dark:bg-red-950/60 flex items-center justify-center text-red-600 dark:text-red-400">
                    <Trash2 className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
                      {isUrdu ? "ملازم ریکارڈ حذف کریں؟" : "Delete Staff Member?"}
                    </h3>
                    <p className="text-xs text-neutral-500 mt-0.5 line-clamp-1">
                      {deletingStaff.full_name} ({deletingStaff.staff_id}) — {isUrdu
                        ? "کیا آپ واقعی اس ملازم کا ریکارڈ حذف کرنا چاہتے ہیں؟"
                        : "Are you sure you want to permanently delete this staff member?"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setDeletingStaff(null)}
                    className="px-4 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300 transition-colors cursor-pointer"
                  >
                    {isUrdu ? "منسوخ" : "Cancel"}
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteStaff}
                    disabled={deleteLoading}
                    className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-xs transition-colors flex items-center gap-1.5 shadow-xs disabled:opacity-50 cursor-pointer"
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
