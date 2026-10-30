"use client";

import { useEffect, useState, useTransition } from "react";
import {
  LifeBuoy,
  Search,
  Plus,
  Send,
  Lock,
  CheckCircle2,
  AlertCircle,
  Clock,
  Mail,
  User,
  Building2,
  X,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";
import { LoaderVisual } from "@/components/GlobalLoader";
import { authService } from "@/services/auth.service";
import {
  supportService,
  type CreateSupportTicketDto,
} from "@/services/support.service";
import type { AuthUser, SupportPriority, SupportRequest, SupportStatus } from "@/lib/api";
import { useTranslation } from "@/lib/i18n";

export default function SupportPage() {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();
  const { t, isUrdu } = useTranslation();

  // Tickets state
  const [tickets, setTickets] = useState<SupportRequest[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Modals state
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<SupportRequest | null>(null);
  const [adminReplyText, setAdminReplyText] = useState("");
  const [submittingReply, setSubmittingReply] = useState(false);
  const [closingTicket, setClosingTicket] = useState(false);
  const [confirmCloseModal, setConfirmCloseModal] = useState(false);

  // New ticket form state
  const [newSubject, setNewSubject] = useState("");
  const [newPriority, setNewPriority] = useState<SupportPriority>("medium");
  const [newMessage, setNewMessage] = useState("");
  const [submittingTicket, setSubmittingTicket] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Initial user load
  useEffect(() => {
    authService
      .me()
      .then((user) => {
        setCurrentUser(user);
        loadTickets(user);
      })
      .catch(() => {
        window.location.replace("/login");
      })
      .finally(() => setReady(true));
  }, []);

  const loadTickets = async (user = currentUser) => {
    if (!user) return;
    setLoading(true);
    try {
      if (user.role === "admin") {
        const res = await supportService.getAllForAdmin({
          status: statusFilter,
          search: searchQuery,
        });
        setTickets(res.items || []);
      } else {
        const res = await supportService.getMyTickets();
        setTickets(res || []);
      }
    } catch (err) {
      console.error("Failed to load support requests:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser?.role === "admin") {
      const handler = setTimeout(() => {
        loadTickets();
      }, 300);
      return () => clearTimeout(handler);
    }
  }, [statusFilter, searchQuery]);

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.trim() || !newMessage.trim()) return;

    setSubmittingTicket(true);
    setFeedbackMessage(null);
    try {
      const created = await supportService.createTicket({
        subject: newSubject.trim(),
        priority: newPriority,
        message: newMessage.trim(),
      });
      setTickets((prev) => [created, ...prev]);
      setCreateModalOpen(false);
      setNewSubject("");
      setNewMessage("");
      setNewPriority("medium");
      setFeedbackMessage({
        type: "success",
        text: t(
          "dashboard.ticketSuccessCreated",
          "Support request submitted successfully. Our team will review and reply via email.",
        ),
      });
    } catch (err: any) {
      setFeedbackMessage({
        type: "error",
        text: err?.message || "Failed to submit support request.",
      });
    } finally {
      setSubmittingTicket(false);
    }
  };

  const handleSendAdminReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !adminReplyText.trim()) return;

    setSubmittingReply(true);
    setFeedbackMessage(null);
    try {
      const updated = await supportService.replyTicket(
        selectedTicket.id,
        adminReplyText.trim(),
      );
      setSelectedTicket(updated);
      setTickets((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      setAdminReplyText("");
      setFeedbackMessage({
        type: "success",
        text: t(
          "dashboard.replySuccess",
          "Response saved and emailed to farm owner successfully!",
        ),
      });
    } catch (err: any) {
      setFeedbackMessage({
        type: "error",
        text: err?.message || "Failed to send response email.",
      });
    } finally {
      setSubmittingReply(false);
    }
  };

  const handleCloseTicket = async () => {
    if (!selectedTicket) return;

    setClosingTicket(true);
    setFeedbackMessage(null);
    try {
      const updated = await supportService.closeTicket(selectedTicket.id);
      setSelectedTicket(updated);
      setTickets((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      setConfirmCloseModal(false);
      setFeedbackMessage({
        type: "success",
        text: t("dashboard.closeSuccess", "Support request has been closed and locked."),
      });
    } catch (err: any) {
      setFeedbackMessage({
        type: "error",
        text: err?.message || "Failed to close support request.",
      });
    } finally {
      setClosingTicket(false);
    }
  };

  if (!ready) {
    return (
      <div className="flex min-h-[55vh] items-center justify-center py-12">
        <LoaderVisual isOverlay={false} />
      </div>
    );
  }

  const isAdmin = currentUser?.role === "admin";

  const getPriorityBadge = (priority: SupportPriority) => {
    switch (priority) {
      case "urgent":
        return "bg-red-100 text-red-800 border-red-200";
      case "high":
        return "bg-amber-100 text-amber-800 border-amber-200";
      case "medium":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "low":
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  return (
    <div className="space-y-6">
      {/* Title & Top Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {t("dashboard.supportTitle", "Platform Support & Helpdesk")}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {t(
              "dashboard.supportSubtitle",
              "Direct communication channel between Farm Owners and Platform Administration",
            )}
          </p>
        </div>

        {!isAdmin && (
          <button
            type="button"
            onClick={() => setCreateModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-all shrink-0 cursor-pointer"
          >
            <Plus size={16} />
            <span>{t("dashboard.btnNewTicket", "Submit Support Request")}</span>
          </button>
        )}
      </div>

      {/* Global Toast Alert */}
      {feedbackMessage && (
        <div
          className={`flex items-center justify-between rounded-xl p-4 text-xs font-medium border ${
            feedbackMessage.type === "success"
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-red-50 text-red-800 border-red-200"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedbackMessage.type === "success" ? (
              <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle size={16} className="text-red-600 shrink-0" />
            )}
            <span>{feedbackMessage.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackMessage(null)}
            className="text-slate-400 hover:text-slate-600"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Admin Filters: Search and Status Tabs */}
      {isAdmin && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Status Tabs */}
          <div className="flex items-center gap-1 rounded-xl bg-white p-1 border border-slate-200 shadow-2xs self-start">
            {[
              { id: "all", label: "All Requests" },
              { id: "open", label: "Open" },
              { id: "closed", label: "Closed & Locked" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                  statusFilter === tab.id
                    ? "bg-slate-900 text-white shadow-2xs"
                    : "text-slate-600 hover:text-slate-950"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search bar */}
          <div className="relative w-full sm:w-72">
            <Search
              size={15}
              className={`absolute top-1/2 -translate-y-1/2 text-slate-400 ${
                isUrdu ? "right-3" : "left-3"
              }`}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ticket #, farm, owner, subject..."
              className={`w-full rounded-xl border border-slate-200 bg-white py-2 text-xs text-slate-800 placeholder-slate-400 shadow-2xs focus:border-slate-400 focus:outline-hidden ${
                isUrdu ? "pr-9 pl-3 text-right" : "pl-9 pr-3 text-left"
              }`}
            />
          </div>
        </div>
      )}

      {/* Tickets Table / List */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        {loading ? (
          <div className="flex min-h-[30vh] items-center justify-center py-12">
            <LoaderVisual isOverlay={false} />
          </div>
        ) : tickets.length === 0 ? (
          <div className="py-16 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <LifeBuoy size={24} />
            </div>
            <h3 className="mt-3 text-sm font-bold text-slate-900">
              {t("dashboard.noTicketsFound", "No support requests found.")}
            </h3>
            <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
              {t(
                "dashboard.noTicketsFoundDesc",
                "No support tickets match your current filters or have been submitted yet.",
              )}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">{t("dashboard.colTicket", "Ticket #")}</th>
                  {isAdmin && <th className="px-5 py-3.5">Dairy Farm & Owner</th>}
                  <th className="px-5 py-3.5">{t("dashboard.labelSubject", "Subject / Query")}</th>
                  <th className="px-5 py-3.5">{t("dashboard.colPriority", "Priority")}</th>
                  <th className="px-5 py-3.5">{t("dashboard.colStatus", "Status")}</th>
                  <th className="px-5 py-3.5">{t("dashboard.colDate", "Submitted Date")}</th>
                  <th className="px-5 py-3.5 text-right">{t("dashboard.colAction", "Action")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {tickets.map((ticket) => (
                  <tr
                    key={ticket.id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="px-5 py-4 font-mono font-semibold text-slate-900 whitespace-nowrap">
                      {ticket.ticketNumber}
                    </td>

                    {isAdmin && (
                      <td className="px-5 py-4">
                        <div className="font-semibold text-slate-900">
                          {ticket.farm?.name || "Farm Organization"}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {ticket.owner?.name || "Owner"} • {ticket.owner?.email || ticket.owner?.phone}
                        </div>
                      </td>
                    )}

                    <td className="px-5 py-4 max-w-xs">
                      <div className="font-semibold text-slate-900 truncate">
                        {ticket.subject}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate mt-0.5">
                        {ticket.message}
                      </div>
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap">
                      <span
                        className={`inline-block rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase ${getPriorityBadge(
                          ticket.priority,
                        )}`}
                      >
                        {ticket.priority}
                      </span>
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap">
                      {ticket.status === "open" ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          {t("dashboard.statusOpen", "Open")}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 border border-slate-200">
                          <Lock size={11} className="text-slate-500" />
                          {t("dashboard.statusClosed", "Closed & Locked")}
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap text-slate-500 text-[11px]">
                      {new Date(ticket.createdAt).toLocaleDateString("en-PK", {
                        dateStyle: "medium",
                      })}
                    </td>

                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedTicket(ticket);
                          setAdminReplyText("");
                        }}
                        className="rounded-lg bg-slate-900 hover:bg-slate-800 text-white px-3 py-1.5 text-xs font-semibold shadow-2xs transition-all cursor-pointer"
                      >
                        {isAdmin ? t("dashboard.viewTicket", "View & Reply") : "View Details"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Ticket Details & Action Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto no-scrollbar">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-slate-500">
                    {selectedTicket.ticketNumber}
                  </span>
                  <span
                    className={`rounded border px-2 py-0.5 text-[10px] font-semibold uppercase ${getPriorityBadge(
                      selectedTicket.priority,
                    )}`}
                  >
                    {selectedTicket.priority}
                  </span>
                  {selectedTicket.status === "open" ? (
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 border border-emerald-200">
                      Open
                    </span>
                  ) : (
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700 border border-slate-200 inline-flex items-center gap-1">
                      <Lock size={10} />
                      Closed & Locked
                    </span>
                  )}
                </div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-1">
                  {selectedTicket.subject}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Farm & Submitter Metadata */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 py-3 border-b border-slate-100 text-xs">
              <div className="flex items-center gap-2 text-slate-600">
                <Building2 size={15} className="text-slate-400 shrink-0" />
                <span className="font-medium text-slate-900">
                  {selectedTicket.farm?.name || "Farm Organization"}
                </span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <User size={15} className="text-slate-400 shrink-0" />
                <span>
                  {selectedTicket.owner?.name || "Farm Owner"} ({selectedTicket.owner?.email || selectedTicket.owner?.phone})
                </span>
              </div>
            </div>

            {/* Owner's Submitted Message (مسئلہ) */}
            <div className="mt-4">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                {t("dashboard.labelMasla", "Issue Description (مسئلہ)")}:
              </span>
              <div className="mt-2 rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs sm:text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
                {selectedTicket.message}
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                Submitted on {new Date(selectedTicket.createdAt).toLocaleString("en-PK")}
              </p>
            </div>

            {/* Existing Admin Response (if any) */}
            {selectedTicket.adminResponse && (
              <div className="mt-5 rounded-xl bg-emerald-50/70 border border-emerald-200/80 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                    <Mail size={14} className="text-emerald-700" />
                    {t("dashboard.adminReplyTitle", "Administrator Response")} (Emailed to Owner)
                  </span>
                  {selectedTicket.respondedAt && (
                    <span className="text-[10px] text-emerald-700 font-medium">
                      {new Date(selectedTicket.respondedAt).toLocaleString("en-PK")}
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">
                  {selectedTicket.adminResponse}
                </p>
              </div>
            )}

            {/* Closed Status Notice */}
            {selectedTicket.status === "closed" && (
              <div className="mt-5 rounded-xl bg-slate-100 border border-slate-200 p-4 text-xs text-slate-700 flex items-start gap-3">
                <Lock size={16} className="text-slate-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-slate-900">
                    {t("dashboard.ticketClosedBadge", "Ticket Closed & Locked")}
                  </p>
                  <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                    {t(
                      "dashboard.ticketClosedDisclaimer",
                      "This ticket has been permanently closed. No further replies or modifications can be made.",
                    )}
                  </p>
                </div>
              </div>
            )}

            {/* Admin Response Action Box (Only if Open & User is Admin) */}
            {isAdmin && selectedTicket.status === "open" && (
              <form onSubmit={handleSendAdminReply} className="mt-5 space-y-4 pt-4 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    {t(
                      "dashboard.adminReplyPrompt",
                      "Write response message to farm owner (an email will be sent directly to their email address):",
                    )}
                  </label>
                  <textarea
                    rows={4}
                    value={adminReplyText}
                    onChange={(e) => setAdminReplyText(e.target.value)}
                    required
                    placeholder={t(
                      "dashboard.placeholderAdminReply",
                      "Type administrative response or instructions here...",
                    )}
                    className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:border-slate-400 focus:outline-hidden"
                  />
                  <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                    <Mail size={12} className="text-emerald-600" />
                    <span>
                      Recipient: <strong>{selectedTicket.owner?.email || "owner's registered email"}</strong>
                    </span>
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                  {/* Close Ticket Button */}
                  <button
                    type="button"
                    onClick={() => setConfirmCloseModal(true)}
                    className="w-full sm:w-auto rounded-xl bg-slate-100 hover:bg-red-50 text-slate-700 hover:text-red-700 border border-slate-200 hover:border-red-200 px-4 py-2.5 text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Lock size={14} />
                    <span>{t("dashboard.btnCloseTicket", "Close Support Request")}</span>
                  </button>

                  {/* Send Email Response Button */}
                  <button
                    type="submit"
                    disabled={submittingReply || !adminReplyText.trim()}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 px-5 py-2.5 text-xs font-bold text-white shadow-xs transition-all cursor-pointer"
                  >
                    <Send size={14} />
                    <span>
                      {submittingReply
                        ? "Sending Email..."
                        : t("dashboard.btnSendReplyEmail", "Send Response via Email")}
                    </span>
                  </button>
                </div>
              </form>
            )}

            {/* Modal Close Button for Owner */}
            {!isAdmin && (
              <div className="mt-6 flex justify-end pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedTicket(null)}
                  className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-slate-800 cursor-pointer"
                >
                  Close View
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Confirmation Modal to Permanently Close Ticket */}
      {confirmCloseModal && selectedTicket && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center gap-3 text-red-600 mb-3">
              <div className="rounded-full bg-red-100 p-2">
                <AlertTriangle size={22} />
              </div>
              <h4 className="text-base font-bold text-slate-900">
                Close Support Request?
              </h4>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {t(
                "dashboard.closeTicketConfirm",
                "Are you sure you want to close this support request? Once closed, neither admin nor owner can modify or send further messages.",
              )}
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmCloseModal(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCloseTicket}
                disabled={closingTicket}
                className="rounded-xl bg-red-600 hover:bg-red-700 px-4 py-2 text-xs font-bold text-white shadow-xs transition-all cursor-pointer"
              >
                {closingTicket ? "Closing..." : "Yes, Close & Lock Ticket"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Support Request Modal (Owner) */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto no-scrollbar">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {t("dashboard.ticketModalTitle", "Create Support Request")}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {t(
                    "dashboard.ticketModalDesc",
                    "Describe the problem or query you are experiencing. Platform administrators will review and respond directly to your email.",
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateTicket} className="mt-4 space-y-4">
              {/* Subject */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  {t("dashboard.labelSubject", "Subject / Query")} *
                </label>
                <input
                  type="text"
                  required
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  placeholder={t(
                    "dashboard.placeholderSubject",
                    "e.g., Issue with staff invitation or milking records",
                  )}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:border-slate-400 focus:outline-hidden"
                />
              </div>

              {/* Priority */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  {t("dashboard.labelPriority", "Priority")}
                </label>
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value as SupportPriority)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-800 focus:border-slate-400 focus:outline-hidden"
                >
                  <option value="low">{t("dashboard.priorityLow", "Low")}</option>
                  <option value="medium">{t("dashboard.priorityMedium", "Medium")}</option>
                  <option value="high">{t("dashboard.priorityHigh", "High")}</option>
                  <option value="urgent">{t("dashboard.priorityUrgent", "Urgent")}</option>
                </select>
              </div>

              {/* Message (مسئلہ) */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  {t("dashboard.labelMasla", "Issue Description (مسئلہ)")} *
                </label>
                <textarea
                  rows={5}
                  required
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder={t(
                    "dashboard.placeholderMasla",
                    "Describe your issue or request in detail...",
                  )}
                  className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-800 placeholder-slate-400 focus:border-slate-400 focus:outline-hidden"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingTicket || !newSubject.trim() || !newMessage.trim()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 px-5 py-2.5 text-xs font-bold text-white shadow-xs transition-all cursor-pointer"
                >
                  <Send size={14} />
                  <span>
                    {submittingTicket
                      ? "Submitting..."
                      : t("dashboard.btnSubmitTicket", "Send Request to Admin")}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
