"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { feesService } from "@/services/fees.service";
import type { GenerateVouchersPayload } from "@/lib/api";

export const feeKeys = {
  all: ["fees"] as const,
  students: (params?: Parameters<typeof feesService.getFeeStudents>[0]) =>
    [...feeKeys.all, "students", params] as const,
  stats: (month?: string, year?: number) =>
    [...feeKeys.all, "stats", month, year] as const,
  ledger: (studentId: string, year?: number, session?: string) =>
    [...feeKeys.all, "ledger", studentId, year, session] as const,
  vouchers: (params?: Parameters<typeof feesService.getVouchers>[0]) =>
    [...feeKeys.all, "vouchers", params] as const,
};

// ---------------- QUERIES ----------------

export function useFeeStudents(params?: Parameters<typeof feesService.getFeeStudents>[0]) {
  return useQuery({
    queryKey: feeKeys.students(params),
    queryFn: () => feesService.getFeeStudents(params),
  });
}

export function useFeeStats(month?: string, year?: number) {
  return useQuery({
    queryKey: feeKeys.stats(month, year),
    queryFn: () => feesService.getFeeStats(month, year),
  });
}

export function useStudentFeeLedger(studentId: string, year?: number, session?: string) {
  return useQuery({
    queryKey: feeKeys.ledger(studentId, year, session),
    queryFn: () => feesService.getStudentFeeLedger(studentId, year, session),
    enabled: Boolean(studentId),
  });
}

export function useFeeVouchers(params: Parameters<typeof feesService.getVouchers>[0]) {
  return useQuery({
    queryKey: feeKeys.vouchers(params),
    queryFn: () => feesService.getVouchers(params),
    enabled: Boolean(params?.month && params?.year),
  });
}

// ---------------- MUTATIONS ----------------

export function useCollectFee() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Parameters<typeof feesService.collectFee>[0]) =>
      feesService.collectFee(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: feeKeys.all });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useRevertFee() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (feeId: string) => feesService.revertFee(feeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: feeKeys.all });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useGenerateVouchers() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: GenerateVouchersPayload) =>
      feesService.generateVouchers(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: feeKeys.all });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useDeleteVoucher() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (params: Parameters<typeof feesService.deleteVoucher>[0]) =>
      feesService.deleteVoucher(params),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: feeKeys.all });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}
