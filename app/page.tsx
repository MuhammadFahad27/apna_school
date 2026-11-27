"use client";

import Link from "next/link";
import { motion, type Variants } from "motion/react";
import {
  ArrowRight,
  GraduationCap,
  CreditCard,
  Banknote,
  Receipt,
  ShieldCheck,
  Sparkles,
  Phone,
  Mail,
  MessageCircle,
} from "lucide-react";
import { useTranslation } from "@/lib/i18n";
import { LanguageToggle } from "@/components/LanguageToggle";
import confetti from "canvas-confetti";

export default function SaaSMarketingLandingPage() {
  const { isUrdu } = useTranslation();

  const triggerConfetti = () => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#0c3a2b", "#10b981", "#3b82f6", "#f59e0b"],
    });
  };

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.05,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 22 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
    },
  };

  const features = [
    {
      icon: GraduationCap,
      title: isUrdu ? "طلبہ اور داخلوں کا انتظام" : "Student Lifecycle & Admissions",
      desc: isUrdu
        ? "داخلہ فارم، رول نمبر، کلاسز، سیکشنز اور مکمل تعلیمی ریکارڈ کی ڈیجیٹل فائلنگ۔"
        : "Complete student profiles, enrollment numbers, class-section assignments, and academic tracking.",
      color: "bg-emerald-500/10 text-emerald-700",
    },
    {
      icon: CreditCard,
      title: isUrdu ? "خودکار 3-کاپی فیس چالان" : "Automated 3-Copy Fee Vouchers",
      desc: isUrdu
        ? "اسکول، بینک اور طالب علم کی 3 کاپیاں پرنٹ کریں۔ بقایا جات اور تاریخ کے ساتھ۔"
        : "Print compliant 3-copy vouchers (School, Bank, Student) with overdue balances and instant tracking.",
      color: "bg-blue-500/10 text-blue-700",
    },
    {
      icon: Banknote,
      title: isUrdu ? "اساتذہ و عملہ کا پے رول" : "Teacher & Staff Payroll Engine",
      desc: isUrdu
        ? "ایک کلک پر پورے عملے کی تنخواہوں کا حساب، کٹوتی، بونس اور پرنٹ ایبل پے سلپس۔"
        : "Generate monthly pay runs, manage allowances & deductions, and disburse digital payslips effortlessly.",
      color: "bg-amber-500/10 text-amber-700",
    },
    {
      icon: Receipt,
      title: isUrdu ? "روزمرہ اخراجات کا کھاتہ" : "Expenses & Financial Ledger",
      desc: isUrdu
        ? "اسکول کے تمام بلز، مرمت، اسٹیشنری اور دیکھ بھال کے اخراجات کا باقاعدہ حساب۔"
        : "Track daily school expenses, categorize receipts, and inspect real-time cashflow analytics.",
      color: "bg-rose-500/10 text-rose-700",
    },
    {
      icon: ShieldCheck,
      title: isUrdu ? "محفوظ ملٹی ٹیننٹ کلاؤڈ" : "Multi-Tenant Cloud Security",
      desc: isUrdu
        ? "ہر اسکول کا ڈیٹا مکمل محفوظ اور تنہا ہے۔ جدید ترین سیکیورٹی اور خودکار بیک اپ۔"
        : "Isolated tenant data architecture with bank-grade encryption, ensuring total privacy for every school.",
      color: "bg-teal-500/10 text-teal-700",
    },
    {
      icon: Sparkles,
      title: isUrdu ? "مکمل اردو اور انگریزی سپورٹ" : "Native Bilingual Experience",
      desc: isUrdu
        ? "ایک کلک پر مکمل نظام کو اردو یا انگریزی میں تبدیل کریں، دائیں سے بائیں (RTL) سپورٹ۔"
        : "Seamless instant switching between English and Urdu (RTL) for school administrators, staff, and accountants.",
      color: "bg-purple-500/10 text-purple-700",
    },
  ];

  return (
    <div
      className={`min-h-screen bg-[#f3f7f4] text-[#10261c] ${isUrdu ? "font-urdu" : ""}`}
      dir={isUrdu ? "rtl" : "ltr"}
    >
      {/* 1. Header Navigation */}
      <header className="sticky top-0 z-40 border-b border-[#d7e6dc]/80 bg-[#f3f7f4]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <img src="/logo/logo.png" alt="Apna School" className="h-10 w-auto object-contain" />
            <span className="text-xl font-black tracking-tight text-[#0c3a2b]">
              Apna School
            </span>
          </div>

          <div className="flex items-center gap-3">
            <LanguageToggle theme="light" />

            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0c3a2b] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#14553c] active:scale-95 cursor-pointer"
            >
              <span>{isUrdu ? "اسکول پورٹل لاگ ان" : "School Portal Sign In"}</span>
              <ArrowRight className={`h-3.5 w-3.5 ${isUrdu ? "rotate-180" : ""}`} />
            </Link>
          </div>
        </div>
      </header>

      {/* 2. Hero Section with Streaming Editorial Font Animation */}
      <section className="relative overflow-hidden px-4 pt-14 pb-20 sm:px-6 lg:pt-24 lg:pb-28">
        <div className="mx-auto max-w-5xl text-center">
          <motion.button
            type="button"
            onClick={triggerConfetti}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="inline-flex items-center gap-2 rounded-full border border-emerald-600/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold text-emerald-800 shadow-xs hover:bg-emerald-500/20 transition cursor-pointer mb-6"
          >
            <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
            <span>
              {isUrdu
                ? "✨ جدید ملٹی ٹیننٹ اسکول مینجمنٹ پورٹل — کلک کریں!"
                : "✨ Next-Gen Multi-Tenant School Management — Click to Celebrate!"}
            </span>
          </motion.button>

          <motion.h1
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className={`text-3xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.18] text-[#0c3a2b] ${
              isUrdu ? "font-bold" : "font-[family-name:var(--font-display)] font-normal"
            }`}
          >
            {isUrdu ? (
              <>
                <motion.span variants={itemVariants} className="block">
                  اپنے اسکول کا تمام انتظامی اور مالیاتی کام
                </motion.span>
                <motion.span variants={itemVariants} className="block text-emerald-700 py-1 font-extrabold">
                  ایک ہی جدید پلیٹ فارم پر آسان بنائیں۔
                </motion.span>
              </>
            ) : (
              <>
                <motion.span variants={itemVariants} className="block">
                  Apna School
                </motion.span>
                <motion.span variants={itemVariants} className="block italic text-emerald-800 py-1">
                  Simplified, Automated & Modern.
                </motion.span>
              </>
            )}
          </motion.h1>

          <p className="mx-auto mt-6 max-w-2xl text-sm sm:text-base text-[#466555] leading-relaxed">
            {isUrdu
              ? "طلبہ کے داخلے، خودکار 3-کاپی فیس چالان، اساتذہ کا پے رول اور روزمرہ اخراجات کا جامع کلاؤڈ سسٹم۔"
              : "Automate student admissions, 3-copy fee vouchers, teacher payroll, and operational expenses in one unified cloud dashboard."}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0c3a2b] px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#14553c] hover:shadow-lg active:scale-95 cursor-pointer"
            >
              <span>{isUrdu ? "پورٹل میں لاگ ان کریں" : "Sign In to Portal"}</span>
              <ArrowRight className={`h-4 w-4 ${isUrdu ? "rotate-180" : ""}`} />
            </Link>

            <a
              href="https://wa.me/923233323883?text=Salam%20Fahad,%20I%20am%20interested%20in%20Apna%20School."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-[#0c3a2b]/20 bg-white px-6 py-3.5 text-sm font-bold text-[#0c3a2b] shadow-2xs transition hover:bg-[#edf5f0] active:scale-95 cursor-pointer"
            >
              <MessageCircle className="h-4 w-4 text-[#25D366]" />
              <span>{isUrdu ? "واٹس ایپ پر رابطہ کریں" : "Contact on WhatsApp"}</span>
            </a>
          </div>

          {/* Quick Metrics Bar */}
          <div className="mx-auto mt-14 grid max-w-3xl grid-cols-2 gap-4 rounded-3xl border border-[#d7e6dc] bg-white/70 p-6 backdrop-blur-sm sm:grid-cols-4 shadow-xs">
            <div>
              <p className="text-xl sm:text-2xl font-black text-[#0c3a2b]">100%</p>
              <p className="text-xs text-[#5d7a6b] font-medium">{isUrdu ? "پیپرلیس داخلے" : "Paperless Admissions"}</p>
            </div>
            <div>
              <p className="text-xl sm:text-2xl font-black text-[#0c3a2b]">3-Copy</p>
              <p className="text-xs text-[#5d7a6b] font-medium">{isUrdu ? "پرنٹ ایبل فیس چالان" : "Bank & School Vouchers"}</p>
            </div>
            <div>
              <p className="text-xl sm:text-2xl font-black text-[#0c3a2b]">1-Click</p>
              <p className="text-xs text-[#5d7a6b] font-medium">{isUrdu ? "خودکار پے رول" : "Instant Payroll Run"}</p>
            </div>
            <div>
              <p className="text-xl sm:text-2xl font-black text-[#0c3a2b]">100%</p>
              <p className="text-xs text-[#5d7a6b] font-medium">{isUrdu ? "ڈیٹا سیکیورٹی" : "Multi-Tenant Cloud"}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Core Modules Grid */}
      <section className="bg-white py-16 sm:py-24 border-y border-[#d7e6dc]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-black uppercase tracking-wider text-emerald-800">
              {isUrdu ? "سسٹم کی خصوصیات" : "Powerful Modular Features"}
            </span>
            <h2 className="mt-2 text-2xl sm:text-4xl font-extrabold text-[#0c3a2b]">
              {isUrdu ? "اسکول چلانے کے لیے تمام ضروری ٹولز" : "Everything Needed to Run a Thriving School"}
            </h2>
            <p className="mt-3 text-xs sm:text-sm text-[#5d7a6b]">
              {isUrdu
                ? "بغیر کسی پیچیدگی کے اپنے اسکول کا انتظام اب مکمل طور پر ڈیجیٹل بنائیں۔"
                : "Eliminate manual paperwork with purpose-built institutional automation."}
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className="rounded-3xl border border-[#d7e6dc] bg-[#fdfefd] p-6 shadow-xs transition hover:-translate-y-1 hover:shadow-md"
                >
                  <span className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${item.color}`}>
                    <Icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-4 text-base font-extrabold text-[#0c3a2b]">{item.title}</h3>
                  <p className="mt-2 text-xs text-[#5d7a6b] leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Contact & Registration CTA with User's Direct Info */}
      <section id="contact" className="py-16 sm:py-20 px-4 sm:px-6">
        <div className="mx-auto max-w-4xl rounded-3xl bg-[#0c3a2b] p-8 sm:p-12 text-white shadow-xl">
          <div className="text-center max-w-xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              {isUrdu
                ? "کیا آپ اپنے اسکول کے لیے یہ سسٹم چاہتے ہیں؟"
                : "Want to launch this system for your school?"}
            </h2>
            <p className="mt-3 text-xs sm:text-sm text-[#b7f0cf]/90 leading-relaxed">
              {isUrdu
                ? "براہ راست فہد اشرف سے رابطہ کریں۔ ہم آپ کے اسکول کا نام، لوگو اور تمام ترتیبات کے ساتھ فوری پورٹل تیار کر کے لاگ ان فراہم کر دیں گے۔"
                : "Get in touch directly with Muhammad Fahad Ashraf to launch a custom portal with your school's official name, logo, address, and owner access."}
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-xs font-bold">
              <a
                href="https://wa.me/923233323883?text=Salam%20Fahad,%20I%20am%20interested%20in%20Apna%20School."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-5 py-3 text-slate-950 font-extrabold hover:bg-[#20ba59] transition cursor-pointer shadow-md"
              >
                <MessageCircle className="h-4 w-4" />
                <span>0323 3323883 (WhatsApp)</span>
              </a>

              <a
                href="tel:03233323883"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-[#0c3a2b] hover:bg-[#b7f0cf] transition cursor-pointer"
              >
                <Phone className="h-4 w-4" />
                <span>0323 3323883</span>
              </a>

              <a
                href="mailto:fahadashraf.cs@gmail.com"
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-5 py-3 text-white hover:bg-white/20 transition cursor-pointer"
              >
                <Mail className="h-4 w-4" />
                <span>fahadashraf.cs@gmail.com</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Clean Minimal Footer */}
      <footer className="border-t border-[#d7e6dc] bg-[#eef4f0] py-8 text-center text-xs text-[#5d7a6b]">
        <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row items-center justify-center gap-2">
          <p>© 2026 Apna School. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
