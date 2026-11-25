import {
  apiRequest,
  CreateCategoryPayload,
  CreateExpensePayload,
  ExpenseCategoryItem,
  ExpenseItem,
  ExpensesListResponse,
  ExpenseStatsResponse,
  FinancialSummaryResponse,
  UpdateCategoryPayload,
  UpdateExpensePayload,
} from "@/lib/api";

export interface GetExpensesParams {
  page?: number;
  limit?: number;
  search?: string;
  category_id?: string;
  payment_method?: string;
  start_date?: string;
  end_date?: string;
  month?: number;
  year?: number;
}

export const expensesService = {
  // Categories
  async getCategories(includeInactive = true): Promise<ExpenseCategoryItem[]> {
    return apiRequest<ExpenseCategoryItem[]>(
      `/expenses/categories?includeInactive=${includeInactive}`,
    );
  },

  async createCategory(payload: CreateCategoryPayload): Promise<ExpenseCategoryItem> {
    return apiRequest<ExpenseCategoryItem>("/expenses/categories", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async updateCategory(
    id: string,
    payload: UpdateCategoryPayload,
  ): Promise<ExpenseCategoryItem> {
    return apiRequest<ExpenseCategoryItem>(`/expenses/categories/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  async deleteCategory(id: string): Promise<{ success: boolean; message: string }> {
    return apiRequest<{ success: boolean; message: string }>(
      `/expenses/categories/${id}`,
      {
        method: "DELETE",
      },
    );
  },

  // Expenses
  async getAllExpenses(params?: GetExpensesParams): Promise<ExpensesListResponse> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", String(params.page));
    if (params?.limit) searchParams.set("limit", String(params.limit));
    if (params?.search) searchParams.set("search", params.search.trim());
    if (params?.category_id && params.category_id !== "all") {
      searchParams.set("category_id", params.category_id);
    }
    if (params?.payment_method && params.payment_method !== "all") {
      searchParams.set("payment_method", params.payment_method);
    }
    if (params?.start_date) searchParams.set("start_date", params.start_date);
    if (params?.end_date) searchParams.set("end_date", params.end_date);
    if (params?.month) searchParams.set("month", String(params.month));
    if (params?.year) searchParams.set("year", String(params.year));

    const query = searchParams.toString();
    return apiRequest<ExpensesListResponse>(`/expenses${query ? `?${query}` : ""}`);
  },

  async getExpenseById(id: string): Promise<ExpenseItem> {
    return apiRequest<ExpenseItem>(`/expenses/${id}`);
  },

  async createExpense(payload: CreateExpensePayload): Promise<ExpenseItem> {
    return apiRequest<ExpenseItem>("/expenses", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async updateExpense(
    id: string,
    payload: UpdateExpensePayload,
  ): Promise<ExpenseItem> {
    return apiRequest<ExpenseItem>(`/expenses/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  async deleteExpense(id: string): Promise<{ success: boolean; message: string }> {
    return apiRequest<{ success: boolean; message: string }>(`/expenses/${id}`, {
      method: "DELETE",
    });
  },

  // Stats & Financial Summary
  async getExpenseStats(month?: number, year?: number): Promise<ExpenseStatsResponse> {
    const searchParams = new URLSearchParams();
    if (month) searchParams.set("month", String(month));
    if (year) searchParams.set("year", String(year));
    const query = searchParams.toString();
    return apiRequest<ExpenseStatsResponse>(`/expenses/stats${query ? `?${query}` : ""}`);
  },

  async getFinancialSummary(year?: number): Promise<FinancialSummaryResponse> {
    const qs = year ? `?year=${year}` : "";
    return apiRequest<FinancialSummaryResponse>(`/expenses/financial-summary${qs}`);
  },

  // Upload Receipt Image
  async uploadReceipt(file: File): Promise<{ url: string }> {
    const formData = new FormData();
    formData.append("file", file);

    return apiRequest<{ url: string }>("/upload/image", {
      method: "POST",
      body: formData,
    });
  },
};
