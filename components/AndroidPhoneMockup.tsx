"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "motion/react";
import { useTranslation } from "@/lib/i18n";
import { Wifi, Battery, Sparkles, Milk, HeartPulse, ChevronRight, ChevronLeft } from "lucide-react";

export function AndroidPhoneMockup() {
  const { isUrdu } = useTranslation();

  const slides = [
    {
      src: "/landing_page/image_1.jpg",
      title: isUrdu ? "ساہیوال و فریزن گائے فارم" : "Lactating Herd #104-312",
      subtitle: isUrdu ? "صبح کی چوائی: 342 لیٹر" : "Morning Yield: 342L Logged",
      tag: isUrdu ? "دودھ پیداوار" : "Milk Production",
    },
    {
      src: "/landing_page/images_2.jpg",
      title: isUrdu ? "سبز چارہ اور ونڈا فیڈ" : "Silage & Nutrition Feed Log",
      subtitle: isUrdu ? "روزانہ راشن: 18,500 روپے" : "Daily Ration: Rs. 18,500",
      tag: isUrdu ? "خوراک و سائیلج" : "Feed Nutrition",
    },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  // Auto-advance slider every 4 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [slides.length]);

  return (
    <div className="relative flex justify-center items-center">
      
      {/* Subtle ambient glow behind phone */}
      <div className="absolute w-56 h-64 bg-slate-200/60 rounded-full blur-2xl pointer-events-none -z-10" />

      {/* Android Phone Chassis - Compact & Fully Visible Without Scroll */}
      <div className="relative w-[250px] sm:w-[270px] h-[480px] sm:h-[505px] rounded-[38px] bg-slate-950 p-2.5 shadow-xl shadow-slate-900/25 border-[5px] border-slate-900 select-none">
        
        {/* Hardware details: Side buttons */}
        <div className="absolute -left-[7px] top-20 w-[2px] h-8 bg-slate-800 rounded-l-xs" />
        <div className="absolute -left-[7px] top-32 w-[2px] h-8 bg-slate-800 rounded-l-xs" />
        <div className="absolute -right-[7px] top-24 w-[2px] h-11 bg-slate-800 rounded-r-xs" />

        {/* Inner Screen */}
        <div className="relative w-full h-full rounded-[28px] overflow-hidden bg-slate-900 flex flex-col justify-between text-white border border-slate-800">
          
          {/* Top Status Bar & Punch hole */}
          <div className="relative z-20 pt-2.5 px-4 flex items-center justify-between text-[10px] font-medium text-slate-300">
            <span>09:41</span>
            
            {/* Front Camera Punch-hole */}
            <div className="w-2.5 h-2.5 rounded-full bg-slate-950 border border-slate-800" />
            
            <div className="flex items-center gap-1">
              <Wifi className="w-2.5 h-2.5 text-slate-300" />
              <Battery className="w-3 h-3 text-slate-300" />
            </div>
          </div>

          {/* App Mini Header */}
          <div className="relative z-20 px-3 pt-1.5 pb-1 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <div className="relative w-5 h-5 rounded-md overflow-hidden bg-slate-800 border border-slate-700">
                <Image src="/logo/main_logo.jpg" alt="Logo" fill sizes="20px" className="object-cover" />
              </div>
              <span className="text-[11px] font-medium tracking-tight text-white">
                Farm Dost
              </span>
            </div>

            {/* Coming Soon Pill Badge */}
            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-600/30 border border-blue-400/40 text-[9px] font-medium text-blue-200">
              <Sparkles className="w-2 h-2 text-blue-300 animate-pulse" />
              <span>{isUrdu ? "ایپ جلد آرہی ہے" : "App Coming Soon"}</span>
            </div>
          </div>

          {/* Main Body: Cow Photos Slider */}
          <div className="relative flex-1 px-2.5 py-1 flex flex-col justify-center">
            
            {/* Slider Viewport */}
            <div className="relative w-full h-[210px] sm:h-[225px] rounded-xl overflow-hidden border border-slate-700/80 bg-slate-950 shadow-inner group">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentIndex}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.02 }}
                  transition={{ duration: 0.45, ease: "easeInOut" }}
                  className="absolute inset-0"
                >
                  <Image
                    src={slides[currentIndex].src}
                    alt={slides[currentIndex].title}
                    fill
                    sizes="270px"
                    priority
                    className="object-cover"
                  />
                  {/* Subtle dark gradient overlay at bottom of image */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/25 to-transparent" />

                  {/* Top Badge inside slider */}
                  <div className="absolute top-2 left-2 bg-slate-950/80 backdrop-blur-md px-2 py-0.5 rounded-full text-[9px] font-medium text-slate-200 border border-slate-800">
                    {slides[currentIndex].tag}
                  </div>

                  {/* Bottom Text inside slider */}
                  <div className="absolute bottom-2.5 inset-x-2.5 text-left rtl:text-right">
                    <div className="text-[11px] font-medium text-white truncate">
                      {slides[currentIndex].title}
                    </div>
                    <div className="text-[10px] text-slate-300 font-normal mt-0.5 truncate">
                      {slides[currentIndex].subtitle}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Slider Arrow Controls */}
              <button
                type="button"
                onClick={() => setCurrentIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1))}
                aria-label="Previous image"
                className="absolute left-1 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-slate-950/60 backdrop-blur-xs flex items-center justify-center text-slate-300 hover:text-white transition-opacity opacity-70 hover:opacity-100"
              >
                <ChevronLeft className="w-3 h-3" />
              </button>

              <button
                type="button"
                onClick={() => setCurrentIndex((prev) => (prev + 1) % slides.length)}
                aria-label="Next image"
                className="absolute right-1 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-slate-950/60 backdrop-blur-xs flex items-center justify-center text-slate-300 hover:text-white transition-opacity opacity-70 hover:opacity-100"
              >
                <ChevronRight className="w-3 h-3" />
              </button>

              {/* Slider Dots Indicator */}
              <div className="absolute bottom-1 right-2.5 flex items-center gap-1 z-10">
                {slides.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    aria-label={`Go to slide ${idx + 1}`}
                    className={`h-1 rounded-full transition-all cursor-pointer ${
                      currentIndex === idx ? "w-3 bg-white" : "w-1 bg-white/40"
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Mini Dashboard Widget below slider inside phone */}
            <div className="mt-2 p-2 rounded-lg bg-slate-800/80 border border-slate-700/60 space-y-1.5">
              <div className="flex items-center justify-between text-[10px]">
                <div className="flex items-center gap-1.5 text-slate-300">
                  <Milk className="w-3 h-3 text-blue-400" />
                  <span>Today&apos;s Milking Yield</span>
                </div>
                <span className="text-white font-medium">342 L</span>
              </div>

              <div className="flex items-center justify-between text-[10px]">
                <div className="flex items-center gap-1.5 text-slate-300">
                  <HeartPulse className="w-3 h-3 text-blue-400" />
                  <span>Cattle Health & AI</span>
                </div>
                <span className="text-slate-200 font-medium">100% OK</span>
              </div>

              {/* In-app Callout */}
              <div className="pt-1 border-t border-slate-700/50 flex items-center justify-between text-[9px] text-slate-400">
                <span>Android Sync</span>
                <span className="text-blue-300 font-medium">Coming Soon</span>
              </div>
            </div>

          </div>

          {/* Android Gesture Navigation Bar */}
          <div className="relative z-20 pb-1.5 flex justify-center">
            <div className="w-20 h-1 rounded-full bg-slate-600" />
          </div>

        </div>
      </div>

    </div>
  );
}
