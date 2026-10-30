"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Edit2,
  Eye,
  KeyRound,
  Lock,
  Phone,
  Plus,
  Power,
  Search,
  Shield,
  Upload,
  User,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "@/lib/i18n";
import type { AuthUser, DutyShift, Employee, EmployeeRole } from "@/lib/api";
import {
  employeesService,
  type CreateEmployeePayload,
  type CreateEmployeeResponse,
  type ResetEmployeePasswordResponse,
  type UpdateEmployeePayload,
} from "@/services/employees.service";

export default function EmployeesPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { t, isUrdu } = useTranslation();

  // Current session user
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("farm_dost_user");
        return stored ? JSON.parse(stored) : null;
      } catch {
        return null;
      }
    }
    return null;
  });

  // Guard: Workers cannot access employee management
  useEffect(() => {
    try {
      const stored = localStorage.getItem("farm_dost_user");
      if (stored) {
        const u: AuthUser = JSON.parse(stored);
        setCurrentUser(u);
        if (u.role === "worker") {
          router.replace("/dashboard");
        }
      }
    } catch {
      router.replace("/dashboard");
    }
  }, [router]);

  // Filters state
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Dropdown open states
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);
  const roleDropdownRef = useRef<HTMLDivElement>(null);
  const statusDropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        roleDropdownRef.current &&
        !roleDropdownRef.current.contains(event.target as Node)
      ) {
        setRoleDropdownOpen(false);
      }
      if (
        statusDropdownRef.current &&
        !statusDropdownRef.current.contains(event.target as Node)
      ) {
        setStatusDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setCurrentPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Modal dialog states
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [createdCredentials, setCreatedCredentials] =
    useState<CreateEmployeeResponse | null>(null);
  const [copiedCreds, setCopiedCreds] = useState(false);

  // Deactivate modal state
  const [deactivateModalOpen, setDeactivateModalOpen] = useState(false);
  const [deactivationTarget, setDeactivationTarget] = useState<Employee | null>(
    null,
  );
  const [deactivationReason, setDeactivationReason] = useState("");

  // Reset password modal state
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetTarget, setResetTarget] = useState<Employee | null>(null);
  const [customPassword, setCustomPassword] = useState("");
  const [resetResult, setResetResult] =
    useState<ResetEmployeePasswordResponse | null>(null);
  const [copiedReset, setCopiedReset] = useState(false);

  // Photo upload states
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const editFileInputRef = useRef<HTMLInputElement>(null);

  // Add form state
  const [form, setForm] = useState<CreateEmployeePayload>({
    name: "",
    phone: "",
    role: "worker",
    dutyShift: "both",
    joiningDate: new Date().toISOString().split("T")[0],
    baseSalary: 25000,
    photoUrl: "",
    emergencyContact: "",
    cnic: "",
  });

  // Edit form state
  const [editForm, setEditForm] = useState<UpdateEmployeePayload>({
    name: "",
    phone: "",
    role: "worker",
    dutyShift: "both",
    joiningDate: "",
    baseSalary: 25000,
    photoUrl: "",
    emergencyContact: "",
    cnic: "",
  });

  // React Query: list employees
  const employeesQuery = useQuery({
    queryKey: [
      "employees",
      {
        page: currentPage,
        limit: pageSize,
        search: debouncedSearch,
        role: roleFilter,
        status: statusFilter,
      },
    ],
    queryFn: () =>
      employeesService.list({
        page: currentPage,
        limit: pageSize,
        search: debouncedSearch,
        role: roleFilter,
        status: statusFilter,
      }),
  });

  // Create mutation
  const createMutation = useMutation({
    mutationFn: employeesService.create,
    onSuccess: (data) => {
      setCreatedCredentials(data);
      setAddModalOpen(false);
      setForm({
        name: "",
        phone: "",
        role: "worker",
        dutyShift: "both",
        joiningDate: new Date().toISOString().split("T")[0],
        baseSalary: 25000,
        photoUrl: "",
        emergencyContact: "",
        cnic: "",
      });
      queryClient.invalidateQueries({ queryKey: ["employees"] });
      toast.success(
        isUrdu
          ? `ملازم ${data.employee.name} کامیابی سے رجسٹر ہو گیا!`
          : `Staff member ${data.employee.name} registered successfully!`,
      );
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Failed to register staff member.",
      );
    },
  });

  // Edit mutation
  const updateMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateEmployeePayload;
    }) => employeesService.update(id, payload),
    onSuccess: (data) => {
      setEditModalOpen(false);
      setSelectedEmployee(null);
      queryClient.invalidateQueries({ queryKey: ["employees"] });
      toast.success(
        isUrdu
          ? "ملازم کی معلومات کامیابی سے تبدیل ہو گئیں!"
          : "Staff member details updated successfully!",
      );
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Failed to update staff member.",
      );
    },
  });

  // Status toggle mutation
  const statusMutation = useMutation({
    mutationFn: ({
      id,
      isActive,
      reason,
    }: {
      id: string;
      isActive: boolean;
      reason?: string;
    }) => employeesService.updateStatus(id, isActive, reason),
    onSuccess: (data) => {
      setDeactivateModalOpen(false);
      setDeactivationTarget(null);
      setDeactivationReason("");
      queryClient.invalidateQueries({ queryKey: ["employees"] });
      toast.success(
        data.isActive
          ? isUrdu
            ? "ملازم کا اکاؤنٹ فعال کردیا گیا!"
            : "Staff member account activated!"
          : isUrdu
          ? "ملازم کا اکاؤنٹ معطل کردیا گیا!"
          : "Staff member account deactivated!",
      );
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Failed to change staff status.",
      );
    },
  });

  // Reset password mutation
  const resetPasswordMutation = useMutation({
    mutationFn: ({ id, password }: { id: string; password?: string }) =>
      employeesService.resetPassword(id, password),
    onSuccess: (data) => {
      setResetResult(data);
      setCustomPassword("");
      queryClient.invalidateQueries({ queryKey: ["employees"] });
      toast.success(
        isUrdu
          ? "پاس ورڈ کامیابی سے تبدیل ہوگیا!"
          : "Temporary password generated successfully!",
      );
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Failed to reset password.",
      );
    },
  });

  // Handle Photo Upload via Cloudinary
  const handlePhotoUpload = async (file: File, isEdit = false) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error(
        isUrdu
          ? "براہ کرم تصویر فائل (JPG, PNG) منتخب کریں"
          : "Please select an image file (JPG, PNG, WebP).",
      );
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error(
        isUrdu
          ? "تصویر کا سائز 5MB سے کم ہونا چاہیے"
          : "Image size must be less than 5MB.",
      );
      return;
    }

    setIsUploadingPhoto(true);
    try {
      const res = await employeesService.uploadPhoto(file);
      if (isEdit) {
        setEditForm((prev) => ({ ...prev, photoUrl: res.url }));
      } else {
        setForm((prev) => ({ ...prev, photoUrl: res.url }));
      }
      toast.success(
        isUrdu
          ? "پروفائل تصویر کلاؤڈنری پر اپ لوڈ ہوگئی!"
          : "Profile picture uploaded to Cloudinary!",
      );
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to upload photo to Cloudinary.",
      );
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleOpenEdit = (emp: Employee) => {
    setSelectedEmployee(emp);
    setEditForm({
      name: emp.name,
      phone: emp.phone || "",
      role: emp.role,
      dutyShift: emp.dutyShift,
      joiningDate: emp.joiningDate || "",
      baseSalary: emp.baseSalary ?? 0,
      photoUrl: emp.photoUrl || "",
      emergencyContact: emp.emergencyContact || "",
      cnic: emp.cnic || "",
    });
    setEditModalOpen(true);
  };

  const handleCopyCredentials = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCreds(true);
    toast.success(
      isUrdu ? "لاگ ان تفصیلات کاپی ہو گئیں!" : "Credentials copied to clipboard!",
    );
    setTimeout(() => setCopiedCreds(false), 2500);
  };

  const employeesData = employeesQuery.data;
  const items = employeesData?.items || [];
  const total = employeesData?.total || 0;
  const totalPages = employeesData?.totalPages || 1;

  const startRecord = total === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endRecord = Math.min(currentPage * pageSize, total);

  const isOwner = currentUser?.role === "farm_owner";
  const isAdmin = currentUser?.role === "admin";
  const canManage = isOwner || isAdmin;

  // Filter options
  const roleOptions = [
    { value: "all", label: t("dashboard.allRoles", "All Roles") },
    { value: "manager", label: t("dashboard.roleManager", "Manager") },
    { value: "worker", label: t("dashboard.roleWorker", "Worker") },
  ];

  const statusOptions = [
    {
      value: "all",
      label: t("dashboard.allStatuses", "All Statuses"),
      color: "bg-slate-400",
    },
    {
      value: "active",
      label: t("dashboard.statusActive", "Active"),
      color: "bg-emerald-500",
    },
    {
      value: "inactive",
      label: t("dashboard.statusInactive", "Inactive"),
      color: "bg-red-800",
    },
  ];

  const selectedRoleOption =
    roleOptions.find((opt) => opt.value === roleFilter) || roleOptions[0];
  const selectedStatusOption =
    statusOptions.find((opt) => opt.value === statusFilter) || statusOptions[0];

  const getShiftBadge = (shift: DutyShift) => {
    switch (shift) {
      case "morning":
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-800 border border-amber-200">
            <Clock size={10} />
            <span>{t("dashboard.dutyMorning", "Morning")}</span>
          </span>
        );
      case "evening":
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-blue-800 border border-blue-200">
            <Clock size={10} />
            <span>{t("dashboard.dutyEvening", "Evening")}</span>
          </span>
        );
      case "both":
      default:
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-800 border border-emerald-200">
            <Clock size={10} />
            <span>{t("dashboard.dutyBoth", "Both Shifts")}</span>
          </span>
        );
    }
  };

  const getRoleBadge = (role: EmployeeRole) => {
    if (role === "manager") {
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 border border-indigo-200">
          <Shield size={11} />
          <span>{t("dashboard.roleManager", "Manager")}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
        <User size={11} />
        <span>{t("dashboard.roleWorker", "Worker")}</span>
      </span>
    );
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header: Title Only without bottom line */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            {t("dashboard.employeesTitle", "Staff & Employees")}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {t(
              "dashboard.employeesSubtitle",
              "Oversee, enroll, and manage farm managers and daily workers",
            )}
          </p>
        </div>

        {/* Admin Oversight Notice */}
        {isAdmin && (
          <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-600 shadow-2xs">
            <Shield size={14} className="text-slate-400" />
            <span>
              {t(
                "dashboard.adminReadOnlyNotice",
                "Admin View: Organization oversight mode.",
              )}
            </span>
          </div>
        )}
      </div>

      {/* Main Table Card Container */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        {/* Controls Bar: Search, Role Filter, Status Filter & Add Staff Button inside card */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-slate-100">
          <div className="flex flex-wrap items-center gap-3">
            {/* Search Bar */}
            <div className="relative w-full sm:w-68">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 rtl:left-auto rtl:right-3"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t(
                  "dashboard.searchStaffPlaceholder",
                  "Search staff by name, phone...",
                )}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-xs text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white rtl:pl-3 rtl:pr-9"
              />
            </div>

            {/* Role Filter Dropdown */}
            <div className="relative" ref={roleDropdownRef}>
              <button
                type="button"
                onClick={() => setRoleDropdownOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 py-2.5 px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer select-none outline-none focus:outline-none focus:ring-0 active:outline-none"
              >
                <span>{selectedRoleOption.label}</span>
                <ChevronDown
                  size={14}
                  className={`text-slate-400 transition-transform duration-200 ${
                    roleDropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {roleDropdownOpen && (
                <div className="absolute left-0 rtl:left-auto rtl:right-0 mt-1.5 w-40 rounded-xl border border-slate-200 bg-white py-1.5 shadow-lg z-30">
                  {roleOptions.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        setRoleFilter(opt.value);
                        setRoleDropdownOpen(false);
                      }}
                      className={`flex w-full items-center justify-between px-3 py-2 text-xs transition-colors cursor-pointer select-none outline-none focus:outline-none ${
                        roleFilter === opt.value
                          ? "bg-slate-50 text-slate-900 font-semibold"
                          : "text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <span>{opt.label}</span>
                      {roleFilter === opt.value && (
                        <Check size={14} className="text-slate-900" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Status Filter Dropdown */}
            <div className="relative" ref={statusDropdownRef}>
              <button
                type="button"
                onClick={() => setStatusDropdownOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 py-2.5 px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer select-none outline-none focus:outline-none focus:ring-0 active:outline-none"
              >
                <span
                  className={`h-2 w-2 rounded-full ${selectedStatusOption.color}`}
                />
                <span>{selectedStatusOption.label}</span>
                <ChevronDown
                  size={14}
                  className={`text-slate-400 transition-transform duration-200 ${
                    statusDropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {statusDropdownOpen && (
                <div className="absolute left-0 rtl:left-auto rtl:right-0 mt-1.5 w-44 rounded-xl border border-slate-200 bg-white py-1.5 shadow-lg z-30">
                  {statusOptions.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        setStatusFilter(opt.value);
                        setStatusDropdownOpen(false);
                      }}
                      className={`flex w-full items-center justify-between px-3 py-2 text-xs transition-colors cursor-pointer select-none outline-none focus:outline-none ${
                        statusFilter === opt.value
                          ? "bg-slate-50 text-slate-900 font-semibold"
                          : "text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className={`h-2 w-2 rounded-full ${opt.color}`} />
                        <span>{opt.label}</span>
                      </div>
                      {statusFilter === opt.value && (
                        <Check size={14} className="text-slate-900" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Add Staff Button inside card (Only for Farm Owner) */}
          {canManage && (
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-slate-800 transition-all active:scale-[0.98] cursor-pointer shrink-0"
            >
              <Plus size={16} />
              <span>{t("dashboard.btnAddEmployee", "Add Staff Member")}</span>
            </button>
          )}
        </div>

        {/* Staff Table with no-scrollbar */}
        <div className="mt-4 overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-200/85 border-b border-slate-300 text-[11px] font-bold uppercase tracking-wider text-slate-800">
                <tr>
                  <th className="py-3 px-4 border-r border-slate-300/70 whitespace-nowrap">
                    {t("dashboard.colStaffMember", "Staff Member")}
                  </th>
                  <th className="py-3 px-4 border-r border-slate-300/70 whitespace-nowrap">
                    {t("dashboard.colPhone", "Phone (Login ID)")}
                  </th>
                  <th className="py-3 px-4 border-r border-slate-300/70 whitespace-nowrap">
                    {t("dashboard.colRole", "Role")}
                  </th>
                  <th className="py-3 px-4 border-r border-slate-300/70 whitespace-nowrap">
                    {t("dashboard.colShift", "Duty Shift")}
                  </th>
                  {canManage && (
                    <th className="py-3 px-4 border-r border-slate-300/70 whitespace-nowrap">
                      {t("dashboard.colSalary", "Base Salary")}
                    </th>
                  )}
                  <th className="py-3 px-4 border-r border-slate-300/70 whitespace-nowrap">
                    {t("dashboard.colStatus", "Status")}
                  </th>
                  <th className="py-3 px-4 border-r border-slate-300/70 whitespace-nowrap">
                    {t("dashboard.colLastLogin", "Last Login")}
                  </th>
                  <th className="py-3 px-4 text-center whitespace-nowrap w-28">
                    {t("dashboard.colAction", "Action")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {employeesQuery.isLoading && (
                  <tr>
                    <td
                      colSpan={canManage ? 8 : 7}
                      className="py-12 text-center text-slate-500"
                    >
                      <div className="flex items-center justify-center gap-2">
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-900 border-t-transparent" />
                        <span>
                          {t(
                            "dashboard.loadingEmployees",
                            "Loading farm staff members...",
                          )}
                        </span>
                      </div>
                    </td>
                  </tr>
                )}

                {/* Empty State */}
                {!employeesQuery.isLoading && items.length === 0 && (
                  <tr>
                    <td colSpan={canManage ? 8 : 7} className="py-14 text-center">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                          <Users size={20} />
                        </div>
                        <p className="text-sm font-semibold text-slate-900">
                          {t("dashboard.noStaffFound", "No staff members found")}
                        </p>
                        <p className="text-xs text-slate-500 max-w-sm">
                          {t(
                            "dashboard.noStaffFoundDesc",
                            "No employees registered yet. Click 'Add Staff Member' to enroll your first worker or manager.",
                          )}
                        </p>
                      </div>
                    </td>
                  </tr>
                )}

                {!employeesQuery.isLoading &&
                  items.map((emp) => (
                    <tr
                      key={emp.id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      {/* 1. Profile Picture & Name */}
                      <td className="py-3 px-4 font-semibold text-slate-900 border-r border-slate-100 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="relative h-9 w-9 rounded-full overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                            {emp.photoUrl ? (
                              <Image
                                src={emp.photoUrl}
                                alt={emp.name}
                                fill
                                sizes="36px"
                                className="object-cover"
                              />
                            ) : (
                              <div className="h-full w-full flex items-center justify-center font-bold text-xs text-slate-600 bg-slate-200">
                                {emp.name[0]?.toUpperCase() || "S"}
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900 leading-tight">
                              {emp.name}
                            </p>
                            <p className="text-[10px] text-slate-400 font-normal mt-0.5">
                              {emp.emergencyContact
                                ? `Emergency: ${emp.emergencyContact}`
                                : emp.joiningDate
                                ? `Joined: ${emp.joiningDate}`
                                : "—"}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* 2. Phone */}
                      <td className="py-3 px-4 border-r border-slate-100 whitespace-nowrap font-mono text-slate-700">
                        <span>{emp.phone || "—"}</span>
                      </td>

                      {/* 3. Role */}
                      <td className="py-3 px-4 border-r border-slate-100 whitespace-nowrap">
                        {getRoleBadge(emp.role)}
                      </td>

                      {/* 4. Shift */}
                      <td className="py-3 px-4 border-r border-slate-100 whitespace-nowrap">
                        {getShiftBadge(emp.dutyShift)}
                      </td>

                      {/* 5. Salary (Only for Owner / Admin) */}
                      {canManage && (
                        <td className="py-3 px-4 border-r border-slate-100 whitespace-nowrap font-mono text-slate-900 font-semibold">
                          {emp.baseSalary !== null && emp.baseSalary !== undefined
                            ? `Rs ${Number(emp.baseSalary).toLocaleString()}`
                            : "—"}
                        </td>
                      )}

                      {/* 6. Status */}
                      <td className="py-3 px-4 border-r border-slate-100 whitespace-nowrap">
                        {emp.isActive ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            <span>{t("dashboard.statusActive", "Active")}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-950/10 px-2.5 py-0.5 text-[11px] font-semibold text-red-900 border border-red-800/30">
                            <span className="h-1.5 w-1.5 rounded-full bg-red-800" />
                            <span>{t("dashboard.statusInactive", "Inactive")}</span>
                          </span>
                        )}
                      </td>

                      {/* 7. Last Login */}
                      <td className="py-3 px-4 border-r border-slate-100 whitespace-nowrap text-slate-500 text-[11px]">
                        {emp.lastLoginAt ? (
                          <span>
                            {new Date(emp.lastLoginAt).toLocaleDateString(
                              isUrdu ? "ur-PK" : "en-US",
                              {
                                month: "short",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              },
                            )}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic">
                            {t("dashboard.neverLoggedIn", "Never logged in")}
                          </span>
                        )}
                      </td>

                      {/* 8. Actions Toolbar */}
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1.5">
                          {/* Edit / Change Role Button */}
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(emp)}
                            title={t("dashboard.btnEditEmployee", "Edit Staff")}
                            aria-label="Edit staff"
                            className="inline-flex items-center justify-center h-7.5 w-7.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-slate-900 hover:text-slate-950 transition-colors shadow-2xs cursor-pointer"
                          >
                            <Edit2 size={13} />
                          </button>

                          {/* Reset Password Button */}
                          <button
                            type="button"
                            disabled={!emp.isActive}
                            onClick={() => {
                              setResetTarget(emp);
                              setCustomPassword("");
                              setResetResult(null);
                              setResetModalOpen(true);
                            }}
                            title={
                              emp.isActive
                                ? t(
                                    "dashboard.btnResetStaffPassword",
                                    "Reset Password",
                                  )
                                : "Cannot reset password for inactive staff"
                            }
                            aria-label="Reset password"
                            className={`inline-flex items-center justify-center h-7.5 w-7.5 rounded-lg border border-slate-200 bg-white text-slate-600 shadow-2xs transition-colors ${
                              emp.isActive
                                ? "hover:border-slate-900 hover:text-slate-950 cursor-pointer"
                                : "opacity-35 cursor-not-allowed text-slate-300"
                            }`}
                          >
                            <KeyRound size={13} />
                          </button>

                          {/* Deactivate / Reactivate Power Button */}
                          <button
                            type="button"
                            onClick={() => {
                              if (emp.isActive) {
                                setDeactivationTarget(emp);
                                setDeactivationReason("");
                                setDeactivateModalOpen(true);
                              } else {
                                statusMutation.mutate({
                                  id: emp.id,
                                  isActive: true,
                                });
                              }
                            }}
                            title={
                              emp.isActive
                                ? t(
                                    "dashboard.btnDeactivateStaff",
                                    "Deactivate Staff",
                                  )
                                : t(
                                    "dashboard.btnActivateStaff",
                                    "Activate Staff",
                                  )
                            }
                            aria-label="Toggle active status"
                            className={`inline-flex items-center justify-center h-7.5 w-7.5 rounded-lg border transition-colors shadow-2xs cursor-pointer ${
                              emp.isActive
                                ? "border-red-800/20 bg-red-950/5 text-red-800 hover:bg-red-950/15"
                                : "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                            }`}
                          >
                            <Power size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination Bar */}
        {total > 0 && (
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-3 border-t border-slate-100">
            <p className="text-xs text-slate-500">
              {isUrdu
                ? `کل ${total} ملازمین میں سے ${startRecord} تا ${endRecord} ظاہر کیے جا رہے ہیں`
                : `Showing ${startRecord} to ${endRecord} of ${total} staff members`}
            </p>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                disabled={currentPage === 1 || employeesQuery.isFetching}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-2xs cursor-pointer"
              >
                <ChevronLeft size={14} className="rtl:rotate-180" />
                <span>{t("dashboard.previous", "Previous")}</span>
              </button>

              <div className="flex items-center gap-1 px-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setCurrentPage(page)}
                      disabled={employeesQuery.isFetching}
                      className={`h-7 w-7 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        currentPage === page
                          ? "bg-slate-900 text-white shadow-2xs"
                          : "text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {page}
                    </button>
                  ),
                )}
              </div>

              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                disabled={
                  currentPage === totalPages || employeesQuery.isFetching
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-2xs cursor-pointer"
              >
                <span>{t("dashboard.next", "Next")}</span>
                <ChevronRight size={14} className="rtl:rotate-180" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* MODAL 1: Add Staff Member */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => !createMutation.isPending && setAddModalOpen(false)}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
          />

          <div className="relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl z-10 max-h-[90vh] overflow-y-auto no-scrollbar">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-lg bg-slate-900 text-white flex items-center justify-center shadow-2xs">
                  <Users size={18} />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 tracking-tight">
                    {t(
                      "dashboard.modalAddEmployeeTitle",
                      "Register Farm Staff Member",
                    )}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                disabled={createMutation.isPending}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            {/* Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!form.photoUrl) {
                  toast.error(
                    isUrdu
                      ? "پروفائل تصویر لازمی ہے! براہ کرم تصویر اپ لوڈ کریں۔"
                      : "Profile picture is required! Please upload a photo to Cloudinary.",
                  );
                  return;
                }
                createMutation.mutate(form);
              }}
              className="mt-4 space-y-4"
            >
              {/* Photo Upload to Cloudinary */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  {t("dashboard.labelPhoto", "Profile Picture")}{" "}
                  <span className="text-red-600">*</span>
                </label>
                <div className="flex items-center gap-4">
                  <div className="relative h-16 w-16 rounded-full overflow-hidden border-2 border-dashed border-slate-300 bg-slate-50 flex items-center justify-center shrink-0">
                    {form.photoUrl ? (
                      <Image
                        src={form.photoUrl}
                        alt="Preview"
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    ) : (
                      <User size={24} className="text-slate-300" />
                    )}
                  </div>
                  <div className="flex-1">
                    <input
                      type="file"
                      ref={fileInputRef}
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handlePhotoUpload(file, false);
                      }}
                    />
                    <button
                      type="button"
                      disabled={isUploadingPhoto}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                      <Upload size={14} className="text-slate-500" />
                      <span>
                        {isUploadingPhoto
                          ? t("dashboard.uploadingPhoto", "Uploading to Cloudinary...")
                          : form.photoUrl
                          ? "Change Photo"
                          : t("dashboard.uploadPhotoPrompt", "Upload photo (Cloudinary)")}
                      </span>
                    </button>
                    <p className="text-[10px] text-slate-400 mt-1">
                      JPG, PNG or WebP under 5MB (Saved to Cloudinary)
                    </p>
                  </div>
                </div>
              </div>

              {/* Full Name & Phone Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Muhammad Aslam"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Phone (Primary Login ID) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="e.g. 03012345678"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 font-mono outline-none transition focus:border-slate-900 focus:bg-white"
                  />
                </div>
              </div>

              {/* Role & Duty Shift Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Role <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, role: "worker" })}
                      className={`rounded-lg py-2 text-xs font-semibold border transition-all cursor-pointer ${
                        form.role === "worker"
                          ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      Worker
                    </button>
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, role: "manager" })}
                      className={`rounded-lg py-2 text-xs font-semibold border transition-all cursor-pointer ${
                        form.role === "manager"
                          ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      Manager
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Duty Shift <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(["morning", "evening", "both"] as const).map((shift) => (
                      <button
                        key={shift}
                        type="button"
                        onClick={() => setForm({ ...form, dutyShift: shift })}
                        className={`rounded-lg py-2 text-[11px] font-semibold border transition-all cursor-pointer capitalize ${
                          form.dutyShift === shift
                            ? "bg-slate-900 text-white border-slate-900"
                            : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        {shift}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Joining Date & Monthly Salary Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Joining Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={form.joiningDate}
                    onChange={(e) =>
                      setForm({ ...form, joiningDate: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Monthly Base Salary (PKR) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={form.baseSalary}
                    onChange={(e) =>
                      setForm({ ...form, baseSalary: Number(e.target.value) })
                    }
                    placeholder="25000"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 font-mono outline-none transition focus:border-slate-900 focus:bg-white"
                  />
                </div>
              </div>

              {/* Emergency Contact & CNIC Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Emergency Contact <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.emergencyContact}
                    onChange={(e) =>
                      setForm({ ...form, emergencyContact: e.target.value })
                    }
                    placeholder="e.g. Brother: 03009876543"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    CNIC (Optional)
                  </label>
                  <input
                    type="text"
                    value={form.cnic || ""}
                    onChange={(e) => setForm({ ...form, cnic: e.target.value })}
                    placeholder="35202-XXXXXXX-X"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 font-mono outline-none transition focus:border-slate-900 focus:bg-white"
                  />
                </div>
              </div>

              {/* Modal Buttons */}
              <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  disabled={createMutation.isPending}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending || isUploadingPhoto}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-slate-800 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {createMutation.isPending ? (
                    <>
                      <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      <span>Enrolling...</span>
                    </>
                  ) : (
                    <span>Register Staff Member</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Created Credentials Generated (Shown ONCE) */}
      {createdCredentials && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setCreatedCredentials(null)}
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm transition-opacity"
          />

          <div className="relative w-full max-w-md rounded-2xl border border-emerald-300 bg-white p-6 shadow-2xl z-10 animate-in fade-in zoom-in-95">
            {/* Header */}
            <div className="flex items-center gap-3 pb-3 border-b border-emerald-100">
              <div className="h-10 w-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center shadow-xs">
                <KeyRound size={20} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {t(
                    "dashboard.credsStaffTitle",
                    "Staff Login Credentials Generated",
                  )}
                </h3>
                <p className="text-[11px] text-emerald-700 font-medium">
                  {t(
                    "dashboard.credsStaffSubtitle",
                    "Temporary password shown ONCE for security",
                  )}
                </p>
              </div>
            </div>

            {/* Credentials Card */}
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                <span className="text-slate-500 font-sans">Staff Member:</span>
                <span className="font-semibold text-slate-900 font-sans">
                  {createdCredentials.employee.name}
                </span>
              </div>
              <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                <span className="text-slate-500 font-sans">Assigned Role:</span>
                <span className="font-semibold text-slate-900 font-sans uppercase">
                  {createdCredentials.employee.role}
                </span>
              </div>
              <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                <span className="text-slate-500 font-sans">
                  Login ID (Phone):
                </span>
                <span className="font-bold text-emerald-700">
                  {createdCredentials.employee.phone}
                </span>
              </div>
              <div className="flex items-center justify-between pt-1 bg-white p-2.5 rounded-lg border border-emerald-200">
                <span className="text-slate-600 font-sans text-[11px]">
                  Temporary Password:
                </span>
                <span className="font-bold text-sm text-slate-900 tracking-wider">
                  {createdCredentials.temporaryPassword}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => {
                  const credsText = `Farm Dost Staff Login Credentials\n--------------------------\nName: ${createdCredentials.employee.name}\nRole: ${createdCredentials.employee.role}\nLogin ID (Phone): ${createdCredentials.employee.phone}\nTemporary Password: ${createdCredentials.temporaryPassword}\n--------------------------\nPlease log in and update your password immediately.`;
                  handleCopyCredentials(credsText);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700 transition-colors cursor-pointer"
              >
                {copiedCreds ? <Check size={14} /> : <Copy size={14} />}
                <span>{copiedCreds ? "Copied!" : "Copy Credentials"}</span>
              </button>
              <button
                type="button"
                onClick={() => setCreatedCredentials(null)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Close & Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: Edit Employee & Change Role */}
      {editModalOpen && selectedEmployee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => !updateMutation.isPending && setEditModalOpen(false)}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
          />

          <div className="relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl z-10 max-h-[90vh] overflow-y-auto no-scrollbar">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-lg bg-slate-900 text-white flex items-center justify-center shadow-2xs">
                  <Edit2 size={16} />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 tracking-tight">
                    {t(
                      "dashboard.modalEditEmployeeTitle",
                      "Edit Staff Member Details",
                    )}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                disabled={updateMutation.isPending}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateMutation.mutate({
                  id: selectedEmployee.id,
                  payload: editForm,
                });
              }}
              className="mt-4 space-y-4"
            >
              {/* Photo Update */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Profile Picture
                </label>
                <div className="flex items-center gap-4">
                  <div className="relative h-14 w-14 rounded-full overflow-hidden border border-slate-300 bg-slate-50 flex items-center justify-center shrink-0">
                    {editForm.photoUrl ? (
                      <Image
                        src={editForm.photoUrl}
                        alt="Preview"
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    ) : (
                      <User size={20} className="text-slate-300" />
                    )}
                  </div>
                  <div className="flex-1">
                    <input
                      type="file"
                      ref={editFileInputRef}
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handlePhotoUpload(file, true);
                      }}
                    />
                    <button
                      type="button"
                      disabled={isUploadingPhoto}
                      onClick={() => editFileInputRef.current?.click()}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                      <Upload size={13} className="text-slate-500" />
                      <span>
                        {isUploadingPhoto
                          ? "Uploading to Cloudinary..."
                          : "Change Photo (Cloudinary)"}
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Name & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.name}
                    onChange={(e) =>
                      setEditForm({ ...editForm, name: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Phone (Login ID) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={editForm.phone}
                    onChange={(e) =>
                      setEditForm({ ...editForm, phone: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 font-mono outline-none transition focus:border-slate-900 focus:bg-white"
                  />
                </div>
              </div>

              {/* Role Toggle: Worker <-> Manager */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Role (Promote to Manager or Set to Worker){" "}
                  <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setEditForm({ ...editForm, role: "worker" })}
                    className={`rounded-lg py-2 text-xs font-semibold border transition-all cursor-pointer ${
                      editForm.role === "worker"
                        ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    Worker
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditForm({ ...editForm, role: "manager" })}
                    className={`rounded-lg py-2 text-xs font-semibold border transition-all cursor-pointer ${
                      editForm.role === "manager"
                        ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    Manager
                  </button>
                </div>
              </div>

              {/* Duty Shift & Salary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Duty Shift <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(["morning", "evening", "both"] as const).map((shift) => (
                      <button
                        key={shift}
                        type="button"
                        onClick={() =>
                          setEditForm({ ...editForm, dutyShift: shift })
                        }
                        className={`rounded-lg py-2 text-[11px] font-semibold border transition-all cursor-pointer capitalize ${
                          editForm.dutyShift === shift
                            ? "bg-slate-900 text-white border-slate-900"
                            : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        {shift}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Monthly Base Salary (PKR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={editForm.baseSalary ?? 0}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        baseSalary: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 font-mono outline-none transition focus:border-slate-900 focus:bg-white"
                  />
                </div>
              </div>

              {/* Emergency Contact & CNIC */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Emergency Contact
                  </label>
                  <input
                    type="text"
                    value={editForm.emergencyContact || ""}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        emergencyContact: e.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    CNIC Number
                  </label>
                  <input
                    type="text"
                    value={editForm.cnic || ""}
                    onChange={(e) =>
                      setEditForm({ ...editForm, cnic: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 font-mono outline-none transition focus:border-slate-900 focus:bg-white"
                  />
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  disabled={updateMutation.isPending}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updateMutation.isPending || isUploadingPhoto}
                  className="rounded-lg bg-slate-900 px-5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-slate-800 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {updateMutation.isPending ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: Deactivate Staff (Smooth, Dark Red, Explain Past Data Kept) */}
      {deactivateModalOpen && deactivationTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() =>
              !statusMutation.isPending && setDeactivateModalOpen(false)
            }
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
          />

          <div className="relative w-full max-w-md rounded-2xl border border-red-800/30 bg-white p-6 shadow-2xl z-10 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-red-100">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-red-800 text-white flex items-center justify-center shadow-xs">
                  <Power size={18} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {t(
                      "dashboard.modalDeactivateStaffTitle",
                      "Deactivate Staff Account",
                    )}
                  </h3>
                  <p className="text-[11px] text-red-900 font-medium">
                    {deactivationTarget.name} ({deactivationTarget.phone})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDeactivateModalOpen(false)}
                disabled={statusMutation.isPending}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <p className="mt-3.5 text-xs text-slate-600 leading-relaxed">
              {t(
                "dashboard.deactivateStaffWarning",
                "Deactivating this staff member will immediately block their login token and account access. Past dairy records and historical data remain safely preserved.",
              )}
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                statusMutation.mutate({
                  id: deactivationTarget.id,
                  isActive: false,
                  reason: deactivationReason,
                });
              }}
              className="mt-4 space-y-4"
            >
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-800">
                  Deactivation Reason / Note (Optional)
                </label>
                <textarea
                  rows={2}
                  value={deactivationReason}
                  onChange={(e) => setDeactivationReason(e.target.value)}
                  placeholder="e.g. Resigned, left farm, seasonal break..."
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 outline-none transition focus:border-red-800 focus:bg-white resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setDeactivateModalOpen(false)}
                  disabled={statusMutation.isPending}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={statusMutation.isPending}
                  className="rounded-lg bg-red-800 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-red-900 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {statusMutation.isPending
                    ? "Deactivating..."
                    : "Confirm Deactivation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 5: Reset Staff Password */}
      {resetModalOpen && resetTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() =>
              !resetPasswordMutation.isPending && setResetModalOpen(false)
            }
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm transition-opacity"
          />

          <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl z-10 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
                  <KeyRound size={20} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Reset Staff Password
                  </h3>
                  <p className="text-[11px] text-slate-500 font-medium">
                    {resetTarget.name} ({resetTarget.phone})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setResetModalOpen(false)}
                disabled={resetPasswordMutation.isPending}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            {resetResult ? (
              <div className="mt-4 space-y-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2.5 text-xs font-mono">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-sans">
                      Staff Member:
                    </span>
                    <span className="font-semibold text-slate-900 font-sans">
                      {resetResult.name}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-sans">Login ID:</span>
                    <span className="font-bold text-emerald-700">
                      {resetResult.phone}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-200 bg-white p-2.5 rounded-lg border border-emerald-200">
                    <span className="text-slate-600 font-sans text-[11px]">
                      New Password:
                    </span>
                    <span className="font-bold text-sm text-slate-900 tracking-wider">
                      {resetResult.temporaryPassword}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      const text = `Farm Dost Staff Password\n--------------------------\nName: ${resetResult.name}\nLogin ID: ${resetResult.phone}\nPassword: ${resetResult.temporaryPassword}\n--------------------------`;
                      handleCopyCredentials(text);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700 transition-colors cursor-pointer"
                  >
                    {copiedCreds ? <Check size={14} /> : <Copy size={14} />}
                    <span>{copiedCreds ? "Copied!" : "Copy Password"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setResetModalOpen(false);
                      setResetResult(null);
                    }}
                    className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  resetPasswordMutation.mutate({
                    id: resetTarget.id,
                    password: customPassword.trim() || undefined,
                  });
                }}
                className="mt-4 space-y-4"
              >
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Custom New Password (Optional - Leave blank to auto-generate)
                  </label>
                  <input
                    type="text"
                    value={customPassword}
                    onChange={(e) => setCustomPassword(e.target.value)}
                    placeholder="Enter custom password or leave blank"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 font-mono outline-none transition focus:border-slate-900 focus:bg-white"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">
                    If left blank, a secure temporary password will be
                    automatically generated and displayed once.
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setResetModalOpen(false)}
                    disabled={resetPasswordMutation.isPending}
                    className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={resetPasswordMutation.isPending}
                    className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-slate-800 disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    {resetPasswordMutation.isPending
                      ? "Resetting..."
                      : "Generate & Reset"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
