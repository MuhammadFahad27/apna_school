"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  Settings,
  Building2,
  DollarSign,
  Clock,
  User,
  Download,
  Upload,
  CheckCircle2,
  AlertCircle,
  X,
  History,
  Lock,
  Layers,
  Phone,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { LoaderVisual } from "@/components/GlobalLoader";
import { authService } from "@/services/auth.service";
import { settingsService } from "@/services/settings.service";
import { exportToCsv } from "@/lib/exportCsv";
import type { FarmSettingsData, RateHistoryItem } from "@/lib/api";
import { useTranslation } from "@/lib/i18n";

type SettingsTab = "farm" | "rate" | "shifts" | "owner" | "backup";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("farm");
  const [settings, setSettings] = useState<FarmSettingsData | null>(null);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const { t, isUrdu } = useTranslation();

  // Farm Profile state
  const [farmName, setFarmName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);

  // Milk Rate state
  const [defaultMilkRate, setDefaultMilkRate] = useState<number>(180);
  const [rateChangeReason, setRateChangeReason] = useState("");

  // Shifts state
  const [enableAfternoonShift, setEnableAfternoonShift] = useState(false);

  // Owner Profile state
  const [ownerName, setOwnerName] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    authService
      .me()
      .then(() => {
        loadSettings();
      })
      .catch(() => {
        window.location.replace("/login");
      })
      .finally(() => setReady(true));
  }, []);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const data = await settingsService.getFarmSettings();
      setSettings(data);
      setFarmName(data.farm.name || "");
      setAddress(data.farm.address || "");
      setCity(data.farm.city || "");
      setContactPhone(data.farm.contactPhone || "");
      setLogoUrl(data.farm.logoUrl || null);
      setDefaultMilkRate(data.farm.defaultMilkRate || 180);
      setEnableAfternoonShift(data.farm.enableAfternoonShift || false);
      setOwnerName(data.owner?.name || "");
      setOwnerPhone(data.owner?.phone || "");
    } catch (err) {
      console.error("Failed to load settings:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingLogo(true);
    setFeedback(null);
    try {
      const url = await settingsService.uploadLogo(file);
      setLogoUrl(url);
      setFeedback({
        type: "success",
        text: "Logo uploaded to Cloudinary successfully! Click 'Save Farm Profile' to apply changes.",
      });
    } catch (err: any) {
      setFeedback({
        type: "error",
        text: err?.message || "Failed to upload logo.",
      });
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleSaveFarmProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const updated = await settingsService.updateFarmSettings({
        name: farmName.trim(),
        address: address.trim(),
        city: city.trim(),
        contactPhone: contactPhone.trim(),
        logoUrl: logoUrl || undefined,
      });
      setSettings(updated);
      setFeedback({
        type: "success",
        text: t("dashboard.settingsSaveSuccess", "Settings updated successfully!"),
      });
    } catch (err: any) {
      setFeedback({
        type: "error",
        text: err?.message || "Failed to update farm profile.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveMilkRate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (defaultMilkRate <= 0) return;

    setSaving(true);
    setFeedback(null);
    try {
      const updated = await settingsService.updateFarmSettings({
        defaultMilkRate: Number(defaultMilkRate),
        rateChangeReason: rateChangeReason.trim() || undefined,
      });
      setSettings(updated);
      setRateChangeReason("");
      setFeedback({
        type: "success",
        text: "Default milk rate updated and logged in rate audit history!",
      });
    } catch (err: any) {
      setFeedback({
        type: "error",
        text: err?.message || "Failed to update milk rate.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveShifts = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const updated = await settingsService.updateFarmSettings({
        enableAfternoonShift,
      });
      setSettings(updated);
      setFeedback({
        type: "success",
        text: "Shift configuration saved successfully!",
      });
    } catch (err: any) {
      setFeedback({
        type: "error",
        text: err?.message || "Failed to update shifts.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveOwnerProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword && newPassword !== confirmPassword) {
      setFeedback({
        type: "error",
        text: "New password and confirmation password do not match.",
      });
      return;
    }

    setSaving(true);
    setFeedback(null);
    try {
      await settingsService.updateOwnerProfile({
        name: ownerName.trim(),
        phone: ownerPhone.trim(),
        currentPassword: currentPassword || undefined,
        newPassword: newPassword || undefined,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setFeedback({
        type: "success",
        text: t("dashboard.profileSaveSuccess", "Owner profile updated successfully!"),
      });
    } catch (err: any) {
      setFeedback({
        type: "error",
        text: err?.message || "Failed to update owner profile.",
      });
    } finally {
      setSaving(false);
    }
  };

  // Data Ownership CSV Download Handlers
  const handleDownloadBackup = async (type: "animals" | "milk" | "customers" | "expenses") => {
    try {
      const data = await settingsService.exportAllData();
      if (type === "animals") {
        const headers = ["Ear Tag Number", "Name", "Breed", "Daily Yield (L)", "Lactation Cycle"];
        const rows = data.animals.map((a: any) => [a.tag, a.name, a.breed, a.dailyYield, a.lactation]);
        exportToCsv(`${settings?.farm.name || "Farm"}_Animals_Backup`, headers, rows);
      } else if (type === "milk") {
        const headers = ["Milking Date", "Morning (L)", "Evening (L)", "Total Liters", "Rate / Liter (PKR)"];
        const rows = data.milkRecords.map((m: any) => [m.date, m.morning, m.evening, m.total, m.rate]);
        exportToCsv(`${settings?.farm.name || "Farm"}_Milk_Yields_Backup`, headers, rows);
      } else if (type === "customers") {
        const headers = ["Customer Name", "Phone", "Monthly Liters", "Billed (PKR)", "Outstanding Due (PKR)"];
        const rows = data.customers.map((c: any) => [c.name, c.phone, c.monthlyLiters, c.billed, c.baqaya]);
        exportToCsv(`${settings?.farm.name || "Farm"}_Customers_Backup`, headers, rows);
      } else if (type === "expenses") {
        const headers = ["Expense Category", "Amount (PKR)", "Period"];
        const rows = data.expenses.map((e: any) => [e.category, e.amount, e.period]);
        exportToCsv(`${settings?.farm.name || "Farm"}_Expenses_Backup`, headers, rows);
      }
    } catch (err: any) {
      setFeedback({
        type: "error",
        text: err?.message || "Failed to download backup data.",
      });
    }
  };

  if (!ready || loading) {
    return (
      <div className="flex min-h-[55vh] items-center justify-center py-12">
        <LoaderVisual isOverlay={false} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Title & Subtitle */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          {t("dashboard.settingsTitle", "Farm Profile & Platform Settings")}
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          {t(
            "dashboard.settingsSubtitle",
            "Configure your dairy farm identity, default per-litre milk rates with history tracking, shift sessions, and account credentials.",
          )}
        </p>
      </div>

      {/* Global Alert */}
      {feedback && (
        <div
          className={`flex items-center justify-between rounded-xl p-4 text-xs font-medium border ${
            feedback.type === "success"
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-red-50 text-red-800 border-red-200"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle size={16} className="text-red-600 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-slate-400 hover:text-slate-600"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Settings Navigation Tabs */}
      <div className="flex items-center gap-1 rounded-2xl bg-white p-1.5 border border-slate-200 shadow-2xs overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => setActiveTab("farm")}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
            activeTab === "farm"
              ? "bg-slate-900 text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
          }`}
        >
          <Building2 size={14} />
          <span>{t("dashboard.tabFarmProfile", "Farm Profile")}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("rate")}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
            activeTab === "rate"
              ? "bg-slate-900 text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
          }`}
        >
          <DollarSign size={14} />
          <span>{t("dashboard.tabMilkRate", "Milk Rate & History")}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("shifts")}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
            activeTab === "shifts"
              ? "bg-slate-900 text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
          }`}
        >
          <Clock size={14} />
          <span>{t("dashboard.tabShifts", "Shift Management")}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("owner")}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
            activeTab === "owner"
              ? "bg-slate-900 text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
          }`}
        >
          <User size={14} />
          <span>{t("dashboard.tabOwnerProfile", "Owner Profile & Password")}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("backup")}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
            activeTab === "backup"
              ? "bg-slate-900 text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
          }`}
        >
          <Download size={14} />
          <span>{t("dashboard.tabDataBackup", "Data Ownership & Backup")}</span>
        </button>
      </div>

      {/* ================= TAB 1: FARM PROFILE ================= */}
      {activeTab === "farm" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs max-w-3xl">
          <form onSubmit={handleSaveFarmProfile} className="space-y-5">
            {/* Logo Upload with Cloudinary */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-2">
                {t("dashboard.labelFarmLogo", "Farm Brand Logo")}
              </label>
              <div className="flex items-center gap-4">
                <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-slate-100 border-2 border-dashed border-slate-300 overflow-hidden shrink-0">
                  {logoUrl ? (
                    <Image
                      src={logoUrl}
                      alt="Farm Logo"
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  ) : (
                    <Building2 className="text-slate-400" size={28} />
                  )}
                </div>
                <div className="space-y-1.5">
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={uploadingLogo}
                    onClick={() => logoInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer"
                  >
                    <Upload size={14} />
                    <span>{uploadingLogo ? "Uploading..." : t("dashboard.btnUploadLogo", "Upload Logo")}</span>
                  </button>
                  <p className="text-[11px] text-slate-400">
                    {t("dashboard.logoUploadPrompt", "Upload farm brand logo (Saved to Cloudinary)")}
                  </p>
                </div>
              </div>
            </div>

            {/* Farm Name */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                {t("dashboard.labelFarmName", "Farm Name")} *
              </label>
              <input
                type="text"
                required
                value={farmName}
                onChange={(e) => setFarmName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-800 focus:border-slate-400 focus:outline-hidden"
              />
            </div>

            {/* Address & City */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  {t("dashboard.labelFarmCity", "City / Region")}
                </label>
                <input
                  type="text"
                  value={city}
                  placeholder="e.g., Sahiwal, Okara, Multan"
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-800 focus:border-slate-400 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  {t("dashboard.labelContactPhone", "Contact Number")}
                </label>
                <input
                  type="text"
                  value={contactPhone}
                  placeholder="e.g., 0300-1234567"
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-800 focus:border-slate-400 focus:outline-hidden"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                {t("dashboard.labelFarmAddress", "Farm Address / Street")}
              </label>
              <input
                type="text"
                value={address}
                placeholder="e.g., Chak 88/9-L, Multan Road"
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-800 focus:border-slate-400 focus:outline-hidden"
              />
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 text-xs font-bold shadow-xs transition-all cursor-pointer"
              >
                <span>{saving ? "Saving..." : "Save Farm Profile"}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ================= TAB 2: MILK RATE & HISTORY ================= */}
      {activeTab === "rate" && (
        <div className="space-y-6 max-w-4xl">
          {/* Rate Update Form */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              {t("dashboard.labelDefaultMilkRate", "Default Milk Rate (PKR / Liter)")}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              This rate is automatically applied to daily bulk production, commercial dispatches, and billing calculations.
            </p>

            <form onSubmit={handleSaveMilkRate} className="space-y-4 max-w-md">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Per Liter Rate (PKR) *
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                    Rs.
                  </span>
                  <input
                    type="number"
                    min="1"
                    step="0.5"
                    required
                    value={defaultMilkRate}
                    onChange={(e) => setDefaultMilkRate(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 py-2.5 text-sm font-bold text-slate-900 focus:border-slate-400 focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  {t("dashboard.labelRateChangeReason", "Reason for Rate Adjustment")}
                </label>
                <input
                  type="text"
                  value={rateChangeReason}
                  onChange={(e) => setRateChangeReason(e.target.value)}
                  placeholder={t(
                    "dashboard.placeholderRateChangeReason",
                    "e.g., Seasonal fodder price increase or market rate revision",
                  )}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-800 focus:border-slate-400 focus:outline-hidden"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 text-xs font-bold shadow-xs transition-all cursor-pointer"
              >
                <span>{saving ? "Saving..." : "Save New Rate"}</span>
              </button>
            </form>
          </div>

          {/* Rate Change History Audit Table */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2 mb-4">
              <History size={18} className="text-slate-600" />
              <h3 className="text-base font-bold text-slate-900">
                {t("dashboard.rateHistoryTitle", "Milk Rate Change History & Audit")}
              </h3>
            </div>

            {settings?.farm.milkRateHistory && settings.farm.milkRateHistory.length > 0 ? (
              <div className="overflow-x-auto no-scrollbar">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="px-4 py-3">{t("dashboard.colEffectiveDate", "Effective Date")}</th>
                      <th className="px-4 py-3">{t("dashboard.colPreviousRate", "Previous Rate")}</th>
                      <th className="px-4 py-3">{t("dashboard.colNewRate", "New Rate")}</th>
                      <th className="px-4 py-3">{t("dashboard.colReason", "Reason / Notes")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {settings.farm.milkRateHistory.map((entry, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 text-slate-600 font-medium whitespace-nowrap">
                          {new Date(entry.effectiveDate).toLocaleDateString("en-PK", {
                            dateStyle: "medium",
                          })}
                        </td>
                        <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                          Rs. {entry.previousRate} / L
                        </td>
                        <td className="px-4 py-3 font-bold text-emerald-700 whitespace-nowrap">
                          Rs. {entry.newRate} / L
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          {entry.reason || "Rate adjustment logged"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-xs text-slate-400 py-4 text-center">
                No previous rate revisions recorded. Current active rate: Rs. {defaultMilkRate} / L
              </p>
            )}
          </div>
        </div>
      )}

      {/* ================= TAB 3: SHIFT MANAGEMENT ================= */}
      {activeTab === "shifts" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs max-w-2xl">
          <form onSubmit={handleSaveShifts} className="space-y-5">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {t("dashboard.shiftsTitle", "Daily Milking Shifts")}
              </h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                {t(
                  "dashboard.shiftsDesc",
                  "Standard morning and evening milking shifts are active by default. You can enable a third afternoon shift as needed.",
                )}
              </p>
            </div>

            <div className="space-y-3 pt-2">
              {/* Morning Shift */}
              <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-slate-50/60">
                <div>
                  <span className="text-xs font-bold text-slate-900">
                    {t("dashboard.shiftMorning", "Morning Shift (صبح کی شفٹ)")}
                  </span>
                  <p className="text-[11px] text-slate-500 mt-0.5">Primary milking session (05:00 AM - 08:00 AM)</p>
                </div>
                <span className="rounded-md bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[10px] font-bold">
                  Always Active
                </span>
              </div>

              {/* Afternoon Shift (Toggle) */}
              <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-white">
                <div>
                  <span className="text-xs font-bold text-slate-900">
                    {t("dashboard.shiftAfternoon", "Afternoon Shift (دوپہر کی شفٹ)")}
                  </span>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Optional 3rd session (12:00 PM - 02:00 PM) for high-yield dairy cattle
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={enableAfternoonShift}
                    onChange={(e) => setEnableAfternoonShift(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600" />
                </label>
              </div>

              {/* Evening Shift */}
              <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-slate-50/60">
                <div>
                  <span className="text-xs font-bold text-slate-900">
                    {t("dashboard.shiftEvening", "Evening Shift (شام کی شفٹ)")}
                  </span>
                  <p className="text-[11px] text-slate-500 mt-0.5">Secondary milking session (04:30 PM - 07:30 PM)</p>
                </div>
                <span className="rounded-md bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[10px] font-bold">
                  Always Active
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 text-xs font-bold shadow-xs transition-all cursor-pointer"
              >
                <span>{saving ? "Saving..." : "Save Shift Configuration"}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ================= TAB 4: OWNER PROFILE & PASSWORD ================= */}
      {activeTab === "owner" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs max-w-2xl">
          <form onSubmit={handleSaveOwnerProfile} className="space-y-5">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {t("dashboard.ownerProfileTitle", "Owner Account Information")}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Manage your profile name, login credentials, and security password.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                {t("dashboard.labelOwnerName", "Full Name")}
              </label>
              <input
                type="text"
                required
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-800 focus:border-slate-400 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                {t("dashboard.labelLoginPhone", "Login Phone Number")}
              </label>
              <input
                type="text"
                required
                value={ownerPhone}
                onChange={(e) => setOwnerPhone(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-800 focus:border-slate-400 focus:outline-hidden"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                This phone number serves as your primary sign-in ID for the portal.
              </p>
            </div>

            {/* Change Password Block */}
            <div className="pt-4 border-t border-slate-100 space-y-4">
              <div className="flex items-center gap-2">
                <Lock size={16} className="text-slate-600" />
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Change Password (Leave blank to keep existing)
                </h4>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  {t("dashboard.labelCurrentPassword", "Current Password")}
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password to verify"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-800 focus:border-slate-400 focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    {t("dashboard.labelNewPassword", "New Password")}
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-800 focus:border-slate-400 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    {t("dashboard.labelConfirmPassword", "Confirm New Password")}
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat new password"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-800 focus:border-slate-400 focus:outline-hidden"
                  />
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 text-xs font-bold shadow-xs transition-all cursor-pointer"
              >
                <span>{saving ? "Saving..." : "Update Owner Account"}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ================= TAB 5: DATA OWNERSHIP & BACKUP ================= */}
      {activeTab === "backup" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs max-w-3xl space-y-6">
          <div className="flex items-start gap-4 p-5 rounded-2xl bg-emerald-50 border border-emerald-200/80">
            <div className="rounded-2xl bg-emerald-600 p-3 text-white shrink-0">
              <ShieldCheck size={24} />
            </div>
            <div>
              <h3 className="text-base font-bold text-emerald-950">
                {t("dashboard.dataBackupTitle", "Your Farm Data Ownership (Data Ka Malik Owner Hai)")}
              </h3>
              <p className="text-xs text-emerald-800 mt-1 leading-relaxed">
                {t(
                  "dashboard.dataBackupDesc",
                  "Farm Dost firmly honors farmer data ownership. You can download complete CSV exports of your animals, milk yields, customers, and expenses at any time.",
                )}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Animals CSV */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-900">Livestock Roster</span>
                <p className="text-[11px] text-slate-500 mt-0.5">Ear tags, breeds, yields & lactations</p>
              </div>
              <button
                type="button"
                onClick={() => handleDownloadBackup("animals")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-800 px-3 py-1.5 text-xs font-semibold shadow-2xs transition-all cursor-pointer"
              >
                <Download size={13} />
                <span>CSV</span>
              </button>
            </div>

            {/* Milk Yields CSV */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-900">Daily Milk Production</span>
                <p className="text-[11px] text-slate-500 mt-0.5">Morning, evening sessions & rates</p>
              </div>
              <button
                type="button"
                onClick={() => handleDownloadBackup("milk")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-800 px-3 py-1.5 text-xs font-semibold shadow-2xs transition-all cursor-pointer"
              >
                <Download size={13} />
                <span>CSV</span>
              </button>
            </div>

            {/* Customers CSV */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-900">Customer Ledgers</span>
                <p className="text-[11px] text-slate-500 mt-0.5">Billed amounts, payments & baqaya</p>
              </div>
              <button
                type="button"
                onClick={() => handleDownloadBackup("customers")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-800 px-3 py-1.5 text-xs font-semibold shadow-2xs transition-all cursor-pointer"
              >
                <Download size={13} />
                <span>CSV</span>
              </button>
            </div>

            {/* Expenses CSV */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-900">Expense Records</span>
                <p className="text-[11px] text-slate-500 mt-0.5">Feed, staff salaries, vet & utilities</p>
              </div>
              <button
                type="button"
                onClick={() => handleDownloadBackup("expenses")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-800 px-3 py-1.5 text-xs font-semibold shadow-2xs transition-all cursor-pointer"
              >
                <Download size={13} />
                <span>CSV</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
