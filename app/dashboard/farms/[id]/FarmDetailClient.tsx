"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Check,
  Copy,
  KeyRound,
  Power,
  ShieldAlert,
  Users,
  X,
  Eye,
  EyeOff,
  Lock,
} from "lucide-react";
import { toast } from "sonner";
import { farmsService, type ResetPasswordResponse } from "@/services/farms.service";
import { useTranslation } from "@/lib/i18n";
import type { AccountStatus } from "@/lib/api";

export function FarmDetailClient({ id }: { id: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { t, isUrdu } = useTranslation();

  // Strict synchronous role check
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("farm_dost_user");
        if (stored) {
          const u = JSON.parse(stored);
          return u.role === "admin";
        }
      } catch {}
    }
    return null;
  });

  // Role guard: Only admin can access this page
  useEffect(() => {
    try {
      const stored = localStorage.getItem("farm_dost_user");
      if (stored) {
        const u = JSON.parse(stored);
        if (u.role !== "admin") {
          setIsAuthorized(false);
          router.replace("/dashboard");
          return;
        }
        setIsAuthorized(true);
      } else {
        setIsAuthorized(false);
        router.replace("/dashboard");
      }
    } catch {
      setIsAuthorized(false);
      router.replace("/dashboard");
    }
  }, [router]);

  // Dialog states
  const [suspendModalOpen, setSuspendModalOpen] = useState(false);
  const [suspensionReason, setSuspensionReason] = useState("");
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  // Fetch Farm Detail (Strictly organization level)
  const farmQuery = useQuery({
    queryKey: ["farm", id],
    queryFn: () => farmsService.get(id),
    enabled: isAuthorized === true,
  });

  // Mutations
  const suspendMutation = useMutation({
    mutationFn: (reason: string) => farmsService.suspend(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["farm", id] });
      queryClient.invalidateQueries({ queryKey: ["farms"] });
      setSuspendModalOpen(false);
      setResetModalOpen(false);
      setSuspensionReason("");
      toast.warning(
        isUrdu
          ? "فارم اور تمام عملہ غیر فعال (Inactive) کردیا گیا!"
          : "Farm organization and associated staff have been set to Inactive.",
      );
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to deactivate farm.");
    },
  });

  const reactivateMutation = useMutation({
    mutationFn: () => farmsService.reactivate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["farm", id] });
      queryClient.invalidateQueries({ queryKey: ["farms"] });
      toast.success(
        isUrdu
          ? "فارم کامیابی سے دوبارہ فعال کردیا گیا!"
          : "Farm organization reactivated successfully!",
      );
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to activate farm.");
    },
  });

  const resetPasswordMutation = useMutation({
    mutationFn: (pass: string) => farmsService.resetPassword(id, pass),
    onSuccess: (data) => {
      setResetModalOpen(false);
      setNewPassword("");
      setConfirmPassword("");
      setPasswordError("");
      const ownerEmail = data.email || farmData?.owner?.email;
      toast.success(
        isUrdu
          ? `پاس ورڈ کامیابی سے تبدیل کردیا گیا اور ${ownerEmail ? `${ownerEmail} پر ای میل بھیج دی گئی` : "محفوظ ہوگیا"}!`
          : `Password reset successfully and emailed to ${ownerEmail || "owner"}!`,
      );
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to reset password.");
    },
  });

  const toggleEmployeeMutation = useMutation({
    mutationFn: ({
      employeeId,
      isActive,
    }: {
      employeeId: string;
      isActive: boolean;
    }) => farmsService.updateEmployeeStatus(id, employeeId, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["farm", id] });
      toast.success(
        isUrdu
          ? "اسٹاف اکاؤنٹ کا اسٹیٹس تبدیل کردیا گیا"
          : "Staff member status updated successfully.",
      );
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to update staff status.");
    },
  });

  if (!isAuthorized) {
    return null;
  }

  if (farmQuery.isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="flex items-center gap-2 text-slate-500 text-sm">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-900 border-t-transparent" />
          <span>{t("dashboard.loadingFarms", "Loading farm organization...")}</span>
        </div>
      </div>
    );
  }

  const farmData = farmQuery.data;
  if (!farmData || !farmData.farm) {
    return (
      <div className="space-y-4 p-8 text-center">
        <p className="text-slate-600 font-medium">
          {isUrdu ? "تنظیم نہیں ملی۔" : "Organization not found."}
        </p>
        <Link
          href="/dashboard/farms"
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
        >
          <ArrowLeft size={14} className="rtl:rotate-180" />
          <span>{t("dashboard.backToFarms", "Back to Farms")}</span>
        </Link>
      </div>
    );
  }

  const { farm, owner, employees, employeeCount } = farmData;

  const getStatusBadge = (status: AccountStatus | string) => {
    switch (status) {
      case "active":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            {t("dashboard.statusActive", "Active")}
          </span>
        );
      case "inactive":
      default:
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-950/10 px-3 py-0.5 text-xs font-semibold text-red-900 border border-red-800/30">
            <span className="h-1.5 w-1.5 rounded-full bg-red-800" />
            {t("dashboard.statusInactive", "Inactive")}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Breadcrumb & Action Toolbar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/farms"
            className="rounded-lg border border-slate-200 bg-white p-2 text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-colors shadow-2xs cursor-pointer"
            title={t("dashboard.backToFarms", "Back to Farms")}
          >
            <ArrowLeft size={16} className="rtl:rotate-180" />
          </Link>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">{farm.name}</h1>
            {getStatusBadge(farm.status)}
          </div>
        </div>

        {/* Action Controls for Admin */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Reset Password Button (Disabled when organization is inactive) */}
          <button
            type="button"
            disabled={farm.status === "inactive"}
            onClick={() => {
              if (farm.status === "inactive") return;
              setNewPassword("");
              setConfirmPassword("");
              setPasswordError("");
              setResetModalOpen(true);
            }}
            title={
              farm.status === "inactive"
                ? (isUrdu
                    ? "غیر فعال تنظیم کے لیے پاس ورڈ تبدیل نہیں کیا جا سکتا"
                    : "Cannot reset password for an inactive organization")
                : undefined
            }
            className={`inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold shadow-2xs transition-colors ${
              farm.status === "inactive"
                ? "opacity-40 cursor-not-allowed text-slate-400"
                : "text-slate-700 hover:bg-slate-50 cursor-pointer"
            }`}
          >
            <KeyRound size={14} className={farm.status === "inactive" ? "text-slate-300" : "text-slate-500"} />
            <span>{t("dashboard.btnResetPassword", "Reset Owner Password")}</span>
          </button>

          {/* Activate or Deactivate Button */}
          {farm.status === "inactive" ? (
            <button
              type="button"
              onClick={() => reactivateMutation.mutate()}
              disabled={reactivateMutation.isPending}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-2xs hover:bg-emerald-700 transition-colors cursor-pointer"
            >
              <Power size={14} />
              <span>
                {reactivateMutation.isPending
                  ? (isUrdu ? "بحال ہو رہا ہے..." : "Activating...")
                  : t("dashboard.btnActivateFarm", "Activate Organization")}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSuspendModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-800/30 bg-red-950/10 px-3.5 py-2 text-xs font-semibold text-red-900 hover:bg-red-950/20 transition-colors cursor-pointer"
            >
              <ShieldAlert size={14} className="text-red-800" />
              <span>{t("dashboard.btnDeactivateFarm", "Deactivate Farm")}</span>
            </button>
          )}
        </div>
      </div>

      {/* Single Unified Organization & Owner Profile Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Farm Name */}
          <div className="space-y-1">
            <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
              {t("dashboard.labelFarmName", "Dairy Farm Name")}
            </span>
            <p className="text-sm font-semibold text-slate-900">{farm.name}</p>
          </div>

          {/* Location */}
          <div className="space-y-1">
            <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
              {t("dashboard.labelLocation", "Location")}
            </span>
            <p className="text-sm font-semibold text-slate-900">
              {farm.location || (isUrdu ? "مقام درج نہیں" : "Not specified")}
            </p>
          </div>

          {/* Registered On */}
          <div className="space-y-1">
            <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
              {t("dashboard.registeredOn", "Registered On")}
            </span>
            <p className="text-sm font-semibold text-slate-900">
              {farm.createdAt
                ? new Date(farm.createdAt).toLocaleDateString(isUrdu ? "ur-PK" : "en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })
                : "—"}
            </p>
          </div>

          {/* Status */}
          <div className="space-y-1">
            <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
              {t("dashboard.colStatus", "Status")}
            </span>
            <div>{getStatusBadge(farm.status)}</div>
          </div>

          {/* Owner Full Name */}
          <div className="space-y-1 pt-3 sm:border-t sm:border-slate-100">
            <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
              {t("dashboard.labelOwnerName", "Owner Name")}
            </span>
            <p className="text-sm font-semibold text-slate-900">{owner?.name || (isUrdu ? "کوئی نام نہیں" : "—")}</p>
          </div>

          {/* Owner Phone */}
          <div className="space-y-1 pt-3 sm:border-t sm:border-slate-100">
            <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
              {t("dashboard.colPhone", "Phone")}
            </span>
            <p className="text-sm font-semibold font-mono text-slate-900">{owner?.phone || (isUrdu ? "کوئی فون نہیں" : "—")}</p>
          </div>

          {/* Owner Email */}
          <div className="space-y-1 pt-3 sm:border-t sm:border-slate-100 lg:col-span-2">
            <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
              {t("dashboard.labelEmail", "Owner Email")}
            </span>
            <p className="text-sm font-semibold text-slate-900">{owner?.email || (isUrdu ? "ای میل رجسٹرڈ نہیں" : "No email registered")}</p>
          </div>
        </div>
      </div>

      {/* Farm Employees / Staff Table Section */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-slate-100 gap-2">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
              <Users size={16} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">{t("dashboard.staffSectionTitle", "Farm Staff & Employees")}</h3>
            </div>
          </div>

          <div className="text-xs font-medium text-slate-600">
            {t("dashboard.totalEnrolled", "Total Enrolled:")}{" "}
            <strong className="text-slate-900">{employeeCount}</strong>
          </div>
        </div>

        {/* Staff Table */}
        <div className="mt-4 overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-200/85 border-b border-slate-300 text-[11px] font-bold uppercase tracking-wider text-slate-800">
                <tr>
                  <th className="py-3 px-4 border-r border-slate-300/70">{t("dashboard.colStaffName", "Staff Name")}</th>
                  <th className="py-3 px-4 border-r border-slate-300/70">{t("dashboard.colStaffPhone", "Phone Number")}</th>
                  <th className="py-3 px-4 border-r border-slate-300/70">{t("dashboard.colStaffStatus", "Status")}</th>
                  <th className="py-3 px-4 border-r border-slate-300/70">{t("dashboard.colStaffEnrolled", "Enrolled Date")}</th>
                  <th className="py-3 px-4 text-right rtl:text-left">{t("dashboard.colStaffAction", "Access Action")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {employees.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-500">
                      <div className="flex flex-col items-center justify-center gap-1.5">
                        <Users size={18} className="text-slate-400" />
                        <p className="text-xs font-medium text-slate-700">
                          {t("dashboard.noStaffEnrolled", "No staff members enrolled yet")}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {t(
                            "dashboard.noStaffEnrolledSub",
                            "Employees added by the farm owner will appear here.",
                          )}
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  employees.map((emp) => (
                    <tr key={emp.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 font-semibold text-slate-900 border-r border-slate-100">
                        {emp.name}
                      </td>
                      <td className="py-3 px-4 border-r border-slate-100 font-mono text-slate-700">
                        {emp.phone || (isUrdu ? "کوئی فون نہیں" : "No phone registered")}
                      </td>
                      <td className="py-3 px-4 border-r border-slate-100">
                        {emp.isActive ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 border border-emerald-200">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            {t("dashboard.statusActive", "Active")}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-red-950/10 px-2 py-0.5 text-[10px] font-semibold text-red-900 border border-red-800/30">
                            <span className="h-1.5 w-1.5 rounded-full bg-red-800" />
                            {t("dashboard.statusInactive", "Inactive")}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 border-r border-slate-100 text-slate-500">
                        {emp.createdAt
                          ? new Date(emp.createdAt).toLocaleDateString(isUrdu ? "ur-PK" : "en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })
                          : "—"}
                      </td>
                      <td className="py-3 px-4 text-right rtl:text-left">
                        <button
                          type="button"
                          onClick={() =>
                            toggleEmployeeMutation.mutate({
                              employeeId: emp.id,
                              isActive: !emp.isActive,
                            })
                          }
                          disabled={toggleEmployeeMutation.isPending}
                          className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                            emp.isActive
                              ? "border border-red-800/30 bg-red-950/10 text-red-900 hover:bg-red-950/20"
                              : "border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                          }`}
                        >
                          <Power size={11} />
                          <span>
                            {emp.isActive
                              ? t("dashboard.btnDeactivate", "Deactivate")
                              : t("dashboard.btnActivate", "Activate")}
                          </span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Deactivate Farm Modal (Smooth, Dark Red, Clean) */}
      {suspendModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => !suspendMutation.isPending && setSuspendModalOpen(false)}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity duration-200 ease-out"
          />
          <div className="relative w-full max-w-md rounded-2xl border border-red-800/30 bg-white p-6 shadow-2xl z-10 transition-all duration-200 ease-out transform scale-100">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-red-100">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-red-800 text-white flex items-center justify-center shadow-xs">
                  <ShieldAlert size={20} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {t("dashboard.modalDeactivateTitle", "Deactivate Farm Organization")}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSuspendModalOpen(false)}
                disabled={suspendMutation.isPending}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <p className="mt-3.5 text-xs text-slate-600 leading-relaxed">
              {t(
                "dashboard.deactivateWarning",
                "Deactivating this organization will set status to Inactive and immediately block the farm owner and all staff members from signing in.",
              )}
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!suspensionReason.trim()) {
                  toast.error(isUrdu ? "براہ کرم غیر فعال کرنے کی وجہ درج کریں۔" : "Please enter a deactivation reason.");
                  return;
                }
                suspendMutation.mutate(suspensionReason);
              }}
              className="mt-4 space-y-4"
            >
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-800">
                  {t("dashboard.labelDeactivateReason", "Deactivation Reason")} <span className="text-red-800">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={suspensionReason}
                  onChange={(e) => setSuspensionReason(e.target.value)}
                  placeholder={isUrdu ? "مثال: عدم ادائیگی، معاہدے کا جائزہ، یا مالک کی عارضی درخواست..." : "e.g. Non-payment, contract review, or owner requested temporary pause..."}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-900 outline-none transition focus:border-red-800 focus:bg-white resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSuspendModalOpen(false)}
                  disabled={suspendMutation.isPending}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  {t("dashboard.btnCancel", "Cancel")}
                </button>
                <button
                  type="submit"
                  disabled={suspendMutation.isPending || !suspensionReason.trim()}
                  className="rounded-lg bg-red-800 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-red-900 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {suspendMutation.isPending
                    ? (isUrdu ? "غیر فعال ہو رہا ہے..." : "Deactivating...")
                    : t("dashboard.btnConfirmDeactivate", "Confirm Deactivation")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Password Modal (Only allowed and rendered when organization is active) */}
      {resetModalOpen && farm.status === "active" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => !resetPasswordMutation.isPending && setResetModalOpen(false)}
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm transition-opacity duration-200"
          />
          <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl z-10 transition-all duration-200 animate-in fade-in zoom-in-95">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
                  <KeyRound size={20} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {t("dashboard.modalResetTitle", "Reset Owner Password")}
                  </h3>
                  <p className="text-[11px] text-slate-500 font-medium">
                    {owner?.email
                      ? (isUrdu
                          ? `نیا پاس ورڈ مالک کے ای میل (${owner.email}) پر بھیجا جائے گا`
                          : `New password will be emailed to ${owner.email}`)
                      : (isUrdu
                          ? "مالک کے لیے نیا پاس ورڈ سیٹ کریں"
                          : "Set a new password for the farm owner")}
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

            {/* Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setPasswordError("");

                if (newPassword.length < 6) {
                  setPasswordError(
                    isUrdu
                      ? "پاس ورڈ کم از کم 6 حروف پر مشتمل ہونا چاہیے"
                      : "Password must be at least 6 characters long",
                  );
                  return;
                }

                if (newPassword !== confirmPassword) {
                  setPasswordError(
                    isUrdu
                      ? "پاس ورڈ کی تصدیق مماثل نہیں ہے"
                      : "Passwords do not match",
                  );
                  return;
                }

                resetPasswordMutation.mutate(newPassword);
              }}
              className="mt-4 space-y-4"
            >
              {/* New Password Input */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  {t("dashboard.labelNewPassword", "New Password")} <span className="text-red-600">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      setPasswordError("");
                    }}
                    placeholder={isUrdu ? "نیا پاس ورڈ درج کریں" : "Enter new password"}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-3 pr-10 text-xs text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Confirm Password Input */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  {t("dashboard.labelConfirmPassword", "Confirm Password")} <span className="text-red-600">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setPasswordError("");
                    }}
                    placeholder={isUrdu ? "پاس ورڈ کی تصدیق درج کریں" : "Re-enter new password"}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-3 pr-10 text-xs text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    aria-label="Toggle confirm password visibility"
                  >
                    {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Error Alert */}
              {passwordError && (
                <div className="rounded-lg bg-red-50 border border-red-200 p-2.5 text-xs text-red-700">
                  {passwordError}
                </div>
              )}

              {/* Buttons */}
              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setResetModalOpen(false)}
                  disabled={resetPasswordMutation.isPending}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  {t("dashboard.btnCancel", "Cancel")}
                </button>
                <button
                  type="submit"
                  disabled={resetPasswordMutation.isPending || !newPassword || !confirmPassword}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-slate-800 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {resetPasswordMutation.isPending ? (
                    <>
                      <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      <span>{isUrdu ? "محفوظ ہو رہا ہے..." : "Updating..."}</span>
                    </>
                  ) : (
                    <span>{t("dashboard.btnUpdatePassword", "Update & Send Email")}</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
