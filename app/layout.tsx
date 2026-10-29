import type { Metadata, Viewport } from "next";
import { DM_Sans, Noto_Sans_Arabic } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import { I18nProvider } from "@/lib/i18n";
import { QueryProvider } from "@/components/QueryProvider";
import { GlobalLoaderProvider } from "@/components/GlobalLoader";

const dmSans = DM_Sans({
  variable: "--font-portal",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const notoSansArabic = Noto_Sans_Arabic({
  variable: "--font-arabic",
  subsets: ["arabic"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#0f172a",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "Farm Dost | Smart Dairy Farm Management Portal",
  description:
    "Complete dairy farm OS for milk tracking, animal herd health, staff payroll & advances, and daily farm expenses.",
  icons: {
    icon: [
      { url: "/logo/main_logo.jpg", type: "image/jpeg" },
      { url: "/favicon.ico" },
    ],
    shortcut: "/logo/main_logo.jpg",
    apple: "/logo/main_logo.jpg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${notoSansArabic.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-[#f8fafc] text-slate-800 font-sans selection:bg-slate-200 selection:text-slate-900">
        <Toaster position="top-right" richColors closeButton />
        <QueryProvider>
          <I18nProvider>
            <GlobalLoaderProvider>{children}</GlobalLoaderProvider>
          </I18nProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
