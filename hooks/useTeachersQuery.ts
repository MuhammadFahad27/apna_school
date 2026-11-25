"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { teachersService, type CreateTeacherInput, type UpdateTeacherInput } from "@/services/teachers.service";
import type { EmploymentStatus } from "@/lib/api";

export const teacherKeys = {
  all: ["teachers"] as const,
  lists: () => [...teacherKeys.all, "list"] as const,
  list: (params?: Parameters<typeof teachersService.getTeachers>[0]) =>
    [...teacherKeys.lists(), params] as const,
  stats: () => [...teacherKeys.all, "stats"] as const,
  details: () => [...teacherKeys.all, "detail"] as const,
  detail: (id: string) => [...teacherKeys.details(), id] as const,
};

// ---------------- QUERIES ----------------

export function useTeachers(params?: Parameters<typeof teachersService.getTeachers>[0]) {
  return useQuery({
    queryKey: teacherKeys.list(params),
    queryFn: () => teachersService.getTeachers(params),
  });
}

export function useTeacherStats() {
  return useQuery({
    queryKey: teacherKeys.stats(),
    queryFn: () => teachersService.getTeacherStats(),
  });
}

export function useTeacher(id: string) {
  return useQuery({
    queryKey: teacherKeys.detail(id),
    queryFn: () => teachersService.getTeacher(id),
    enabled: Boolean(id),
  });
}

// ---------------- MUTATIONS ----------------

export function useCreateTeacher() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateTeacherInput) => teachersService.createTeacher(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teacherKeys.all });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useUpdateTeacher() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTeacherInput }) =>
      teachersService.updateTeacher(id, data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: teacherKeys.all });
      queryClient.invalidateQueries({ queryKey: teacherKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useToggleTeacherStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: EmploymentStatus }) =>
      teachersService.toggleTeacherStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teacherKeys.all });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useDeleteTeacher() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, permanent = false }: { id: string; permanent?: boolean }) =>
      teachersService.deleteTeacher(id, permanent),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teacherKeys.all });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}
