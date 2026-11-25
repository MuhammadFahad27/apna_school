"use client";

import { useEffect, useState } from "react";
import {
  Building2,
  User,
  Image as ImageIcon,
  Palette,
  Phone,
  Mail,
  MapPin,
  Globe,
  Lock,
  Save,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "@/lib/i18n";
import { schoolProfileService, type SchoolProfile, type UserProfile } from "@/services/school-profile.service";

export default function SettingsPage() {
  const { isUrdu } = useTranslation();
  const [activeTab, setActiveTab] = useState<"school" | "account">("school");
  const [loading, setLoading] = useState(true);
  const [savingSchool, setSavingSchool] = useState(false);
  const [savingUser, setSavingUser] = useState(false);

  // School Form State
  const [schoolData, setSchoolData] = useState<{
    id: string;
    name: string;
    code: string;
    phone: string;
    email: string;
    address: string;
    website: string;
    logo_url: string;
    theme_color: string;
    plan: string;
    max_students: number;
  }>({
    id: "",
    name: "",
    code: "",
    phone: "",
    email: "",
    address: "",
    website: "",
    logo_url: "",
    theme_color: "#0c3a2b",
    plan: "standard",
    max_students: 500,
  });

  // User Form State
  const [userData, setUserData] = useState<{
    id: string;
    name: string;
    email: string;
    phone: string;
    newPassword: "";
    confirmPassword: "";
  }>({
    id: "",
    name: "",
    email: "",
    phone: "",
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        // Load stored user as immediate fallback
        const stored = localStorage.getItem("school_user");
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed.school) {
            setSchoolData((prev) => ({
              ...prev,
              id: parsed.school.id || "",
              name: parsed.school.name || "",
              code: parsed.school.code || "",
              phone: parsed.school.phone || "",
              email: parsed.school.email || "",
              address: parsed.school.address || "",
              website: parsed.school.website || "",
              logo_url: parsed.school.logo_url || "",
              theme_color: parsed.school.theme_color || "#0c3a2b",
              plan: parsed.school.plan || "standard",
            }));
          }
          setUserData((prev) => ({
            ...prev,
            id: parsed.id || "",
            name: parsed.name || "",
            email: parsed.email || "",
            phone: parsed.phone || "",
          }));
        }

        // Fetch fresh from backend
        try {
          const freshSchool = await schoolProfileService.getSchoolProfile();
          setSchoolData((prev) => ({
            ...prev,
            id: freshSchool.id,
            name: freshSchool.name || "",
            code: freshSchool.code || "",
            phone: freshSchool.phone || "",
            email: freshSchool.email || "",
            address: freshSchool.address || "",
            website: freshSchool.website || "",
            logo_url: freshSchool.logo_url || "",
            theme_color: freshSchool.theme_color || "#0c3a2b",
            plan: freshSchool.plan || "standard",
            max_students: freshSchool.max_students || 500,
          }));
        } catch {
          // ignore if user has no school
        }

        try {
          const freshUser = await schoolProfileService.getUserProfile();
          if (freshUser) {
            setUserData((prev) => ({
              ...prev,
              id: freshUser.id,
              name: freshUser.name || "",
              email: freshUser.email || "",
              phone: freshUser.phone || "",
            }));
          }
        } catch {
          // ignore
        }
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleSaveSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!schoolData.name.trim()) {
      toast.error(isUrdu ? "اسکول کا نام درج کرنا ضروری ہے" : "School name is required");
      return;
    }

    try {
      setSavingSchool(true);
      const res = await schoolProfileService.updateSchoolProfile({
        name: schoolData.name.trim(),
        phone: schoolData.phone?.trim() || null,
        email: schoolData.email?.trim() || null,
        address: schoolData.address?.trim() || null,
        website: schoolData.website?.trim() || null,
        logo_url: schoolData.logo_url?.trim() || null,
        theme_color: schoolData.theme_color || "#0c3a2b",
      });

      // Update localStorage so sidebar immediately reflects changes
      const stored = localStorage.getItem("school_user");
      let updatedUser = null;
      if (stored) {
        const parsed = JSON.parse(stored);
        parsed.school = {
          ...parsed.school,
          ...res.school,
        };
        localStorage.setItem("school_user", JSON.stringify(parsed));
        updatedUser = parsed;
      }

      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("school_user_updated", { detail: updatedUser }));
      }

      toast.success(
        isUrdu
          ? "اسکول کی معلومات اور لوگو محفوظ ہو گیا!"
          : "School profile and branding updated successfully!",
      );
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update school profile");
    } finally {
      setSavingSchool(false);
    }
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userData.name.trim()) {
      toast.error(isUrdu ? "نام درج کرنا ضروری ہے" : "Name is required");
      return;
    }

    if (userData.newPassword) {
      if (userData.newPassword.length < 6) {
        toast.error(
          isUrdu
            ? "پاس ورڈ کم از کم 6 حروف کا ہونا چاہیے"
            : "Password must be at least 6 characters",
        );
        return;
      }
      if (userData.newPassword !== userData.confirmPassword) {
        toast.error(
          isUrdu ? "پاس ورڈز مماثل نہیں ہیں" : "Passwords do not match",
        );
        return;
      }
    }

    try {
      setSavingUser(true);
      const payload: { name: string; phone?: string; password?: string } = {
        name: userData.name.trim(),
        phone: userData.phone?.trim() || undefined,
      };
      if (userData.newPassword) {
        payload.password = userData.newPassword;
      }

      const res = await schoolProfileService.updateUserProfile(payload);

      // Update local storage
      const stored = localStorage.getItem("school_user");
      let updatedUser = null;
      if (stored) {
        const parsed = JSON.parse(stored);
        parsed.name = res.user.name;
        parsed.phone = res.user.phone;
        localStorage.setItem("school_user", JSON.stringify(parsed));
        updatedUser = parsed;
      }

      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("school_user_updated", { detail: updatedUser }));
      }

      setUserData((prev) => ({ ...prev, newPassword: "", confirmPassword: "" }));
      toast.success(
        isUrdu ? "اکاؤنٹ کی معلومات اپ ڈیٹ ہو گئیں!" : "Account profile updated successfully!",
      );
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update account profile");
    } finally {
      setSavingUser(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#0c3a2b] border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#0c3a2b]">
          {isUrdu ? "اسکول سیٹنگز اور پروفائل" : "School Settings & Profile"}
        </h1>
        <p className="text-xs sm:text-sm text-[#5d7a6b] mt-1">
          {isUrdu
            ? "اپنے اسکول کا لوگو، نام، برانڈنگ اور پرنسپل اکاؤنٹ کی معلومات تبدیل کریں"
            : "Manage school identity, branding logo, campus contact information, and admin credentials"}
        </p>
      </div>

      {/* 2. Tabs */}
      <div className="flex items-center gap-2 border-b border-[#d7e6dc] pb-2">
        <button
          type="button"
          onClick={() => setActiveTab("school")}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
            activeTab === "school"
              ? "bg-[#0c3a2b] text-white shadow-xs"
              : "text-[#5d7a6b] hover:bg-white hover:text-[#0c3a2b]"
          }`}
        >
          <Building2 className="h-4 w-4" />
          <span>{isUrdu ? "اسکول برانڈنگ اور معلومات" : "School & Branding"}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("account")}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
            activeTab === "account"
              ? "bg-[#0c3a2b] text-white shadow-xs"
              : "text-[#5d7a6b] hover:bg-white hover:text-[#0c3a2b]"
          }`}
        >
          <User className="h-4 w-4" />
          <span>{isUrdu ? "پرنسپل / ایڈمن اکاؤنٹ" : "My Account"}</span>
        </button>
      </div>

      {/* 3. Tab Content */}
      {activeTab === "school" ? (
        <form onSubmit={handleSaveSchool} className="space-y-6">
          {/* Logo & Identity Card */}
          <div className="rounded-3xl border border-[#d7e6dc] bg-white p-6 shadow-xs">
            <h2 className="text-base font-extrabold text-[#0c3a2b] flex items-center gap-2">
              <ImageIcon className="h-5 w-5 text-[#1f7a45]" />
              <span>{isUrdu ? "اسکول کا لوگو اور شناخت" : "School Logo & Identity"}</span>
            </h2>
            <p className="text-xs text-[#5d7a6b] mt-0.5">
              {isUrdu
                ? "لوگو اپ لوڈ کرنے کے بعد یہ واؤچرز، پورٹل ہیڈر اور رپورٹس پر ظاہر ہوگا"
                : "Your logo will appear on student fee vouchers, reports, and portal header."}
            </p>

            <div className="mt-5 flex flex-col sm:flex-row items-center gap-6">
              {/* Logo Preview Avatar */}
              <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl bg-[#f9fbf9] border-2 border-dashed border-[#d7e6dc] p-2 shadow-xs overflow-hidden">
                {schoolData.logo_url ? (
                  <img
                    src={schoolData.logo_url}
                    alt="School Logo"
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <span className="text-2xl font-black text-[#0c3a2b]">
                    {(schoolData.name || "School").slice(0, 2).toUpperCase()}
                  </span>
                )}
              </div>

              <div className="flex-1 w-full space-y-3">
                <div>
                  <label className="text-xs font-bold text-[#10261c] flex items-center gap-1.5">
                    <span>{isUrdu ? "لوگو کی تصویر کا URL" : "School Logo Image URL"}</span>
                  </label>
                  <input
                    type="url"
                    value={schoolData.logo_url}
                    onChange={(e) => setSchoolData({ ...schoolData, logo_url: e.target.value })}
                    placeholder="https://example.com/logo.png"
                    className="mt-1.5 w-full rounded-xl border border-[#d7e6dc] bg-[#f9fbf9] p-2.5 text-xs font-mono text-[#10261c] transition focus:border-[#0c3a2b] focus:bg-white focus:outline-none"
                  />
                  <p className="text-[11px] text-[#5d7a6b] mt-1">
                    {isUrdu
                      ? "براہ راست PNG یا JPG امیج کا لنک درج کریں (شفاف بیک گراؤنڈ بہتر ہے)"
                      : "Paste a direct PNG/JPG image link (transparent background recommended)"}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div>
                    <label className="text-xs font-bold text-[#10261c] flex items-center gap-1.5">
                      <Palette className="h-3.5 w-3.5 text-[#1f7a45]" />
                      <span>{isUrdu ? "تھیم کا رنگ" : "Theme Color"}</span>
                    </label>
                    <div className="mt-1.5 flex items-center gap-2">
                      <input
                        type="color"
                        value={schoolData.theme_color}
                        onChange={(e) => setSchoolData({ ...schoolData, theme_color: e.target.value })}
                        className="h-8 w-10 cursor-pointer rounded-lg border border-[#d7e6dc] p-0.5"
                      />
                      <span className="text-xs font-mono font-semibold text-[#5d7a6b]">
                        {schoolData.theme_color}
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 sm:pt-0">
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                      Code: {schoolData.code}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Campus Details Card */}
          <div className="rounded-3xl border border-[#d7e6dc] bg-white p-6 shadow-xs">
            <h2 className="text-base font-extrabold text-[#0c3a2b] flex items-center gap-2">
              <Building2 className="h-5 w-5 text-[#1f7a45]" />
              <span>{isUrdu ? "کیمپس کی عمومی معلومات" : "Campus Details"}</span>
            </h2>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-[#10261c]">
                  {isUrdu ? "اسکول کا نام" : "School Name"} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={schoolData.name}
                  onChange={(e) => setSchoolData({ ...schoolData, name: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-[#d7e6dc] bg-[#f9fbf9] p-2.5 text-xs font-medium text-[#10261c] transition focus:border-[#0c3a2b] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#10261c] flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-[#5d7a6b]" />
                  <span>{isUrdu ? "رابطہ فون نمبر" : "Official Phone"}</span>
                </label>
                <input
                  type="text"
                  value={schoolData.phone}
                  onChange={(e) => setSchoolData({ ...schoolData, phone: e.target.value })}
                  placeholder="0300-1234567"
                  className="mt-1.5 w-full rounded-xl border border-[#d7e6dc] bg-[#f9fbf9] p-2.5 text-xs font-medium text-[#10261c] transition focus:border-[#0c3a2b] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#10261c] flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-[#5d7a6b]" />
                  <span>{isUrdu ? "ای میل (اختیاری)" : "Official Email (Optional)"}</span>
                </label>
                <input
                  type="email"
                  value={schoolData.email}
                  onChange={(e) => setSchoolData({ ...schoolData, email: e.target.value })}
                  placeholder="info@school.edu.pk"
                  className="mt-1.5 w-full rounded-xl border border-[#d7e6dc] bg-[#f9fbf9] p-2.5 text-xs font-medium text-[#10261c] transition focus:border-[#0c3a2b] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-[#10261c] flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#5d7a6b]" />
                  <span>{isUrdu ? "کیمپس کا مکمل پتہ" : "Campus Address"}</span>
                </label>
                <input
                  type="text"
                  value={schoolData.address}
                  onChange={(e) => setSchoolData({ ...schoolData, address: e.target.value })}
                  placeholder="Street / Sector / City"
                  className="mt-1.5 w-full rounded-xl border border-[#d7e6dc] bg-[#f9fbf9] p-2.5 text-xs font-medium text-[#10261c] transition focus:border-[#0c3a2b] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-[#10261c] flex items-center gap-1.5">
                  <Globe className="h-3.5 w-3.5 text-[#5d7a6b]" />
                  <span>{isUrdu ? "ویب سائٹ" : "Website"}</span>
                </label>
                <input
                  type="url"
                  value={schoolData.website}
                  onChange={(e) => setSchoolData({ ...schoolData, website: e.target.value })}
                  placeholder="https://myschool.edu.pk"
                  className="mt-1.5 w-full rounded-xl border border-[#d7e6dc] bg-[#f9fbf9] p-2.5 text-xs font-medium text-[#10261c] transition focus:border-[#0c3a2b] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingSchool}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#0c3a2b] px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#15533e] transition cursor-pointer disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              <span>
                {savingSchool
                  ? isUrdu
                    ? "محفوظ ہو رہا ہے..."
                    : "Saving..."
                  : isUrdu
                    ? "اسکول برانڈنگ محفوظ کریں"
                    : "Save School Changes"}
              </span>
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleSaveUser} className="space-y-6">
          <div className="rounded-3xl border border-[#d7e6dc] bg-white p-6 shadow-xs">
            <h2 className="text-base font-extrabold text-[#0c3a2b] flex items-center gap-2">
              <User className="h-5 w-5 text-[#1f7a45]" />
              <span>{isUrdu ? "پرنسپل / ایڈمن معلومات" : "Administrator Profile"}</span>
            </h2>
            <p className="text-xs text-[#5d7a6b] mt-0.5">
              {isUrdu
                ? "اپنا رابطہ نمبر، نام اور پورٹل لاگ ان پاس ورڈ اپ ڈیٹ کریں"
                : "Update your full name, contact phone, and account password."}
            </p>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-bold text-[#10261c]">
                  {isUrdu ? "پورا نام" : "Full Name"} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={userData.name}
                  onChange={(e) => setUserData({ ...userData, name: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-[#d7e6dc] bg-[#f9fbf9] p-2.5 text-xs font-medium text-[#10261c] transition focus:border-[#0c3a2b] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#10261c]">
                  {isUrdu ? "ای میل (ناقابلِ تبدیلی)" : "Login Email (Read-only)"}
                </label>
                <input
                  type="email"
                  disabled
                  value={userData.email}
                  className="mt-1.5 w-full rounded-xl border border-[#d7e6dc] bg-stone-100 p-2.5 text-xs font-medium text-stone-500 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#10261c]">
                  {isUrdu ? "رابطہ نمبر" : "Phone Number"}
                </label>
                <input
                  type="text"
                  value={userData.phone}
                  onChange={(e) => setUserData({ ...userData, phone: e.target.value })}
                  placeholder="0300-1234567"
                  className="mt-1.5 w-full rounded-xl border border-[#d7e6dc] bg-[#f9fbf9] p-2.5 text-xs font-medium text-[#10261c] transition focus:border-[#0c3a2b] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Change Password Card */}
          <div className="rounded-3xl border border-[#d7e6dc] bg-white p-6 shadow-xs">
            <h2 className="text-base font-extrabold text-[#0c3a2b] flex items-center gap-2">
              <Lock className="h-5 w-5 text-[#1f7a45]" />
              <span>{isUrdu ? "پاس ورڈ تبدیل کریں" : "Change Login Password"}</span>
            </h2>
            <p className="text-xs text-[#5d7a6b] mt-0.5">
              {isUrdu
                ? "اگر پاس ورڈ تبدیل نہیں کرنا تو ان دونوں خانوں کو خالی چھوڑ دیں"
                : "Leave these fields blank if you do not want to change your password."}
            </p>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-bold text-[#10261c]">
                  {isUrdu ? "نیا پاس ورڈ" : "New Password"}
                </label>
                <input
                  type="password"
                  value={userData.newPassword}
                  onChange={(e) => setUserData({ ...userData, newPassword: e.target.value as any })}
                  placeholder="••••••••"
                  className="mt-1.5 w-full rounded-xl border border-[#d7e6dc] bg-[#f9fbf9] p-2.5 text-xs font-medium text-[#10261c] transition focus:border-[#0c3a2b] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#10261c]">
                  {isUrdu ? "نئے پاس ورڈ کی تصدیق" : "Confirm New Password"}
                </label>
                <input
                  type="password"
                  value={userData.confirmPassword}
                  onChange={(e) => setUserData({ ...userData, confirmPassword: e.target.value as any })}
                  placeholder="••••••••"
                  className="mt-1.5 w-full rounded-xl border border-[#d7e6dc] bg-[#f9fbf9] p-2.5 text-xs font-medium text-[#10261c] transition focus:border-[#0c3a2b] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingUser}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#0c3a2b] px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#15533e] transition cursor-pointer disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              <span>
                {savingUser
                  ? isUrdu
                    ? "محفوظ ہو رہا ہے..."
                    : "Saving..."
                  : isUrdu
                    ? "اکاؤنٹ معلومات محفوظ کریں"
                    : "Save Account Changes"}
              </span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
