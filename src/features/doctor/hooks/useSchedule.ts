/**
 * TanStack Query hooks for doctor schedule management.
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { scheduleApi, type UpsertSchedulePayload } from "@/api/schedule";

export const MY_SCHEDULE_KEY = ["schedule", "mine"] as const;
export const publicScheduleKey = (doctorId: string) =>
    ["schedule", "public", doctorId] as const;

// ─── Doctor's own schedule ─────────────────────────────────────────────────────

export function useMySchedule() {
    return useQuery({
        queryKey: MY_SCHEDULE_KEY,
        queryFn: scheduleApi.getMySchedule,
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
    return useMutation({
        mutationFn: (payload: UpsertSchedulePayload) =>
            scheduleApi.upsertSchedule(payload),
        onSuccess: () => {
            void qc.invalidateQueries({ queryKey: MY_SCHEDULE_KEY });
        },
    });
}

// ─── Delete consultation hour (entire day block) ───────────────────────────────

export function useDeleteHour() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (hourId: string) => scheduleApi.deleteHour(hourId),
        onSuccess: () => {
            void qc.invalidateQueries({ queryKey: MY_SCHEDULE_KEY });
        },
    });
}
