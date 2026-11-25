"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  superAdminService,
  type CreateSchoolPayload,
  type UpdateSchoolPayload,
  type SchoolStatus,
} from "@/services/super-admin.service";

export const superAdminKeys = {
  all: ["super-admin"] as const,
  schools: (params?: Parameters<typeof superAdminService.getSchools>[0]) =>
    [...superAdminKeys.all, "schools", params] as const,
  schoolDetail: (id: string) => [...superAdminKeys.all, "school", id] as const,
  stats: () => [...superAdminKeys.all, "stats"] as const,
};

// ---------------- QUERIES ----------------

export function useSuperAdminSchools(
  params?: Parameters<typeof superAdminService.getSchools>[0],
) {
  return useQuery({
    queryKey: superAdminKeys.schools(params),
    queryFn: () => superAdminService.getSchools(params),
    staleTime: 0,
    refetchOnWindowFocus: true,
    refetchInterval: 5000,
  });
}

export function useSuperAdminStats() {
  return useQuery({
    queryKey: superAdminKeys.stats(),
    queryFn: () => superAdminService.getPlatformStats(),
  });
}

export function useSuperAdminSchool(id: string) {
  return useQuery({
    queryKey: superAdminKeys.schoolDetail(id),
    queryFn: () => superAdminService.getSchoolById(id),
    enabled: Boolean(id),
  });
}

// ---------------- MUTATIONS ----------------

export function useCreateSchool() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateSchoolPayload) =>
      superAdminService.createSchool(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: superAdminKeys.all });
    },
  });
}

export function useUpdateSchool() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateSchoolPayload }) =>
      superAdminService.updateSchool(id, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: superAdminKeys.all });
      queryClient.invalidateQueries({
        queryKey: superAdminKeys.schoolDetail(variables.id),
      });
    },
  });
}

export function useToggleSchoolStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status?: SchoolStatus }) =>
      superAdminService.toggleSchoolStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: superAdminKeys.all });
    },
  });
}

export function useDeleteSchool() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => superAdminService.deleteSchool(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: superAdminKeys.all });
    },
  });
}
