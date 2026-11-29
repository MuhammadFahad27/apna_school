import type { Metadata, Viewport } from "next";
import { DM_Sans, Fraunces, Noto_Sans_Arabic } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import { I18nProvider } from "@/lib/i18n";
import { QueryProvider } from "@/components/QueryProvider";
import dynamic from "next/dynamic";
import { Suspense } from "react";

const AiChatWidget = dynamic(
  () => import("@/components/AiChatWidget").then((mod) => mod.AiChatWidget),
  { ssr: false }
);

const dmSans = DM_Sans({
  variable: "--font-portal",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});

const notoSansArabic = Noto_Sans_Arabic({
  variable: "--font-arabic",
  subsets: ["arabic"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#0c3a2b",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "Apna School",
  description: "Apna School",
  icons: {
    icon: [
      { url: "/favicon.png", type: "image/png" },
      { url: "/favicon.ico" },
    ],
    shortcut: "/favicon.png",
    apple: "/favicon.png",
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
      className={`${dmSans.variable} ${fraunces.variable} ${notoSansArabic.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-[#f4f7f4] text-[#10261c] font-sans selection:bg-[#d7efe2] selection:text-[#0c3a2b]">
        <Toaster position="bottom-right" richColors closeButton />
        <QueryProvider>
          <I18nProvider>
            {children}
            <Suspense fallback={null}>
              <AiChatWidget />
            </Suspense>
          </I18nProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
