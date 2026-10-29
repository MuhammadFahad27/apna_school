"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  X,
  Building2,
  Mail,
  MapPin,
  User,
  Phone,
  ArrowRight,
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Check,
  Copy,
  KeyRound,
  Users,
  Calendar,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import { farmsService, type CreateOwnerResponse } from "@/services/farms.service";
import { useTranslation } from "@/lib/i18n";
import type { AccountStatus } from "@/lib/api";

export default function FarmsPage() {
  const queryClient = useQueryClient();
  const { t, isUrdu } = useTranslation();

  // Filter & Search states
  const [modalOpen, setModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);
  const statusDropdownRef = useRef<HTMLDivElement>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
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

  const statusOptions = [
    { value: "all", label: t("dashboard.allStatuses", "All Statuses"), color: "bg-slate-400" },
    { value: "active", label: t("dashboard.statusActive", "Active"), color: "bg-emerald-500" },
    { value: "inactive", label: t("dashboard.statusInactive", "Inactive"), color: "bg-rose-500" },
  ];

  const selectedStatus =
    statusOptions.find((opt) => opt.value === statusFilter) || statusOptions[0];

  // Created credentials modal state
  const [createdCredentials, setCreatedCredentials] = useState<CreateOwnerResponse | null>(null);
  const [copied, setCopied] = useState(false);

  // Create form state
  const [form, setForm] = useState({
    ownerName: "",
    phone: "",
    email: "",
    farmName: "",
    location: "",
  });

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setCurrentPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Reset page when filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter]);

  // Backend Paginated Query with filters
  const farmsQuery = useQuery({
    queryKey: [
      "farms",
      {
        page: currentPage,
        limit: pageSize,
        search: debouncedSearch,
        status: statusFilter,
      },
    ],
    queryFn: () =>
      farmsService.list({
        page: currentPage,
        limit: pageSize,
        search: debouncedSearch,
        status: statusFilter,
      }),
  });

  const createFarm = useMutation({
    mutationFn: farmsService.createOwner,
    onSuccess: (data) => {
      const targetEmail = form.email;
      setCreatedCredentials(data);
      setForm({ ownerName: "", phone: "", email: "", farmName: "", location: "" });
      setModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ["farms"] });
      toast.success(
        isUrdu
          ? `فارم بن گیا اور لاگ ان تفصیلات ${targetEmail} پر بھیج دی گئیں!`
          : `Farm and owner created! Login credentials sent to ${targetEmail}`,
      );
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "Failed to create farm owner.",
      );
    },
  });

  const handleCopyCredentials = () => {
    if (!createdCredentials) return;
    const text = `Farm Dost Login Credentials\n--------------------------\nFarm: ${createdCredentials.farm.name}\nOwner: ${createdCredentials.owner.name}\nLogin ID (Phone): ${createdCredentials.owner.phone}\n${createdCredentials.owner.email ? `Email: ${createdCredentials.owner.email}\n` : ""}Temporary Password: ${createdCredentials.temporaryPassword}\n--------------------------\nPlease log in and change your password upon first login.`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success(isUrdu ? "معلومات کاپی ہوگئیں!" : "Credentials copied to clipboard!");
    setTimeout(() => setCopied(false), 2500);
  };

  const farmsData = farmsQuery.data;
  const items = farmsData?.items || [];
  const total = farmsData?.total || 0;
  const totalPages = farmsData?.totalPages || 1;

  const startRecord = total === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endRecord = Math.min(currentPage * pageSize, total);

  const getStatusBadge = (status: AccountStatus | string) => {
    switch (status) {
      case "active":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            {t("dashboard.statusActive", "Active")}
          </span>
        );
      case "inactive":
      default:
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700 border border-rose-200">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
            {t("dashboard.statusInactive", "Inactive")}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header Line: Title Only without bottom line */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          {t("dashboard.farmsTitle", "Dairy Farms")}
        </h1>
      </div>

      {/* Main Table Container */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        {/* Controls: Search Bar, Component-based Status Dropdown, & Create Farm Button Inside Card */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-slate-100">
          <div className="flex flex-wrap items-center gap-3">
            {/* Search Bar */}
            <div className="relative w-full sm:w-72">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 rtl:left-auto rtl:right-3"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t("dashboard.searchPlaceholder", "Search farm, owner, phone, city...")}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-xs text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white rtl:pl-3 rtl:pr-9"
              />
            </div>

            {/* Custom Component-based Status Dropdown (No highlight on click) */}
            <div className="relative" ref={statusDropdownRef}>
              <button
                type="button"
                onClick={() => setStatusDropdownOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 py-2.5 px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer select-none outline-none focus:outline-none focus:ring-0 active:outline-none focus-visible:outline-none"
              >
                <span className={`h-2 w-2 rounded-full ${selectedStatus.color}`} />
                <span>{selectedStatus.label}</span>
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
                      className={`flex w-full items-center justify-between px-3 py-2 text-xs transition-colors cursor-pointer select-none outline-none focus:outline-none focus:ring-0 ${
                        statusFilter === opt.value
                          ? "bg-slate-50 text-slate-900 font-semibold"
                          : "text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className={`h-2 w-2 rounded-full ${opt.color}`} />
                        <span>{opt.label}</span>
                      </div>
                      {statusFilter === opt.value && <Check size={14} className="text-slate-900" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Create Farm Button Inside Card */}
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-slate-800 transition-all active:scale-[0.98] cursor-pointer shrink-0"
          >
            <Plus size={16} />
            <span>{t("dashboard.createFarm", "Create Farm")}</span>
          </button>
        </div>

        {/* Table with Crisp Borders and Darker Header */}
        <div className="mt-4 overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-200/85 border-b border-slate-300 text-[11px] font-bold uppercase tracking-wider text-slate-800">
                <tr>
                  <th className="py-3 px-4 border-r border-slate-300/70 whitespace-nowrap">{t("dashboard.colOwnerName", "Owner Name")}</th>
                  <th className="py-3 px-4 border-r border-slate-300/70 whitespace-nowrap">{t("dashboard.colPhone", "Phone (Login ID)")}</th>
                  <th className="py-3 px-4 border-r border-slate-300/70 whitespace-nowrap">{t("dashboard.colFarmName", "Dairy Farm")}</th>
                  <th className="py-3 px-4 border-r border-slate-300/70 whitespace-nowrap">{t("dashboard.colCity", "Location")}</th>
                  <th className="py-3 px-4 border-r border-slate-300/70 whitespace-nowrap">{t("dashboard.colStatus", "Status")}</th>
                  <th className="py-3 px-4 border-r border-slate-300/70 whitespace-nowrap">{t("dashboard.colCreationDate", "Creation Date")}</th>
                  <th className="py-3 px-4 border-r border-slate-300/70 text-center whitespace-nowrap">{t("dashboard.colStaffCount", "Staff Count")}</th>
                  <th className="py-3 px-4 text-right rtl:text-left whitespace-nowrap">{t("dashboard.colAction", "Action")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {farmsQuery.isLoading && (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-500">
                      <div className="flex items-center justify-center gap-2">
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-900 border-t-transparent" />
                        <span>{t("dashboard.loadingFarms", "Loading organizations...")}</span>
                      </div>
                    </td>
                  </tr>
                )}

                {/* Empty State */}
                {!farmsQuery.isLoading && items.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-14 text-center">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                          <Building2 size={20} />
                        </div>
                        <p className="text-sm font-semibold text-slate-900">
                          {isUrdu ? "کوئی فارم نہیں ملا" : "No organizations found"}
                        </p>
                        <p className="text-xs text-slate-500 max-w-sm">
                          {isUrdu
                            ? "تلاش کے مطابق کوئی فارم یا مالک نہیں ملا۔ اوپر موجود 'نیا فارم شامل کریں' کا بٹن استعمال کریں۔"
                            : "There are no farms matching your criteria. Click '+ Create Farm' above to register a new owner and organization."}
                        </p>
                      </div>
                    </td>
                  </tr>
                )}

                {!farmsQuery.isLoading &&
                  items.map((farm) => (
                    <tr key={farm.id} className="hover:bg-slate-50/80 transition-colors">
                      {/* 1. Owner Name */}
                      <td className="py-3.5 px-4 font-semibold text-slate-900 border-r border-slate-100 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <div className="h-7 w-7 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs">
                            {farm.owner?.name?.[0]?.toUpperCase() || farm.name[0]?.toUpperCase() || "O"}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900">{farm.owner?.name || (isUrdu ? "کوئی نام نہیں" : "No Owner Assigned")}</p>
                            {farm.owner?.email && (
                              <p className="text-[10px] text-slate-400 font-normal">{farm.owner.email}</p>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* 2. Phone / Login ID */}
                      <td className="py-3.5 px-4 border-r border-slate-100 whitespace-nowrap font-mono text-slate-700">
                        <div className="flex items-center gap-1.5">
                          <Phone size={12} className="text-emerald-600 shrink-0" />
                          <span>{farm.owner?.phone || (isUrdu ? "کوئی فون نہیں" : "—")}</span>
                        </div>
                      </td>

                      {/* 3. Farm Name */}
                      <td className="py-3.5 px-4 font-medium text-slate-900 border-r border-slate-100 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Building2 size={13} className="text-slate-400 shrink-0" />
                          <span>{farm.name}</span>
                        </div>
                      </td>

                      {/* 4. City / Location */}
                      <td className="py-3.5 px-4 border-r border-slate-100 whitespace-nowrap text-slate-600">
                        <div className="flex items-center gap-1">
                          <MapPin size={12} className="text-slate-400 shrink-0" />
                          <span>{farm.location || (isUrdu ? "مقام درج نہیں" : "Not specified")}</span>
                        </div>
                      </td>

                      {/* 5. Status */}
                      <td className="py-3.5 px-4 border-r border-slate-100 whitespace-nowrap">
                        <div>
                          {getStatusBadge(farm.status)}
                          {farm.status === "inactive" && farm.suspensionReason && (
                            <p className="text-[10px] text-amber-700 line-clamp-1 mt-1 max-w-[140px]" title={farm.suspensionReason}>
                              {farm.suspensionReason}
                            </p>
                          )}
                        </div>
                      </td>

                      {/* 6. Creation Date */}
                      <td className="py-3.5 px-4 border-r border-slate-100 whitespace-nowrap text-slate-600">
                        <div className="flex items-center gap-1.5">
                          <Calendar size={12} className="text-slate-400 shrink-0" />
                          <span>
                            {farm.createdAt
                              ? new Date(farm.createdAt).toLocaleDateString(isUrdu ? "ur-PK" : "en-US", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })
                              : "—"}
                          </span>
                        </div>
                      </td>

                      {/* 7. Staff Count */}
                      <td className="py-3.5 px-4 border-r border-slate-100 text-center whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                          <Users size={12} className="text-slate-500" />
                          {farm.employeeCount ?? 0}
                        </span>
                      </td>

                      {/* 8. Action */}
                      <td className="py-3.5 px-4 text-right rtl:text-left whitespace-nowrap">
                        <Link
                          href={`/dashboard/farms/${farm.id}`}
                          className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-slate-900 hover:text-slate-950 transition-all shadow-2xs"
                        >
                          <span>{t("dashboard.btnManage", "Manage")}</span>
                          <ArrowRight size={13} className="rtl:rotate-180" />
                        </Link>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Backend Pagination Bar */}
        {total > 0 && (
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-3 border-t border-slate-100">
            <p className="text-xs text-slate-500">
              {isUrdu
                ? `کل ${total} تنظیموں میں سے ${startRecord} تا ${endRecord} دکھائی جا رہی ہیں`
                : `Showing ${startRecord} to ${endRecord} of ${total} organizations`}
            </p>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                disabled={currentPage === 1 || farmsQuery.isFetching}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-2xs cursor-pointer"
              >
                <ChevronLeft size={14} className="rtl:rotate-180" />
                <span>{t("dashboard.previous", "Previous")}</span>
              </button>

              {/* Page Numbers */}
              <div className="flex items-center gap-1 px-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    disabled={farmsQuery.isFetching}
                    className={`h-7 w-7 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      currentPage === page
                        ? "bg-slate-900 text-white shadow-2xs"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {page}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                disabled={currentPage === totalPages || farmsQuery.isFetching}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-2xs cursor-pointer"
              >
                <span>{t("dashboard.next", "Next")}</span>
                <ChevronRight size={14} className="rtl:rotate-180" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Create Farm Owner Modal (Single Form, Atomic Transaction) */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => !createFarm.isPending && setModalOpen(false)}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
          />

          <div className="relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl transition-all z-10">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-lg bg-slate-900 text-white flex items-center justify-center shadow-2xs">
                  <Building2 size={18} />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 tracking-tight">
                    {t("dashboard.modalCreateTitle", "Register Farm & Owner")}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                disabled={createFarm.isPending}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            {/* Form */}
            <form
              onSubmit={(event) => {
                event.preventDefault();
                createFarm.mutate({
                  ownerName: form.ownerName,
                  phone: form.phone,
                  email: form.email,
                  farmName: form.farmName,
                  location: form.location,
                });
              }}
              className="mt-5 space-y-4"
            >
              {/* Owner Full Name */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  {t("dashboard.labelOwnerName", "Owner Full Name")}{" "}
                  <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <User
                    size={14}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 rtl:left-auto rtl:right-3"
                  />
                  <input
                    type="text"
                    required
                    value={form.ownerName}
                    onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
                    placeholder="e.g. Chaudhry Tariq Gujjar"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-xs text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white rtl:pl-3 rtl:pr-9"
                  />
                </div>
              </div>

              {/* Phone (Login ID) */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  {t("dashboard.labelPhone", "Phone Number (Primary Login ID)")}{" "}
                  <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Phone
                    size={14}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 rtl:left-auto rtl:right-3"
                  />
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="e.g. 03001234567"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-xs text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white rtl:pl-3 rtl:pr-9 font-mono"
                  />
                </div>
              </div>

              {/* Email (Required) */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  {t("dashboard.labelEmail", "Owner Email Address")}{" "}
                  <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Mail
                    size={14}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 rtl:left-auto rtl:right-3"
                  />
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="e.g. owner@dairyfarm.com"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-xs text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white rtl:pl-3 rtl:pr-9"
                  />
                </div>
              </div>

              {/* Farm Name & Location Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    {t("dashboard.labelFarmName", "Dairy Farm Name")}{" "}
                    <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Building2
                      size={14}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 rtl:left-auto rtl:right-3"
                    />
                    <input
                      type="text"
                      required
                      value={form.farmName}
                      onChange={(e) => setForm({ ...form, farmName: e.target.value })}
                      placeholder="e.g. Al-Rehman Dairy Farm"
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-xs text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white rtl:pl-3 rtl:pr-9"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    {t("dashboard.labelLocation", "Location")}{" "}
                    <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <MapPin
                      size={14}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 rtl:left-auto rtl:right-3"
                    />
                    <input
                      type="text"
                      required
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                      placeholder="e.g. Sahiwal, Punjab"
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-xs text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white rtl:pl-3 rtl:pr-9"
                    />
                  </div>
                </div>
              </div>

              {/* Error Display */}
              {createFarm.error && (
                <p className="rounded-lg bg-red-50 p-2.5 text-xs text-red-600">
                  {createFarm.error.message}
                </p>
              )}

              {/* Modal Buttons */}
              <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={createFarm.isPending}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  {t("dashboard.btnCancel", "Cancel")}
                </button>
                <button
                  type="submit"
                  disabled={createFarm.isPending}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-slate-800 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {createFarm.isPending ? (
                    <>
                      <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      <span>{t("dashboard.btnCreating", "Creating...")}</span>
                    </>
                  ) : (
                    <span>{t("dashboard.btnCreateAccount", "Create Account & Farm")}</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Credentials Generated Modal (Displayed Once to Admin) */}
      {createdCredentials && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setCreatedCredentials(null)}
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm transition-opacity"
          />

          <div className="relative w-full max-w-md rounded-2xl border border-emerald-300 bg-white p-6 shadow-2xl transition-all z-10">
            {/* Header */}
            <div className="flex items-center gap-3 pb-3 border-b border-emerald-100">
              <div className="h-10 w-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center shadow-xs">
                <KeyRound size={20} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {t("dashboard.credsTitle", "Owner Credentials Generated")}
                </h3>
                <p className="text-[11px] text-emerald-700 font-medium">
                  {t("dashboard.credsSubtitle", "Temporary password shown ONCE for security")}
                </p>
              </div>
            </div>

            {/* Callout Notice */}
            <div className="mt-4 rounded-lg bg-emerald-50 border border-emerald-200 p-3 flex items-start gap-2 text-emerald-900 text-xs">
              <Mail size={16} className="shrink-0 mt-0.5 text-emerald-600" />
              <span>
                {isUrdu
                  ? `لاگ ان کی تفصیلات مالک کے ای میل ایڈریس (${createdCredentials.owner.email}) پر بھیج دی گئی ہیں۔ آپ یہاں سے بھی کاپی کر سکتے ہیں۔`
                  : `Credentials have been dispatched to the owner's email address (${createdCredentials.owner.email}). You can also copy them directly.`}
              </span>
            </div>

            {/* Credentials Card */}
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                <span className="text-slate-500 font-sans">{t("dashboard.labelFarmName", "Dairy Farm Name")}:</span>
                <span className="font-semibold text-slate-900 font-sans">{createdCredentials.farm.name}</span>
              </div>
              <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                <span className="text-slate-500 font-sans">{t("dashboard.labelOwnerName", "Owner Full Name")}:</span>
                <span className="font-semibold text-slate-900 font-sans">{createdCredentials.owner.name}</span>
              </div>
              <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                <span className="text-slate-500 font-sans">{t("dashboard.primaryLoginId", "Primary Login ID (Phone)")}:</span>
                <span className="font-bold text-emerald-700">{createdCredentials.owner.phone}</span>
              </div>
              {createdCredentials.owner.email && (
                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <span className="text-slate-500 font-sans">{t("dashboard.email", "Email")}:</span>
                  <span className="text-slate-800">{createdCredentials.owner.email}</span>
                </div>
              )}
              <div className="flex items-center justify-between pt-1 bg-white p-2.5 rounded-lg border border-emerald-200">
                <span className="text-slate-600 font-sans text-[11px]">{t("dashboard.credsPassword", "Temporary Password:")}</span>
                <span className="font-bold text-sm text-slate-900 tracking-wider">
                  {createdCredentials.temporaryPassword}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={handleCopyCredentials}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700 transition-colors cursor-pointer"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>{copied ? t("dashboard.copied", "Copied!") : t("dashboard.btnCopyCreds", "Copy Credentials")}</span>
              </button>
              <button
                type="button"
                onClick={() => setCreatedCredentials(null)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                {t("dashboard.btnCloseDone", "Close & Done")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
