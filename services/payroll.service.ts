import {
  apiRequest,
  type PayRunsResponse,
  type PayRunItem,
  type PayslipsResponse,
  type PayslipItem,
  type PayrollEligibilityResponse,
  type PayrollStats,
} from "@/lib/api";

export const payrollService = {
  async checkEligibility(month: string, year: number): Promise<PayrollEligibilityResponse> {
    const query = new URLSearchParams({ month, year: year.toString() });
    return apiRequest<PayrollEligibilityResponse>(`/payroll/eligibility?${query.toString()}`);
  },

  async generatePayroll(data: {
    month: string;
    year: number;
    teacher_ids: string[];
  }): Promise<{
    message: string;
    pay_run: PayRunItem;
    generated_count: number;
    excluded_count: number;
    excluded_teachers: Array<{ id: string; employee_id: string; full_name: string; reason: string }>;
  }> {
    return apiRequest("/payroll/generate", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async getPayRuns(params: {
    page?: number;
    limit?: number;
    month?: string;
    year?: number;
  } = {}): Promise<PayRunsResponse> {
    const query = new URLSearchParams();
    if (params.page) query.append("page", params.page.toString());
    if (params.limit) query.append("limit", params.limit.toString());
    if (params.month && params.month !== "all") query.append("month", params.month);
    if (params.year) query.append("year", params.year.toString());

    return apiRequest<PayRunsResponse>(`/payroll/pay-runs?${query.toString()}`);
  },

  async getPayRunById(id: string): Promise<PayRunItem & { payslips: PayslipItem[] }> {
    return apiRequest<PayRunItem & { payslips: PayslipItem[] }>(`/payroll/pay-runs/${id}`);
  },

  async bulkPayPayRun(id: string): Promise<{ message: string; newly_paid: number }> {
    return apiRequest<{ message: string; newly_paid: number }>(
      `/payroll/pay-runs/${id}/pay-all`,
      { method: "POST" }
    );
  },

  async getPayslips(params: {
    page?: number;
    limit?: number;
    search?: string;
    month?: string;
    year?: number;
    payment_status?: string;
    pay_run_id?: string;
  } = {}): Promise<PayslipsResponse> {
    const query = new URLSearchParams();
    if (params.page) query.append("page", params.page.toString());
    if (params.limit) query.append("limit", params.limit.toString());
    if (params.search) query.append("search", params.search);
    if (params.month && params.month !== "all") query.append("month", params.month);
    if (params.year) query.append("year", params.year.toString());
    if (params.payment_status && params.payment_status !== "all") {
      query.append("payment_status", params.payment_status);
    }
    if (params.pay_run_id) query.append("pay_run_id", params.pay_run_id);

    return apiRequest<PayslipsResponse>(`/payroll/payslips?${query.toString()}`);
  },

  async getPayslipById(id: string): Promise<PayslipItem> {
    return apiRequest<PayslipItem>(`/payroll/payslips/${id}`);
  },

  async editPayslip(
    id: string,
    data: {
      bonus_amount?: number;
      bonus_reason?: string;
      deduction_amount?: number;
      deduction_reason?: string;
      remarks?: string;
    }
  ): Promise<{ message: string; payslip: PayslipItem }> {
    return apiRequest<{ message: string; payslip: PayslipItem }>(`/payroll/payslips/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  async markPayslipAsPaid(id: string): Promise<{ message: string; payslip: PayslipItem }> {
    return apiRequest<{ message: string; payslip: PayslipItem }>(`/payroll/payslips/${id}/pay`, {
      method: "POST",
    });
  },

  async deletePayslip(id: string, forceVoid = false): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(`/payroll/payslips/${id}?void=${forceVoid}`, {
      method: "DELETE",
    });
  },

  async getPayrollStats(): Promise<PayrollStats> {
    return apiRequest<PayrollStats>("/payroll/stats");
  },
};
