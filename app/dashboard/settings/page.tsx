"use client";

import { useEffect, useRef, useState } from "react";
import {
  Building2,
  User,
  Image as ImageIcon,
  Upload,
  Trash2,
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

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error(isUrdu ? "براہ کرم تصویر منتخب کریں" : "Please select an image file (PNG, JPG, WebP, SVG)");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error(isUrdu ? "تصویر کا سائز 5MB سے کم ہونا چاہیے" : "Image size must be less than 5MB");
      return;
    }

    setUploadingImage(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        // Resize canvas to max 320x320 for crisp, lightweight storage
        const maxDim = 320;
        let width = img.width;
        let height = img.height;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL("image/webp", 0.9);
          setSchoolData((prev) => ({ ...prev, logo_url: dataUrl }));
          toast.success(
            isUrdu
              ? "تصویر منتخب ہو گئی! محفوظ کرنے کے لیے نیچے 'محفوظ کریں' دبائیں"
              : "Logo selected! Click 'Save Changes' below to update.",
          );
        }
        setUploadingImage(false);
      };
      img.onerror = () => {
        toast.error(isUrdu ? "تصویر لوڈ کرنے میں مسئلہ ہوا" : "Failed to load image file");
        setUploadingImage(false);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = () => {
    setSchoolData((prev) => ({ ...prev, logo_url: "" }));
    if (fileInputRef.current) fileInputRef.current.value = "";
    toast.info(isUrdu ? "لوگو ہٹا دیا گیا" : "Logo removed");
  };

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
              <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-3xl bg-[#f9fbf9] border-2 border-dashed border-[#d7e6dc] p-2 shadow-xs overflow-hidden">
                {schoolData.logo_url ? (
                  <img
                    src={schoolData.logo_url}
                    alt="School Logo"
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <span className="text-3xl font-black text-[#0c3a2b]">
                    {(schoolData.name || "School").slice(0, 2).toUpperCase()}
                  </span>
                )}
              </div>

              <div className="flex-1 w-full space-y-3">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageFileChange}
                  accept="image/png,image/jpeg,image/jpg,image/webp,image/svg+xml"
                  className="hidden"
                />

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingImage}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0c3a2b] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#1f7a45] cursor-pointer disabled:opacity-50"
                  >
                    <Upload className="h-4 w-4" />
                    <span>
                      {uploadingImage
                        ? (isUrdu ? "پروسیس ہو رہا ہے..." : "Processing...")
                        : schoolData.logo_url
                        ? (isUrdu ? "لوگو تبدیل کریں" : "Change Logo Image")
                        : (isUrdu ? "لوگو اپ لوڈ کریں" : "Upload Logo Image")}
                    </span>
                  </button>

                  {schoolData.logo_url && (
                    <button
                      type="button"
                      onClick={handleRemoveLogo}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700 transition hover:bg-red-100 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>{isUrdu ? "لوگو ہٹائیں" : "Remove"}</span>
                    </button>
                  )}

                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                    Code: {schoolData.code}
                  </span>
                </div>

                <p className="text-[11px] text-[#5d7a6b]">
                  {isUrdu
                    ? "PNG, JPG, SVG یا WebP فائل اپ لوڈ کریں (زیادہ سے زیادہ 5MB)۔ شفاف پس منظر (transparent background) کی تصویر سب سے بہترین نظر آئے گی۔"
                    : "Upload PNG, JPG, SVG, or WebP file directly from your device (max 5MB). Transparent background images look best."}
                </p>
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
