"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Calendar, ChevronDown, ChevronLeft, ChevronRight, Check } from "lucide-react";

export interface YearCalendarPickerProps {
  value: number;
  onChange: (year: number) => void;
  minYear?: number;
  maxYear?: number;
  label?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  align?: "left" | "right";
  disabled?: boolean;
}

export function YearCalendarPicker({
  value,
  onChange,
  minYear = 1990,
  maxYear = 2099,
  label,
  size = "md",
  className = "",
  align = "left",
  disabled = false,
}: YearCalendarPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const currentYear = useMemo(() => new Date().getFullYear(), []);

  // Calculate the starting year of the 12-year window (e.g. 2020-2031)
  const [decadeStart, setDecadeStart] = useState<number>(() => {
    const base = value || currentYear;
    return Math.floor(base / 10) * 10 - 1; // e.g. 2019 for 2020s, showing 12 years: 2019..2030
  });

  // When value changes from outside, align decade
  useEffect(() => {
    if (value) {
      const start = Math.floor(value / 10) * 10 - 1;
      setDecadeStart(start);
    }
  }, [value]);

  // Click outside to close
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // Escape key to close
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const years = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => decadeStart + i);
  }, [decadeStart]);

  const handlePrevDecade = (e: React.MouseEvent) => {
    e.stopPropagation();
    setDecadeStart((prev) => Math.max(minYear - 10, prev - 10));
  };

  const handleNextDecade = (e: React.MouseEvent) => {
    e.stopPropagation();
    setDecadeStart((prev) => Math.min(maxYear, prev + 10));
  };

  const handleSelectYear = (year: number) => {
    if (year < minYear || year > maxYear) return;
    onChange(year);
    setIsOpen(false);
  };

  const handleQuickCurrentYear = (e: React.MouseEvent) => {
    e.stopPropagation();
    handleSelectYear(currentYear);
  };

  const sizeClasses = {
    sm: "py-1.5 px-3 text-xs gap-2",
    md: "py-2 px-3.5 text-sm gap-2.5",
    lg: "py-2.5 px-4 text-base gap-3",
  };

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      {label && (
        <label className="mb-1 block text-xs font-bold text-[#10261c]">
          {label}
        </label>
      )}

      {/* Trigger Button with Calendar icon */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        className={`group flex w-full items-center justify-between rounded-lg border bg-white font-mono font-bold text-[#10261c] transition-all outline-none cursor-pointer ${
          sizeClasses[size]
        } ${
          isOpen
            ? "border-[#0c3a2b] ring-3 ring-[#0c3a2b]/15 shadow-xs"
            : "border-[#d5e5db] hover:border-[#9cbfae] shadow-2xs"
        } ${disabled ? "cursor-not-allowed opacity-50 bg-[#f8faf9]" : ""}`}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-2">
          <Calendar className="w-3.5 h-3.5 text-[#0c3a2b] shrink-0" />
          <span>{value || currentYear}</span>
        </div>

        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.15 }}
          className="text-[#6b8c7a] group-hover:text-[#0c3a2b]"
        >
          <ChevronDown className="h-3.5 w-3.5 shrink-0" />
        </motion.span>
      </button>

      {/* Floating Animated Year Calendar Popover */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 4, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.97 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className={`absolute z-50 w-64 rounded-xl border border-[#d5e5db] bg-white p-3 shadow-xl ${
              align === "right" ? "right-0" : "left-0"
            }`}
          >
            {/* Calendar Header with Decade Range & Chevrons */}
            <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-[#edf3ef]">
              <button
                type="button"
                onClick={handlePrevDecade}
                className="rounded-md p-1 text-[#5d7a6b] hover:bg-[#e7f5ec] hover:text-[#0c3a2b] transition cursor-pointer"
                title="Previous 10 Years"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <span className="text-xs font-bold text-[#10261c] font-mono tracking-wide">
                {decadeStart + 1} – {decadeStart + 10}
              </span>

              <button
                type="button"
                onClick={handleNextDecade}
                className="rounded-md p-1 text-[#5d7a6b] hover:bg-[#e7f5ec] hover:text-[#0c3a2b] transition cursor-pointer"
                title="Next 10 Years"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* 12-Year Calendar Matrix Grid */}
            <div className="grid grid-cols-3 gap-1.5">
              {years.map((year, idx) => {
                const isSelected = year === value;
                const isCurrent = year === currentYear;
                const isOutlier = idx === 0 || idx === 11; // Boundary years
                const isDisabled = year < minYear || year > maxYear;

                return (
                  <button
                    key={year}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => handleSelectYear(year)}
                    className={`h-9 rounded-lg text-xs font-bold font-mono transition-all flex items-center justify-center relative cursor-pointer ${
                      isSelected
                        ? "bg-[#0c3a2b] text-white shadow-xs ring-2 ring-[#0c3a2b]/20"
                        : isCurrent
                        ? "border border-[#0c3a2b] text-[#0c3a2b] bg-[#e7f5ec]/70 hover:bg-[#e7f5ec]"
                        : isOutlier
                        ? "text-[#8ea89a] hover:bg-[#f3f7f4] hover:text-[#10261c]"
                        : "text-[#10261c] hover:bg-[#e7f5ec] hover:text-[#0c3a2b]"
                    } ${isDisabled ? "opacity-30 cursor-not-allowed hover:bg-transparent" : ""}`}
                  >
                    <span>{year}</span>
                    {isSelected && (
                      <Check className="w-3 h-3 absolute right-1 top-1 text-emerald-300" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Quick Action Footer: Jump to Current Year */}
            <div className="mt-3 pt-2.5 border-t border-[#edf3ef] flex items-center justify-between text-[11px]">
              <button
                type="button"
                onClick={handleQuickCurrentYear}
                className="text-[#0c3a2b] font-bold hover:underline cursor-pointer flex items-center gap-1"
              >
                <Calendar className="w-3 h-3" />
                <span>Current Year ({currentYear})</span>
              </button>

              <span className="text-[#8ea89a] font-mono text-[10px]">
                {value}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
