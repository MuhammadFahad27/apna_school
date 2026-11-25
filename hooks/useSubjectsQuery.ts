"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { subjectsService } from "@/services/subjects.service";
import type { SubjectStatus } from "@/lib/api";

export const subjectKeys = {
  all: ["subjects"] as const,
  list: (params?: Parameters<typeof subjectsService.getSubjects>[0]) =>
    [...subjectKeys.all, "list", params] as const,
  stats: () => [...subjectKeys.all, "stats"] as const,
  detail: (id: string) => [...subjectKeys.all, "detail", id] as const,
};

// ---------------- QUERIES ----------------

export function useSubjects(params?: Parameters<typeof subjectsService.getSubjects>[0]) {
  return useQuery({
    queryKey: subjectKeys.list(params),
    queryFn: () => subjectsService.getSubjects(params),
  });
}

export function useSubjectStats() {
  return useQuery({
    queryKey: subjectKeys.stats(),
    queryFn: () => subjectsService.getSubjectStats(),
  });
}

export function useSubject(id: string) {
  return useQuery({
    queryKey: subjectKeys.detail(id),
    queryFn: () => subjectsService.getSubjectById(id),
    enabled: Boolean(id),
  });
}

// ---------------- MUTATIONS ----------------

export function useCreateSubject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Parameters<typeof subjectsService.createSubject>[0]) =>
      subjectsService.createSubject(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: subjectKeys.all });
    },
  });
}

export function useUpdateSubject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Parameters<typeof subjectsService.updateSubject>[1];
    }) => subjectsService.updateSubject(id, data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: subjectKeys.all });
      queryClient.invalidateQueries({ queryKey: subjectKeys.detail(variables.id) });
    },
  });
}

export function useToggleSubjectStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status?: SubjectStatus }) =>
      subjectsService.toggleStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: subjectKeys.all });
    },
  });
}

export function useDeleteSubject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, permanent = false }: { id: string; permanent?: boolean }) =>
      subjectsService.deleteSubject(id, permanent),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: subjectKeys.all });
    },
  });
}
