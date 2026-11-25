"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Eye, EyeOff } from "lucide-react";
import { authService } from "@/services/auth.service";
import { clearAuthSession, isTokenExpired } from "@/lib/api";
import { useTranslation } from "@/lib/i18n";
import { LanguageToggle } from "@/components/LanguageToggle";
import { LogoMark } from "@/components/LogoMark";
import { toast } from "sonner";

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

export default function LoginPage() {
  const router = useRouter();
  const { t, isUrdu } = useTranslation();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    try {
      const searchParams = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
      const isExpired = searchParams?.get("expired") === "1";

      const token = localStorage.getItem("school_token");
      const userStr = localStorage.getItem("school_user");
      if (token && !isTokenExpired(token) && userStr) {
        const user = JSON.parse(userStr);
        if (user.role === "super_admin") {
          window.location.href = "/super-admin";
        } else {
          window.location.href = "/dashboard";
        }
        return;
      }

      // If token exists but is expired, ensure full cleanup
      if (token && isTokenExpired(token)) {
        clearAuthSession();
      }

      if (isExpired) {
        toast.error(
          isUrdu
            ? "آپ کا سیشن ختم ہو چکا ہے۔ براہ کرم دوبارہ سائن ان کریں۔"
            : "Your session has expired. Please sign in again."
        );
      }

      // Clean up any lingering query params like ?expired=1 or ?redirect=...
      if (typeof window !== "undefined" && window.location.search) {
        window.history.replaceState({}, "", "/login");
      }
    } catch {
      // ignore
    }
    setIsCheckingAuth(false);
  }, [isUrdu]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);

    try {
      const res = await authService.login(identifier, password);
      toast.success(isUrdu ? "کامیابی سے سائن ان ہو گیا!" : "Signed in successfully!");
      if (res.user?.role === "super_admin") {
        window.location.href = "/super-admin";
      } else {
        window.location.href = "/dashboard";
      }
    } catch (error) {
      setIsLoading(false);
      const errorMsg = error instanceof Error ? error.message : "Invalid credentials.";
      toast.error(errorMsg, {
        description: isUrdu
          ? "براہ کرم اپنا ای میل یا پاس ورڈ دوبارہ چیک کریں۔"
          : "Please check your login credentials and try again.",
      });
    }
  };

  if (isCheckingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4f7f4] text-sm text-[#3d5c4c]">
        <div className="flex items-center gap-2.5">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#0c3a2b] border-t-transparent" />
          <span>{isUrdu ? "سیشن چیک کیا جا رہا ہے..." : "Checking session..."}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7faf8] lg:grid lg:grid-cols-2">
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

      <section className="flex min-h-[calc(100vh-300px)] flex-col lg:min-h-screen">
        <div className="flex items-center justify-between px-5 py-5 sm:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#3d5c4c] transition hover:text-[#0c3a2b]"
          >
            <ArrowLeft className={`h-4 w-4 ${isUrdu ? "rotate-180" : ""}`} />
            <span>{t("auth.login.backToHome")}</span>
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
            <div className="mb-6 flex justify-center">
              <img
                src="/logo/logo.png"
                alt="Apna School"
                className="h-24 w-auto max-w-[240px] object-contain"
              />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="identifier" className="mb-1.5 block text-sm font-medium text-[#10261c]">
                  {t("auth.login.emailLabel")}
                </label>
                <input
                  id="identifier"
                  type="text"
                  required
                  autoComplete="username"
                  value={identifier}
                  onChange={(event) => setIdentifier(event.target.value)}
                  placeholder={isUrdu ? "ای میل یا فون" : "Email or phone"}
                  className="w-full rounded-2xl border border-[#d5e5db] bg-white px-4 py-3 text-sm text-[#10261c] outline-none transition placeholder:text-[#8aa396] focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                />
              </div>

              <div>
                <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-[#10261c]">
                  {t("auth.login.passwordLabel")}
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-2xl border border-[#d5e5db] bg-white px-4 py-3 pe-11 text-sm text-[#10261c] outline-none transition placeholder:text-[#8aa396] focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    className="absolute end-3 top-1/2 -translate-y-1/2 text-[#6d8a7c] hover:text-[#0c3a2b]"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 text-sm text-[#3d5c4c]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) => setRememberMe(event.target.checked)}
                    className="h-4 w-4 rounded border-[#d5e5db] accent-[#0c3a2b]"
                  />
                  <span>{t("auth.login.rememberMe")}</span>
                </label>

                <Link
                  href="/forgot-password"
                  className="text-xs font-bold text-[#0c3a2b] hover:underline"
                >
                  {isUrdu ? "پاس ورڈ بھول گئے؟" : "Forgot Password?"}
                </Link>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-[#0c3a2b] px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-[#14553c] disabled:opacity-70"
              >
                <span>{isLoading ? t("auth.login.submittingBtn") : t("auth.login.submitBtn")}</span>
                {!isLoading && <ArrowRight className={`h-4 w-4 ${isUrdu ? "rotate-180" : ""}`} />}
              </button>
            </form>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
