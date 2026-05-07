/**
 * useBookAppointment — mutation for creating a new appointment.
 *
 * On success: invalidates the appointments list query.
 */

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { appointmentsApi, type CreateAppointmentPayload } from "@/api/appointments";
import { appointmentKeys } from "./useAppointments";

export function useBookAppointment() {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: (payload: CreateAppointmentPayload) =>
            appointmentsApi.create(payload),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: appointmentKeys.lists() });
        },
    });
}
