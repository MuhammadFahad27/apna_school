"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Building2,
  Calendar,
  Check,
  Copy,
  KeyRound,
  Mail,
  MapPin,
  Phone,
  Power,
  ShieldAlert,
  Trash2,
  User,
  Users,
  AlertTriangle,
  Lock,
} from "lucide-react";
import { toast } from "sonner";
import { farmsService, type ResetPasswordResponse } from "@/services/farms.service";
import { useTranslation } from "@/lib/i18n";
import type { AccountStatus } from "@/lib/api";

export function FarmDetailClient({ id }: { id: string }) {
  const queryClient = useQueryClient();
  const { t, isUrdu } = useTranslation();

  // Dialog states
  const [suspendModalOpen, setSuspendModalOpen] = useState(false);
  const [suspensionReason, setSuspensionReason] = useState("");
  const [archiveModalOpen, setArchiveModalOpen] = useState(false);
  const [archiveConfirmationInput, setArchiveConfirmationInput] = useState("");
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetResult, setResetResult] = useState<ResetPasswordResponse | null>(null);
  const [copiedReset, setCopiedReset] = useState(false);

  // Fetch Farm Detail (Strictly organization level)
  const farmQuery = useQuery({
    queryKey: ["farm", id],
    queryFn: () => farmsService.get(id),
  });

  // Mutations
  const suspendMutation = useMutation({
    mutationFn: (reason: string) => farmsService.suspend(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["farm", id] });
      queryClient.invalidateQueries({ queryKey: ["farms"] });
      setSuspendModalOpen(false);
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
    mutationFn: () => farmsService.resetPassword(id),
    onSuccess: (data) => {
      setResetResult(data);
      setResetModalOpen(true);
      toast.success(
        isUrdu
          ? "نیا پاس ورڈ بن گیا!"
          : "Temporary password generated successfully!",
      );
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to reset password.");
    },
  });

  const archiveMutation = useMutation({
    mutationFn: (confirmation: string) => farmsService.archive(id, confirmation),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["farm", id] });
      queryClient.invalidateQueries({ queryKey: ["farms"] });
      setArchiveModalOpen(false);
      setArchiveConfirmationInput("");
      toast.info(
        isUrdu
          ? "فارم غیر فعال (Inactive) کردیا گیا، ڈیٹا محفوظ رہے گا"
          : "Farm organization set to Inactive. Data remains safely preserved.",
      );
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to archive farm.");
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

  const handleCopyResetCredentials = () => {
    if (!resetResult || !farmData) return;
    const text = `Farm Dost Password Reset\n--------------------------\nFarm: ${farmData.farm.name}\nOwner: ${resetResult.ownerName}\nLogin ID (Phone): ${resetResult.phone}\nNew Temporary Password: ${resetResult.temporaryPassword}\n--------------------------\nPlease log in and update your password immediately.`;
    navigator.clipboard.writeText(text);
    setCopiedReset(true);
    toast.success(isUrdu ? "پاس ورڈ کاپی ہوگیا!" : "Password copied to clipboard!");
    setTimeout(() => setCopiedReset(false), 2500);
  };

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
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            {t("dashboard.statusActive", "Active")}
          </span>
        );
      case "inactive":
      default:
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 border border-rose-200">
            <span className="h-2 w-2 rounded-full bg-rose-500" />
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
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">{farm.name}</h1>
              {getStatusBadge(farm.status)}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              ID: <span className="font-mono text-slate-700">{farm.id}</span>
            </p>
          </div>
        </div>

        {/* Action Controls for Admin */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Reset Password Button */}
          <button
            type="button"
            onClick={() => resetPasswordMutation.mutate()}
            disabled={resetPasswordMutation.isPending}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-2xs transition-colors cursor-pointer"
          >
            <KeyRound size={14} className="text-slate-500" />
            <span>
              {resetPasswordMutation.isPending
                ? (isUrdu ? "بن رہا ہے..." : "Generating...")
                : t("dashboard.btnResetPassword", "Reset Owner Password")}
            </span>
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
            <>
              <button
                type="button"
                onClick={() => setSuspendModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-800 hover:bg-rose-100 transition-colors cursor-pointer"
              >
                <ShieldAlert size={14} className="text-rose-600" />
                <span>{t("dashboard.btnDeactivateFarm", "Deactivate Farm")}</span>
              </button>

              <button
                type="button"
                onClick={() => setArchiveModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <Trash2 size={14} className="text-slate-500" />
                <span>{t("dashboard.btnArchiveFarm", "Archive Farm")}</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Inactive Notice Banner if Inactive */}
      {farm.status === "inactive" && (
        <div className="rounded-xl border border-rose-200 bg-rose-50/90 p-4 text-rose-900 shadow-2xs">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-semibold">{t("dashboard.inactiveBannerTitle", "This Organization is Inactive")}</h4>
              <p className="text-xs text-rose-800 mt-0.5">
                <strong>{t("dashboard.inactiveBannerReason", "Reason / Notes Recorded:")}</strong> {farm.suspensionReason || (isUrdu ? "اکاؤنٹ غیر فعال کیا گیا ہے۔" : "Account is set to inactive.")}
              </p>
              <p className="text-[11px] text-rose-700 mt-1">
                {t(
                  "dashboard.inactiveBannerSub",
                  "While inactive, neither the farm owner nor any registered staff members can log into the platform.",
                )}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Strict Privacy & Boundary Notice */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-xs text-slate-600 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <Lock size={15} className="text-slate-400 shrink-0" />
          <span>
            {t(
              "dashboard.privacyBoundary",
              "Role Boundary Protected: As System Admin, you have organization oversight (licenses, accounts, security). Operational data (milk yields, financial balances, customer logs) is confidential to the farm owner.",
            )}
          </span>
        </div>
        <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 shrink-0">
          {t("dashboard.privacyBadge", "Isolation Active")}
        </span>
      </div>

      {/* Two-Column Overview: Farm Info & Owner Info */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Farm Profile Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <div className="h-8 w-8 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center">
              <Building2 size={16} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">{t("dashboard.cardFarmDetails", "Farm Organization Details")}</h2>
              <p className="text-[11px] text-slate-500">{t("dashboard.cardFarmDetailsSub", "Facility profile and capacity limits")}</p>
            </div>
          </div>

          <div className="mt-4 space-y-3 text-xs">
            <div className="flex items-center justify-between py-1.5 border-b border-slate-50">
              <span className="text-slate-500">{t("dashboard.farmRegisteredName", "Farm Registered Name")}</span>
              <span className="font-semibold text-slate-900">{farm.name}</span>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-slate-50">
              <span className="text-slate-500">{t("dashboard.location", "Location / City")}</span>
              <span className="font-semibold text-slate-900 flex items-center gap-1">
                <MapPin size={12} className="text-slate-400" />
                {farm.location || (isUrdu ? "مقام درج نہیں" : "Not specified")}
              </span>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-slate-50">
              <span className="text-slate-500">{t("dashboard.colStatus", "Organization Status")}</span>
              <div>{getStatusBadge(farm.status)}</div>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-slate-50">
              <span className="text-slate-500">{t("dashboard.maxCattleLimit", "Max Cattle Limit")}</span>
              <span className="font-semibold text-slate-900">{farm.maxCattle || 500} {isUrdu ? "جانور" : "heads"}</span>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-slate-50">
              <span className="text-slate-500">{t("dashboard.maxStaffAccounts", "Max Staff Accounts")}</span>
              <span className="font-semibold text-slate-900">{farm.maxStaff || 50} {isUrdu ? "اکاؤنٹس" : "users"}</span>
            </div>
            <div className="flex items-center justify-between py-1.5">
              <span className="text-slate-500">{t("dashboard.registeredOn", "Registered On")}</span>
              <span className="font-semibold text-slate-900 flex items-center gap-1">
                <Calendar size={12} className="text-slate-400" />
                {new Date(farm.createdAt).toLocaleDateString(isUrdu ? "ur-PK" : "en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            </div>
          </div>
        </div>

        {/* Owner Profile Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <div className="h-8 w-8 rounded-lg bg-slate-900 text-white flex items-center justify-center">
              <User size={16} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">{t("dashboard.cardOwnerProfile", "Farm Owner Profile")}</h2>
              <p className="text-[11px] text-slate-500">{t("dashboard.cardOwnerProfileSub", "Designated primary administrator account")}</p>
            </div>
          </div>

          {owner ? (
            <div className="mt-4 space-y-3 text-xs">
              <div className="flex items-center justify-between py-1.5 border-b border-slate-50">
                <span className="text-slate-500">{t("dashboard.labelOwnerName", "Owner Full Name")}</span>
                <span className="font-semibold text-slate-900">{owner.name || "—"}</span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-slate-50">
                <span className="text-slate-500">{t("dashboard.primaryLoginId", "Primary Login ID (Phone)")}</span>
                <span className="font-mono font-bold text-emerald-700 flex items-center gap-1">
                  <Phone size={12} className="text-emerald-600" />
                  {owner.phone || (isUrdu ? "کوئی فون نہیں" : "No phone")}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-slate-50">
                <span className="text-slate-500">{t("dashboard.labelEmail", "Email Address")}</span>
                <span className="font-semibold text-slate-900 flex items-center gap-1">
                  <Mail size={12} className="text-slate-400" />
                  {owner.email || (isUrdu ? "ای میل رجسٹرڈ نہیں" : "No email registered")}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-slate-50">
                <span className="text-slate-500">{t("dashboard.accountAccess", "Account Access")}</span>
                <div>{getStatusBadge(owner.status)}</div>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="text-slate-500">{t("dashboard.userAccountId", "User Account ID")}</span>
                <span className="font-mono text-slate-600 text-[11px]">{owner.id}</span>
              </div>
            </div>
          ) : (
            <div className="py-10 text-center text-xs text-slate-500">
              {isUrdu ? "اس فارم کے ساتھ کوئی مالک اکاؤنٹ منسلک نہیں ہے۔" : "No owner account linked to this farm."}
            </div>
          )}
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
              <p className="text-[11px] text-slate-500">
                {t(
                  "dashboard.staffSectionSub",
                  "Emergency oversight: Admin can block or unblock individual staff accounts",
                )}
              </p>
            </div>
          </div>

          <div className="text-xs font-medium text-slate-600">
            {t("dashboard.totalEnrolled", "Total Enrolled:")}{" "}
            <strong className="text-slate-900">{employeeCount}</strong> / {farm.maxStaff || 50}
          </div>
        </div>

        {/* Staff Table */}
        <div className="mt-4 overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="overflow-x-auto">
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
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700 border border-rose-200">
                            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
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
                              ? "border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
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

      {/* Deactivate Farm Modal (Mandatory Reason Required) */}
      {suspendModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => !suspendMutation.isPending && setSuspendModalOpen(false)}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
          />
          <div className="relative w-full max-w-md rounded-2xl border border-rose-300 bg-white p-6 shadow-2xl z-10">
            <div className="flex items-center gap-3 pb-3 border-b border-rose-100">
              <div className="h-10 w-10 rounded-xl bg-rose-600 text-white flex items-center justify-center">
                <ShieldAlert size={20} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {t("dashboard.modalDeactivateTitle", "Deactivate Farm Organization")}
                </h3>
                <p className="text-[11px] text-rose-700 font-medium">
                  {t("dashboard.mandatoryReasonUrdu", "Wajah likhna zaroori hai (Reason is mandatory)")}
                </p>
              </div>
            </div>

            <p className="mt-3 text-xs text-slate-600">
              {t(
                "dashboard.deactivateWarning",
                "Deactivating this organization will set status to Inactive and immediately block the farm owner and all staff members from signing in.",
              )}
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!suspensionReason.trim()) {
                  toast.error(isUrdu ? "براہ کرم غیر فعال کرنے کی وجہ درج کریں۔" : "Please enter a mandatory deactivation reason.");
                  return;
                }
                suspendMutation.mutate(suspensionReason);
              }}
              className="mt-4 space-y-4"
            >
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-800">
                  {t("dashboard.labelDeactivateReason", "Deactivation Reason")} <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={suspensionReason}
                  onChange={(e) => setSuspensionReason(e.target.value)}
                  placeholder={isUrdu ? "مثال: عدم ادائیگی، معاہدے کا جائزہ، یا مالک کی عارضی درخواست..." : "e.g. Non-payment, contract review, or owner requested temporary pause..."}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setSuspendModalOpen(false)}
                  disabled={suspendMutation.isPending}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {t("dashboard.btnCancel", "Cancel")}
                </button>
                <button
                  type="submit"
                  disabled={suspendMutation.isPending || !suspensionReason.trim()}
                  className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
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

      {/* Archive Modal (Soft Delete with Farm Name Confirmation) */}
      {archiveModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => !archiveMutation.isPending && setArchiveModalOpen(false)}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
          />
          <div className="relative w-full max-w-md rounded-2xl border border-rose-300 bg-white p-6 shadow-2xl z-10">
            <div className="flex items-center gap-3 pb-3 border-b border-rose-100">
              <div className="h-10 w-10 rounded-xl bg-slate-900 text-white flex items-center justify-center">
                <Trash2 size={20} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {t("dashboard.modalArchiveTitle", "Archive Farm (Set to Inactive)")}
                </h3>
                <p className="text-[11px] text-slate-500 font-medium">
                  {t("dashboard.modalArchiveSubtitle", "Data remains safely preserved, status becomes Inactive")}
                </p>
              </div>
            </div>

            <p className="mt-3 text-xs text-slate-600">
              {t("dashboard.archivePrompt", "To confirm archiving, please type the exact farm name below:")}{" "}
              <strong className="text-slate-900 select-all font-mono">"{farm.name}"</strong>
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                archiveMutation.mutate(archiveConfirmationInput);
              }}
              className="mt-4 space-y-4"
            >
              <div>
                <input
                  type="text"
                  required
                  value={archiveConfirmationInput}
                  onChange={(e) => setArchiveConfirmationInput(e.target.value)}
                  placeholder={`Type "${farm.name}"`}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setArchiveModalOpen(false)}
                  disabled={archiveMutation.isPending}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {t("dashboard.btnCancel", "Cancel")}
                </button>
                <button
                  type="submit"
                  disabled={
                    archiveMutation.isPending ||
                    archiveConfirmationInput.trim().toLowerCase() !== farm.name.trim().toLowerCase()
                  }
                  className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
                >
                  {archiveMutation.isPending
                    ? (isUrdu ? "آرکائیو ہو رہا ہے..." : "Archiving...")
                    : t("dashboard.btnConfirmArchive", "Confirm Archive")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Password Modal (Shows New Temporary Password ONCE) */}
      {resetModalOpen && resetResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setResetModalOpen(false)}
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm"
          />
          <div className="relative w-full max-w-md rounded-2xl border border-emerald-300 bg-white p-6 shadow-2xl z-10">
            <div className="flex items-center gap-3 pb-3 border-b border-emerald-100">
              <div className="h-10 w-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center">
                <KeyRound size={20} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {t("dashboard.modalResetTitle", "New Temporary Password")}
                </h3>
                <p className="text-[11px] text-emerald-700 font-medium">
                  {t("dashboard.modalResetSubtitle", "Displayed once for security")}
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2.5 text-xs font-mono">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-sans">{t("dashboard.labelOwnerName", "Owner Full Name")}:</span>
                <span className="font-semibold text-slate-900 font-sans">{resetResult.ownerName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-sans">{t("dashboard.primaryLoginId", "Primary Login ID (Phone)")}:</span>
                <span className="font-bold text-emerald-700">{resetResult.phone}</span>
              </div>
              {resetResult.email && (
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-sans">{t("dashboard.email", "Email")}:</span>
                  <span className="text-slate-700">{resetResult.email}</span>
                </div>
              )}
              <div className="flex items-center justify-between pt-2 border-t border-slate-200 bg-white p-2.5 rounded-lg border border-emerald-200">
                <span className="text-slate-600 font-sans text-[11px]">{t("dashboard.credsPassword", "Temporary Password:")}</span>
                <span className="font-bold text-sm text-slate-900 tracking-wider">
                  {resetResult.temporaryPassword}
                </span>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={handleCopyResetCredentials}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700 transition-colors cursor-pointer"
              >
                {copiedReset ? <Check size={14} /> : <Copy size={14} />}
                <span>{copiedReset ? t("dashboard.copied", "Copied!") : t("dashboard.btnCopyPassword", "Copy Password")}</span>
              </button>
              <button
                type="button"
                onClick={() => setResetModalOpen(false)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                {t("dashboard.btnDone", "Done")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
