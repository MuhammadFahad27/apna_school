"use client";

import { useEffect, useState } from "react";
import {
  Building2,
  Users,
  GraduationCap,
  ShieldCheck,
  Plus,
  Search,
  CheckCircle2,
  XCircle,
  Copy,
  ExternalLink,
  Edit2,
  KeyRound,
  X,
  AlertCircle,
  Sparkles,
  RefreshCw,
  MoreVertical,
  Ban,
} from "lucide-react";
import { toast } from "sonner";
import { ModernSelect } from "@/components/ModernSelect";
import {
  useSuperAdminSchools,
  useSuperAdminStats,
  useCreateSchool,
  useToggleSchoolStatus,
  useUpdateSchool,
} from "@/hooks";
import { useTranslation } from "@/lib/i18n";
import type { SchoolItem, CreateSchoolPayload, SubscriptionPlan } from "@/services/super-admin.service";

export default function SuperAdminPage() {
  const { isUrdu } = useTranslation();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [planFilter, setPlanFilter] = useState("all");
  const [page, setPage] = useState(1);

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingSchool, setEditingSchool] = useState<SchoolItem | null>(null);
  const [activeActionMenu, setActiveActionMenu] = useState<string | null>(null);

  // Close action menu on click outside
  useEffect(() => {
    const handleOutsideClick = () => setActiveActionMenu(null);
    window.addEventListener("click", handleOutsideClick);
    return () => window.removeEventListener("click", handleOutsideClick);
  }, []);
  const [createdCredentials, setCreatedCredentials] = useState<{
    schoolName: string;
    loginUrl: string;
    email: string;
    password: string;
  } | null>(null);

  // Queries & Mutations
  const {
    data: schoolsData,
    isLoading: loadingSchools,
    refetch: refetchSchools,
    isFetching: fetchingSchools,
  } = useSuperAdminSchools({
    search: search || undefined,
    status: statusFilter,
    plan: planFilter,
    page,
    limit: 15,
  });

  const { data: statsData, isLoading: loadingStats } = useSuperAdminStats();
  const createSchoolMutation = useCreateSchool();
  const toggleStatusMutation = useToggleSchoolStatus();
  const updateSchoolMutation = useUpdateSchool();

  // Form State
  const [formData, setFormData] = useState<CreateSchoolPayload>({
    name: "",
    code: "",
    slug: "",
    address: "",
    phone: "",
    email: "",
    website: "",
    plan: "standard",
    max_students: 500,
    max_teachers: 50,
    notes: "",
    owner_name: "",
    owner_phone: "",
    owner_email: "",
    owner_password: "",
  });

  const generateRandomPassword = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let pass = "Pass@";
    for (let i = 0; i < 5; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    pass += "!";
    setFormData((prev) => ({ ...prev, owner_password: pass }));
  };

  const handleOpenCreateModal = () => {
    setFormData({
      name: "",
      code: "",
      slug: "",
      address: "",
      phone: "",
      email: "",
      website: "",
      plan: "standard",
      max_students: 500,
      max_teachers: 50,
      notes: "",
      owner_name: "",
      owner_phone: "",
      owner_email: "",
      owner_password: "",
    });
    generateRandomPassword();
    setIsCreateModalOpen(true);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.code.trim() || !formData.owner_name.trim() || !formData.owner_email.trim()) {
      toast.error(isUrdu ? "براہ کرم تمام لازمی فیلڈز پر کریں۔" : "Please fill in all required fields.");
      return;
    }

    try {
      const payload = {
        ...formData,
        email: formData.email?.trim() ? formData.email.trim() : undefined,
        owner_email: formData.owner_email.trim(),
        owner_name: formData.owner_name.trim(),
        name: formData.name.trim(),
        code: formData.code.trim(),
      };
      const res = await createSchoolMutation.mutateAsync(payload as typeof formData);
      setIsCreateModalOpen(false);
      toast.success(res.message);

      // Show credentials dialog
      setCreatedCredentials({
        schoolName: res.school.name,
        loginUrl: `${window.location.origin}/login`,
        email: res.owner.email,
        password: res.owner.generatedPassword,
      });
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to create school");
    }
  };

  const handleToggleStatus = async (school: SchoolItem) => {
    const newStatus = school.status === "active" ? "suspended" : "active";
    try {
      await toggleStatusMutation.mutateAsync({ id: school.id, status: newStatus });
      toast.success(
        isUrdu
          ? `اسکول کا اسٹیٹس '${newStatus}' کر دیا گیا۔`
          : `School status updated to ${newStatus}.`,
      );
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update status");
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success(isUrdu ? "کاپی ہو گیا!" : "Copied to clipboard!");
  };

  return (
    <div className="space-y-6">
      {/* 1. Header & Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#0c3a2b]">
            {isUrdu ? "اسکولز مینجمنٹ" : "School Management"}
          </h1>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-center">
          <button
            type="button"
            onClick={() => refetchSchools()}
            className="inline-flex items-center gap-2 rounded-2xl border border-[#d7e6dc] bg-white px-4 py-3 text-sm font-bold text-[#0c3a2b] shadow-xs hover:bg-[#f3f7f4] transition cursor-pointer"
            title={isUrdu ? "اسکول لسٹ تازہ کریں" : "Refresh schools list"}
          >
            <RefreshCw className={`h-4 w-4 ${fetchingSchools ? "animate-spin text-[#1f7a45]" : ""}`} />
            <span className="hidden sm:inline">{isUrdu ? "تازہ کریں" : "Refresh"}</span>
          </button>

          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="inline-flex items-center gap-2 rounded-2xl bg-[#0c3a2b] px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#15533e] transition cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>{isUrdu ? "نیا اسکول رجسٹر کریں" : "Register New School"}</span>
          </button>
        </div>
      </div>

      {/* 2. Platform KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Total Schools */}
        <div className="rounded-3xl bg-white p-5 border border-[#d7e6dc] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#5d7a6b]">
              {isUrdu ? "کل رجسٹرڈ اسکولز" : "Registered Schools"}
            </span>
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#0c3a2b]/10 text-[#0c3a2b]">
              <Building2 className="h-5 w-5" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-black text-[#0c3a2b]">
            {loadingStats ? "—" : statsData?.schools.total ?? 0}
          </p>
          <div className="mt-2 flex items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {statsData?.schools.active ?? 0} Active
            </span>
            {Boolean(statsData?.schools.suspended) && (
              <span className="inline-flex items-center gap-1 font-semibold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md">
                <XCircle className="h-3.5 w-3.5" />
                {statsData?.schools.suspended} Suspended
              </span>
            )}
          </div>
        </div>

        {/* Total Students Across All Schools */}
        <div className="rounded-3xl bg-white p-5 border border-[#d7e6dc] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#5d7a6b]">
              {isUrdu ? "طلباء کی کل تعداد" : "Total Students"}
            </span>
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#1f7a45]/10 text-[#1f7a45]">
              <GraduationCap className="h-5 w-5" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-black text-[#0c3a2b]">
            {loadingStats ? "—" : statsData?.platform_users.total_students ?? 0}
          </p>
          <p className="mt-2 text-xs text-[#5d7a6b]">Active across all school tenants</p>
        </div>

        {/* Total Teachers & Staff */}
        <div className="rounded-3xl bg-white p-5 border border-[#d7e6dc] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#5d7a6b]">
              {isUrdu ? "اساتذہ و اسٹاف" : "Teachers & Staff"}
            </span>
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#0c3a2b]/10 text-[#0c3a2b]">
              <Users className="h-5 w-5" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-black text-[#0c3a2b]">
            {loadingStats
              ? "—"
              : (statsData?.platform_users.total_teachers ?? 0) +
                (statsData?.platform_users.total_staff ?? 0)}
          </p>
          <p className="mt-2 text-xs text-[#5d7a6b]">
            {statsData?.platform_users.total_teachers ?? 0} Teachers • {statsData?.platform_users.total_staff ?? 0} Staff
          </p>
        </div>
      </div>

      {/* 3. Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3 rounded-2xl border border-[#d7e6dc] bg-white p-3.5 shadow-xs">
        <div className="relative w-full flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5d7a6b]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isUrdu ? "اسکول کا نام، کوڈ یا ای میل تلاش کریں..." : "Search school by name, code, or owner email..."}
            className="w-full rounded-xl border border-[#d7e6dc] bg-[#f9fbf9] py-2.5 pl-10 pr-4 text-xs font-medium text-[#10261c] placeholder:text-[#8ea89a] transition focus:border-[#0c3a2b] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#0c3a2b]"
          />
        </div>

        <div className="w-full sm:w-auto min-w-[190px]">
          <ModernSelect
            value={statusFilter}
            onChange={(val) => {
              setStatusFilter(val);
              setPage(1);
            }}
            options={[
              { value: "all", label: isUrdu ? "تمام اسٹیٹس" : "All Status" },
              {
                value: "active",
                label: isUrdu ? "فعال (Active)" : "Active Schools",
                badge: "Active",
              },
              {
                value: "suspended",
                label: isUrdu ? "معطل (Suspended)" : "Suspended",
                badge: "Suspended",
              },
            ]}
            size="md"
          />
        </div>
      </div>

      {/* 4. Schools Table */}
      <div className="rounded-3xl border border-[#d7e6dc] bg-white shadow-xs">
        {loadingSchools ? (
          <div className="py-20 text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#0c3a2b] border-t-transparent" />
            <p className="mt-3 text-xs font-semibold text-[#5d7a6b]">
              {isUrdu ? "اسکولز کی معلومات لوڈ ہو رہی ہیں..." : "Loading schools..."}
            </p>
          </div>
        ) : !schoolsData?.data || schoolsData.data.length === 0 ? (
          <div className="py-20 text-center">
            <Building2 className="mx-auto h-10 w-10 text-[#8ea89a]" />
            <p className="mt-2 text-sm font-bold text-[#10261c]">
              {isUrdu ? "کوئی اسکول نہیں ملا" : "No schools registered yet"}
            </p>
            <p className="mt-1 text-xs text-[#5d7a6b]">
              {isUrdu
                ? "اوپر دیے گئے بٹن سے نیا اسکول رجسٹر کریں۔"
                : "Click '+ Register New School' above to create your first school tenant."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto min-h-[280px] pb-14">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#d7e6dc] bg-[#f9fbf9] font-bold text-[#5d7a6b]">
                <tr>
                  <th className="px-5 py-3.5">{isUrdu ? "اسکول کا نام و کوڈ" : "School & Code"}</th>
                  <th className="px-5 py-3.5">{isUrdu ? "مالک / ایڈمن" : "Owner / Admin"}</th>
                  <th className="px-5 py-3.5">{isUrdu ? "پلان و گنجائش" : "Plan & Capacity"}</th>
                  <th className="px-5 py-3.5">{isUrdu ? "طلباء / اساتذہ" : "Live Students / Teachers"}</th>
                  <th className="px-5 py-3.5">{isUrdu ? "اسٹیٹس" : "Status"}</th>
                  <th className="px-5 py-3.5 text-right">{isUrdu ? "ایکشنز" : "Actions"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#d7e6dc]/60">
                {schoolsData.data.map((school) => {
                  const isActive = school.status === "active";
                  return (
                    <tr key={school.id} className="transition hover:bg-[#f3f7f4]/60">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white border border-[#d7e6dc] p-1 shadow-2xs overflow-hidden">
                            {school.logo_url ? (
                              <img
                                src={school.logo_url}
                                alt={school.name}
                                className="h-full w-full object-contain"
                              />
                            ) : (
                              <div
                                className="flex h-full w-full items-center justify-center rounded-lg font-black text-white text-xs shadow-2xs"
                                style={{ backgroundColor: "#0c3a2b" }}
                              >
                                {school.code.slice(0, 3)}
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="font-extrabold text-[#10261c] text-sm leading-tight">
                              {school.name}
                            </p>
                            <p className="text-[11px] font-mono text-[#5d7a6b] mt-0.5">
                              {school.code} • {school.address || "Karachi, PK"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-bold text-[#10261c]">{school.owner?.name || "School Admin"}</p>
                        <p className="text-[11px] text-[#5d7a6b]">{school.owner?.email || school.email || "—"}</p>
                        <p className="text-[11px] text-[#5d7a6b]">{school.owner?.phone || school.phone || "—"}</p>
                      </td>

                      <td className="px-5 py-4">
                        <span className="inline-block rounded-md bg-[#0c3a2b]/10 px-2 py-0.5 text-[11px] font-black uppercase text-[#0c3a2b]">
                          {school.plan}
                        </span>
                        <p className="text-[11px] text-[#5d7a6b] mt-1">
                          Max: {school.max_students} Students
                        </p>
                      </td>

                      <td className="px-5 py-4 font-semibold text-[#10261c]">
                        <span className="text-emerald-700 font-bold">{school.student_count ?? 0}</span> Students
                        <br />
                        <span className="text-amber-700 font-bold">{school.teacher_count ?? 0}</span> Teachers
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-black uppercase tracking-wider ${
                            isActive
                              ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200"
                              : "bg-rose-50 text-rose-800 ring-1 ring-rose-200"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              isActive ? "bg-emerald-600" : "bg-rose-600"
                            }`}
                          />
                          {school.status}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <div className="relative inline-block text-left">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveActionMenu(activeActionMenu === school.id ? null : school.id);
                            }}
                            className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#d7e6dc] bg-white text-[#5d7a6b] hover:bg-[#f3f7f4] hover:text-[#0c3a2b] transition cursor-pointer"
                            title={isUrdu ? "ایکشنز" : "Actions"}
                          >
                            <MoreVertical className="h-4 w-4" />
                          </button>

                          {activeActionMenu === school.id && (
                            <div
                              onClick={(e) => e.stopPropagation()}
                              className={`absolute ${isUrdu ? "left-0" : "right-0"} mt-2 w-48 rounded-2xl border border-[#d7e6dc] bg-white p-1.5 shadow-xl z-30`}
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  handleToggleStatus(school);
                                  setActiveActionMenu(null);
                                }}
                                className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold transition cursor-pointer ${
                                  isActive
                                    ? "text-rose-700 hover:bg-rose-50"
                                    : "text-emerald-700 hover:bg-emerald-50"
                                }`}
                              >
                                {isActive ? (
                                  <>
                                    <Ban className="h-4 w-4 text-rose-600" />
                                    <span>{isUrdu ? "اسکول معطل کریں" : "Suspend School"}</span>
                                  </>
                                ) : (
                                  <>
                                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                                    <span>{isUrdu ? "اسکول فعال کریں" : "Activate School"}</span>
                                  </>
                                )}
                              </button>

                              <div className="my-1 border-t border-[#d7e6dc]/60" />

                              <button
                                type="button"
                                onClick={() => {
                                  copyToClipboard(school.code);
                                  setActiveActionMenu(null);
                                }}
                                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#10261c] hover:bg-[#f3f7f4] transition cursor-pointer"
                              >
                                <Copy className="h-4 w-4 text-[#5d7a6b]" />
                                <span>{isUrdu ? "اسکول کوڈ کاپی کریں" : "Copy School Code"}</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  copyToClipboard(`${window.location.origin}/login`);
                                  setActiveActionMenu(null);
                                }}
                                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#10261c] hover:bg-[#f3f7f4] transition cursor-pointer"
                              >
                                <ExternalLink className="h-4 w-4 text-[#5d7a6b]" />
                                <span>{isUrdu ? "لاگ ان لنک کاپی کریں" : "Copy Login Link"}</span>
                              </button>
                            </div>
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
      </div>

      {/* 5. Create School Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl ring-1 ring-[#d7e6dc]">
            <div className="flex items-center justify-between border-b border-[#d7e6dc] pb-4">
              <div className="flex items-center gap-2">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#0c3a2b] text-white">
                  <Building2 className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-base font-extrabold text-[#0c3a2b]">
                    {isUrdu ? "نیا اسکول رجسٹر کریں (Create School)" : "Register New School Tenant"}
                  </h3>
                  <p className="text-xs text-[#5d7a6b]">
                    {isUrdu ? "اسکول کی تفصیلات اور ایڈمن لاگ ان اسائن کریں" : "Provide school details and owner credentials"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="rounded-lg p-1.5 text-[#5d7a6b] hover:bg-[#f3f7f4] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="mt-5 space-y-5">
              {/* SECTION A: School Profile */}
              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-[#0c3a2b] mb-3">
                  1. School Profile
                </h4>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-bold text-[#10261c]">
                      School Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. Al Harmain School System"
                      className="mt-1 w-full rounded-xl border border-[#d7e6dc] p-2.5 text-xs font-medium focus:border-[#0c3a2b] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#10261c]">
                      School Code <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.code}
                      onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                      placeholder="e.g. ALH-001"
                      className="mt-1 w-full rounded-xl border border-[#d7e6dc] p-2.5 text-xs font-mono uppercase focus:border-[#0c3a2b] focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-xs font-bold text-[#10261c]">Campus Address</label>
                    <input
                      type="text"
                      value={formData.address || ""}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      placeholder="e.g. R-114, Shah Town Phase-1, Bin Qasim Town, Karachi"
                      className="mt-1 w-full rounded-xl border border-[#d7e6dc] p-2.5 text-xs font-medium focus:border-[#0c3a2b] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#10261c]">Official Phone</label>
                    <input
                      type="text"
                      value={formData.phone || ""}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="e.g. 0300-1234567"
                      className="mt-1 w-full rounded-xl border border-[#d7e6dc] p-2.5 text-xs font-medium focus:border-[#0c3a2b] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#10261c]">Official School Email <span className="text-[#5d7a6b] font-normal">(Optional)</span></label>
                    <input
                      type="email"
                      value={formData.email || ""}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="info@school.edu.pk (Optional)"
                      className="mt-1 w-full rounded-xl border border-[#d7e6dc] p-2.5 text-xs font-medium focus:border-[#0c3a2b] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#10261c]">Subscription Plan</label>
                    <select
                      value={formData.plan}
                      onChange={(e) => setFormData({ ...formData, plan: e.target.value as SubscriptionPlan })}
                      className="mt-1 w-full rounded-xl border border-[#d7e6dc] p-2.5 text-xs font-semibold focus:border-[#0c3a2b] focus:outline-none"
                    >
                      <option value="starter">Starter (Up to 250 students)</option>
                      <option value="standard">Standard (Up to 500 students)</option>
                      <option value="premium">Premium (Up to 1500 students)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#10261c]">Max Student Limit</label>
                    <input
                      type="number"
                      value={formData.max_students}
                      onChange={(e) => setFormData({ ...formData, max_students: Number(e.target.value) })}
                      className="mt-1 w-full rounded-xl border border-[#d7e6dc] p-2.5 text-xs font-medium focus:border-[#0c3a2b] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION B: Owner Account Credentials */}
              <div className="rounded-2xl bg-[#f9fbf9] p-4 ring-1 ring-[#d7e6dc]">
                <h4 className="text-xs font-black uppercase tracking-wider text-[#0c3a2b] mb-3 flex items-center gap-1.5">
                  <KeyRound className="h-4 w-4" />
                  2. School Owner / Admin Credentials
                </h4>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-bold text-[#10261c]">
                      Owner Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.owner_name}
                      onChange={(e) => setFormData({ ...formData, owner_name: e.target.value })}
                      placeholder="e.g. Sir Haroon"
                      className="mt-1 w-full rounded-xl border border-[#d7e6dc] bg-white p-2.5 text-xs font-medium focus:border-[#0c3a2b] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#10261c]">
                      Owner Phone <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.owner_phone}
                      onChange={(e) => setFormData({ ...formData, owner_phone: e.target.value })}
                      placeholder="e.g. +923063529347"
                      className="mt-1 w-full rounded-xl border border-[#d7e6dc] bg-white p-2.5 text-xs font-medium focus:border-[#0c3a2b] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#10261c]">
                      Owner Login Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.owner_email}
                      onChange={(e) => setFormData({ ...formData, owner_email: e.target.value })}
                      placeholder="e.g. principal@alharmain.edu.pk"
                      className="mt-1 w-full rounded-xl border border-[#d7e6dc] bg-white p-2.5 text-xs font-medium focus:border-[#0c3a2b] focus:outline-none"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-[#10261c]">
                        Temporary Password <span className="text-red-500">*</span>
                      </label>
                      <button
                        type="button"
                        onClick={generateRandomPassword}
                        className="text-[10px] font-bold text-[#0c3a2b] hover:underline cursor-pointer"
                      >
                        Auto-generate
                      </button>
                    </div>
                    <input
                      type="text"
                      required
                      value={formData.owner_password}
                      onChange={(e) => setFormData({ ...formData, owner_password: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-[#d7e6dc] bg-white p-2.5 text-xs font-mono font-bold text-[#0c3a2b] focus:border-[#0c3a2b] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#d7e6dc]">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="rounded-xl px-4 py-2 text-xs font-bold text-[#5d7a6b] hover:bg-[#f3f7f4] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createSchoolMutation.isPending}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0c3a2b] px-6 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#15533e] transition disabled:opacity-60 cursor-pointer"
                >
                  {createSchoolMutation.isPending ? "Creating..." : "Create School & Email Credentials"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. Created Credentials Dialog (Copy-friendly) */}
      {createdCredentials && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl ring-1 ring-emerald-500">
            <div className="flex items-center gap-3 text-emerald-700">
              <CheckCircle2 className="h-7 w-7 shrink-0" />
              <div>
                <h3 className="text-base font-extrabold text-[#0c3a2b]">School Created Successfully!</h3>
                <p className="text-xs text-[#5d7a6b]">Credentials have been emailed via SMTP</p>
              </div>
            </div>

            <div className="mt-5 rounded-2xl bg-[#f4f8f5] p-4 text-xs space-y-2.5 border border-[#cce5d6]">
              <div>
                <span className="font-bold text-[#5d7a6b]">School:</span>
                <p className="font-extrabold text-[#10261c] text-sm">{createdCredentials.schoolName}</p>
              </div>
              <div>
                <span className="font-bold text-[#5d7a6b]">Portal Login URL:</span>
                <p className="font-mono text-[#0c3a2b] break-all">{createdCredentials.loginUrl}</p>
              </div>
              <div>
                <span className="font-bold text-[#5d7a6b]">Username / Email:</span>
                <p className="font-mono font-bold text-[#10261c]">{createdCredentials.email}</p>
              </div>
              <div>
                <span className="font-bold text-[#5d7a6b]">Temporary Password:</span>
                <p className="font-mono font-extrabold text-[#0c3a2b] bg-white p-1.5 rounded-lg border border-[#cce5d6]">
                  {createdCredentials.password}
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  copyToClipboard(
                    `Portal URL: ${createdCredentials.loginUrl}\nEmail: ${createdCredentials.email}\nPassword: ${createdCredentials.password}`,
                  )
                }
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0c3a2b] py-2.5 text-xs font-bold text-white hover:bg-[#15533e] cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Credentials</span>
              </button>
              <button
                type="button"
                onClick={() => setCreatedCredentials(null)}
                className="rounded-xl border border-[#d7e6dc] px-4 py-2.5 text-xs font-bold text-[#5d7a6b] hover:bg-[#f3f7f4] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
