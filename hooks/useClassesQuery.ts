"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { classesService } from "@/services/classes.service";
import type { ClassStatus, SectionStatus } from "@/lib/api";

export const classKeys = {
  all: ["classes"] as const,
  lists: () => [...classKeys.all, "list"] as const,
  list: (params?: Parameters<typeof classesService.getClasses>[0]) =>
    [...classKeys.lists(), params] as const,
  stats: () => [...classKeys.all, "stats"] as const,
  details: () => [...classKeys.all, "detail"] as const,
  detail: (id: string) => [...classKeys.details(), id] as const,
};

// ---------------- QUERIES ----------------

export function useClasses(params?: Parameters<typeof classesService.getClasses>[0]) {
  return useQuery({
    queryKey: classKeys.list(params),
    queryFn: () => classesService.getClasses(params),
  });
}

export function useClassStats() {
  return useQuery({
    queryKey: classKeys.stats(),
    queryFn: () => classesService.getClassStats(),
  });
}

export function useClass(id: string) {
  return useQuery({
    queryKey: classKeys.detail(id),
    queryFn: () => classesService.getClass(id),
    enabled: Boolean(id),
  });
}

// ---------------- MUTATIONS ----------------

export function useCreateClass() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Parameters<typeof classesService.createClass>[0]) =>
      classesService.createClass(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: classKeys.all });
    },
  });
}

export function useUpdateClass() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Parameters<typeof classesService.updateClass>[1];
    }) => classesService.updateClass(id, data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: classKeys.all });
      queryClient.invalidateQueries({ queryKey: classKeys.detail(variables.id) });
    },
  });
}

export function useToggleClassStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status?: ClassStatus }) =>
      classesService.toggleClassStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: classKeys.all });
    },
  });
}

export function useDeleteClass() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, permanent = false }: { id: string; permanent?: boolean }) =>
      classesService.deleteClass(id, permanent),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: classKeys.all });
    },
  });
}

// ---------------- SECTION MUTATIONS ----------------

export function useCreateSection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      classId,
      data,
    }: {
      classId: string;
      data: Parameters<typeof classesService.createSection>[1];
    }) => classesService.createSection(classId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: classKeys.all });
    },
  });
}

export function useUpdateSection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      sectionId,
      data,
    }: {
      sectionId: string;
      data: Parameters<typeof classesService.updateSection>[1];
    }) => classesService.updateSection(sectionId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: classKeys.all });
    },
  });
}

export function useToggleSectionStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      sectionId,
      status,
    }: {
      sectionId: string;
      status?: SectionStatus;
    }) => classesService.toggleSectionStatus(sectionId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: classKeys.all });
    },
  });
}

export function useDeleteSection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (sectionId: string) => classesService.deleteSection(sectionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: classKeys.all });
    },
  });
}
