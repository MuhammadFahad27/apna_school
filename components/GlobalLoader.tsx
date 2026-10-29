"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "motion/react";

interface LoaderContextType {
  showLoader: () => void;
  hideLoader: () => void;
  isLoading: boolean;
}

const LoaderContext = createContext<LoaderContextType>({
  showLoader: () => {},
  hideLoader: () => {},
  isLoading: false,
});

export const useGlobalLoader = () => useContext(LoaderContext);

export function LoaderVisual({
  isOverlay = true,
}: {
  isOverlay?: boolean;
  message?: string;
}) {
  const ringBaseColor = isOverlay ? "#ffffff" : "#0f172a";

  return (
    <div
      className={`${
        isOverlay
          ? "fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/45 backdrop-blur-md transition-all duration-300"
          : "flex min-h-[55vh] w-full items-center justify-center p-8"
      }`}
      aria-label="Loading"
      role="status"
    >
      <div className="relative flex items-center justify-center">
        {/* Only One Single Light Rotating Circle */}
        <svg
          className="h-26 w-26 animate-spin"
          viewBox="0 0 100 100"
          style={{ animationDuration: "1.1s" }}
        >
          {/* Faint complete base track */}
          <circle
            cx="50"
            cy="50"
            r="43"
            fill="none"
            stroke={ringBaseColor}
            strokeWidth="2.5"
            className="opacity-15"
          />
          {/* Smooth light single spinning arc */}
          <circle
            cx="50"
            cy="50"
            r="43"
            fill="none"
            stroke={isOverlay ? "#ffffff" : "#0f172a"}
            strokeWidth="2.5"
            strokeDasharray="170"
            strokeDashoffset="115"
            strokeLinecap="round"
            className="opacity-85"
          />
        </svg>

        {/* Centered Circular Logo with Smooth Subtle Breathing Animation */}
        <div className="absolute inset-0 m-auto flex h-18 w-18 items-center justify-center">
          <motion.div
            animate={{
              scale: [0.96, 1.04, 0.96],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="relative h-16 w-16 overflow-hidden rounded-full border-2 border-white/90 bg-slate-900 shadow-2xl"
          >
            <Image
              src="/logo/main_logo.jpg"
              alt="Farm Dost"
              fill
              sizes="64px"
              className="object-cover"
              priority
            />
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export function GlobalLoaderProvider({ children }: { children: React.ReactNode }) {
  const [initialLoading, setInitialLoading] = useState(true);

  // Initial page load effect: only shows on page reload / initial refresh
  useEffect(() => {
    const timer = setTimeout(() => {
      setInitialLoading(false);
    }, 450);
    return () => clearTimeout(timer);
  }, []);

  // Listen to browser reload (F5 / browser refresh)
  useEffect(() => {
    const handleBeforeUnload = () => {
      setInitialLoading(true);
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  // Animate dynamic favicon while reloading
  useEffect(() => {
    if (!initialLoading) {
      // Restore default favicon
      const link = document.querySelector<HTMLLinkElement>("link[rel*='icon']");
      if (link) {
        link.href = "/logo/main_logo.jpg";
      }
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new window.Image();
    img.src = "/logo/main_logo.jpg";

    let angle = 0;
    let animId: number;

    const draw = () => {
      ctx.clearRect(0, 0, 32, 32);

      // Centered circular logo
      ctx.save();
      ctx.beginPath();
      ctx.arc(16, 16, 10.5, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      if (img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, 5, 5, 22, 22);
      } else {
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(0, 0, 32, 32);
      }
      ctx.restore();

      // Spinning clean white ring
      ctx.save();
      ctx.beginPath();
      ctx.arc(16, 16, 13.5, angle, angle + Math.PI * 1.3);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.5;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.restore();

      const link = document.querySelector<HTMLLinkElement>("link[rel*='icon']");
      if (link) {
        link.href = canvas.toDataURL("image/png");
      }

      angle += 0.22;
      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animId);
      const link = document.querySelector<HTMLLinkElement>("link[rel*='icon']");
      if (link) {
        link.href = "/logo/main_logo.jpg";
      }
    };
  }, [initialLoading]);

  return (
    <LoaderContext.Provider
      value={{
        showLoader: () => setInitialLoading(true),
        hideLoader: () => setInitialLoading(false),
        isLoading: initialLoading,
      }}
    >
      <AnimatePresence>
        {initialLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
            className="fixed inset-0 z-[9999] pointer-events-none"
          >
            <LoaderVisual isOverlay={true} />
          </motion.div>
        )}
      </AnimatePresence>

      {children}
    </LoaderContext.Provider>
  );
}
