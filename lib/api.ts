export type UserRole =
  | "super_admin"
  | "admin"
  | "principal"
  | "teacher"
  | "student"
  | "parent"
  | "staff";

export type AccountStatus = "active" | "inactive";
export type ClassStatus = "active" | "inactive";
export type SectionStatus = "active" | "inactive";

export interface SectionItem {
  id: string;
  class_id: string;
  name: string;
  room_number?: string | null;
  capacity: number;
  status: SectionStatus;
  created_at?: string;
  updated_at?: string;
}

export interface ClassItem {
  id: string;
  name: string;
  code: string;
  description?: string | null;
  display_order: number;
  status: ClassStatus;
  sections?: SectionItem[];
  created_at?: string;
  updated_at?: string;
}

export interface ClassesResponse {
  items: ClassItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ClassesStats {
  totalClasses: number;
  activeClasses: number;
  inactiveClasses: number;
  totalSections: number;
}

export type Gender = "male" | "female" | "other";

export type Designation =
  | "principal"
  | "vice_principal"
  | "senior_teacher"
  | "junior_teacher"
  | "subject_teacher"
  | "class_teacher"
  | "assistant_teacher";

export type EmploymentType = "full_time" | "part_time" | "contract";

export type EmploymentStatus =
  | "active"
  | "resigned"
  | "terminated";

export interface TeacherItem {
  id: string;
  employee_id: string;
  full_name: string;
  father_name?: string | null;
  gender: Gender;
  date_of_birth?: string | null;
  phone_number: string;
  email?: string | null;
  profile_picture?: string | null;
  cnic_number?: string | null;
  address?: string | null;

  qualification: string;
  specialization?: string | null;
  experience_years?: number | null;
  previous_school?: string | null;
  designation: Designation;
  joining_date: string;
  employment_type: EmploymentType;
  base_salary?: number;

  employment_status: EmploymentStatus;
  probation_period?: number | null;
  confirmation_date?: string | null;
  contract_end_date?: string | null;
  resignation_date?: string | null;
  leaving_reason?: string | null;

  emergency_contact_name?: string | null;
  emergency_contact_number?: string | null;
  emergency_contact_relation?: string | null;
  qualification_documents?: Array<{ name: string; url: string }> | null;
  experience_certificates?: Array<{ name: string; url: string }> | null;
  remarks?: string | null;

  created_at?: string;
  updated_at?: string;
}

export interface TeachersResponse {
  items: TeacherItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface TeachersStats {
  totalTeachers: number;
  activeTeachers: number;
  inactiveTeachers: number;
  byDesignation: Record<string, number>;
}

export type StudentGender = "male" | "female" | "other";

export type StudentStatus =
  | "active"
  | "inactive"
  | "transferred"
  | "graduated"
  | "suspended";

export interface StudentItem {
  id: string;
  student_id: string; // Student ID / Roll No e.g. STD_001
  admission_number: string; // e.g. ADM_001
  first_name: string;
  last_name: string;
  full_name: string;
  date_of_birth: string;
  gender: StudentGender;
  profile_picture?: string | null;
  blood_group?: string | null;
  nationality: string;

  father_name: string;
  father_contact_number: string;
  father_occupation?: string | null;
  mother_name?: string | null;
  mother_contact_number?: string | null;
  guardian_name?: string | null;
  guardian_relation?: string | null;
  emergency_contact_number: string;

  admission_date: string;
  academic_session: string;
  class_id: string;
  class?: ClassItem;
  section_id: string;
  section?: SectionItem;
  previous_school?: string | null;
  previous_class?: string | null;
  previous_academic_record?: string | null;
  student_status: StudentStatus;
  monthly_fee: number;

  country: string;
  city: string;
  area?: string | null;
  complete_address?: string | null;

  medical_notes?: string | null;
  allergies?: string | null;
  previous_school_documents?: Array<{ name: string; url: string }> | null;
  birth_certificate_or_bform?: string | null;
  remarks?: string | null;

  created_by?: string | null;
  updated_by?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface StudentsResponse {
  items: StudentItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface StudentsStats {
  totalStudents: number;
  activeStudents: number;
  inactiveStudents: number;
  genderBreakdown: {
    male: number;
    female: number;
  };
}

// ---------------- SUBJECTS TYPES ----------------
export type SubjectStatus = "active" | "inactive";

export interface SubjectItem {
  id: string;
  subject_id: string;
  name: string;
  code: string;
  description?: string | null;
  status: SubjectStatus;
  created_at?: string;
  updated_at?: string;
}

export interface SubjectsResponse {
  items: SubjectItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface SubjectsStats {
  totalSubjects: number;
  activeSubjects: number;
  inactiveSubjects: number;
}

// ---------------- ACADEMIC MANAGEMENT TYPES ----------------
export interface ClassTeacherInfo {
  id: string;
  assignment_id?: string | null;
  employee_id: string;
  full_name: string;
  designation: string;
  phone_number: string;
  profile_picture?: string | null;
  qualification: string;
  assigned_date?: string;
}

export interface ClassOverviewSection {
  id: string;
  name: string;
  room_number?: string | null;
  capacity: number;
  status: SectionStatus;
  total_students: number;
  subjects_count: number;
  class_teacher: ClassTeacherInfo | null;
}

export interface ClassOverviewResponse {
  class: {
    id: string;
    name: string;
    code: string;
    description?: string | null;
    status: ClassStatus;
    academic_session: string;
  };
  stats: {
    total_students: number;
    total_sections: number;
    total_subjects: number;
    assigned_teachers: number;
  };
  sections: ClassOverviewSection[];
}

export interface EnrolledStudentItem {
  id: string;
  student_id: string;
  admission_number: string;
  first_name: string;
  last_name: string;
  full_name: string;
  date_of_birth: string;
  gender: StudentGender;
  profile_picture?: string | null;
  father_name: string;
  father_contact_number: string;
  student_status: StudentStatus;
  enrollment_status: string;
  enrollment_date: string;
  enrollment_id?: string | null;
}

export interface SectionSubjectItem {
  section_subject_id: string;
  subject: {
    id: string;
    subject_id: string;
    name: string;
    code: string;
    status: string;
  };
  assigned_teacher: ClassTeacherInfo | null;
  assignment_id?: string | null;
  academic_session: string;
}

export interface SectionDetailResponse {
  section: {
    id: string;
    name: string;
    room_number?: string | null;
    capacity: number;
    status: SectionStatus;
    class_id: string;
    class_name: string;
    class_code: string;
    academic_session: string;
  };
  class_teacher: ClassTeacherInfo | null;
  enrolled_students: EnrolledStudentItem[];
  subjects: SectionSubjectItem[];
  stats: {
    total_students: number;
    total_subjects: number;
  };
}

export interface AvailableStudentItem {
  id: string;
  student_id: string;
  admission_number: string;
  full_name: string;
  gender: StudentGender;
  current_class_id?: string;
  current_section_id?: string;
}

// ---------------- FEE MANAGEMENT TYPES ----------------
export type FeePaymentStatus = "paid" | "unpaid" | "partial" | "waived" | "not_enrolled";

export interface StudentFeeMonthItem {
  month: string;
  month_index: number;
  year: number;
  academic_session: string;
  due_amount: number;
  paid_amount: number;
  status: FeePaymentStatus;
  payment_date?: string | null;
  payment_method?: string | null;
  receipt_number?: string | null;
  remarks?: string | null;
  fee_id?: string | null;
}

export interface FeeStudentItem {
  id: string;
  student_id: string;
  admission_number: string;
  first_name: string;
  last_name: string;
  full_name: string;
  gender: StudentGender;
  profile_picture?: string | null;
  father_name: string;
  father_contact_number: string;
  student_status: StudentStatus;
  monthly_fee: number;
  class_id: string;
  class_name: string;
  class_code: string;
  section_id: string;
  section_name: string;
  current_fee: {
    fee_id?: string | null;
    month: string;
    year: number;
    due_amount: number;
    paid_amount: number;
    status: FeePaymentStatus;
    payment_date?: string | null;
    payment_method?: string | null;
    receipt_number?: string | null;
    remarks?: string | null;
  };
}

export interface FeeStudentsResponse {
  items: FeeStudentItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  month: string;
  year: number;
}

export interface FeeStats {
  month: string;
  year: number;
  totalStudents: number;
  totalExpectedFee: number;
  totalCollectedFee: number;
  totalPendingFee: number;
  paidStudentsCount: number;
  unpaidStudentsCount: number;
}

export interface StudentFeeLedgerResponse {
  student: {
    id: string;
    student_id: string;
    admission_number: string;
    full_name: string;
    gender: StudentGender;
    monthly_fee: number;
    class_name: string;
    class_code: string;
    section_name: string;
    academic_session: string;
  };
  summary: {
    totalYearDue: number;
    totalYearPaid: number;
    totalYearPending: number;
  };
  months: StudentFeeMonthItem[];
}

// ---------------- 3-COPY FEE VOUCHER TYPES ----------------
export interface CustomFeeHead {
  title: string;
  amount: number;
}

export interface GenerateVouchersPayload {
  class_id?: string;
  section_id?: string;
  student_id?: string;
  month: string;
  year: number;
  issue_date: string;
  due_date: string;
  late_fee?: number;
  bank_name?: string;
  account_title?: string;
  account_no?: string;
  branch_note?: string;
  custom_heads?: CustomFeeHead[];
}

export interface FeeVoucherStudentInfo {
  id: string;
  student_id: string;
  admission_number: string;
  full_name: string;
  father_name: string;
  class_id: string;
  class_name: string;
  class_code: string;
  section_id: string;
  section_name: string;
  emergency_contact?: string;
}

export interface FeeVoucherBankInfo {
  bank_name: string;
  account_title: string;
  account_no: string;
  branch_note: string;
}

export interface FeeVoucherItem {
  voucher_number: string;
  billing_month: string;
  billing_year: number;
  issue_date: string;
  due_date: string;
  late_fee: number;
  tuition_fee: number;
  arrears: number;
  custom_heads: CustomFeeHead[];
  total_within_due: number;
  total_after_due: number;
  student: FeeVoucherStudentInfo;
  bank_info: FeeVoucherBankInfo;
  school_name?: string;
  school_address?: string;
}

// ---------------- PAYROLL TYPES ----------------
export type PayslipStatus = "unpaid" | "paid" | "void";

export interface PayRunItem {
  id: string;
  pay_run_number: string;
  payroll_month: string;
  payroll_year: number;
  total_teachers: number;
  total_amount: number;
  paid_count: number;
  unpaid_count: number;
  created_by?: string | null;
  created_at: string;
  updated_at: string;
}

export interface PayRunsResponse {
  items: PayRunItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PayslipItem {
  id: string;
  payslip_number: string;
  pay_run_id: string;
  teacher_id: string;
  payroll_month: string;
  payroll_year: number;
  base_salary: number;
  bonus_amount: number;
  bonus_reason?: string | null;
  deduction_amount: number;
  deduction_reason?: string | null;
  net_salary: number;
  payment_status: PayslipStatus;
  payment_date?: string | null;
  remarks?: string | null;
  created_at: string;
  updated_at: string;
  teacher?: {
    id: string;
    employee_id: string;
    full_name: string;
    designation: string;
    phone_number: string;
    profile_picture?: string | null;
    qualification?: string;
  };
  payRun?: {
    id: string;
    pay_run_number: string;
  };
}

export interface PayslipsResponse {
  items: PayslipItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface TeacherEligibilityItem {
  id: string;
  employee_id: string;
  full_name: string;
  designation: string;
  base_salary: number;
  profile_picture?: string | null;
  is_eligible: boolean;
  existing_payslip?: {
    id: string;
    payslip_number: string;
    status: PayslipStatus;
    pay_run_id: string;
    net_salary: number;
  } | null;
}

export interface PayrollEligibilityResponse {
  month: string;
  year: number;
  total_teachers: number;
  eligible_count: number;
  already_processed_count: number;
  teachers: TeacherEligibilityItem[];
}

export interface PayrollStats {
  totalPayRuns: number;
  totalPayslips: number;
  paidPayslips: number;
  unpaidPayslips: number;
  totalDisbursed: number;
}

// ---------------- STAFF MANAGEMENT TYPES ----------------
export type StaffGender = "male" | "female" | "other";
export type StaffEmploymentStatus = "active" | "inactive" | "resigned" | "terminated";
export type StaffEmploymentType = "full_time" | "part_time" | "contract" | "daily_wages";

export interface StaffItem {
  id: string;
  staff_id: string;
  full_name: string;
  father_or_husband_name?: string | null;
  cnic_number?: string | null;
  phone_number: string;
  gender: StaffGender;
  role_title: string;
  employment_status: StaffEmploymentStatus;
  employment_type: StaffEmploymentType;
  joining_date?: string | null;
  base_salary: number;
  home_address?: string | null;
  emergency_contact_name?: string | null;
  emergency_contact_number?: string | null;
  notes?: string | null;
  created_at: string;
  updated_at: string;
}

export interface StaffListResponse {
  items: StaffItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface StaffStatsResponse {
  total: number;
  active: number;
  inactive: number;
  male: number;
  female: number;
}

export interface CreateStaffPayload {
  staff_id?: string;
  full_name: string;
  father_or_husband_name?: string;
  cnic_number?: string;
  phone_number: string;
  gender: StaffGender;
  role_title: string;
  employment_status?: StaffEmploymentStatus;
  employment_type?: StaffEmploymentType;
  joining_date?: string;
  base_salary?: number;
  home_address?: string;
  emergency_contact_name?: string;
  emergency_contact_number?: string;
  notes?: string;
}

export type UpdateStaffPayload = Partial<CreateStaffPayload>;

// ---------------- EXPENSE MANAGEMENT TYPES ----------------
export type ExpenseCategoryStatus = "active" | "inactive";
export type ExpensePaymentMethod = "cash" | "bank_transfer" | "cheque" | "online" | "other";

export interface ExpenseCategoryItem {
  id: string;
  name: string;
  description?: string | null;
  status: ExpenseCategoryStatus;
  created_at?: string;
  expense_count?: number;
  total_spent?: number;
}

export interface ExpenseItem {
  id: string;
  expense_number: string;
  title: string;
  category_id: string;
  category?: ExpenseCategoryItem;
  amount: number;
  expense_date: string; // YYYY-MM-DD
  payment_method: ExpensePaymentMethod;
  vendor_name?: string | null;
  description?: string | null;
  receipt_url?: string | null;
  created_by?: string | null;
  created_at: string;
  updated_at: string;
}

export interface ExpensesListResponse {
  items: ExpenseItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface MonthlyExpenseTrendItem {
  period: string;
  year: number;
  month: number;
  amount: number;
  count: number;
}

export interface CategoryBreakdownItem {
  category_id: string;
  category_name: string;
  amount: number;
  count: number;
}

export interface ExpenseStatsResponse {
  total_expenses: number;
  total_records: number;
  this_month_expenses: number;
  today_expenses: number;
  selected_month: number;
  selected_year: number;
  monthly_trend: MonthlyExpenseTrendItem[];
  category_breakdown: CategoryBreakdownItem[];
}

export interface MonthlyCashFlowItem {
  month: string;
  month_index: number;
  fee_income: number;
  general_expenses: number;
  payroll_paid: number;
  total_outgoing: number;
  net_balance: number;
}

export interface FinancialSummaryResponse {
  year: number;
  total_fee_income: number;
  total_general_expenses: number;
  total_payroll_paid: number;
  total_outgoing: number;
  net_cash_balance: number;
  unpaid_fee_receivables: number;
  unpaid_payroll_liabilities: number;
  monthly_cash_flow: MonthlyCashFlowItem[];
}

export interface CreateExpensePayload {
  title: string;
  category_id: string;
  amount: number;
  expense_date: string;
  payment_method?: ExpensePaymentMethod;
  vendor_name?: string;
  description?: string;
  receipt_url?: string;
}

export type UpdateExpensePayload = Partial<CreateExpensePayload>;

export interface CreateCategoryPayload {
  name: string;
  description?: string;
  status?: ExpenseCategoryStatus;
}

export type UpdateCategoryPayload = Partial<CreateCategoryPayload>;

// ---------------- MAIN DASHBOARD OVERVIEW TYPES ----------------
export interface DashboardPeriodInfo {
  selected_month: string;
  selected_year: number;
  selected_period: string;
  label: string;
}

export interface DashboardSummary {
  students: {
    total: number;
    active: number;
    inactive: number;
  };
  teachers: {
    total: number;
    active: number;
  };
  staff: {
    total: number;
    active: number;
  };
  classes: {
    total: number;
  };
  finances: {
    fee_collected_period: number;
    fee_collected_lifetime: number;
    fee_pending_period: number;
    fee_pending_lifetime: number;
    expenses_period: number;
    expenses_lifetime: number;
    payroll_paid_period: number;
    payroll_paid_lifetime: number;
    total_outgoing_period: number;
    net_balance_period: number;
  };
}

export interface DashboardIncomeVsExpenseItem {
  month: string;
  month_short: string;
  month_index: number;
  income: number;
  expenses: number;
  general_expenses: number;
  payroll_paid: number;
  net: number;
}

export interface DashboardFeeStatusItem {
  name: string;
  nameUr: string;
  amount: number;
  count: number;
  percentage: number;
  color: string;
}

export interface DashboardClassDistributionItem {
  class_id: string;
  class_name: string;
  class_code: string;
  count: number;
  percentage: number;
}

export interface DashboardEnrollmentTrendItem {
  month: string;
  month_short: string;
  month_index: number;
  count: number;
}

export interface DashboardRecentPaymentItem {
  id: string;
  student_id: string;
  admission_number: string;
  student_name: string;
  class_name: string;
  section_name: string;
  amount_paid: number;
  payment_date: string;
  payment_method: string;
  receipt_number: string;
  month: string;
  year: number;
  status: string;
}

export interface DashboardOverviewResponse {
  period_info: DashboardPeriodInfo;
  summary: DashboardSummary;
  income_vs_expenses: DashboardIncomeVsExpenseItem[];
  fee_status_distribution: DashboardFeeStatusItem[];
  students_by_class: DashboardClassDistributionItem[];
  enrollment_trend: DashboardEnrollmentTrendItem[];
  recent_fee_payments: DashboardRecentPaymentItem[];
}

export type AuthUser = {
  id: string;
  name?: string | null;
  phone?: string | null;
  email?: string | null;
  role: UserRole;
  status?: AccountStatus;
  schoolId?: string;
  school?: {
    id: string;
    name: string;
    code: string;
    slug: string;
    address?: string | null;
    phone?: string | null;
    email?: string | null;
    logo_url?: string | null;
    theme_color?: string;
  } | null;
};

const API_BASE_URL = (process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000").replace(/\/+$/, "");

/**
 * Checks whether a given JWT string has expired based on its payload exp claim.
 */
export function isTokenExpired(token: string | null | undefined): boolean {
  if (!token) return true;
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return true;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    const payload = JSON.parse(json);
    if (!payload.exp) return false;
    // Current time with 5s buffer to avoid edge-of-expiry race conditions
    return Date.now() >= (payload.exp * 1000 - 5000);
  } catch {
    return true;
  }
}

/**
 * Globally clears all school auth storage (localStorage + cookie)
 */
export function clearAuthSession(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem("school_token");
    localStorage.removeItem("school_user");
    document.cookie = "school_token=; path=/; max-age=0; SameSite=Lax";
  } catch {
    // ignore
  }
}

/**
 * Redirects user to login page with an expired session indicator
 */
export function redirectToLogin(expired: boolean = true): void {
  if (typeof window === "undefined") return;
  clearAuthSession();
  if (!window.location.pathname.startsWith("/login")) {
    window.location.href = expired ? "/login?expired=1" : "/login";
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("school_token")
      : null;

  // Pre-emptive check: If token is expired and this is not a public auth route, clear and redirect immediately
  if (token && isTokenExpired(token) && !path.startsWith("/auth/login")) {
    redirectToLogin(true);
    throw new Error("Invalid or expired token.");
  }

  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;
  const headers: Record<string, string> = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(token && !isTokenExpired(token) ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers as Record<string, string>),
  };

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    // Global 401 handler: Token expired or rejected by backend
    if (response.status === 401) {
      redirectToLogin(true);
    }

    const body = await response.json().catch(() => null);
    const errorMessage = Array.isArray(body?.message)
      ? body.message.join(". ")
      : (body?.message ?? `Request failed with HTTP ${response.status}`);
    throw new Error(errorMessage);
  }

  return response.json() as Promise<T>;
}
