/**
 * Doctor-side appointment mutation hooks.
 *
 * useUpdateAppointment  — PATCH status, notes, chief complaint, etc.
 * useStartCall          — POST /call/start (VIDEO_CALL/AUDIO_CALL + CONFIRMED only)
 * useEndCall            — POST /call/end   (VIDEO_CALL/AUDIO_CALL + IN_PROGRESS only)
 *
 * isCallAllowed / isEndCallAllowed — pure helpers for UI guard logic.
 */

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { appointmentsApi, type UpdateAppointmentPayload } from "@/api/appointments";
import { appointmentKeys } from "@/features/appointments/hooks/useAppointments";
import type { Appointment } from "@/types/api";

// ─── Guard helpers ────────────────────────────────────────────────────────────

/** Start call: VIDEO_CALL or AUDIO_CALL, status must be CONFIRMED */
export function isCallAllowed(appt: Pick<Appointment, "serviceType" | "status">): boolean {
    return (
        (appt.serviceType === "VIDEO_CALL" || appt.serviceType === "AUDIO_CALL") &&
        appt.status === "CONFIRMED"
    );
}

/** End call: VIDEO_CALL or AUDIO_CALL, status must be IN_PROGRESS */
export function isEndCallAllowed(
    appt: Pick<Appointment, "serviceType" | "status">,
): boolean {
    return (
        (appt.serviceType === "VIDEO_CALL" || appt.serviceType === "AUDIO_CALL") &&
        appt.status === "IN_PROGRESS"
    );
}

// ─── Mutations ────────────────────────────────────────────────────────────────

export function useUpdateAppointment(id: string) {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: (data: UpdateAppointmentPayload) =>
            appointmentsApi.update(id, data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: appointmentKeys.lists() });
            qc.invalidateQueries({ queryKey: appointmentKeys.detail(id) });
        },
    });
}

export function useStartCall(id: string) {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: () => appointmentsApi.startCall(id),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: appointmentKeys.lists() });
            qc.invalidateQueries({ queryKey: appointmentKeys.detail(id) });
        },
    });
}

export function useEndCall(id: string) {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: () => appointmentsApi.endCall(id),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: appointmentKeys.lists() });
            qc.invalidateQueries({ queryKey: appointmentKeys.detail(id) });
        },
    });
}
