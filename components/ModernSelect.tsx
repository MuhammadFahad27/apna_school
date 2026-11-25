"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown } from "lucide-react";

export interface ModernSelectOption {
  value: string;
  label: string;
  sublabel?: string;
  badge?: string;
}

interface ModernSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: ModernSelectOption[];
  placeholder?: string;
  label?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  buttonClassName?: string;
  error?: string;
  size?: "sm" | "md" | "lg";
}

export function ModernSelect({
  value,
  onChange,
  options,
  placeholder = "Select an option...",
  label,
  required,
  disabled,
  className = "",
  buttonClassName = "",
  error,
  size = "md",
}: ModernSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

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

  const sizeClasses = {
    sm: "py-2 px-3 text-xs",
    md: "py-2.5 px-3.5 text-sm",
    lg: "py-3 px-4 text-base",
  };

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      {label && (
        <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#527863]">
          {label} {required && <span className="text-red-500 font-bold ml-0.5">*</span>}
        </label>
      )}

      {/* Trigger Button */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        className={`group flex w-full items-center justify-between gap-2.5 rounded-lg border bg-white font-medium text-start transition outline-none ${
          sizeClasses[size]
        } ${
          isOpen
            ? "border-[#0c3a2b] ring-4 ring-[#0c3a2b]/10 shadow-sm"
            : "border-[#d5e5db] hover:border-[#9cbfae] shadow-xs"
        } ${disabled ? "cursor-not-allowed opacity-50 bg-stone-50" : "cursor-pointer"} ${
          error ? "border-red-400 ring-2 ring-red-100" : ""
        } ${buttonClassName}`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span className="truncate">
          {selectedOption ? (
            <span className="font-semibold text-[#10261c]">{selectedOption.label}</span>
          ) : (
            <span className="text-[#8aa396]">{placeholder}</span>
          )}
        </span>

        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="text-[#6b8c7a] group-hover:text-[#0c3a2b]"
        >
          <ChevronDown className="h-4 w-4 shrink-0" />
        </motion.span>
      </button>

      {/* Floating Animated Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 4, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="absolute z-50 mt-1 max-h-60 w-full min-w-[180px] overflow-auto rounded-xl border border-[#d5e5db] bg-white p-1.5 shadow-xl backdrop-blur-md"
            style={{
              scrollbarWidth: "thin",
              scrollbarColor: "#d5e5db transparent",
            }}
          >
            {options.length === 0 ? (
              <div className="p-3 text-center text-xs text-[#8aa396]">
                No options available
              </div>
            ) : (
              options.map((option) => {
                const isSelected = option.value === value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      onChange(option.value);
                      setIsOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-start text-xs font-semibold transition ${
                      isSelected
                        ? "bg-[#eaf4ee] text-[#0c3a2b]"
                        : "text-[#10261c] hover:bg-[#f4f8f5] hover:text-[#0c3a2b]"
                    }`}
                  >
                    <div className="flex flex-col min-w-0">
                      <span className="truncate">{option.label}</span>
                      {option.sublabel && (
                        <span className="text-[10px] font-normal text-[#6b8c7a] truncate">
                          {option.sublabel}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {option.badge && (
                        <span className="rounded-md bg-[#edf5f0] px-1.5 py-0.5 text-[9px] font-bold text-[#1f7a45]">
                          {option.badge}
                        </span>
                      )}
                      {isSelected && <Check className="h-4 w-4 text-[#1f7a45]" />}
                    </div>
                  </button>
                );
              })
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
