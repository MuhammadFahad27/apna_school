"use client";

import { FormEvent, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowRight, CheckCircle2, Eye, EyeOff, Lock, Mail, ShieldCheck } from "lucide-react";
import { useTranslation } from "@/lib/i18n";
import { LanguageToggle } from "@/components/LanguageToggle";
import { authService } from "@/services/auth.service";
import { toast } from "sonner";

export default function LoginPage() {
  const router = useRouter();
  const { t, isUrdu } = useTranslation();
  const [identifier, setIdentifier] = useState("admin@farmdost.com");
  const [password, setPassword] = useState("password123");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [loginSuccess, setLoginSuccess] = useState(false);
  const [backendStatus, setBackendStatus] = useState<
    "idle" | "checking" | "success" | "error"
  >("idle");
  const [backendMessage, setBackendMessage] = useState("");
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    try {
      const token = localStorage.getItem("farm_dost_token");
      if (token) {
        router.replace("/dashboard");
        return;
      }
    } catch {
      // ignore
    }
    setIsCheckingAuth(false);
  }, [router]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);

    try {
      const result = await authService.login(identifier, password);
      localStorage.setItem("farm_dost_token", result.accessToken);
      localStorage.setItem("farm_dost_user", JSON.stringify(result.user));
      setIsLoading(false);
      setLoginSuccess(true);
      toast.success(isUrdu ? "کامیابی سے سائن ان ہو گیا!" : "Signed in successfully!");
      router.push("/dashboard");
    } catch (error) {
      setIsLoading(false);
      const errorMsg =
        error instanceof Error ? error.message : "Invalid email or password.";
      toast.error(errorMsg, {
        description: isUrdu
          ? "براہ کرم اپنا ای میل اور پاس ورڈ دوبارہ چیک کریں۔"
          : "Please verify your credentials and try again.",
      });
    }
  };

  const checkBackendConnection = async () => {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;

    if (!backendUrl) {
      setBackendStatus("error");
      const msg = t("auth.login.backendNotConfigured");
      setBackendMessage(msg);
      toast.error(msg);
      return;
    }

    setBackendStatus("checking");
    setBackendMessage("");

    try {
      const response = await fetch(`${backendUrl}/health`, {
        method: "GET",
        headers: { Accept: "application/json" },
      });

      if (!response.ok) {
        throw new Error(`Backend returned HTTP ${response.status}`);
      }

      setBackendStatus("success");
      const msg = t("auth.login.backendSuccess");
      setBackendMessage(msg);
      toast.success(msg);
    } catch (error) {
      setBackendStatus("error");
      const msg = error instanceof Error ? error.message : t("auth.login.backendFailed");
      setBackendMessage(msg);
      toast.error(msg);
    }
  };

  if (isCheckingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8fafc] text-sm text-slate-500">
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-900 border-t-transparent" />
          <span>{t("dashboard.loading", "Checking session...")}</span>
        </div>
      </div>
    );
  }

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="grid h-screen grid-cols-1 overflow-hidden bg-[#f8fafc] lg:grid-cols-2"
    >
      <div className="order-2 flex min-h-0 flex-col justify-between px-6 py-7 sm:px-10 lg:order-2 lg:px-14 xl:px-18">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="relative h-9 w-9 overflow-hidden rounded-lg bg-slate-900 border border-slate-800 shadow-2xs">
              <Image src="/logo/main_logo.jpg" alt="Farm Dost" fill sizes="36px" className="object-cover" priority />
            </div>
            <span className="text-base font-medium tracking-tight text-slate-900">
              {isUrdu ? t("brand.nameUrdu") : t("brand.name")}
            </span>
          </Link>
          <LanguageToggle theme="light" />
        </div>

        <div className="mx-auto w-full max-w-[400px] py-6">
          <div className="mb-7">
            <h1 className="text-2xl sm:text-3xl font-medium tracking-tight text-slate-900">
              {t("auth.login.title")}
            </h1>
            <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-500 font-normal">
              {t("auth.login.subtitle")}
            </p>
            <button
              type="button"
              onClick={checkBackendConnection}
              disabled={backendStatus === "checking"}
              className="mt-4 text-xs font-medium text-slate-600 underline underline-offset-4 transition hover:text-slate-900 disabled:opacity-60"
            >
              {backendStatus === "checking"
                ? t("auth.login.backendChecking")
                : t("auth.login.backendCheck")}
            </button>
            {backendMessage && (
              <p
                role="status"
                className={`mt-2 text-xs ${
                  backendStatus === "success"
                    ? "text-emerald-600"
                    : "text-red-600"
                }`}
              >
                {backendMessage}
              </p>
            )}
          </div>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
            {loginSuccess ? (
              <div className="py-6 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-slate-900" />
                <h2 className="mt-4 text-xl font-medium text-slate-900">
                  {t("auth.login.signedIn")}
                </h2>
                <p className="mt-1.5 text-xs text-slate-500 font-normal">
                  {isUrdu ? "آپ کا ڈیش بورڈ تیار ہے۔" : "Your farm dashboard is ready."}
                </p>
                <button
                  type="button"
                  onClick={() => router.push("/")}
                  className="mt-6 w-full rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-medium text-white transition hover:bg-slate-800"
                >
                  {t("auth.login.backToHome")}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-normal text-slate-600">
                    {t("auth.login.emailLabel")}
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400 rtl:left-auto rtl:right-3" />
                    <input
                      type="text"
                      required
                      value={identifier}
                      onChange={(event) => setIdentifier(event.target.value)}
                      placeholder={t("auth.login.emailPlaceholder")}
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-xs text-slate-900 outline-none transition focus:border-slate-800 focus:bg-white focus:ring-1 focus:ring-slate-200 rtl:pl-3 rtl:pr-9 font-normal"
                    />
                  </div>
                </div>
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="text-xs font-normal text-slate-600">{t("auth.login.passwordLabel")}</label>
                    <a href="#" className="text-xs font-normal text-slate-500 hover:text-slate-900">
                      {t("auth.login.forgotPassword")}
                    </a>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400 rtl:left-auto rtl:right-3" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder={t("auth.login.passwordPlaceholder")}
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-9 text-xs text-slate-900 outline-none transition focus:border-slate-800 focus:bg-white focus:ring-1 focus:ring-slate-200 rtl:pl-9 rtl:pr-9 font-normal"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 rtl:left-3 rtl:right-auto"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>
                <label className="flex items-center gap-2 text-xs text-slate-600 font-normal">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) => setRememberMe(event.target.checked)}
                    className="h-3.5 w-3.5 rounded border-slate-300 accent-slate-900 cursor-pointer"
                  />
                  {t("auth.login.rememberMe")}
                </label>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-medium text-white transition hover:bg-slate-800 disabled:opacity-70 cursor-pointer"
                >
                  {isLoading ? t("auth.login.submittingBtn") : t("auth.login.submitBtn")}
                  {!isLoading && <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />}
                </button>
              </form>
            )}
          </section>

        </div>
        <div className="text-xs text-slate-400 font-normal text-center">
          © 2026 Farm Dost Technologies
        </div>
      </div>

      <div className="order-1 relative hidden min-h-screen overflow-hidden bg-slate-950 lg:order-1 lg:block">
        <Image
          src="/landing_page/image_1.jpg"
          alt="Dairy farm"
          fill
          priority
          sizes="50vw"
          className="object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-slate-900/50" />
        <div className="absolute inset-x-12 bottom-14 max-w-lg text-white xl:inset-x-16 space-y-4">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-normal">
            <ShieldCheck className="h-3.5 w-3.5 text-slate-300" />
            {t("auth.login.quoteBadge")}
          </div>
          <h2 className="text-3xl font-medium leading-snug tracking-tight xl:text-4xl">
            {t("auth.login.quoteTitle")}
          </h2>
          <p className="text-sm leading-relaxed text-slate-400 font-normal">
            {t("auth.login.quoteSubtitle")}
          </p>
        </div>
      </div>
    </motion.main>
  );
}
