// src/hooks/use-api-hooks.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  linksApi,
  analyticsApi,
  profileApi,
  appearanceApi,
  pdfCardApi,
  notificationsApi,
  dashboardApi,
  type LinkItem,
  type Profile,
  type AppearanceSettings,
  type PdfCardSettings,
  type NotificationPrefs,
} from "@/lib/api";

// ═══════════════════════════════════════════
// DASHBOARD
// ═══════════════════════════════════════════
export function useDashboardOverview() {
  return useQuery({
    queryKey: ["dashboard"],
    queryFn: dashboardApi.overview,
  });
}

// ═══════════════════════════════════════════
// LINKS
// ═══════════════════════════════════════════
export function useLinks() {
  return useQuery({ queryKey: ["links"], queryFn: linksApi.list });
}

export function useCreateLink() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { title: string; url: string }) => linksApi.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["links"] }),
  });
}

export function useUpdateLink() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: Partial<LinkItem> & { id: string }) =>
      linksApi.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["links"] }),
  });
}

export function useDeleteLink() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => linksApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["links"] }),
  });
}

export function useReorderLinks() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (orderedIds: string[]) => linksApi.reorder(orderedIds),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["links"] }),
  });
}

// ═══════════════════════════════════════════
// ANALYTICS
// ═══════════════════════════════════════════
export function useAnalytics(range: string) {
  return useQuery({
    queryKey: ["analytics", range],
    queryFn: () => analyticsApi.get(range),
  });
}

// ═══════════════════════════════════════════
// PROFILE
// ═══════════════════════════════════════════
export function useProfile() {
  return useQuery({ queryKey: ["profile"], queryFn: profileApi.get });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Profile>) => profileApi.update(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["profile"] }),
  });
}

export function useUploadAvatar() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => profileApi.uploadAvatar(file),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["profile"] }),
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: ({
      currentPassword,
      newPassword,
    }: {
      currentPassword: string;
      newPassword: string;
    }) => profileApi.changePassword(currentPassword, newPassword),
  });
}

// ═══════════════════════════════════════════
// APPEARANCE
// ═══════════════════════════════════════════
export function useAppearance() {
  return useQuery({
    queryKey: ["appearance"],
    queryFn: appearanceApi.get,
  });
}

export function useUpdateAppearance() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<AppearanceSettings>) =>
      appearanceApi.update(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["appearance"] }),
  });
}

// ═══════════════════════════════════════════
// PDF CARD
// ═══════════════════════════════════════════
export function usePdfCard() {
  return useQuery({ queryKey: ["pdfCard"], queryFn: pdfCardApi.get });
}

export function useUpdatePdfCard() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<PdfCardSettings>) => pdfCardApi.update(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["pdfCard"] }),
  });
}

export function useUploadCardPhoto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => pdfCardApi.uploadPhoto(file),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["pdfCard"] }),
  });
}

// ═══════════════════════════════════════════
// NOTIFICATIONS
// ═══════════════════════════════════════════
export function useNotifications() {
  return useQuery({
    queryKey: ["notifications"],
    queryFn: notificationsApi.get,
  });
}

export function useUpdateNotifications() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<NotificationPrefs>) =>
      notificationsApi.update(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  });
}