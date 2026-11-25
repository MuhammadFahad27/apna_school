"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { staffService, type GetStaffParams } from "@/services/staff.service";
import type { CreateStaffPayload, UpdateStaffPayload } from "@/lib/api";

export const staffKeys = {
  all: ["staff"] as const,
  lists: () => [...staffKeys.all, "list"] as const,
  list: (params?: GetStaffParams) => [...staffKeys.lists(), params] as const,
  stats: () => [...staffKeys.all, "stats"] as const,
  details: () => [...staffKeys.all, "detail"] as const,
  detail: (id: string) => [...staffKeys.details(), id] as const,
};

// ---------------- QUERIES ----------------

export function useStaff(params?: GetStaffParams) {
  return useQuery({
    queryKey: staffKeys.list(params),
    queryFn: () => staffService.getAllStaff(params),
  });
}

export function useStaffStats() {
  return useQuery({
    queryKey: staffKeys.stats(),
    queryFn: () => staffService.getStaffStats(),
  });
}

export function useStaffMember(id: string) {
  return useQuery({
    queryKey: staffKeys.detail(id),
    queryFn: () => staffService.getStaffById(id),
    enabled: Boolean(id),
  });
}

// ---------------- MUTATIONS ----------------

export function useCreateStaff() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateStaffPayload) => staffService.createStaff(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: staffKeys.all });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useUpdateStaff() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateStaffPayload }) =>
      staffService.updateStaff(id, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: staffKeys.all });
      queryClient.invalidateQueries({ queryKey: staffKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useDeleteStaff() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => staffService.deleteStaff(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: staffKeys.all });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}
