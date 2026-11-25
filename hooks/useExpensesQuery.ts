"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { expensesService, type GetExpensesParams } from "@/services/expenses.service";
import type {
  CreateCategoryPayload,
  CreateExpensePayload,
  UpdateCategoryPayload,
  UpdateExpensePayload,
} from "@/lib/api";

export const expenseKeys = {
  all: ["expenses"] as const,
  categories: (includeInactive = true) =>
    [...expenseKeys.all, "categories", includeInactive] as const,
  list: (params?: GetExpensesParams) =>
    [...expenseKeys.all, "list", params] as const,
  detail: (id: string) => [...expenseKeys.all, "detail", id] as const,
};

// ---------------- QUERIES ----------------

export function useExpenseCategories(includeInactive = true) {
  return useQuery({
    queryKey: expenseKeys.categories(includeInactive),
    queryFn: () => expensesService.getCategories(includeInactive),
  });
}

export function useExpenses(params?: GetExpensesParams) {
  return useQuery({
    queryKey: expenseKeys.list(params),
    queryFn: () => expensesService.getAllExpenses(params),
  });
}

export function useExpense(id: string) {
  return useQuery({
    queryKey: expenseKeys.detail(id),
    queryFn: () => expensesService.getExpenseById(id),
    enabled: Boolean(id),
  });
}

// ---------------- MUTATIONS ----------------

export function useCreateExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateExpensePayload) => expensesService.createExpense(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: expenseKeys.all });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useUpdateExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateExpensePayload }) =>
      expensesService.updateExpense(id, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: expenseKeys.all });
      queryClient.invalidateQueries({ queryKey: expenseKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useDeleteExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => expensesService.deleteExpense(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: expenseKeys.all });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useCreateExpenseCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateCategoryPayload) =>
      expensesService.createCategory(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: expenseKeys.categories() });
    },
  });
}

export function useUpdateExpenseCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateCategoryPayload }) =>
      expensesService.updateCategory(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: expenseKeys.categories() });
    },
  });
}

export function useDeleteExpenseCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => expensesService.deleteCategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: expenseKeys.categories() });
    },
  });
}
