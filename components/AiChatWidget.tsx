"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { usePathname } from "next/navigation";
import { motion, useDragControls } from "motion/react";
import {
  X,
  Send,
  Loader2,
  User,
  GripHorizontal,
  Maximize2,
  Minimize2,
  RefreshCw,
  AlertCircle,
  Database,
  Copy,
  Check,
  Sparkles,
} from "lucide-react";
import { useTranslation } from "@/lib/i18n";

interface ChatMessage {
  id: string;
  sender: "user" | "bot";
  text: string;
  isStreaming?: boolean;
  sqlQuery?: string;
  timestamp: string;
  tablesUsed?: string[];
}

/**
 * Parses inline formatting like **bold**, *italic*, and `code`
 */
function renderInlineText(text: string): React.ReactNode[] {
  // Regex to match **bold**, *italic*, `code`
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);

  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={index} className="font-bold text-emerald-950">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return (
        <em key={index} className="italic text-emerald-900/90">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={index}
          className="bg-emerald-50 text-emerald-800 px-1 py-0.5 rounded text-[11px] font-mono border border-emerald-200/50"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

/**
 * Formats structured AI response with headings, bold titles, nested bullet lists, dividers, and RTL Urdu detection
 */
function StructuredMarkdown({
  content,
  isStreaming,
}: {
  content: string;
  isStreaming?: boolean;
}) {
  // Split content into major blocks by markdown horizontal rules (---)
  const sections = useMemo(() => {
    return content.split(/\n\s*---\s*\n/g);
  }, [content]);

  return (
    <div className="space-y-3">
      {sections.map((section, sIndex) => {
        const isUrduBlock = /[\u0600-\u06FF]/.test(section);
        const lines = section.split("\n");

        return (
          <div
            key={sIndex}
            dir={isUrduBlock ? "rtl" : "ltr"}
            className={`${isUrduBlock ? "text-right font-sans" : "text-left"} ${
              sIndex > 0 ? "pt-3 border-t border-emerald-900/15" : ""
            }`}
          >
            {lines.map((line, lIndex) => {
              const trimmed = line.trim();

              if (!trimmed) {
                return <div key={lIndex} className="h-1.5" />;
              }

              // Calculate indentation level based on leading spaces before trim
              const leadingSpacesMatch = line.match(/^(\s*)/);
              const indentCount = leadingSpacesMatch ? leadingSpacesMatch[1].length : 0;
              const indentLevel = Math.min(Math.floor(indentCount / 2), 4);

              // Headings: ###
              if (trimmed.startsWith("###")) {
                const headingText = trimmed.replace(/^###\s*/, "");
                return (
                  <div
                    key={lIndex}
                    className="mt-3 mb-2 pb-1.5 border-b border-emerald-700/20 flex items-center justify-between"
                  >
                    <h4 className="font-bold text-[13px] sm:text-[14px] text-emerald-950 flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-emerald-600 inline-block flex-shrink-0 shadow-xs" />
                      <span>{renderInlineText(headingText)}</span>
                    </h4>
                  </div>
                );
              }

              // Headings: ##
              if (trimmed.startsWith("##")) {
                const headingText = trimmed.replace(/^##\s*/, "");
                return (
                  <h3
                    key={lIndex}
                    className="font-extrabold text-sm sm:text-base text-emerald-950 mt-3 mb-1.5"
                  >
                    {renderInlineText(headingText)}
                  </h3>
                );
              }

              // Bullet points: * or - or •
              if (
                trimmed.startsWith("* ") ||
                trimmed.startsWith("- ") ||
                trimmed.startsWith("• ")
              ) {
                const bulletText = trimmed.replace(/^[\*\-•]\s*/, "");

                // Indentation styling based on nesting depth
                const indentMargin =
                  indentLevel === 0
                    ? ""
                    : indentLevel === 1
                    ? isUrduBlock
                      ? "mr-4"
                      : "ml-4"
                    : indentLevel === 2
                    ? isUrduBlock
                      ? "mr-8"
                      : "ml-8"
                    : isUrduBlock
                    ? "mr-12"
                    : "ml-12";

                // Top level bullets get mini-card highlight if they contain strong school/entity names
                const isMajorHeading = indentLevel === 0 && bulletText.startsWith("**");

                return (
                  <div
                    key={lIndex}
                    className={`flex items-start gap-2 my-1 text-xs sm:text-[13px] leading-relaxed ${indentMargin} ${
                      isMajorHeading
                        ? "mt-2 pt-1 font-semibold text-emerald-900"
                        : "text-emerald-950/90"
                    }`}
                  >
                    <span
                      className={`font-bold mt-0.5 select-none flex-shrink-0 ${
                        indentLevel === 0
                          ? "text-emerald-700 text-sm"
                          : indentLevel === 1
                          ? "text-emerald-500 text-xs"
                          : "text-emerald-400 text-[10px]"
                      }`}
                    >
                      {indentLevel === 0 ? "▪" : indentLevel === 1 ? "▫" : "•"}
                    </span>
                    <div className="flex-1">
                      {renderInlineText(bulletText)}
                    </div>
                  </div>
                );
              }

              // Regular paragraph
              return (
                <p
                  key={lIndex}
                  className="my-1.5 text-xs sm:text-[13px] text-emerald-950 leading-relaxed font-normal"
                >
                  {renderInlineText(trimmed)}
                </p>
              );
            })}
          </div>
        );
      })}

      {isStreaming && (
        <span className="inline-block w-1.5 h-3.5 bg-emerald-600 animate-pulse ml-1 align-middle" />
      )}
    </div>
  );
}

export function AiChatWidget() {
  const pathname = usePathname();
  const { isUrdu } = useTranslation();
  const [mounted, setMounted] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [inputQuery, setInputQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    try {
      navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {}
  };

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "initial-welcome",
      sender: "bot",
      text: "### Institutional AI Assistant\n\nWelcome! I am the Apna School Reporting Assistant. You can ask me any business questions regarding student admissions, fee vouchers, daily expenses, or staff payroll.\n\n---\n\n### اپنا اسکول AI اسسٹنٹ\n\nخوش آمدید! آپ مجھ سے طلبہ کے داخلوں، فیس چالان، اخراجات یا پے رول کے متعلق سوال پوچھ سکتے ہیں۔",
      timestamp: "Just now",
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const dragControls = useDragControls();

  useEffect(() => {
    setMounted(true);
    const checkAuth = () => {
      try {
        const token =
          localStorage.getItem("school_token") ||
          localStorage.getItem("token") ||
          localStorage.getItem("access_token");
        setIsAuthenticated(Boolean(token));
      } catch {
        setIsAuthenticated(false);
      }
    };

    checkAuth();
    window.addEventListener("storage", checkAuth);
    window.addEventListener("focus", checkAuth);
    return () => {
      window.removeEventListener("storage", checkAuth);
      window.removeEventListener("focus", checkAuth);
    };
  }, [pathname]);

  useEffect(() => {
    if (isUrdu) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === "initial-welcome"
            ? {
                ...m,
                text: "خوش آمدید! میں اپنا اسکول کا AI رپورٹنگ اسسٹنٹ ہوں۔ آپ مجھ سے طلبہ کے داخلوں، فیس چالان، اخراجات یا پے رول کے متعلق کوئی بھی سوال پوچھ سکتے ہیں۔",
              }
            : m
        )
      );
    }
  }, [isUrdu]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  // Hide on login / public auth pages or when not authenticated
  const isLoginPage =
    !pathname ||
    pathname === "/login" ||
    pathname.startsWith("/login") ||
    pathname === "/forgot-password" ||
    pathname.startsWith("/forgot-password") ||
    pathname === "/reset-password";

  if (!mounted || isLoginPage || !isAuthenticated) {
    return null;
  }

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const query = inputQuery.trim();
    if (!query || isLoading) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    const botMessageId = `bot-${Date.now()}`;
    const initialBotMessage: ChatMessage = {
      id: botMessageId,
      sender: "bot",
      text: "",
      isStreaming: true,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMessage, initialBotMessage]);
    setInputQuery("");
    setIsLoading(true);

    try {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("school_token") ||
            localStorage.getItem("token") ||
            localStorage.getItem("access_token")
          : null;
      const apiUrl =
        process.env.NEXT_PUBLIC_BACKEND_URL ||
        process.env.NEXT_PUBLIC_API_URL ||
        "http://localhost:5000";

      // Send last 6 messages as conversational history for context-awareness
      const chatHistory = messages.slice(-6).map((m) => ({
        role: m.sender === "user" ? "user" : "assistant",
        content: m.text,
      }));

      // Attempt streaming endpoint first for real-time token delivery
      const res = await fetch(`${apiUrl}/ai-chat/stream`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ query, history: chatHistory }),
      });

      if (!res.ok) {
        throw new Error(`Stream HTTP Error: ${res.status}`);
      }

      const reader = res.body?.getReader();
      if (!reader) {
        throw new Error("No readable stream available.");
      }

      const decoder = new TextDecoder();
      let accumulatedText = "";
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (trimmed.startsWith("data:")) {
            const jsonStr = trimmed.replace(/^data:\s*/, "");
            try {
              const data = JSON.parse(jsonStr);
              if (data.chunk) {
                accumulatedText += data.chunk;
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === botMessageId
                      ? { ...m, text: accumulatedText, isStreaming: true }
                      : m
                  )
                );
              }
              if (data.done) {
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === botMessageId
                      ? {
                          ...m,
                          isStreaming: false,
                          tablesUsed: data.metadata?.tablesConsulted,
                          sqlQuery: data.metadata?.sqlQuery,
                        }
                      : m
                  )
                );
              }
            } catch {
              // ignore malformed lines
            }
          }
        }
      }

      // Finalize streaming flag
      setMessages((prev) =>
        prev.map((m) =>
          m.id === botMessageId ? { ...m, isStreaming: false } : m
        )
      );
    } catch {
      // Fallback to standard query endpoint
      try {
        const token =
          typeof window !== "undefined"
            ? localStorage.getItem("school_token") ||
              localStorage.getItem("token") ||
              localStorage.getItem("access_token")
            : null;
        const apiUrl =
          process.env.NEXT_PUBLIC_BACKEND_URL ||
          process.env.NEXT_PUBLIC_API_URL ||
          "http://localhost:5000";

        const res = await fetch(`${apiUrl}/ai-chat/query`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ query }),
        });

        const data = await res.json();

        setMessages((prev) =>
          prev.map((m) =>
            m.id === botMessageId
              ? {
                  ...m,
                  text:
                    data.answer ||
                    data.message ||
                    (isUrdu
                      ? "معذرت، اس وقت جواب دستیاب نہیں ہے۔"
                      : "Sorry, unable to process query."),
                  isStreaming: false,
                  tablesUsed: data.metadata?.tablesConsulted,
                  sqlQuery: data.sqlQuery,
                }
              : m
          )
        );
      } catch {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === botMessageId
              ? {
                  ...m,
                  text: isUrdu
                    ? "سرور سے رابطہ ممکن نہیں ہو سکا۔ براہ کرم انٹرنیٹ یا لاگ ان چیک کریں۔"
                    : "Unable to connect to school server. Please verify network or login status.",
                  isStreaming: false,
                }
              : m
          )
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  const sampleQuestions = [
    isUrdu ? "کل کتنے فعال طلبہ داخل ہیں؟" : "How many active students are enrolled?",
    isUrdu ? "اس ماہ کے غیر ادا شدہ فیس چالان کتنے ہیں؟" : "Total unpaid fee vouchers this month?",
    isUrdu ? "حالیہ اخراجات کی تفصیل دکھائیں" : "Show recent school expenses list",
  ];

  // Restrict visibility:
  // 1. Never show on public unauthenticated routes (landing page /, login, forgot-password, reset-password).
  // 2. Only show on authenticated app routes (e.g., /dashboard, /super-admin) when user has valid token.
  if (!mounted) return null;

  const publicRoutes = ["/", "/login", "/forgot-password", "/reset-password"];
  const isPublicRoute =
    !pathname ||
    publicRoutes.includes(pathname) ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/forgot-password") ||
    pathname.startsWith("/reset-password");

  if (isPublicRoute || !isAuthenticated) {
    return null;
  }

  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      {/* 1. Floating Launcher Button (Draggable when closed) */}
      {!isOpen && (
        <motion.div
          drag
          dragMomentum={false}
          className="absolute bottom-6 right-6 pointer-events-auto cursor-grab active:cursor-grabbing"
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
        >
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="flex items-center gap-2.5 rounded-full bg-[#0c3a2b] px-4 py-3 text-white shadow-2xl hover:bg-[#14553c] transition border-2 border-emerald-400/40"
            title="Ask AI Assistant"
          >
            <img
              src="/logo/logo.png"
              alt="Apna School Logo"
              className="h-6 w-6 object-contain rounded-full bg-white p-0.5 shadow-xs"
            />
            <span className="font-bold text-sm tracking-tight">
              {isUrdu ? "اپنا اسکول اسسٹنٹ" : "Ask AI Assistant"}
            </span>
          </button>
        </motion.div>
      )}

      {/* 2. Persistent Draggable Chat Window */}
      {isOpen && (
        <motion.div
          drag
          dragListener={false}
          dragControls={dragControls}
          dragMomentum={false}
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className={`absolute pointer-events-auto bg-white rounded-3xl shadow-2xl border border-emerald-900/15 flex flex-col overflow-hidden transition-all duration-200 ${
            isExpanded
              ? "w-[94vw] sm:w-[680px] h-[82vh] bottom-4 right-4"
              : "w-[92vw] sm:w-[420px] h-[560px] bottom-6 right-6"
          }`}
          dir={isUrdu ? "rtl" : "ltr"}
        >
          {/* Header (Drag handle) */}
          <div
            onPointerDown={(e) => dragControls.start(e)}
            className="bg-[#0c3a2b] text-white px-5 py-3.5 flex items-center justify-between cursor-move select-none border-b border-emerald-800"
          >
            <div className="flex items-center gap-3">
              <div className="relative flex-shrink-0">
                <img
                  src="/logo/logo.png"
                  alt="Apna School Logo"
                  className="h-9 w-9 object-contain rounded-full bg-white p-1 shadow-sm border border-emerald-400/30"
                />
                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#0c3a2b]" />
              </div>
              <div>
                <h3 className="font-bold text-sm leading-tight text-white flex items-center gap-2">
                  <span>{isUrdu ? "اپنا اسکول اسسٹنٹ" : "Apna School Assistant"}</span>
                </h3>
                <span className="text-[11px] text-emerald-300/80 font-medium flex items-center gap-1.5 mt-0.5">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  {isUrdu ? "آن لائن رپورٹنگ" : "Online AI Assistant"}
                </span>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-1">
              <span className="text-emerald-300/60 p-1 cursor-move" title="Drag to move">
                <GripHorizontal className="h-4 w-4" />
              </span>

              <button
                type="button"
                onClick={() => setIsExpanded(!isExpanded)}
                className="p-1.5 text-emerald-200 hover:text-white hover:bg-white/10 rounded-lg transition"
                title={isExpanded ? "Minimize" : "Maximize"}
              >
                {isExpanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 text-emerald-200 hover:text-white hover:bg-white/10 rounded-lg transition"
                title="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-[#f9fbf9]">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-2.5 ${m.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                {m.sender === "bot" && (
                  <img
                    src="/logo/logo.png"
                    alt="Apna School Logo"
                    className="flex-shrink-0 h-7 w-7 rounded-full bg-white p-0.5 object-contain border border-emerald-200 shadow-2xs"
                  />
                )}

                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs sm:text-[13px] leading-relaxed shadow-xs relative group ${
                    m.sender === "user"
                      ? "bg-[#0c3a2b] text-white rounded-br-none"
                      : "bg-white text-emerald-950 border border-emerald-900/10 rounded-bl-none shadow-sm"
                  }`}
                >
                  {m.sender === "user" ? (
                    <p className="whitespace-pre-wrap">{m.text}</p>
                  ) : (
                    <>
                      {m.text && !m.isStreaming && (
                        <button
                          type="button"
                          onClick={() => handleCopy(m.text, m.id)}
                          className="opacity-0 group-hover:opacity-100 transition absolute top-2 right-2 p-1 text-emerald-700/60 hover:text-emerald-900 hover:bg-emerald-50 rounded cursor-pointer"
                          title="Copy report"
                        >
                          {copiedId === m.id ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      )}

                      {!m.text && m.isStreaming ? (
                        <div className="flex items-center gap-1.5 py-1.5 px-1">
                          <span
                            className="h-2 w-2 rounded-full bg-emerald-600 animate-bounce"
                            style={{ animationDelay: "0ms" }}
                          />
                          <span
                            className="h-2 w-2 rounded-full bg-emerald-600 animate-bounce"
                            style={{ animationDelay: "150ms" }}
                          />
                          <span
                            className="h-2 w-2 rounded-full bg-emerald-600 animate-bounce"
                            style={{ animationDelay: "300ms" }}
                          />
                        </div>
                      ) : (
                        <StructuredMarkdown
                          content={m.text}
                          isStreaming={m.isStreaming}
                        />
                      )}
                    </>
                  )}

                  {/* Schema / Tables consulted pill */}
                  {m.tablesUsed && m.tablesUsed.length > 0 && (
                    <div className="mt-2 pt-2 border-t border-emerald-900/10 flex items-center gap-1.5 text-[10px] text-emerald-700 font-medium">
                      <Database className="h-3 w-3 text-emerald-600" />
                      <span>Tables: {m.tablesUsed.join(", ")}</span>
                    </div>
                  )}

                  <span
                    className={`block text-[9px] mt-1 text-right ${
                      m.sender === "user" ? "text-emerald-300" : "text-emerald-600/70"
                    }`}
                  >
                    {m.timestamp}
                  </span>
                </div>

                {m.sender === "user" && (
                  <span className="flex-shrink-0 h-7 w-7 rounded-full bg-emerald-800 text-white flex items-center justify-center text-xs shadow-xs">
                    <User className="h-4 w-4" />
                  </span>
                )}
              </div>
            ))}

            <div ref={messagesEndRef} />
          </div>

          {/* Sample Prompts */}
          {messages.length <= 2 && (
            <div className="px-4 py-2 bg-white border-t border-emerald-100 flex flex-wrap gap-1.5">
              {sampleQuestions.map((q, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setInputQuery(q);
                  }}
                  className="text-[11px] bg-emerald-50 hover:bg-emerald-100 text-emerald-900 rounded-lg px-2.5 py-1 border border-emerald-200/60 transition text-left cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Chat Input Form */}
          <form onSubmit={handleSendMessage} className="p-3 bg-white border-t border-emerald-100 flex items-center gap-2">
            <input
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              placeholder={
                isUrdu
                  ? "طلبہ، فیس، اخراجات کے بارے میں سوال لکھیں..."
                  : "Ask about students, fees, expenses, payroll..."
              }
              className="flex-1 rounded-xl border border-emerald-200 px-3.5 py-2.5 text-xs sm:text-sm text-emerald-950 placeholder:text-emerald-700/40 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent transition"
            />

            <button
              type="submit"
              disabled={isLoading || !inputQuery.trim()}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0c3a2b] text-white shadow-sm hover:bg-[#14553c] disabled:opacity-40 transition cursor-pointer flex-shrink-0"
              title="Send"
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </button>
          </form>
        </motion.div>
      )}
    </div>
  );
}
