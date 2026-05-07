/**
 * useCancelAppointment — mutation for cancelling (soft-deleting) an appointment.
 *
 * Guard: only PENDING or CONFIRMED appointments can be cancelled.
 * The backend enforces this too, but we disable the button client-side.
 */

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { appointmentsApi } from "@/api/appointments";
import { appointmentKeys } from "./useAppointments";
import type { AppointmentStatus } from "@/types/enums";

/** Returns true when cancel is disallowed (terminal statuses). */
export function isCancelDisabled(status: AppointmentStatus): boolean {
    return status === "COMPLETED" || status === "CANCELLED" || status === "IN_PROGRESS";
}

export function useCancelAppointment() {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => appointmentsApi.cancel(id),
        onSuccess: (_data, id) => {
            qc.invalidateQueries({ queryKey: appointmentKeys.lists() });
            qc.invalidateQueries({ queryKey: appointmentKeys.detail(id) });
        },
    });
}
