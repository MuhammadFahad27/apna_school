"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { payrollService } from "@/services/payroll.service";

export const payrollKeys = {
  all: ["payroll"] as const,
  eligibility: (month: string, year: number) =>
    [...payrollKeys.all, "eligibility", month, year] as const,
  payRuns: (params?: Parameters<typeof payrollService.getPayRuns>[0]) =>
    [...payrollKeys.all, "pay-runs", params] as const,
  payRunDetail: (id: string) => [...payrollKeys.all, "pay-runs", "detail", id] as const,
  payslips: (params?: Parameters<typeof payrollService.getPayslips>[0]) =>
    [...payrollKeys.all, "payslips", params] as const,
  payslipDetail: (id: string) => [...payrollKeys.all, "payslips", "detail", id] as const,
  stats: () => [...payrollKeys.all, "stats"] as const,
};

// ---------------- QUERIES ----------------

export function usePayrollEligibility(month: string, year: number) {
  return useQuery({
    queryKey: payrollKeys.eligibility(month, year),
    queryFn: () => payrollService.checkEligibility(month, year),
    enabled: Boolean(month && year),
  });
}

export function usePayRuns(params?: Parameters<typeof payrollService.getPayRuns>[0]) {
  return useQuery({
    queryKey: payrollKeys.payRuns(params),
    queryFn: () => payrollService.getPayRuns(params),
  });
}

export function usePayRun(id: string) {
  return useQuery({
    queryKey: payrollKeys.payRunDetail(id),
    queryFn: () => payrollService.getPayRunById(id),
    enabled: Boolean(id),
  });
}

export function usePayslips(params?: Parameters<typeof payrollService.getPayslips>[0]) {
  return useQuery({
    queryKey: payrollKeys.payslips(params),
    queryFn: () => payrollService.getPayslips(params),
  });
}

export function usePayslip(id: string) {
  return useQuery({
    queryKey: payrollKeys.payslipDetail(id),
    queryFn: () => payrollService.getPayslipById(id),
    enabled: Boolean(id),
  });
}

export function usePayrollStats() {
  return useQuery({
    queryKey: payrollKeys.stats(),
    queryFn: () => payrollService.getPayrollStats(),
  });
}

// ---------------- MUTATIONS ----------------

export function useGeneratePayroll() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Parameters<typeof payrollService.generatePayroll>[0]) =>
      payrollService.generatePayroll(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: payrollKeys.all });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useBulkPayPayRun() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => payrollService.bulkPayPayRun(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: payrollKeys.all });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useEditPayslip() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Parameters<typeof payrollService.editPayslip>[1];
    }) => payrollService.editPayslip(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: payrollKeys.all });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useMarkPayslipAsPaid() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => payrollService.markPayslipAsPaid(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: payrollKeys.all });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useDeletePayslip() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, forceVoid = false }: { id: string; forceVoid?: boolean }) =>
      payrollService.deletePayslip(id, forceVoid),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: payrollKeys.all });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}
