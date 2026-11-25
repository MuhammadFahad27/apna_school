"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { KeyRound, CheckCircle2, ArrowLeft, Lock } from "lucide-react";
import { toast } from "sonner";
import { authService } from "@/services/auth.service";
import { useTranslation } from "@/lib/i18n";
import { LanguageToggle } from "@/components/LanguageToggle";

const SLIDES = [1, 2, 3] as const;

function Poster({ isUrdu }: { isUrdu: boolean }) {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % SLIDES.length);
    }, 3400);
    return () => window.clearInterval(id);
  }, [reduce]);

  const slide = SLIDES[index];

  return (
    <div className="max-w-xl">
      <div className="min-h-[9.5rem] sm:min-h-[11rem]">
        <AnimatePresence mode="wait">
          <motion.div
            key={slide}
            initial={reduce ? false : { opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -20 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9ed9b6]">
              {t(`auth.login.slide${slide}Kicker`)}
            </p>
            <h2
              className={`mt-3 text-[2.4rem] leading-[1.05] text-white sm:text-6xl ${
                isUrdu ? "" : "font-[family-name:var(--font-display)]"
              }`}
            >
              {t(`auth.login.slide${slide}Title`)}
            </h2>
          </motion.div>
        </AnimatePresence>
      </div>
      <motion.div
        key={`rule-${slide}`}
        className="mt-2 h-px w-24 bg-[#3dce86]"
        initial={reduce ? false : { scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        style={{ transformOrigin: isUrdu ? "right" : "left" }}
      />
      <div className="mt-6 flex gap-2">
        {SLIDES.map((item, itemIndex) => (
          <span
            key={item}
            className={`h-1.5 rounded-full transition-all duration-500 ${
              itemIndex === index ? "w-6 bg-[#3dce86]" : "w-1.5 bg-white/30"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isUrdu } = useTranslation();

  const token = searchParams.get("token") || "";
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      toast.error(isUrdu ? "ری سیٹ ٹوکن غائب ہے۔" : "Reset token is missing from URL.");
      return;
    }
    if (newPassword.length < 6) {
      toast.error(isUrdu ? "پاس ورڈ کم از کم 6 حروف کا ہونا چاہیے۔" : "Password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error(isUrdu ? "پاس ورڈز میچ نہیں کر رہے۔" : "Passwords do not match.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await authService.resetPassword(token, newPassword);
      setIsDone(true);
      toast.success(res.message);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to reset password");
    } finally {
      setIsLoading(false);
    }
  };

  if (isDone) {
    return (
      <div className="rounded-3xl border border-[#d7e6dc] bg-white p-6 sm:p-8 text-center shadow-lg space-y-4">
        <span className="grid h-16 w-16 place-items-center rounded-2xl bg-emerald-50 text-emerald-700 mx-auto ring-1 ring-emerald-200">
          <CheckCircle2 className="h-9 w-9" />
        </span>
        <h2 className="text-xl font-black text-[#0c3a2b]">
          {isUrdu ? "پاس ورڈ کامیابی سے تبدیل ہو گیا!" : "Password Reset Successfully!"}
        </h2>
        <p className="text-xs text-[#5d7a6b] leading-relaxed">
          {isUrdu
            ? "اب آپ اپنے نئے پاس ورڈ کے ساتھ لاگ ان کر سکتے ہیں۔"
            : "You can now sign in to your school portal using your new password."}
        </p>
        <div className="pt-2">
          <Link
            href="/login"
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0c3a2b] py-3.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#14553c] active:scale-95"
          >
            <span>{isUrdu ? "لاگ ان پیج پر جائیں" : "Sign In Now"}</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 text-center">
        <h2 className="text-2xl font-black tracking-tight text-[#0c3a2b]">
          {isUrdu ? "نیا پاس ورڈ سیٹ کریں" : "Set New Password"}
        </h2>
        <p className="mt-1.5 text-xs text-[#5d7a6b] leading-relaxed">
          {isUrdu
            ? "اپنے اکاؤنٹ کے لیے نیا محفوظ پاس ورڈ درج کریں۔"
            : "Choose a strong password to secure your account."}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#10261c]">
            {isUrdu ? "نیا پاس ورڈ" : "New Password"}
          </label>
          <div className="relative">
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-2xl border border-[#d5e5db] bg-white px-4 py-3 text-sm text-[#10261c] outline-none transition placeholder:text-[#8aa396] focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
            />
            <Lock className={`pointer-events-none absolute top-3.5 h-4 w-4 text-[#8aa396] ${isUrdu ? "left-4" : "right-4"}`} />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#10261c]">
            {isUrdu ? "پاس ورڈ کی تصدیق کریں" : "Confirm New Password"}
          </label>
          <div className="relative">
            <input
              type="password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-2xl border border-[#d5e5db] bg-white px-4 py-3 text-sm text-[#10261c] outline-none transition placeholder:text-[#8aa396] focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
            />
            <Lock className={`pointer-events-none absolute top-3.5 h-4 w-4 text-[#8aa396] ${isUrdu ? "left-4" : "right-4"}`} />
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading || !token}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0c3a2b] py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#14553c] hover:shadow-md active:scale-95 disabled:opacity-60 cursor-pointer"
        >
          <KeyRound className="h-4 w-4" />
          <span>
            {isLoading
              ? (isUrdu ? "محفوظ کیا جا رہا ہے..." : "Updating password...")
              : (isUrdu ? "پاس ورڈ تبدیل کریں" : "Update Password")}
          </span>
        </button>
      </form>
    </div>
  );
}

export default function ResetPasswordPage() {
  const { t, isUrdu } = useTranslation();

  return (
    <div className={`min-h-screen bg-[#f7faf8] lg:grid lg:grid-cols-2 ${isUrdu ? "font-urdu" : ""}`}>
      {/* 1. LEFT COLUMN: Forest Green Ambient Banner */}
      <section className="relative flex min-h-[300px] flex-col justify-between overflow-hidden bg-[#0c3a2b] px-6 py-8 text-white sm:px-10 lg:min-h-screen lg:px-14 lg:py-12">
        <div
          aria-hidden
          className="pointer-events-none absolute -left-24 top-[-10%] h-[420px] w-[420px] rounded-full border border-white/10"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 bottom-[-8%] h-[280px] w-[280px] rounded-full border border-white/10"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute right-16 top-24 h-3 w-3 rounded-full bg-[#3dce86]"
        />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white p-1.5 shadow-md">
            <img src="/logo/logo.png" alt="Apna School" className="h-full w-full object-contain" />
          </div>
          <span className="text-xl font-black tracking-tight text-white">
            Apna School
          </span>
        </div>

        <div className="relative flex flex-1 items-center py-8 lg:py-0">
          <Poster isUrdu={isUrdu} />
        </div>

        <address className="relative not-italic text-sm leading-relaxed text-white/75">
          <span className="block">{t("contact.addressLine1")}</span>
          <span className="block">{t("contact.addressLine2")}</span>
          <span className="block">{t("contact.addressLine3")}</span>
        </address>
      </section>

      {/* 2. RIGHT COLUMN: Clean Form Section */}
      <section className="flex min-h-[calc(100vh-300px)] flex-col lg:min-h-screen">
        <div className="flex items-center justify-between px-5 py-5 sm:px-8">
          <Link
            href="/login"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#3d5c4c] transition hover:text-[#0c3a2b]"
          >
            <ArrowLeft className={`h-4 w-4 ${isUrdu ? "rotate-180" : ""}`} />
            <span>{isUrdu ? "واپس لاگ ان پر جائیں" : "Back to Sign In"}</span>
          </Link>
          <LanguageToggle theme="light" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-1 items-center justify-center px-5 pb-12 sm:px-8"
        >
          <div className="w-full max-w-[400px]">
            {/* Top Transparent Logo */}
            <div className="mb-6 flex justify-center">
              <img
                src="/logo/logo.png"
                alt="Apna School"
                className="h-24 w-auto max-w-[240px] object-contain"
              />
            </div>

            <Suspense fallback={<div className="text-center py-10 text-xs text-[#5d7a6b]">Loading...</div>}>
              <ResetPasswordForm />
            </Suspense>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
