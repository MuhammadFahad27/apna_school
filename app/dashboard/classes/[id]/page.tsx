"use client";

import { useEffect, useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
  Layers,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  X,
  AlertCircle,
  Phone,
  Mail,
  Edit2,
  UserX,
  FileText,
  ShieldCheck,
  BookMarked,
  Sparkles,
} from "lucide-react";
import { academicService } from "@/services/academic.service";
import { teachersService } from "@/services/teachers.service";
import { subjectsService } from "@/services/subjects.service";
import { useTranslation } from "@/lib/i18n";
import { ModernSelect } from "@/components/ModernSelect";
import type {
  ClassOverviewResponse,
  SectionDetailResponse,
  ClassOverviewSection,
  TeacherItem,
  SubjectItem,
  AvailableStudentItem,
  EnrolledStudentItem,
  SectionSubjectItem,
} from "@/lib/api";

export default function ClassDetailPage() {
  const params = useParams();
  const router = useRouter();
  const classId = params?.id as string;
  const { t, isUrdu } = useTranslation();

  const [overview, setOverview] = useState<ClassOverviewResponse | null>(null);
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [sectionDetail, setSectionDetail] = useState<SectionDetailResponse | null>(null);

  const [loadingOverview, setLoadingOverview] = useState(true);
  const [loadingSection, setLoadingSection] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Lists for modals
  const [allTeachers, setAllTeachers] = useState<TeacherItem[]>([]);
  const [allSubjects, setAllSubjects] = useState<SubjectItem[]>([]);
  const [availableStudents, setAvailableStudents] = useState<AvailableStudentItem[]>([]);

  // Feedback Toast
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Section Sub-Tab: "students" | "subjects"
  const [activeTab, setActiveTab] = useState<"students" | "subjects">("students");

  // Search & Filter within section students
  const [studentSearch, setStudentSearch] = useState("");
  const [studentGenderFilter, setStudentGenderFilter] = useState("all");

  // Modals state
  const [isEnrollModalOpen, setIsEnrollModalOpen] = useState(false);
  const [selectedStudentToEnroll, setSelectedStudentToEnroll] = useState("");
  const [enrollSearch, setEnrollSearch] = useState("");

  const [isClassTeacherModalOpen, setIsClassTeacherModalOpen] = useState(false);
  const [selectedClassTeacherId, setSelectedClassTeacherId] = useState("");

  const [isAssignSubjectModalOpen, setIsAssignSubjectModalOpen] = useState(false);
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [selectedSubjectTeacherId, setSelectedSubjectTeacherId] = useState("");

  const [isChangeSubjectTeacherModalOpen, setIsChangeSubjectTeacherModalOpen] = useState(false);
  const [activeSectionSubject, setActiveSectionSubject] = useState<SectionSubjectItem | null>(null);
  const [newSubjectTeacherId, setNewSubjectTeacherId] = useState("");

  // Confirmation modal
  const [confirmModal, setConfirmModal] = useState<{
    title: string;
    description: string;
    onConfirm: () => Promise<void>;
  } | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (feedback) {
      const timer = setTimeout(() => setFeedback(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [feedback]);

  // Load Class Overview
  const loadClassOverview = async (isSilent = false) => {
    if (!classId) return;
    if (!isSilent) setLoadingOverview(true);
    else setRefreshing(true);
    setError(null);

    try {
      const data = await academicService.getClassOverview(classId);
      setOverview(data);

      // Select first section by default if none selected or not in list
      if (data.sections && data.sections.length > 0) {
        setSelectedSectionId((prev) => {
          if (prev && data.sections.some((s) => s.id === prev)) return prev;
          return data.sections[0].id;
        });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load class overview.";
      setError(msg);
    } finally {
      setLoadingOverview(false);
      setRefreshing(false);
    }
  };

  // Load Section Details when selectedSectionId changes
  const loadSectionDetails = async (secId: string, isSilent = false) => {
    if (!secId) return;
    if (!isSilent) setLoadingSection(true);

    try {
      const data = await academicService.getSectionDetails(secId);
      setSectionDetail(data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load section details.";
      setFeedback({ type: "error", message: msg });
    } finally {
      setLoadingSection(false);
    }
  };

  // Initial fetch
  useEffect(() => {
    loadClassOverview();

    // Fetch teachers list for assignment modals
    teachersService
      .getTeachers({ limit: 100, status: "active" })
      .then((res) => setAllTeachers(res.items || []))
      .catch(() => {});

    // Fetch subjects list for assignment modals
    subjectsService
      .getSubjects({ limit: 100, status: "active" })
      .then((res) => setAllSubjects(res.items || []))
      .catch(() => {});
  }, [classId]);

  useEffect(() => {
    if (selectedSectionId) {
      loadSectionDetails(selectedSectionId);
    }
  }, [selectedSectionId]);

  // Filtered Students
  const filteredStudents = useMemo(() => {
    if (!sectionDetail?.enrolled_students) return [];
    return sectionDetail.enrolled_students.filter((std) => {
      const matchesSearch =
        !studentSearch ||
        std.full_name.toLowerCase().includes(studentSearch.toLowerCase()) ||
        std.student_id.toLowerCase().includes(studentSearch.toLowerCase()) ||
        std.admission_number.toLowerCase().includes(studentSearch.toLowerCase()) ||
        (std.father_name && std.father_name.toLowerCase().includes(studentSearch.toLowerCase()));

      const matchesGender =
        studentGenderFilter === "all" || std.gender === studentGenderFilter;

      return matchesSearch && matchesGender;
    });
  }, [sectionDetail?.enrolled_students, studentSearch, studentGenderFilter]);

  // Handle Enroll Modal Open
  const handleOpenEnrollModal = async () => {
    if (!selectedSectionId) return;
    setSelectedStudentToEnroll("");
    setEnrollSearch("");
    setIsEnrollModalOpen(true);
    try {
      const students = await academicService.getAvailableStudents(selectedSectionId);
      setAvailableStudents(students);
    } catch {
      // ignore
    }
  };

  // Search available students
  const handleSearchAvailableStudents = async (term: string) => {
    setEnrollSearch(term);
    if (!selectedSectionId) return;
    try {
      const students = await academicService.getAvailableStudents(selectedSectionId, term);
      setAvailableStudents(students);
    } catch {
      // ignore
    }
  };

  // Submit Enroll Student
  const handleEnrollStudent = async () => {
    if (!selectedSectionId || !selectedStudentToEnroll) return;
    setActionLoading(true);
    try {
      const res = await academicService.enrollStudent(selectedSectionId, {
        student_id: selectedStudentToEnroll,
        academic_session: overview?.class.academic_session,
      });
      setFeedback({ type: "success", message: res.message });
      setIsEnrollModalOpen(false);
      loadClassOverview(true);
      loadSectionDetails(selectedSectionId, true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to enroll student.";
      setFeedback({ type: "error", message: msg });
    } finally {
      setActionLoading(false);
    }
  };

  // Remove/Transfer Student
  const handleRemoveStudent = (student: EnrolledStudentItem) => {
    if (!selectedSectionId) return;
    setConfirmModal({
      title: isUrdu ? "طالب علم کو سیکشن سے الگ کریں؟" : "Remove Student from Section?",
      description: isUrdu
        ? `کیا آپ واقعی ${student.full_name} (${student.student_id}) کو اس سیکشن سے منتقلی/الگ کرنا چاہتے ہیں؟ اس کا تعلیمی ریکارڈ محفوظ رہے گا۔`
        : `Are you sure you want to transfer/remove ${student.full_name} (${student.student_id}) from this section? Historical academic records will be preserved.`,
      onConfirm: async () => {
        try {
          const res = await academicService.removeEnrollment(selectedSectionId, student.id);
          setFeedback({ type: "success", message: res.message });
          setConfirmModal(null);
          loadClassOverview(true);
          loadSectionDetails(selectedSectionId, true);
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : "Failed to remove student.";
          setFeedback({ type: "error", message: msg });
        }
      },
    });
  };

  // Open Assign Class Teacher Modal
  const handleOpenClassTeacherModal = () => {
    setSelectedClassTeacherId(sectionDetail?.class_teacher?.id || "");
    setIsClassTeacherModalOpen(true);
  };

  // Submit Assign Class Teacher
  const handleAssignClassTeacher = async () => {
    if (!selectedSectionId || !selectedClassTeacherId) return;
    setActionLoading(true);
    try {
      const res = await academicService.assignClassTeacher(selectedSectionId, {
        teacher_id: selectedClassTeacherId,
        academic_session: overview?.class.academic_session,
      });
      setFeedback({ type: "success", message: res.message });
      setIsClassTeacherModalOpen(false);
      loadClassOverview(true);
      loadSectionDetails(selectedSectionId, true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to assign class teacher.";
      setFeedback({ type: "error", message: msg });
    } finally {
      setActionLoading(false);
    }
  };

  // Remove Class Teacher
  const handleRemoveClassTeacher = () => {
    if (!selectedSectionId || !sectionDetail?.class_teacher) return;
    setConfirmModal({
      title: isUrdu ? "کلاس ٹیچر کو ہٹائیں؟" : "Remove Class Teacher?",
      description: isUrdu
        ? `کیا آپ واقعی اس سیکشن سے ${sectionDetail.class_teacher.full_name} کو بطور کلاس ٹیچر ہٹانا چاہتے ہیں؟`
        : `Are you sure you want to remove ${sectionDetail.class_teacher.full_name} as the Class Teacher for this section?`,
      onConfirm: async () => {
        try {
          const res = await academicService.removeClassTeacher(
            selectedSectionId,
            overview?.class.academic_session
          );
          setFeedback({ type: "success", message: res.message });
          setConfirmModal(null);
          loadClassOverview(true);
          loadSectionDetails(selectedSectionId, true);
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : "Failed to remove class teacher.";
          setFeedback({ type: "error", message: msg });
        }
      },
    });
  };

  // Submit Assign Subject to Section
  const handleAssignSubject = async () => {
    if (!selectedSectionId || !selectedSubjectId) return;
    setActionLoading(true);
    try {
      const res = await academicService.assignSubjectToSection(selectedSectionId, {
        subject_id: selectedSubjectId,
        teacher_id: selectedSubjectTeacherId || undefined,
        academic_session: overview?.class.academic_session,
      });
      setFeedback({ type: "success", message: res.message });
      setIsAssignSubjectModalOpen(false);
      setSelectedSubjectId("");
      setSelectedSubjectTeacherId("");
      loadClassOverview(true);
      loadSectionDetails(selectedSectionId, true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to assign subject.";
      setFeedback({ type: "error", message: msg });
    } finally {
      setActionLoading(false);
    }
  };

  // Open Change Subject Teacher Modal
  const handleOpenChangeSubjectTeacher = (ss: SectionSubjectItem) => {
    setActiveSectionSubject(ss);
    setNewSubjectTeacherId(ss.assigned_teacher?.id || "");
    setIsChangeSubjectTeacherModalOpen(true);
  };

  // Submit Change Subject Teacher
  const handleChangeSubjectTeacher = async () => {
    if (!activeSectionSubject || !newSubjectTeacherId) return;
    setActionLoading(true);
    try {
      const res = await academicService.assignTeacherToSubject(
        activeSectionSubject.section_subject_id,
        {
          teacher_id: newSubjectTeacherId,
          academic_session: overview?.class.academic_session,
        }
      );
      setFeedback({ type: "success", message: res.message });
      setIsChangeSubjectTeacherModalOpen(false);
      setActiveSectionSubject(null);
      if (selectedSectionId) loadSectionDetails(selectedSectionId, true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to update subject teacher.";
      setFeedback({ type: "error", message: msg });
    } finally {
      setActionLoading(false);
    }
  };

  // Remove Subject Teacher
  const handleRemoveSubjectTeacher = (ss: SectionSubjectItem) => {
    setConfirmModal({
      title: isUrdu ? "مضمون سے ٹیچر کو الگ کریں؟" : "Remove Teacher from Subject?",
      description: isUrdu
        ? `کیا آپ واقعی ${ss.subject.name} سے استاد کو الگ کرنا چاہتے ہیں؟`
        : `Are you sure you want to remove the assigned teacher from ${ss.subject.name}?`,
      onConfirm: async () => {
        try {
          const res = await academicService.removeTeacherFromSubject(ss.section_subject_id);
          setFeedback({ type: "success", message: res.message });
          setConfirmModal(null);
          if (selectedSectionId) loadSectionDetails(selectedSectionId, true);
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : "Failed to remove teacher.";
          setFeedback({ type: "error", message: msg });
        }
      },
    });
  };

  // Remove Subject from Class Curriculum
  const handleRemoveSubject = (ss: SectionSubjectItem) => {
    setConfirmModal({
      title: isUrdu ? "مضمون کو کلاس کے نصاب سے ہٹائیں؟" : "Remove Subject from Class Curriculum?",
      description: isUrdu
        ? `کیا آپ واقعی ${ss.subject.name} (${ss.subject.code}) کو اس کلاس کے تمام سیکشنز کے نصاب سے حذف کرنا چاہتے ہیں؟`
        : `Are you sure you want to remove ${ss.subject.name} (${ss.subject.code}) from this class curriculum across all sections?`,
      onConfirm: async () => {
        try {
          const res = await academicService.removeSubjectFromSection(ss.section_subject_id);
          setFeedback({ type: "success", message: res.message });
          setConfirmModal(null);
          loadClassOverview(true);
          if (selectedSectionId) loadSectionDetails(selectedSectionId, true);
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : "Failed to remove subject.";
          setFeedback({ type: "error", message: msg });
        }
      },
    });
  };

  // Active section summary from overview
  const currentOverviewSection = overview?.sections.find((s) => s.id === selectedSectionId);

  return (
    <div className="space-y-6 pb-16">
      {/* Toast Feedback */}
      <AnimatePresence>
        {feedback && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className={`fixed top-6 z-[100] flex items-center gap-3 rounded-xl px-5 py-3.5 shadow-2xl border backdrop-blur-md ${
              isUrdu ? "left-6" : "right-6"
            } ${
              feedback.type === "success"
                ? "bg-[#0c3a2b] text-white border-[#1f7a45]"
                : "bg-red-700 text-white border-red-500"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 className="h-5 w-5 text-[#b7f0cf] shrink-0" />
            ) : (
              <AlertCircle className="h-5 w-5 text-red-200 shrink-0" />
            )}
            <p className="text-sm font-semibold">{feedback.message}</p>
            <button
              onClick={() => setFeedback(null)}
              className="rounded-lg p-1 text-white/70 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1. Class Overview Header */}
      <div className="flex flex-col gap-4">
        {/* Back Link Breadcrumb */}
        <div>
          <Link
            href="/dashboard/classes"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5d7a6b] hover:text-[#0c3a2b] transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{isUrdu ? "کلاسز کی فہرست پر واپس جائیں" : "Back to Classes"}</span>
          </Link>
        </div>

        {/* Main Header Banner */}
        <div className="rounded-2xl border border-[#d5e5db] bg-white p-5 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#0c3a2b] text-xl font-black text-white shadow-sm ring-4 ring-[#e7f5ec]">
              {overview?.class.name.charAt(0) || "C"}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-black tracking-tight text-[#10261c]">
                  {loadingOverview ? (
                    <span className="inline-block h-8 w-36 animate-pulse rounded-lg bg-gray-200" />
                  ) : (
                    overview?.class.name
                  )}
                </h1>
              </div>

              {/* Meta details */}
              <div className="mt-2 flex flex-wrap items-center gap-4 text-xs font-semibold text-[#5d7a6b]">
                <div className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#1f7a45]" />
                  <span>
                    {isUrdu ? "تعلیمی سیشن:" : "Session:"}{" "}
                    <strong className="text-[#10261c]">{overview?.class.academic_session || "2024-2025"}</strong>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Refresh */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                loadClassOverview(true);
                if (selectedSectionId) loadSectionDetails(selectedSectionId, true);
              }}
              disabled={refreshing}
              className="inline-flex items-center gap-2 rounded-xl border border-[#d5e5db] bg-white px-4 py-2.5 text-xs font-bold text-[#10261c] hover:bg-[#f3f7f4] transition cursor-pointer shadow-2xs disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin text-[#0c3a2b]" : "text-[#5d7a6b]"}`} />
              <span>{isUrdu ? "تازہ کریں" : "Refresh"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Statistics Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Students */}
        <div className="flex items-center justify-between rounded-xl border border-[#d5e5db] bg-white p-4 sm:p-5 shadow-xs">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#5d7a6b]">
              {isUrdu ? "کل طلبہ" : "Total Students"}
            </p>
            <p className="mt-1 text-2xl font-black text-[#10261c]">
              {loadingOverview ? "..." : overview?.stats.total_students ?? 0}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e7f5ec] text-[#0c3a2b]">
            <GraduationCap className="h-5 w-5" />
          </div>
        </div>

        {/* Total Sections */}
        <div className="flex items-center justify-between rounded-xl border border-[#d5e5db] bg-white p-4 sm:p-5 shadow-xs">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#5d7a6b]">
              {isUrdu ? "کل سیکشنز" : "Total Sections"}
            </p>
            <p className="mt-1 text-2xl font-black text-[#10261c]">
              {loadingOverview ? "..." : overview?.stats.total_sections ?? 0}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e7f5ec] text-[#0c3a2b]">
            <Layers className="h-5 w-5" />
          </div>
        </div>

        {/* Total Subjects */}
        <div className="flex items-center justify-between rounded-xl border border-[#d5e5db] bg-white p-4 sm:p-5 shadow-xs">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#5d7a6b]">
              {isUrdu ? "کل مضامین" : "Total Subjects"}
            </p>
            <p className="mt-1 text-2xl font-black text-[#10261c]">
              {loadingOverview ? "..." : overview?.stats.total_subjects ?? 0}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e7f5ec] text-[#0c3a2b]">
            <BookOpen className="h-5 w-5" />
          </div>
        </div>

        {/* Assigned Faculty */}
        <div className="flex items-center justify-between rounded-xl border border-[#d5e5db] bg-white p-4 sm:p-5 shadow-xs">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#5d7a6b]">
              {isUrdu ? "متعلقہ اساتذہ" : "Assigned Faculty"}
            </p>
            <p className="mt-1 text-2xl font-black text-[#10261c]">
              {loadingOverview ? "..." : overview?.stats.assigned_teachers ?? 0}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e7f5ec] text-[#0c3a2b]">
            <Users className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* 3. Section Selector Bar */}
      <div className="space-y-3">
        <h2 className="text-base font-bold text-[#10261c]">
          {isUrdu ? "سیکشنز" : "Sections"}
        </h2>

        {/* Horizontal Section Pills */}
        <div className="flex flex-wrap items-center gap-2.5">
          {overview?.sections && overview.sections.length > 0 ? (
            overview.sections.map((sec) => {
              const isSelected = sec.id === selectedSectionId;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setSelectedSectionId(sec.id)}
                  className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-bold transition cursor-pointer shadow-xs ${
                    isSelected
                      ? "border-[#0c3a2b] bg-[#0c3a2b] text-white"
                      : "border-[#d5e5db] bg-white text-[#10261c] hover:bg-[#f3f7f4] hover:border-[#b7dcc8]"
                  }`}
                >
                  <span className="font-bold">
                    {isUrdu ? `سیکشن ${sec.name}` : `Section ${sec.name}`}
                  </span>
                  {sec.room_number && (
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                        isSelected
                          ? "bg-white/20 text-white"
                          : "bg-[#f0f4f1] text-[#5d7a6b]"
                      }`}
                    >
                      Room {sec.room_number}
                    </span>
                  )}
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      isSelected
                        ? "bg-white/20 text-white"
                        : "bg-[#e7f5ec] text-[#0c3a2b]"
                    }`}
                  >
                    {sec.total_students} {isUrdu ? "طلبہ" : "Students"}
                  </span>
                </button>
              );
            })
          ) : (
            <div className="rounded-xl border border-dashed border-[#d5e5db] bg-white p-6 text-center text-xs font-bold text-[#7d9a8b] w-full">
              {isUrdu ? "اس کلاس میں ابھی کوئی سیکشن نہیں ہے۔" : "No sections created for this class yet."}
            </div>
          )}
        </div>
      </div>

      {/* 4. Active Section Workspace */}
      {selectedSectionId && (
        <div className="space-y-6">
          {/* Class Teacher Showcase Card */}
          <div className="rounded-xl border border-[#d5e5db] bg-white p-4 sm:p-5 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="relative">
                  {sectionDetail?.class_teacher?.profile_picture ? (
                    <img
                      src={sectionDetail.class_teacher.profile_picture}
                      alt={sectionDetail.class_teacher.full_name}
                      className="h-12 w-12 rounded-xl object-cover ring-2 ring-[#b7dcc8]"
                    />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#e7f5ec] text-base font-black text-[#0c3a2b] ring-1 ring-[#b7dcc8]">
                      {sectionDetail?.class_teacher?.full_name?.charAt(0) || <UserCheck className="h-5 w-5" />}
                    </div>
                  )}
                  {sectionDetail?.class_teacher && (
                    <span className="absolute -bottom-1 -right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-[#0c3a2b] text-white ring-2 ring-white">
                      <ShieldCheck className="h-2.5 w-2.5" />
                    </span>
                  )}
                </div>

                <div>
                  {sectionDetail?.class_teacher ? (
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1f7a45]">
                          {isUrdu ? "مقررہ کلاس ٹیچر" : "Designated Class Teacher"}
                        </span>
                        <span className="rounded-md bg-[#e7f5ec] px-1.5 py-0.5 text-[10px] font-mono font-bold text-[#0c3a2b]">
                          Section {sectionDetail?.section.name}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-[#10261c] mt-0.5">
                        {sectionDetail.class_teacher.full_name}
                      </h3>
                      <div className="mt-1 flex flex-wrap items-center gap-2.5 text-xs text-[#5d7a6b] font-medium">
                        <span className="font-mono font-bold text-[#0c3a2b]">
                          {sectionDetail.class_teacher.employee_id}
                        </span>
                        <span>•</span>
                        <span className="capitalize">{sectionDetail.class_teacher.designation.replace("_", " ")}</span>
                        <span>•</span>
                        <span>{sectionDetail.class_teacher.qualification}</span>
                        {sectionDetail.class_teacher.phone_number && (
                          <>
                            <span>•</span>
                            <span className="inline-flex items-center gap-1 font-mono">
                              <Phone className="h-3 w-3 text-[#1f7a45]" />
                              {sectionDetail.class_teacher.phone_number}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2.5">
                      <h3 className="text-sm font-bold text-[#10261c]">
                        {isUrdu ? "کوئی کلاس ٹیچر مقرر نہیں ہے" : "No Class Teacher Assigned"}
                      </h3>
                      <span className="rounded-md bg-[#e7f5ec] px-2 py-0.5 text-[11px] font-mono font-bold text-[#0c3a2b]">
                        Section {sectionDetail?.section.name}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 self-start sm:self-center">
                <button
                  type="button"
                  onClick={handleOpenClassTeacherModal}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0c3a2b] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#15533e] transition cursor-pointer shadow-xs"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>
                    {sectionDetail?.class_teacher
                      ? isUrdu
                        ? "کلاس ٹیچر تبدیل کریں"
                        : "Change Class Teacher"
                      : isUrdu
                      ? "کلاس ٹیچر مقرر کریں"
                      : "Assign Class Teacher"}
                  </span>
                </button>

                {sectionDetail?.class_teacher && (
                  <button
                    type="button"
                    onClick={handleRemoveClassTeacher}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs font-bold text-red-700 hover:bg-red-100 transition cursor-pointer shadow-2xs"
                    title={isUrdu ? "کلاس ٹیچر کو ہٹائیں" : "Remove Class Teacher"}
                  >
                    <UserX className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Tab Navigation: Enrolled Students vs Subjects & Teachers */}
          <div className="flex items-center gap-2 border-b border-[#d5e5db] pb-px">
            <button
              type="button"
              onClick={() => setActiveTab("students")}
              className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-extrabold tracking-tight transition cursor-pointer ${
                activeTab === "students"
                  ? "border-[#0c3a2b] text-[#0c3a2b]"
                  : "border-transparent text-[#7d9a8b] hover:text-[#10261c] hover:border-[#d5e5db]"
              }`}
            >
              <GraduationCap className="h-4 w-4" />
              <span>{isUrdu ? "داخل شدہ طلبہ" : "Enrolled Students"}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  activeTab === "students"
                    ? "bg-[#0c3a2b] text-white"
                    : "bg-[#e7f5ec] text-[#0c3a2b]"
                }`}
              >
                {sectionDetail?.enrolled_students?.length || 0}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("subjects")}
              className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-extrabold tracking-tight transition cursor-pointer ${
                activeTab === "subjects"
                  ? "border-[#0c3a2b] text-[#0c3a2b]"
                  : "border-transparent text-[#7d9a8b] hover:text-[#10261c] hover:border-[#d5e5db]"
              }`}
            >
              <BookOpen className="h-4 w-4" />
              <span>{isUrdu ? "مضامین اور اساتذہ" : "Subjects & Teachers"}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  activeTab === "subjects"
                    ? "bg-[#0c3a2b] text-white"
                    : "bg-[#e7f5ec] text-[#0c3a2b]"
                }`}
              >
                {sectionDetail?.subjects?.length || 0}
              </span>
            </button>
          </div>

          {/* TAB 1: Enrolled Students Table */}
          {activeTab === "students" && (
            <div className="space-y-4">
              {/* Search & Modern Dropdown Filters Toolbar */}
              <div className="flex flex-col gap-3 rounded-xl border border-[#d5e5db] bg-white p-3 sm:p-3.5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1">
                  {/* Search Input with absolute Search icon and Clear X button */}
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7f9f8e]" />
                    <input
                      type="text"
                      placeholder={isUrdu ? "طالب علم کا نام، رول نمبر، یا والد کا نام تلاش کریں..." : "Search student by name, roll no, father name..."}
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                      className="w-full rounded-lg border border-[#d5e5db] bg-white py-2.5 pe-10 ps-10 text-sm text-[#10261c] outline-none transition placeholder:text-[#8aa396] focus:border-[#0c3a2b] focus:ring-4 focus:ring-[#0c3a2b]/10"
                    />
                    {studentSearch && (
                      <button
                        type="button"
                        onClick={() => setStudentSearch("")}
                        className="absolute end-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 cursor-pointer p-0.5 rounded-full hover:bg-stone-100 transition"
                        title={isUrdu ? "تلاش ختم کریں" : "Clear search"}
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  {/* Gender Filter ModernSelect */}
                  <div className="w-full sm:w-44">
                    <ModernSelect
                      value={studentGenderFilter}
                      onChange={setStudentGenderFilter}
                      options={[
                        { value: "all", label: isUrdu ? "تمام جنس" : "All Genders" },
                        { value: "male", label: isUrdu ? "طلبہ (Boys)" : "Male" },
                        { value: "female", label: isUrdu ? "طالبات (Girls)" : "Female" },
                      ]}
                    />
                  </div>
                </div>

                {/* Enroll Existing Student Button */}
                <button
                  type="button"
                  onClick={handleOpenEnrollModal}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0c3a2b] px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#15533e] transition cursor-pointer shrink-0"
                >
                  <UserPlus className="h-4 w-4" />
                  <span>{isUrdu ? "موجودہ طالب علم کو داخل کریں" : "Enroll Student"}</span>
                </button>
              </div>

              {/* Students Data Table */}
              <div className="rounded-2xl border border-[#d7e6dc] bg-white shadow-xs overflow-hidden">
                {loadingSection ? (
                  <div className="py-16 text-center">
                    <RefreshCw className="mx-auto h-6 w-6 animate-spin text-[#0c3a2b]" />
                    <p className="mt-2 text-xs font-bold text-[#5d7a6b]">
                      {isUrdu ? "طلبہ لوڈ ہو رہے ہیں..." : "Loading enrolled students..."}
                    </p>
                  </div>
                ) : filteredStudents.length === 0 ? (
                  <div className="py-16 text-center">
                    <GraduationCap className="mx-auto h-8 w-8 text-[#8ea89a]" />
                    <p className="mt-2 text-sm font-bold text-[#10261c]">
                      {studentSearch
                        ? isUrdu
                          ? "کوئی مماثل طالب علم نہیں ملا۔"
                          : "No matching students found."
                        : isUrdu
                        ? "اس سیکشن میں ابھی کوئی طالب علم داخل نہیں ہے۔"
                        : "No students enrolled in this section yet."}
                    </p>
                    {!studentSearch && (
                      <button
                        type="button"
                        onClick={handleOpenEnrollModal}
                        className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#0c3a2b] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#124d3a] transition cursor-pointer"
                      >
                        <UserPlus className="h-3.5 w-3.5" />
                        <span>{isUrdu ? "پہلا طالب علم داخل کریں" : "Enroll First Student"}</span>
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-xs">
                      <thead className="border-b border-[#d7e6dc] bg-[#f8faf9] text-[11px] font-extrabold uppercase tracking-wider text-[#5d7a6b]">
                        <tr>
                          <th className="py-3 px-4 text-center w-12">#</th>
                          <th className="py-3 px-4 text-start">{isUrdu ? "طالب علم" : "Student"}</th>
                          <th className="py-3 px-4 text-start">{isUrdu ? "رول نمبر / ID" : "Roll No / ID"}</th>
                          <th className="py-3 px-4 text-start">{isUrdu ? "داخلہ نمبر" : "Admission No"}</th>
                          <th className="py-3 px-4 text-start">{isUrdu ? "جنس اور تاریخ پیدائش" : "Gender & DOB"}</th>
                          <th className="py-3 px-4 text-start">{isUrdu ? "والد / رابطہ" : "Parent / Contact"}</th>
                          <th className="py-3 px-4 text-start">{isUrdu ? "حالت" : "Status"}</th>
                          <th className="py-3 px-4 text-end w-24">{isUrdu ? "اقدامات" : "Actions"}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#edf3ef]">
                        {filteredStudents.map((std, idx) => (
                          <tr key={std.id} className="transition hover:bg-[#fbfdfc]">
                            <td className="py-3 px-4 text-center font-bold text-[#7d9a8b]">
                              {idx + 1}
                            </td>
                            {/* Profile & Name */}
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2.5">
                                {std.profile_picture ? (
                                  <img
                                    src={std.profile_picture}
                                    alt={std.full_name}
                                    className="h-8 w-8 rounded-full object-cover ring-1 ring-[#b7dcc8]"
                                  />
                                ) : (
                                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e7f5ec] text-xs font-bold text-[#0c3a2b] ring-1 ring-[#b7dcc8]">
                                    {std.full_name.charAt(0)}
                                  </div>
                                )}
                                <span className="font-bold text-[#10261c]">{std.full_name}</span>
                              </div>
                            </td>
                            {/* Roll No */}
                            <td className="py-3 px-4 font-mono font-bold text-[#0c3a2b]">
                              {std.student_id}
                            </td>
                            {/* Admission Number */}
                            <td className="py-3 px-4 font-mono font-semibold text-[#5d7a6b]">
                              {std.admission_number}
                            </td>
                            {/* Gender & DOB */}
                            <td className="py-3 px-4">
                              <div className="flex flex-col">
                                <span className="font-semibold text-[#10261c] capitalize">{std.gender}</span>
                                <span className="text-[10px] text-[#7d9a8b]">{std.date_of_birth}</span>
                              </div>
                            </td>
                            {/* Parent / Contact */}
                            <td className="py-3 px-4">
                              <div className="flex flex-col">
                                <span className="font-semibold text-[#10261c]">{std.father_name}</span>
                                <span className="text-[10px] font-mono text-[#5d7a6b]">{std.father_contact_number}</span>
                              </div>
                            </td>
                            {/* Status */}
                            <td className="py-3 px-4">
                              <span
                                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                  std.student_status === "active"
                                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                    : "bg-gray-100 text-gray-600 border border-gray-200"
                                }`}
                              >
                                <span
                                  className={`h-1 w-1 rounded-full ${
                                    std.student_status === "active" ? "bg-emerald-500" : "bg-gray-400"
                                  }`}
                                />
                                <span className="capitalize">{std.student_status}</span>
                              </span>
                            </td>
                            {/* Actions */}
                            <td className="py-3 px-4 text-end">
                              <div className="flex items-center justify-end gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleRemoveStudent(std)}
                                  className="rounded-lg p-1.5 text-[#7d9a8b] hover:bg-red-50 hover:text-red-600 transition cursor-pointer"
                                  title={isUrdu ? "سیکشن سے الگ کریں" : "Remove from section"}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: Subjects & Teachers Table */}
          {activeTab === "subjects" && (
            <div className="space-y-4">
              {/* Header with Assign Subject Button */}
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-[#10261c]">
                    {isUrdu ? "کلاس کے نصابی مضامین اور اساتذہ" : "Class Curriculum Subjects & Faculty"}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedSubjectId("");
                    setSelectedSubjectTeacherId("");
                    setIsAssignSubjectModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0c3a2b] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#15533e] transition cursor-pointer shadow-xs"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{isUrdu ? "نیا مضمون شامل کریں" : "Assign Subject"}</span>
                </button>
              </div>

              {/* Subjects Data Table */}
              <div className="rounded-2xl border border-[#d7e6dc] bg-white shadow-xs overflow-hidden">
                {loadingSection ? (
                  <div className="py-16 text-center">
                    <RefreshCw className="mx-auto h-6 w-6 animate-spin text-[#0c3a2b]" />
                    <p className="mt-2 text-xs font-bold text-[#5d7a6b]">
                      {isUrdu ? "مضامین لوڈ ہو رہے ہیں..." : "Loading subjects..."}
                    </p>
                  </div>
                ) : !sectionDetail?.subjects || sectionDetail.subjects.length === 0 ? (
                  <div className="py-16 text-center">
                    <BookOpen className="mx-auto h-8 w-8 text-[#8ea89a]" />
                    <p className="mt-2 text-sm font-bold text-[#10261c]">
                      {isUrdu ? "اس کلاس میں ابھی کوئی مضمون تفویض نہیں ہے۔" : "No curriculum subjects assigned to this class yet."}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedSubjectId("");
                        setSelectedSubjectTeacherId("");
                        setIsAssignSubjectModalOpen(true);
                      }}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#0c3a2b] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#124d3a] transition cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>{isUrdu ? "پہلا مضمون شامل کریں" : "Assign First Subject"}</span>
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-xs">
                      <thead className="border-b border-[#d7e6dc] bg-[#f8faf9] text-[11px] font-extrabold uppercase tracking-wider text-[#5d7a6b]">
                        <tr>
                          <th className="py-3 px-4 text-center w-12">#</th>
                          <th className="py-3 px-4 text-start">{isUrdu ? "مضمون کا نام" : "Subject Name"}</th>
                          <th className="py-3 px-4 text-start">{isUrdu ? "کوڈ" : "Subject Code"}</th>
                          <th className="py-3 px-4 text-start">{isUrdu ? "متعلقہ استاد" : "Assigned Teacher"}</th>
                          <th className="py-3 px-4 text-start">{isUrdu ? "رابطہ نمبر" : "Teacher Contact"}</th>
                          <th className="py-3 px-4 text-end w-32">{isUrdu ? "اقدامات" : "Actions"}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#edf3ef]">
                        {sectionDetail.subjects.map((ss, idx) => (
                          <tr key={ss.section_subject_id} className="transition hover:bg-[#fbfdfc]">
                            <td className="py-3.5 px-4 text-center font-bold text-[#7d9a8b]">
                              {idx + 1}
                            </td>
                            {/* Subject Name */}
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-2.5">
                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e7f5ec] text-xs font-bold text-[#0c3a2b]">
                                  <BookMarked className="h-4 w-4" />
                                </div>
                                <span className="font-bold text-[#10261c]">{ss.subject.name}</span>
                              </div>
                            </td>
                            {/* Subject Code */}
                            <td className="py-3.5 px-4 font-mono font-bold text-[#0c3a2b]">
                              {ss.subject.code}
                            </td>
                            {/* Assigned Teacher */}
                            <td className="py-3.5 px-4">
                              {ss.assigned_teacher ? (
                                <div className="flex items-center gap-2">
                                  {ss.assigned_teacher.profile_picture ? (
                                    <img
                                      src={ss.assigned_teacher.profile_picture}
                                      alt={ss.assigned_teacher.full_name}
                                      className="h-7 w-7 rounded-full object-cover ring-1 ring-[#b7dcc8]"
                                    />
                                  ) : (
                                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#e7f5ec] text-[10px] font-bold text-[#0c3a2b]">
                                      {ss.assigned_teacher.full_name.charAt(0)}
                                    </div>
                                  )}
                                  <div>
                                    <p className="font-bold text-[#10261c]">{ss.assigned_teacher.full_name}</p>
                                    <p className="text-[10px] font-mono text-[#5d7a6b]">{ss.assigned_teacher.employee_id}</p>
                                  </div>
                                </div>
                              ) : (
                                <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700 border border-amber-200">
                                  {isUrdu ? "کوئی استاد مقرر نہیں" : "No Teacher Assigned"}
                                </span>
                              )}
                            </td>
                            {/* Teacher Contact */}
                            <td className="py-3.5 px-4 font-mono text-[#5d7a6b]">
                              {ss.assigned_teacher?.phone_number || "—"}
                            </td>
                            {/* Actions */}
                            <td className="py-3.5 px-4 text-end">
                              <div className="flex items-center justify-end gap-1">
                                {/* Assign / Change Teacher */}
                                <button
                                  type="button"
                                  onClick={() => handleOpenChangeSubjectTeacher(ss)}
                                  className="rounded-lg p-1.5 text-[#5d7a6b] hover:bg-[#e7f5ec] hover:text-[#0c3a2b] transition cursor-pointer"
                                  title={isUrdu ? "استاد تبدیل کریں" : "Assign/Change Teacher"}
                                >
                                  <Edit2 className="h-3.5 w-3.5" />
                                </button>

                                {/* Remove Teacher from Subject */}
                                {ss.assigned_teacher && (
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveSubjectTeacher(ss)}
                                    className="rounded-lg p-1.5 text-[#7d9a8b] hover:bg-amber-50 hover:text-amber-700 transition cursor-pointer"
                                    title={isUrdu ? "صرف استاد کو الگ کریں" : "Remove Teacher only"}
                                  >
                                    <UserX className="h-3.5 w-3.5" />
                                  </button>
                                )}

                                {/* Remove Subject from Section */}
                                <button
                                  type="button"
                                  onClick={() => handleRemoveSubject(ss)}
                                  className="rounded-lg p-1.5 text-[#7d9a8b] hover:bg-red-50 hover:text-red-600 transition cursor-pointer"
                                  title={isUrdu ? "مضمون حذف کریں" : "Remove Subject from section"}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ---------------- MODAL 1: Enroll Existing Student ---------------- */}
      <AnimatePresence>
        {isEnrollModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md rounded-2xl border border-[#d7e6dc] bg-white p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[#edf3ef] pb-3">
                <div className="flex items-center gap-2">
                  <UserPlus className="h-5 w-5 text-[#0c3a2b]" />
                  <h3 className="text-base font-bold text-[#10261c]">
                    {isUrdu ? "طالب علم کو سیکشن میں داخل کریں" : "Enroll Student into Section"}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsEnrollModalOpen(false)}
                  className="rounded-lg p-1 text-[#7d9a8b] hover:bg-[#f3f7f4] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Student Search */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#10261c]">
                  {isUrdu ? "طالب علم منتخب کریں" : "Select Student"}
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#7d9a8b]" />
                  <input
                    type="text"
                    placeholder={isUrdu ? "نام یا داخلہ نمبر لکھ کر تلاش کریں..." : "Search by name or admission number..."}
                    value={enrollSearch}
                    onChange={(e) => handleSearchAvailableStudents(e.target.value)}
                    className="w-full rounded-lg border border-[#d5e5db] bg-white pl-9 pr-3.5 py-2.5 text-xs font-semibold text-[#10261c] focus:border-[#0c3a2b] focus:outline-none"
                  />
                </div>
              </div>

              {/* Students Picker List */}
              <div className="max-h-60 overflow-y-auto space-y-1.5 border border-[#d5e5db] rounded-lg p-2 bg-[#fbfdfc]">
                {availableStudents.length === 0 ? (
                  <p className="py-6 text-center text-xs text-[#7d9a8b]">
                    {isUrdu ? "کوئی طالب علم دستیاب نہیں ملا" : "No available students found"}
                  </p>
                ) : (
                  availableStudents.map((std) => (
                    <button
                      key={std.id}
                      type="button"
                      onClick={() => setSelectedStudentToEnroll(std.id)}
                      className={`w-full flex items-center justify-between rounded-lg p-2.5 text-xs text-start transition cursor-pointer ${
                        selectedStudentToEnroll === std.id
                          ? "bg-[#0c3a2b] text-white"
                          : "hover:bg-[#e7f5ec] text-[#10261c]"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <div
                          className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold ${
                            selectedStudentToEnroll === std.id
                              ? "bg-white/20 text-white"
                              : "bg-[#e7f5ec] text-[#0c3a2b]"
                          }`}
                        >
                          {std.full_name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold">{std.full_name}</p>
                          <p
                            className={`text-[10px] font-mono ${
                              selectedStudentToEnroll === std.id ? "text-white/80" : "text-[#5d7a6b]"
                            }`}
                          >
                            {std.student_id} ({std.admission_number})
                          </p>
                        </div>
                      </div>
                      <span className="capitalize text-[10px] font-semibold">{std.gender}</span>
                    </button>
                  ))
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#edf3ef]">
                <button
                  type="button"
                  onClick={() => setIsEnrollModalOpen(false)}
                  className="rounded-lg border border-[#d5e5db] bg-white px-4 py-2.5 text-xs font-bold text-[#10261c] hover:bg-stone-50 transition cursor-pointer"
                >
                  {isUrdu ? "منسوخ کریں" : "Cancel"}
                </button>
                <button
                  type="button"
                  onClick={handleEnrollStudent}
                  disabled={!selectedStudentToEnroll || actionLoading}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0c3a2b] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#15533e] transition disabled:opacity-50 cursor-pointer shadow-xs"
                >
                  {actionLoading ? (isUrdu ? "داخل ہو رہا ہے..." : "Enrolling...") : isUrdu ? "داخل کریں" : "Confirm Enrollment"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ---------------- MODAL 2: Assign Class Teacher ---------------- */}
      <AnimatePresence>
        {isClassTeacherModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md rounded-2xl border border-[#d7e6dc] bg-white p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[#edf3ef] pb-3">
                <div className="flex items-center gap-2">
                  <UserCheck className="h-5 w-5 text-[#0c3a2b]" />
                  <h3 className="text-base font-bold text-[#10261c]">
                    {isUrdu ? "کلاس ٹیچر مقرر کریں" : "Assign Class Teacher"}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsClassTeacherModalOpen(false)}
                  className="rounded-lg p-1 text-[#7d9a8b] hover:bg-[#f3f7f4] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-[#10261c]">
                  {isUrdu ? "استاد منتخب کریں" : "Select Teacher"}
                </label>
                <ModernSelect
                  value={selectedClassTeacherId}
                  onChange={setSelectedClassTeacherId}
                  placeholder={isUrdu ? "استاد منتخب کریں..." : "Choose a faculty member..."}
                  options={allTeachers.map((t) => ({
                    value: t.id,
                    label: `${t.full_name} (${t.employee_id} - ${t.designation.replace("_", " ")})`,
                  }))}
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#edf3ef]">
                <button
                  type="button"
                  onClick={() => setIsClassTeacherModalOpen(false)}
                  className="rounded-lg border border-[#d5e5db] bg-white px-4 py-2.5 text-xs font-bold text-[#10261c] hover:bg-stone-50 transition cursor-pointer"
                >
                  {isUrdu ? "منسوخ کریں" : "Cancel"}
                </button>
                <button
                  type="button"
                  onClick={handleAssignClassTeacher}
                  disabled={!selectedClassTeacherId || actionLoading}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0c3a2b] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#15533e] transition disabled:opacity-50 cursor-pointer shadow-xs"
                >
                  {actionLoading ? (isUrdu ? "محفوظ ہو رہا ہے..." : "Saving...") : isUrdu ? "مقرر کریں" : "Assign Teacher"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ---------------- MODAL 3: Assign Subject to Section ---------------- */}
      <AnimatePresence>
        {isAssignSubjectModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md rounded-2xl border border-[#d7e6dc] bg-white p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[#edf3ef] pb-3">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-[#0c3a2b]" />
                  <h3 className="text-base font-bold text-[#10261c]">
                    {isUrdu ? "کلاس کے نصاب میں مضمون شامل کریں" : "Assign Subject to Class Curriculum"}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAssignSubjectModalOpen(false)}
                  className="rounded-lg p-1 text-[#7d9a8b] hover:bg-[#f3f7f4] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Subject Select */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#10261c]">
                  {isUrdu ? "مضمون منتخب کریں" : "Select Subject"} <span className="text-red-500">*</span>
                </label>
                <ModernSelect
                  value={selectedSubjectId}
                  onChange={setSelectedSubjectId}
                  placeholder={isUrdu ? "مضمون چنیں..." : "Choose subject..."}
                  options={allSubjects.map((sub) => ({
                    value: sub.id,
                    label: `${sub.name} (${sub.code})`,
                  }))}
                />
              </div>

              {/* Optional Teacher Select */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#10261c]">
                  {isUrdu ? "مضمون کے استاد (اختیاری)" : "Subject Teacher (Optional)"}
                </label>
                <ModernSelect
                  value={selectedSubjectTeacherId}
                  onChange={setSelectedSubjectTeacherId}
                  placeholder={isUrdu ? "استاد چنیں (اختیاری)..." : "Choose teacher (optional)..."}
                  options={[
                    { value: "", label: isUrdu ? "بعد میں تفویض کریں" : "Assign later" },
                    ...allTeachers.map((t) => ({
                      value: t.id,
                      label: `${t.full_name} (${t.employee_id})`,
                    })),
                  ]}
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#edf3ef]">
                <button
                  type="button"
                  onClick={() => setIsAssignSubjectModalOpen(false)}
                  className="rounded-lg border border-[#d5e5db] bg-white px-4 py-2.5 text-xs font-bold text-[#10261c] hover:bg-stone-50 transition cursor-pointer"
                >
                  {isUrdu ? "منسوخ کریں" : "Cancel"}
                </button>
                <button
                  type="button"
                  onClick={handleAssignSubject}
                  disabled={!selectedSubjectId || actionLoading}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0c3a2b] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#15533e] transition disabled:opacity-50 cursor-pointer shadow-xs"
                >
                  {actionLoading ? (isUrdu ? "شامل ہو رہا ہے..." : "Adding...") : isUrdu ? "مضمون شامل کریں" : "Assign Subject"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ---------------- MODAL 4: Change Subject Teacher ---------------- */}
      <AnimatePresence>
        {isChangeSubjectTeacherModalOpen && activeSectionSubject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md rounded-2xl border border-[#d7e6dc] bg-white p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[#edf3ef] pb-3">
                <div className="flex items-center gap-2">
                  <Edit2 className="h-5 w-5 text-[#0c3a2b]" />
                  <h3 className="text-base font-bold text-[#10261c]">
                    {isUrdu ? "مضمون کا استاد تفویض / تبدیل کریں" : "Assign / Change Subject Teacher"}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsChangeSubjectTeacherModalOpen(false)}
                  className="rounded-lg p-1 text-[#7d9a8b] hover:bg-[#f3f7f4] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="rounded-xl bg-[#f8faf9] p-3 border border-[#edf3ef] text-xs">
                <p className="font-bold text-[#10261c]">{activeSectionSubject.subject.name}</p>
                <p className="text-[#5d7a6b] font-mono">{activeSectionSubject.subject.code}</p>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-[#10261c]">
                  {isUrdu ? "استاد منتخب کریں" : "Select Teacher"}
                </label>
                <ModernSelect
                  value={newSubjectTeacherId}
                  onChange={setNewSubjectTeacherId}
                  placeholder={isUrdu ? "استاد چنیں..." : "Choose teacher..."}
                  options={allTeachers.map((t) => ({
                    value: t.id,
                    label: `${t.full_name} (${t.employee_id} - ${t.designation.replace("_", " ")})`,
                  }))}
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#edf3ef]">
                <button
                  type="button"
                  onClick={() => setIsChangeSubjectTeacherModalOpen(false)}
                  className="rounded-lg border border-[#d5e5db] bg-white px-4 py-2.5 text-xs font-bold text-[#10261c] hover:bg-stone-50 transition cursor-pointer"
                >
                  {isUrdu ? "منسوخ کریں" : "Cancel"}
                </button>
                <button
                  type="button"
                  onClick={handleChangeSubjectTeacher}
                  disabled={!newSubjectTeacherId || actionLoading}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0c3a2b] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#15533e] transition disabled:opacity-50 cursor-pointer shadow-xs"
                >
                  {actionLoading ? (isUrdu ? "محفوظ ہو رہا ہے..." : "Saving...") : isUrdu ? "محفوظ کریں" : "Save Assignment"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ---------------- MODAL 5: Confirmation Dialog ---------------- */}
      <AnimatePresence>
        {confirmModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm rounded-2xl border border-[#d7e6dc] bg-white p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
                  <AlertCircle className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#10261c]">{confirmModal.title}</h3>
                </div>
              </div>

              <p className="text-xs text-[#5d7a6b] leading-relaxed">
                {confirmModal.description}
              </p>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#edf3ef]">
                <button
                  type="button"
                  onClick={() => setConfirmModal(null)}
                  className="rounded-lg border border-[#d5e5db] bg-white px-4 py-2.5 text-xs font-bold text-[#10261c] hover:bg-stone-50 transition cursor-pointer"
                >
                  {isUrdu ? "منسوخ کریں" : "Cancel"}
                </button>
                <button
                  type="button"
                  onClick={confirmModal.onConfirm}
                  className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-red-700 transition cursor-pointer shadow-xs"
                >
                  {isUrdu ? "تصدیق کریں" : "Confirm"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
