import {
  apiRequest,
  type FeeStudentsResponse,
  type FeeStats,
  type StudentFeeLedgerResponse,
  type FeeVoucherItem,
  type GenerateVouchersPayload,
} from "@/lib/api";

export const feesService = {
  async getFeeStudents(params: {
    page?: number;
    limit?: number;
    search?: string;
    class_id?: string;
    section_id?: string;
    gender?: string;
    month?: string;
    year?: number;
    fee_status?: string;
  } = {}): Promise<FeeStudentsResponse> {
    const query = new URLSearchParams();
    if (params.page) query.append("page", params.page.toString());
    if (params.limit) query.append("limit", params.limit.toString());
    if (params.search) query.append("search", params.search);
    if (params.class_id && params.class_id !== "all") query.append("class_id", params.class_id);
    if (params.section_id && params.section_id !== "all") query.append("section_id", params.section_id);
    if (params.gender && params.gender !== "all") query.append("gender", params.gender);
    if (params.month) query.append("month", params.month);
    if (params.year) query.append("year", params.year.toString());
    if (params.fee_status && params.fee_status !== "all") query.append("fee_status", params.fee_status);

    return apiRequest<FeeStudentsResponse>(`/fees/students?${query.toString()}`);
  },

  async getFeeStats(month?: string, year?: number): Promise<FeeStats> {
    const query = new URLSearchParams();
    if (month) query.append("month", month);
    if (year) query.append("year", year.toString());

    return apiRequest<FeeStats>(`/fees/stats?${query.toString()}`);
  },

  async getStudentFeeLedger(
    studentId: string,
    year?: number,
    session?: string
  ): Promise<StudentFeeLedgerResponse> {
    const query = new URLSearchParams();
    if (year) query.append("year", year.toString());
    if (session) query.append("session", session);

    return apiRequest<StudentFeeLedgerResponse>(
      `/fees/students/${studentId}/ledger?${query.toString()}`
    );
  },

  async collectFee(data: {
    student_id: string;
    month: string;
    year: number;
    paid_amount: number;
    extra_charges?: number;
    extra_charges_reason?: string;
    discount?: number;
    payment_date?: string;
    payment_method: string;
    remarks?: string;
  }): Promise<{ message: string; fee: unknown }> {
    return apiRequest<{ message: string; fee: unknown }>("/fees/collect", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async revertFee(feeId: string): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(`/fees/revert/${feeId}`, {
      method: "POST",
    });
  },

  async getVouchers(params: {
    month: string;
    year: number;
    class_id?: string;
    section_id?: string;
    search?: string;
  }): Promise<FeeVoucherItem[]> {
    const query = new URLSearchParams({
      month: params.month,
      year: params.year.toString(),
    });
    if (params.class_id && params.class_id !== "all") query.append("class_id", params.class_id);
    if (params.section_id && params.section_id !== "all") query.append("section_id", params.section_id);
    if (params.search?.trim()) query.append("search", params.search.trim());

    return apiRequest<FeeVoucherItem[]>(`/fees/vouchers?${query.toString()}`);
  },

  async generateVouchers(
    payload: GenerateVouchersPayload,
  ): Promise<FeeVoucherItem[]> {
    return apiRequest<FeeVoucherItem[]>("/fees/vouchers/generate", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async deleteVoucher(params: {
    student_id?: string;
    month?: string;
    year?: number;
    id?: string;
  }): Promise<{ message: string }> {
    const query = new URLSearchParams();
    if (params.id) query.append("id", params.id);
    if (params.student_id) query.append("student_id", params.student_id);
    if (params.month) query.append("month", params.month);
    if (params.year) query.append("year", params.year.toString());

    return apiRequest<{ message: string }>(`/fees/vouchers?${query.toString()}`, {
      method: "DELETE",
    });
  },
};
