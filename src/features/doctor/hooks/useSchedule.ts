/**
 * TanStack Query hooks for doctor schedule management.
 * Backend schedule routes are keyed by the doctor's userId in the URL.
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { scheduleApi, type UpsertSchedulePayload } from "@/api/schedule";
import { useAuthStore } from "@/auth/store";

export const MY_SCHEDULE_KEY = ["schedule", "mine"] as const;
export const publicScheduleKey = (doctorId: string) =>
    ["schedule", "public", doctorId] as const;

// ─── Doctor's own schedule ─────────────────────────────────────────────────────

export function useMySchedule() {
    const userId = useAuthStore((s) => s.user?.id);
    return useQuery({
        queryKey: [...MY_SCHEDULE_KEY, userId],
        queryFn: () => scheduleApi.getMySchedule(userId!),
        enabled: !!userId,
        staleTime: 60_000,
    });
}

// ─── Public schedule (for patient booking page) ────────────────────────────────

export function usePublicSchedule(doctorId: string) {
    return useQuery({
        queryKey: publicScheduleKey(doctorId),
        queryFn: () => scheduleApi.getPublicSchedule(doctorId),
        enabled: Boolean(doctorId),
        staleTime: 300_000, // 5 min — schedule rarely changes mid-session
    });
}

// ─── Upsert (doctor schedule editor) ──────────────────────────────────────────

export function useUpsertSchedule() {
    const qc = useQueryClient();
    const userId = useAuthStore((s) => s.user?.id);
    return useMutation({
        mutationFn: (payload: UpsertSchedulePayload) =>
            scheduleApi.upsertSchedule(userId!, payload),
        onSuccess: () => {
            void qc.invalidateQueries({ queryKey: MY_SCHEDULE_KEY });
        },
    });
}

// ─── Delete consultation hour (entire day block) ───────────────────────────────

export function useDeleteHour() {
    const qc = useQueryClient();
    const userId = useAuthStore((s) => s.user?.id);
    return useMutation({
        mutationFn: (hourId: string) => scheduleApi.deleteHour(userId!, hourId),
        onSuccess: () => {
            void qc.invalidateQueries({ queryKey: MY_SCHEDULE_KEY });
        },
    });
}

// ─── Delete a single slot ──────────────────────────────────────────────────────

export function useDeleteSlot() {
    const qc = useQueryClient();
    const userId = useAuthStore((s) => s.user?.id);
    return useMutation({
        mutationFn: (slotId: string) => scheduleApi.deleteSlot(userId!, slotId),
        onSuccess: () => {
            void qc.invalidateQueries({ queryKey: MY_SCHEDULE_KEY });
        },
    });
}
